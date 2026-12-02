<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MailAccount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Admin-only mailbox inventory. No mailbox contents are exposed in Phase 1. */
class MailAccountController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'accounts' => MailAccount::latest('id')->get()->map->safeSummary()->values(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $account = MailAccount::create($this->payload($data));

        return response()->json([
            'message' => 'Mailbox account saved. Provider sync will be enabled in the mailbox phase.',
            'account' => $account->safeSummary(),
        ], 201);
    }

    public function show(MailAccount $account): JsonResponse
    {
        return response()->json(['account' => $account->safeSummary()]);
    }

    public function update(Request $request, MailAccount $account): JsonResponse
    {
        $data = $this->validated($request, true);
        $account->update($this->payload($data, true));

        return response()->json(['account' => $account->fresh()->safeSummary()]);
    }

    public function destroy(MailAccount $account): JsonResponse
    {
        // Keep the record for audit/recovery; remove credentials and disable
        // it rather than hard-deleting mailbox history.
        $account->update([
            'active' => false,
            'status' => 'disabled',
            'connection' => null,
        ]);

        return response()->json(['message' => 'Mailbox disabled and credentials cleared.']);
    }

    private function validated(Request $request, bool $partial = false): array
    {
        $required = $partial ? 'sometimes' : 'required';

        return $request->validate([
            'name'         => [$required, 'string', 'max:120'],
            'address'      => [$required, 'email:rfc', 'max:320'],
            'provider'     => [$required, Rule::in(['custom', 'hostinger', 'gmail', 'microsoft'])],
            'username'     => ['sometimes', 'nullable', 'email:rfc', 'max:320'],
            'connection'   => ['sometimes', 'nullable', 'array'],
            'connection.imap_host' => ['sometimes', 'nullable', 'string', 'max:255'],
            'connection.imap_port' => ['sometimes', 'nullable', 'integer', 'between:1,65535'],
            'connection.imap_encryption' => ['sometimes', 'nullable', Rule::in(['ssl', 'tls', 'none'])],
            'connection.smtp_host' => ['sometimes', 'nullable', 'string', 'max:255'],
            'connection.smtp_port' => ['sometimes', 'nullable', 'integer', 'between:1,65535'],
            'connection.smtp_encryption' => ['sometimes', 'nullable', Rule::in(['ssl', 'tls', 'none'])],
            'connection.password' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'connection.oauth_refresh_token' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'capabilities' => ['sometimes', 'array'],
            'active'       => ['sometimes', 'boolean'],
        ]);
    }

    private function payload(array $data, bool $partial = false): array
    {
        $allowed = ['name', 'address', 'provider', 'username', 'connection', 'capabilities', 'active'];
        $payload = array_intersect_key($data, array_flip($allowed));
        if (! $partial || array_key_exists('status', $data)) {
            $payload['status'] = 'not_tested';
        }

        return $payload;
    }
}
