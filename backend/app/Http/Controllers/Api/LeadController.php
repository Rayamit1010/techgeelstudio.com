<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class LeadController extends Controller
{
    /** Public: Submit contact form */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'             => 'required|string|max:255',
            'email'            => 'required|email|max:255',
            'phone'            => 'nullable|string|max:50',
            'company'          => 'nullable|string|max:255',
            'service_interest' => 'nullable|string|max:255',
            'budget_range'     => 'nullable|string|max:100',
            'message'          => 'nullable|string|max:5000',
        ]);

        $data['source_page'] = $request->header('Referer', '');
        $data['source_type'] = in_array($request->input('source_type'), ['contact_form','chatbot','audit_form','whatsapp','referral'])
            ? $request->input('source_type')
            : 'contact_form';
        $data['status']      = 'new';

        $lead = Lead::create($data);

        // Notify admin
        try {
            Mail::send('emails.new-lead', ['lead' => $lead], function ($mail) use ($lead) {
                $mail->to(config('services.admin.email', env('ADMIN_EMAIL', 'admin@techgeekstudio.com')))
                    ->subject("🔥 New Lead: {$lead->name} — {$lead->service_interest}");
            });
        } catch (\Throwable $e) {
            // Don't fail the request if email fails — log and continue
            \Illuminate\Support\Facades\Log::error('Lead email failed', ['error' => $e->getMessage()]);
        }

        return response()->json([
            'message' => 'Thank you! We will reach out within 2 hours.',
            'lead_id' => $lead->id,
        ], 201);
    }

    /** Dashboard: List all leads */
    public function index(Request $request): JsonResponse
    {
        $query = Lead::latest();

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%")
                  ->orWhere('company', 'like', "%{$request->search}%");
            });
        }

        $limit = min((int) $request->get('limit', 50), 200);
        return response()->json($query->paginate($limit));
    }

    /** Dashboard: Update lead status/notes */
    public function update(Request $request, Lead $lead): JsonResponse
    {
        $data = $request->validate([
            'status' => 'sometimes|in:new,contacted,qualified,converted,lost',
            'notes'  => 'sometimes|nullable|string',
        ]);

        $lead->update($data);
        return response()->json($lead);
    }

    /** Dashboard: Delete lead */
    public function destroy(Lead $lead): JsonResponse
    {
        $lead->delete();
        return response()->json(['message' => 'Lead deleted']);
    }

    /** Dashboard: Export leads as CSV */
    public function export(): \Symfony\Component\HttpFoundation\StreamedResponse
    {
        $leads = Lead::latest()->get();
        $headers = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="leads-' . now()->format('Y-m-d') . '.csv"',
        ];

        return response()->stream(function () use ($leads) {
            $fp = fopen('php://output', 'w');
            fputcsv($fp, ['ID', 'Name', 'Email', 'Phone', 'Company', 'Service', 'Budget', 'Status', 'Date']);
            foreach ($leads as $lead) {
                fputcsv($fp, [
                    $lead->id, $lead->name, $lead->email, $lead->phone,
                    $lead->company, $lead->service_interest, $lead->budget_range,
                    $lead->status, $lead->created_at->format('Y-m-d H:i'),
                ]);
            }
            fclose($fp);
        }, 200, $headers);
    }
}
