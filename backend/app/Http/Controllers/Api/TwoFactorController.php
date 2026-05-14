<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Services\TwoFactorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class TwoFactorController extends Controller
{
    public function __construct(private TwoFactorService $totp) {}

    /**
     * GET /api/auth/2fa/setup
     *
     * Generates a TOTP secret and returns the provisioning URI for QR code display.
     * The secret is NOT saved yet — the user must confirm a valid code first via POST /enable.
     */
    public function setup(Request $request): JsonResponse
    {
        $user   = $request->user();
        $secret = $this->totp->generateSecret();
        $uri    = $this->totp->getProvisioningUri($secret, $user->email);

        // Store the pending secret in the session-like cache keyed by user ID
        // so the enable endpoint can verify it without DB writes until confirmed.
        cache()->put("2fa_pending_{$user->id}", $secret, now()->addMinutes(15));

        return response()->json([
            'secret'           => $secret,
            'provisioning_uri' => $uri,
            'qr_url'           => 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' . urlencode($uri),
        ]);
    }

    /**
     * POST /api/auth/2fa/enable
     *
     * Confirms the pending secret by verifying a live TOTP code from the authenticator app.
     * On success, saves the secret, generates recovery codes, and enables 2FA.
     */
    public function enable(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => 'required|string|size:6|regex:/^\d{6}$/',
        ]);

        $user          = $request->user();
        $pendingSecret = cache()->pull("2fa_pending_{$user->id}");

        if (!$pendingSecret) {
            return response()->json([
                'message' => 'No pending 2FA setup found. Please call GET /api/auth/2fa/setup first.',
            ], 422);
        }

        if (!$this->totp->verify($pendingSecret, $data['code'])) {
            // Put the secret back so the user can retry without re-scanning
            cache()->put("2fa_pending_{$user->id}", $pendingSecret, now()->addMinutes(15));
            return response()->json(['message' => 'Invalid code. Please try again.'], 422);
        }

        $recoveryCodes = $this->totp->generateRecoveryCodes();

        $user->forceFill([
            'two_factor_secret'         => $pendingSecret,
            'two_factor_recovery_codes' => $recoveryCodes,
            'two_factor_enabled'        => true,
        ])->save();

        AuditLog::record('2fa_enabled', 'auth', $user);

        return response()->json([
            'message'        => 'Two-factor authentication enabled successfully.',
            'recovery_codes' => $recoveryCodes,
        ]);
    }

    /**
     * POST /api/auth/2fa/disable
     *
     * Disables 2FA. Requires the current password for confirmation.
     */
    public function disable(Request $request): JsonResponse
    {
        $data = $request->validate([
            'password' => 'required|string',
        ]);

        $user = $request->user();

        if (!Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Incorrect password.'], 403);
        }

        $user->forceFill([
            'two_factor_secret'         => null,
            'two_factor_recovery_codes' => null,
            'two_factor_enabled'        => false,
        ])->save();

        AuditLog::record('2fa_disabled', 'auth', $user);

        return response()->json(['message' => 'Two-factor authentication has been disabled.']);
    }

    /**
     * GET /api/auth/2fa/recovery-codes
     *
     * Returns current recovery codes (so the user can copy them again).
     */
    public function recoveryCodes(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->two_factor_enabled) {
            return response()->json(['message' => '2FA is not enabled on this account.'], 422);
        }

        return response()->json([
            'recovery_codes' => $user->two_factor_recovery_codes ?? [],
        ]);
    }

    /**
     * POST /api/auth/2fa/recovery-codes/regenerate
     *
     * Generates a fresh set of recovery codes, invalidating the old ones.
     */
    public function regenerateRecoveryCodes(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->two_factor_enabled) {
            return response()->json(['message' => '2FA is not enabled on this account.'], 422);
        }

        $codes = $this->totp->generateRecoveryCodes();
        $user->forceFill(['two_factor_recovery_codes' => $codes])->save();

        AuditLog::record('2fa_recovery_codes_regenerated', 'auth', $user);

        return response()->json([
            'message'        => 'Recovery codes regenerated. Store these securely.',
            'recovery_codes' => $codes,
        ]);
    }
}
