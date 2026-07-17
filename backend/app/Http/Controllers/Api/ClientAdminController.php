<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Invoice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * ClientAdminController — admin-only management of client-portal accounts.
 * Lives behind the admin auth:sanctum group. The admin sets each client's
 * password here; passwords are hashed by the Client model cast.
 */
class ClientAdminController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $clients = Client::latest()->get(['id', 'name', 'email', 'company', 'phone', 'status', 'last_login_at', 'created_at']);

        // Attach a quick invoice count per client (matched by email).
        $clients->transform(function (Client $c) {
            $c->invoice_count = Invoice::where('client_email', $c->email)->count();
            return $c;
        });

        return response()->json($clients);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|max:255|unique:clients,email',
            'company'  => 'nullable|string|max:255',
            'phone'    => 'nullable|string|max:50',
            'password' => 'required|string|min:8',
        ]);

        $data['email']  = strtolower(trim($data['email']));
        $data['status'] = 'active';

        $client = Client::create($data);

        return response()->json([
            'message' => 'Client account created.',
            'client'  => $client->only(['id', 'name', 'email', 'company', 'status']),
        ], 201);
    }

    public function update(Request $request, Client $client): JsonResponse
    {
        $data = $request->validate([
            'name'     => 'sometimes|string|max:255',
            'company'  => 'sometimes|nullable|string|max:255',
            'phone'    => 'sometimes|nullable|string|max:50',
            'status'   => 'sometimes|in:active,suspended',
            'password' => 'sometimes|string|min:8',
        ]);

        $client->update($data);

        return response()->json(['message' => 'Client updated.', 'client' => $client->only(['id', 'name', 'email', 'company', 'status'])]);
    }

    public function destroy(Client $client): JsonResponse
    {
        $client->tokens()->delete(); // revoke any active portal sessions
        $client->delete();
        return response()->json(['message' => 'Client deleted.']);
    }
}
