<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use App\Services\TwoFactorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function __construct(private TwoFactorService $totp) {}

    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['These credentials do not match our records.'],
            ]);
        }

        // 2FA challenge: if the user has 2FA enabled, issue a short-lived
        // temp token stored in cache instead of a full Sanctum token.
        if ($user->two_factor_enabled && $user->two_factor_secret) {
            $tempToken = Str::uuid()->toString();
            cache()->put("2fa_challenge_{$tempToken}", $user->id, now()->addMinutes(10));

            return response()->json([
                'requires_2fa'  => true,
                'two_factor_token' => $tempToken,
                'message'       => 'Please enter your two-factor authentication code.',
            ]);
        }

        $token = $user->createToken('dashboard-token')->plainTextToken;
        AuditLog::record('login', 'auth', $user);

        return response()->json([
            'token' => $token,
            'user'  => [
                'id'                 => $user->id,
                'name'               => $user->name,
                'email'              => $user->email,
                'role'               => $user->role,
                'two_factor_enabled' => (bool) $user->two_factor_enabled,
            ],
        ]);
    }

    /**
     * POST /api/auth/2fa/challenge
     *
     * Accepts the TOTP code (or a recovery code) after the login step
     * returned { requires_2fa: true }. Returns a full Sanctum token on success.
     */
    public function verify2fa(Request $request): JsonResponse
    {
        $data = $request->validate([
            'two_factor_token' => 'required|string',
            'code'             => 'required|string',
        ]);

        $cacheKey = "2fa_challenge_{$data['two_factor_token']}";
        $userId   = cache()->get($cacheKey);

        if (!$userId) {
            return response()->json(['message' => '2FA session expired or invalid. Please log in again.'], 401);
        }

        $user = User::findOrFail($userId);
        $code = trim($data['code']);

        // Try TOTP code first, then recovery codes
        $valid = $this->totp->verify($user->two_factor_secret, $code);

        if (!$valid) {
            // Check recovery codes
            $remaining = $this->totp->verifyRecoveryCode($user->two_factor_recovery_codes ?? [], $code);
            if ($remaining !== null) {
                // Recovery code matched — save updated list (used code removed)
                $user->forceFill(['two_factor_recovery_codes' => $remaining])->save();
                $valid = true;
            }
        }

        if (!$valid) {
            return response()->json(['message' => 'Invalid authentication code. Please try again.'], 422);
        }

        cache()->forget($cacheKey);

        $token = $user->createToken('dashboard-token')->plainTextToken;
        AuditLog::record('login_2fa_verified', 'auth', $user);

        return response()->json([
            'token' => $token,
            'user'  => [
                'id'                 => $user->id,
                'name'               => $user->name,
                'email'              => $user->email,
                'role'               => $user->role,
                'two_factor_enabled' => true,
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        return response()->json([
            'user' => [
                'id'                 => $user->id,
                'name'               => $user->name,
                'email'              => $user->email,
                'role'               => $user->role,
                'two_factor_enabled' => (bool) $user->two_factor_enabled,
            ],
        ]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate(['email' => 'required|email']);

        $status = Password::sendResetLink($request->only('email'));

        // Always return 200 to avoid user enumeration attacks
        return response()->json([
            'message' => 'If an account with that email exists, a reset link has been sent.',
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $request->validate([
            'token'                 => 'required|string',
            'email'                 => 'required|email',
            'password'              => 'required|string|min:8|confirmed',
            'password_confirmation' => 'required|string',
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                $user->forceFill(['password' => Hash::make($password)])->save();
                $user->tokens()->delete();
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return response()->json(['message' => 'Password reset successfully. Please log in with your new password.']);
        }

        return response()->json(['message' => 'Invalid or expired reset link. Please request a new one.'], 422);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $request->validate([
            'name'         => 'sometimes|string|max:255',
            'email'        => 'sometimes|email|unique:users,email,' . $user->id,
            'new_password' => 'sometimes|string|min:8',
        ]);

        if ($request->filled('current_password') && $request->filled('new_password')) {
            if (!Hash::check($request->current_password, $user->password)) {
                return response()->json(['error' => 'Current password is incorrect.'], 422);
            }
            $user->password = Hash::make($request->new_password);
            // Revoke every other active token — old sessions cannot use the previous password
            $user->tokens()->where('id', '!=', $request->user()->currentAccessToken()->id)->delete();
        }

        if ($request->filled('name')) $user->name = $request->name;

        // Email change requires current password to prevent account hijacking
        if ($request->filled('email') && $request->email !== $user->email) {
            if (!$request->filled('current_password')) {
                return response()->json(['error' => 'Current password is required to change email.'], 422);
            }
            if (!Hash::check($request->current_password, $user->password)) {
                return response()->json(['error' => 'Current password is incorrect.'], 422);
            }
            $user->email = $request->email;
        }

        $user->save();

        return response()->json(['message' => 'Profile updated.', 'user' => $user->only('id', 'name', 'email', 'role')]);
    }
}
