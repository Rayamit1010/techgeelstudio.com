<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * ClientPortalController — read-only portal data, ALWAYS scoped to the
 * authenticated client. Every query filters by the client's own email/identity,
 * so a client can only ever see their own records.
 */
class ClientPortalController extends Controller
{
    /** GET /api/client/overview */
    public function overview(Request $request): JsonResponse
    {
        $client = $request->user();
        $base   = $this->clientInvoices($client);

        $outstanding = (clone $base)->whereIn('status', ['sent', 'overdue'])->sum('total');

        $recent = (clone $base)->latest()->limit(5)->get([
            'id', 'invoice_number', 'total', 'currency', 'status', 'due_date', 'created_at',
        ]);

        return response()->json([
            'invoices' => [
                'total'       => (clone $base)->count(),
                'paid'        => (clone $base)->where('status', 'paid')->count(),
                'due'         => (clone $base)->whereIn('status', ['sent', 'overdue'])->count(),
                'outstanding' => round((float) $outstanding, 2),
            ],
            'recent_invoices' => $recent,
            'projects'        => $this->projects($client),
        ]);
    }

    /** GET /api/client/invoices */
    public function invoices(Request $request): JsonResponse
    {
        $list = $this->clientInvoices($request->user())
            ->latest()
            ->get([
                'id', 'invoice_number', 'items', 'subtotal', 'tax_percent', 'tax_amount',
                'discount', 'total', 'currency', 'status', 'payment_link',
                'due_date', 'sent_at', 'paid_at', 'notes', 'created_at',
            ]);

        return response()->json($list);
    }

    /** GET /api/client/invoices/{id} — scoped so a client can't read others' invoices. */
    public function invoice(Request $request, int $id): JsonResponse
    {
        $invoice = $this->clientInvoices($request->user())
            ->where('id', $id)
            ->first();

        if (!$invoice) {
            return response()->json(['message' => 'Invoice not found.'], 404);
        }

        return response()->json($invoice);
    }

    /** Project/task status for this client, scoped by immutable client id. */
    private function projects(Client $client): array
    {
        return Task::where('client_id', $client->id)
            ->latest()
            ->limit(50)
            ->get(['id', 'title', 'status', 'priority', 'due_date', 'created_at'])
            ->toArray();
    }

    /**
     * Prefer explicit tenant ownership. The email fallback is temporary
     * compatibility for invoices created before client_id existed.
     */
    private function clientInvoices(Client $client)
    {
        return Invoice::where(function ($query) use ($client) {
            $query->where('client_id', $client->id)
                ->orWhere(function ($legacy) use ($client) {
                    $legacy->whereNull('client_id')->where('client_email', $client->email);
                });
        });
    }
}
