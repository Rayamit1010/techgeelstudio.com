<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Services\LeadScoringService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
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
            'turnstile_token'  => 'nullable|string',
        ]);

        // Strip HTML/script tags from free-text fields to prevent stored XSS
        foreach (['name', 'company', 'message'] as $field) {
            if (isset($data[$field])) {
                $data[$field] = strip_tags($data[$field]);
            }
        }

        // Verify Cloudflare Turnstile if configured
        $turnstileSecret = config('services.turnstile.secret');
        if ($turnstileSecret) {
            // Require the token when Turnstile is configured — omitting it must not bypass CAPTCHA
            if (empty($data['turnstile_token'])) {
                return response()->json(['message' => 'CAPTCHA verification required.'], 422);
            }
            try {
                $response = Http::asForm()->post('https://challenges.cloudflare.com/turnstile/v0/siteverify', [
                    'secret'   => $turnstileSecret,
                    'response' => $data['turnstile_token'],
                    'remoteip' => $request->ip(),
                ]);
                if (!$response->json('success')) {
                    return response()->json(['message' => 'CAPTCHA verification failed. Please try again.'], 422);
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('Turnstile verification failed', ['error' => $e->getMessage()]);
                // Don't block submission if Turnstile service is temporarily down
            }
        }

        unset($data['turnstile_token']);

        // Sanitize the Referer header — it is client-controlled and stored in the DB
        $referer = $request->header('Referer', '');
        $referer = filter_var($referer, FILTER_SANITIZE_URL) ?: '';
        $data['source_page'] = substr($referer, 0, 500);
        $data['source_type'] = in_array($request->input('source_type'), ['contact_form','chatbot','audit_form','free_audit','whatsapp','referral','landing_page','organic'])
            ? $request->input('source_type')
            : 'contact_form';
        $data['status']      = 'new';

        $lead = Lead::create($data);

        // Auto-score the lead immediately so the dashboard always shows priority/score
        try {
            app(LeadScoringService::class)->scoreAndSave($lead);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Lead scoring failed', [
                'lead_id' => $lead->id,
                'error'   => $e->getMessage(),
            ]);
        }

        // Notify admin
        try {
            $adminEmail = config('services.admin.email', 'hello@techgeekstudio.com');
            $ccEmail    = config('services.admin.cc_email');
            $service    = $lead->service_interest ? " [{$lead->service_interest}]" : '';
            $subject    = "New Lead: {$lead->name}{$service}";

            Mail::send(
                ['html' => 'emails.new-lead', 'text' => 'emails.new-lead-text'],
                ['lead' => $lead],
                function ($mail) use ($lead, $adminEmail, $ccEmail, $subject) {
                    $mail->to($adminEmail)
                        ->replyTo($lead->email, $lead->name)
                        ->subject($subject);
                    if ($ccEmail) {
                        $mail->cc($ccEmail);
                    }
                }
            );
        } catch (\Throwable $e) {
            // Don't fail the request if email fails — log and continue
            \Illuminate\Support\Facades\Log::error('Lead email failed', ['error' => $e->getMessage()]);
        }

        return response()->json([
            'message' => 'Thank you! We will reach out within 2 hours.',
            'lead_id' => $lead->id,
        ], 201);
    }

    /** Dashboard: Aggregated stats for the dashboard overview */
    public function stats(): JsonResponse
    {
        $now = now();
        $byStatus = Lead::selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

        $total      = array_sum($byStatus);
        $new        = $byStatus['new']        ?? 0;
        $contacted  = $byStatus['contacted']  ?? 0;
        $qualified  = $byStatus['qualified']  ?? 0;
        $converted  = $byStatus['converted']  ?? 0;
        $lost       = $byStatus['lost']       ?? 0;

        $today    = Lead::whereDate('created_at', $now->toDateString())->count();
        $thisWeek = Lead::whereBetween('created_at', [$now->copy()->startOfWeek(), $now->copy()->endOfWeek()])->count();

        // 7-day trend (date → count)
        $trend = [];
        for ($i = 6; $i >= 0; $i--) {
            $date  = $now->copy()->subDays($i)->toDateString();
            $count = Lead::whereDate('created_at', $date)->count();
            $trend[] = ['date' => $date, 'total' => $count];
        }

        $conversionRate = $total > 0 ? round(($converted / $total) * 100, 1) : 0;

        return response()->json([
            'total'           => $total,
            'by_status'       => [
                'new'        => $new,
                'contacted'  => $contacted,
                'qualified'  => $qualified,
                'converted'  => $converted,
                'lost'       => $lost,
            ],
            'today'           => $today,
            'this_week'       => $thisWeek,
            'conversion_rate' => $conversionRate,
            'trend'           => $trend,
        ]);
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

    /** Dashboard: Show single lead with timeline */
    public function show(Lead $lead): JsonResponse
    {
        $data             = $lead->toArray();
        $data['score']    = $lead->score    ?? 0;
        $data['priority'] = $lead->priority ?? 'normal';
        $data['timeline'] = $this->parseTimeline($lead->notes ?? '');

        return response()->json(['data' => $data]);
    }

    /** Parse agent activity tags embedded in the notes field into a timeline array */
    private function parseTimeline(string $notes): array
    {
        if (empty($notes)) return [];

        $events = [];

        $patterns = [
            '/\[auto-nurtured:([^\]]+)\]/'    => ['type' => 'nurture',            'label' => 'AI Follow-up Sent'],
            '/\[auto-reactivated:([^\]]+)\]/' => ['type' => 'reactivation',       'label' => 'AI Re-engagement Sent'],
            '/\[reminder_sent:([^\]]+)\]/'    => ['type' => 'invoice_reminder',   'label' => 'Invoice Reminder Sent'],
            '/\[firm_sent:[^:]+:([^\]]+)\]/'  => ['type' => 'invoice_firm',       'label' => 'Firm Invoice Reminder Sent'],
            '/\[escalated:([^\]]+)\]/'        => ['type' => 'invoice_escalation', 'label' => 'Invoice Escalated'],
        ];

        foreach ($patterns as $regex => $meta) {
            preg_match_all($regex, $notes, $matches, PREG_SET_ORDER);
            foreach ($matches as $match) {
                $events[] = ['type' => $meta['type'], 'label' => $meta['label'], 'at' => $match[1]];
            }
        }

        usort($events, fn($a, $b) => strcmp($a['at'], $b['at']));

        return $events;
    }

    /** Dashboard: Update lead — status, notes, priority, follow_up_at */
    public function update(Request $request, Lead $lead): JsonResponse
    {
        $data = $request->validate([
            'status'      => 'sometimes|in:new,contacted,qualified,converted,lost',
            'notes'       => 'sometimes|nullable|string',
            'priority'    => 'sometimes|in:urgent,high,normal,low',
            'follow_up_at'=> 'sometimes|nullable|date',
            'assigned_to' => 'sometimes|nullable|string|max:255',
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
        $headers = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="leads-' . now()->format('Y-m-d') . '.csv"',
        ];

        return response()->stream(function () {
            $fp = fopen('php://output', 'w');
            fputcsv($fp, ['ID', 'Name', 'Email', 'Phone', 'Company', 'Service', 'Budget', 'Status', 'Date']);

            Lead::query()
                ->latest('id')
                ->limit(10000) // Cap at 10K rows to prevent memory exhaustion
                ->cursor()
                ->each(function (Lead $lead) use ($fp) {
                fputcsv($fp, [
                    $lead->id,
                    $this->csvSafe($lead->name),
                    $this->csvSafe($lead->email),
                    $this->csvSafe($lead->phone),
                    $this->csvSafe($lead->company),
                    $this->csvSafe($lead->service_interest),
                    $this->csvSafe($lead->budget_range),
                    $lead->status,
                    $lead->created_at->format('Y-m-d H:i'),
                ]);
                });

            fclose($fp);
        }, 200, $headers);
    }

    /** Escape values that could trigger formula injection in spreadsheet apps */
    private function csvSafe(?string $value): string
    {
        if ($value === null || $value === '') return '';
        if (in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'" . $value;
        }
        return $value;
    }
}
