<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

/** Client-portal authentication (separate from the admin AuthController). */
class ClientAuthController extends Controller
{
    /** POST /api/client/login */
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $client = Client::where('email', strtolower(trim($data['email'])))->first();

        // Constant-ish failure path — same response whether the email exists or not.
        if (!$client || !Hash::check($data['password'], $client->password)) {
            return response()->json(['message' => 'Invalid email or password.'], 401);
        }
        if ($client->status !== 'active') {
            return response()->json(['message' => 'Your account is not active. Please contact us.'], 403);
        }

        $client->forceFill(['last_login_at' => now()])->save();
        $token = $client->createToken('portal-token', ['client'])->plainTextToken;

        return response()->json([
            'token'  => $token,
            'client' => $this->profile($client),
        ]);
    }

    /** GET /api/client/me */
    public function me(Request $request): JsonResponse
    {
        return response()->json($this->profile($request->user()));
    }

    /** POST /api/client/logout */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out.']);
    }

    private function profile(Client $c): array
    {
        return [
            'id'      => $c->id,
            'name'    => $c->name,
            'email'   => $c->email,
            'company' => $c->company,
        ];
    }
}
