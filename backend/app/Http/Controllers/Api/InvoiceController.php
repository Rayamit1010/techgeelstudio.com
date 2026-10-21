<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Barryvdh\DomPDF\Facade\Pdf;

class InvoiceController extends Controller
{
    public function index(Request $req): JsonResponse
    {
        $q = Invoice::with('lead')->latest();

        if ($req->filled('status')) {
            $q->where('status', $req->status);
        }

        if ($req->filled('search')) {
            $search = $req->search;
            $q->where(function ($q) use ($search) {
                $q->where('client_name', 'like', "%{$search}%")
                  ->orWhere('client_email', 'like', "%{$search}%")
                  ->orWhere('invoice_number', 'like', "%{$search}%")
                  ->orWhere('client_company', 'like', "%{$search}%");
            });
        }

        $limit = min((int) $req->get('limit', 20), 100);
        return response()->json($q->paginate($limit));
    }

    public function store(Request $req): JsonResponse
    {
        $data = $req->validate([
            'client_id'           => 'nullable|exists:clients,id',
            'client_name'         => 'required|string|max:255',
            'client_email'        => 'required|email|max:255',
            'client_phone'        => 'nullable|string|max:50',
            'client_company'      => 'nullable|string|max:255',
            'items'               => 'required|array|min:1',
            'items.*.description' => 'required|string|max:500',
            'items.*.qty'         => 'required|numeric|min:0.01',
            'items.*.rate'        => 'required|numeric|min:0',
            'tax_percent'         => 'nullable|numeric|min:0|max:100',
            'discount'            => 'nullable|numeric|min:0',
            'notes'               => 'nullable|string|max:2000',
            'due_date'            => 'nullable|date',
            'lead_id'             => 'nullable|exists:leads,id',
            'payment_link'        => 'nullable|url|max:500',
        ]);

        $data['status']         = 'draft';
        $data['tax_percent']    = $data['tax_percent'] ?? 18;
        $data['discount']       = $data['discount'] ?? 0;

        // Add computed amount to each item
        $data['items'] = array_map(function ($item) {
            $item['amount'] = round((float)$item['qty'] * (float)$item['rate'], 2);
            return $item;
        }, $data['items']);

        // Use a temporary placeholder — replaced below with collision-free ID-based number
        $data['invoice_number'] = 'TEMP';

        $invoice = Invoice::create($data);
        $invoice->recalculate();
        // Generate invoice number using auto-increment ID — 100% collision-free
        $invoice->invoice_number = Invoice::generateNumberForId($invoice->id);
        $invoice->save();

        return response()->json($invoice, 201);
    }

    public function show(Invoice $invoice): JsonResponse
    {
        return response()->json($invoice->load('lead'));
    }

    public function update(Request $req, Invoice $invoice): JsonResponse
    {
        $data = $req->validate([
            'client_name'    => 'sometimes|string|max:255',
            'client_email'   => 'sometimes|email|max:255',
            'status'         => 'sometimes|in:draft,sent,paid,overdue,cancelled',
            'notes'          => 'sometimes|nullable|string|max:2000',
            'due_date'       => 'sometimes|nullable|date',
            'items'          => 'sometimes|array|min:1',
            'tax_percent'    => 'sometimes|numeric|min:0|max:100',
            'discount'       => 'sometimes|numeric|min:0',
            'payment_link'   => 'sometimes|nullable|url|max:500',
            'payment_method' => 'sometimes|nullable|string|max:50',
        ]);

        if (isset($data['items'])) {
            $data['items'] = array_map(function ($item) {
                $item['amount'] = round((float)($item['qty'] ?? 1) * (float)($item['rate'] ?? 0), 2);
                return $item;
            }, $data['items']);
        }

        if (isset($data['status']) && $data['status'] === 'paid' && !$invoice->paid_at) {
            $data['paid_at'] = now();
        }

        $invoice->update($data);
        $invoice->recalculate();
        $invoice->save();

        return response()->json($invoice);
    }

    public function destroy(Invoice $invoice): JsonResponse
    {
        $invoice->delete();
        return response()->json(['message' => 'Invoice deleted successfully']);
    }

    public function send(Invoice $invoice): JsonResponse
    {
        try {
            $subject = "Invoice #{$invoice->invoice_number} from TechGeekStudio";
            $total   = '₹' . number_format($invoice->total, 2);
            $dueDate = $invoice->due_date?->format('d M Y') ?? 'On receipt';
            $payLink = $invoice->payment_link ?? 'Contact us for payment details';

            $body = <<<TEXT
Hi {$invoice->client_name},

Please find your invoice #{$invoice->invoice_number} from TechGeekStudio.

Amount Due: {$total}
Due Date: {$dueDate}

Pay securely: {$payLink}

If you have any questions, reply to this email or WhatsApp us at +91 93542 23369.

Thank you for choosing TechGeekStudio!

Best regards,
TechGeekStudio Team
hello@techgeekstudio.com
TEXT;

            Mail::raw($body, function ($mail) use ($invoice, $subject) {
                $mail->to($invoice->client_email, $invoice->client_name)
                     ->subject($subject)
                     ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
            });

            $invoice->update(['status' => 'sent', 'sent_at' => now()]);

            return response()->json(['message' => 'Invoice sent to ' . $invoice->client_email]);
        } catch (\Throwable $e) {
            Log::error('[Invoice] Send failed: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to send: ' . $e->getMessage()], 500);
        }
    }

    public function downloadPdf(Invoice $invoice)
    {
        // Guard: DomPDF (barryvdh/laravel-dompdf) is optional — return friendly error if not installed
        if (!class_exists(\Barryvdh\DomPDF\Facade\Pdf::class)) {
            return response()->json([
                'message' => 'PDF generation is not available on this server. Install barryvdh/laravel-dompdf via Composer to enable this feature.',
            ], 501);
        }

        try {
            // Strip HTML tags from notes before passing to PDF to prevent XSS in DomPDF rendering
            $safeNotes = strip_tags($invoice->notes ?? '');

            $pdf = Pdf::loadView('invoices.pdf', [
                'invoice'   => $invoice,
                'safeNotes' => $safeNotes,
            ]);

            return $pdf->download("invoice-{$invoice->invoice_number}.pdf");
        } catch (\Throwable $e) {
            Log::error('[Invoice] PDF generation failed: ' . $e->getMessage());
            return response()->json([
                'message' => 'PDF generation failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function stats(): JsonResponse
    {
        return response()->json([
            'total_invoiced' => Invoice::sum('total'),
            'paid_amount'    => Invoice::where('status', 'paid')->sum('total'),
            'pending_amount' => Invoice::whereIn('status', ['sent', 'draft'])->sum('total'),
            'overdue_count'  => Invoice::where('status', 'overdue')->count(),
            'total_count'    => Invoice::count(),
            'paid_count'     => Invoice::where('status', 'paid')->count(),
            'draft_count'    => Invoice::where('status', 'draft')->count(),
        ]);
    }
}
