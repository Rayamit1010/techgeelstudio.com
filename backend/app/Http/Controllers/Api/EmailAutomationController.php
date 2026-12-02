<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmailCampaign;
use App\Models\EmailEvent;
use App\Models\Lead;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class EmailAutomationController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(EmailCampaign::latest()->paginate(20));
    }

    public function store(Request $req): JsonResponse
    {
        $data = $req->validate([
            'name'         => 'required|string|max:255',
            'subject'      => 'required|string|max:255',
            'html_body'    => 'required|string',
            'text_body'    => 'nullable|string',
            'segment'      => 'nullable|string|in:all,chatbot,contact_form,newsletter,qualified,converted',
            'scheduled_at' => 'nullable|date',
        ]);

        $data['created_by'] = auth()->id();
        $data['segment']    = $data['segment'] ?? 'all';
        $data['status']     = isset($data['scheduled_at']) ? 'scheduled' : 'draft';

        return response()->json(EmailCampaign::create($data), 201);
    }

    public function show(EmailCampaign $campaign): JsonResponse
    {
        return response()->json($campaign);
    }

    public function update(Request $req, EmailCampaign $campaign): JsonResponse
    {
        $data = $req->validate([
            'name'         => 'sometimes|string|max:255',
            'subject'      => 'sometimes|string|max:255',
            'html_body'    => 'sometimes|string',
            'text_body'    => 'sometimes|nullable|string',
            'segment'      => 'sometimes|string|in:all,chatbot,contact_form,newsletter,qualified,converted',
            'status'       => 'sometimes|string|in:draft,scheduled,cancelled',
            'scheduled_at' => 'sometimes|nullable|date',
        ]);

        $campaign->update($data);
        return response()->json($campaign);
    }

    public function destroy(EmailCampaign $campaign): JsonResponse
    {
        $campaign->delete();
        return response()->json(['message' => 'Campaign deleted']);
    }

    /**
     * Enqueue a campaign for batch sending.
     *
     * The actual sending happens via the `email:process-campaigns` Artisan command
     * which runs every minute via cron (shared-hosting safe — no queue worker needed).
     * This endpoint returns immediately (HTTP 202) so the HTTP request never times out.
     */
    public function dispatch(EmailCampaign $campaign): JsonResponse
    {
        if (in_array($campaign->status, ['sending', 'queued', 'sent'])) {
            return response()->json([
                'message' => "Campaign is already {$campaign->status}.",
                'status'  => $campaign->status,
            ], 409);
        }

        // Count recipients so the caller gets an estimate up-front.
        // Unsubscribed leads are never contacted (compliance).
        $q = Lead::prospects()->whereNotNull('email')->whereNull('unsubscribed_at');

        switch ($campaign->segment) {
            case 'chatbot':
            case 'contact_form':
            case 'newsletter':
                $q->where('source_type', $campaign->segment);
                break;
            case 'qualified':
                $q->where('status', 'qualified');
                break;
            // 'converted' is the old name for won; existing campaigns keep working.
            case 'converted':
            case 'won':
                $q->where('status', 'won');
                break;
        }

        $total = $q->count();

        if ($total === 0) {
            return response()->json([
                'message' => 'This campaign has no eligible subscribed recipients.',
                'status'  => $campaign->status,
                'estimated' => 0,
            ], 422);
        }

        // Reset progress counter and mark as queued — cron will pick it up within 60 s
        $campaign->update([
            'status'     => 'queued',
            'sent_count' => 0,
            'sent_at'    => null,
        ]);

        Log::info("[EmailAuto] Campaign #{$campaign->id} '{$campaign->name}' queued for {$total} recipients.");

        return response()->json([
            'message'   => "Campaign queued for {$total} recipients. Sending will begin within 60 seconds.",
            'status'    => 'queued',
            'estimated' => $total,
        ], 202);
    }

    /** Quick: send welcome email to a single lead */
    public function sendWelcome(Request $req): JsonResponse
    {
        $data = $req->validate([
            'email' => 'required|email',
            'name'  => 'required|string|max:255',
        ]);

        try {
            $name = $data['name'];
            Mail::html(
                $this->buildWelcomeHtml($name),
                function ($mail) use ($data) {
                    $mail->to($data['email'], $data['name'])
                         ->subject('Welcome to TechGeekStudio 🚀 — We got your message!')
                         ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
                }
            );
            return response()->json(['message' => 'Welcome email sent to ' . $data['email']]);
        } catch (\Throwable $e) {
            Log::error('[EmailAuto] Welcome email failed: ' . $e->getMessage());
            return response()->json(['message' => 'Email failed: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Engagement report for a campaign: unique opens/clicks, open/click rates,
     * and a per-link click breakdown (driven by the email_events log).
     */
    public function report(EmailCampaign $campaign): JsonResponse
    {
        $sent = (int) $campaign->sent_count;

        $uniqueOpens = EmailEvent::where('campaign_id', $campaign->id)
            ->where('type', 'open')->whereNotNull('lead_id')
            ->distinct('lead_id')->count('lead_id');

        $uniqueClicks = EmailEvent::where('campaign_id', $campaign->id)
            ->where('type', 'click')->whereNotNull('lead_id')
            ->distinct('lead_id')->count('lead_id');

        $links = EmailEvent::where('campaign_id', $campaign->id)
            ->where('type', 'click')->whereNotNull('url')
            ->selectRaw('url, COUNT(*) as clicks, COUNT(DISTINCT lead_id) as unique_clicks')
            ->groupBy('url')->orderByDesc('clicks')->limit(20)->get();

        return response()->json([
            'sent'          => $sent,
            'opens_total'   => (int) $campaign->open_count,
            'opens_unique'  => $uniqueOpens,
            'clicks_total'  => (int) $campaign->click_count,
            'clicks_unique' => $uniqueClicks,
            'open_rate'     => $sent > 0 ? round($uniqueOpens / $sent * 100, 1) : 0,
            'click_rate'    => $sent > 0 ? round($uniqueClicks / $sent * 100, 1) : 0,
            'links'         => $links,
        ]);
    }

    public function stats(): JsonResponse
    {
        return response()->json([
            'total_campaigns' => EmailCampaign::count(),
            'sent_campaigns'  => EmailCampaign::where('status', 'sent')->count(),
            'draft_campaigns' => EmailCampaign::where('status', 'draft')->count(),
            'total_sent'      => (int) EmailCampaign::sum('sent_count'),
            'total_leads'     => Lead::prospects()->whereNotNull('email')->count(),
        ]);
    }

    private function buildWelcomeHtml(string $name): string
    {
        return <<<HTML
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0D0D1F;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
    <div style="text-align:center;margin-bottom:32px;">
      <span style="color:#7B2FFF;font-family:monospace;font-size:1.1rem">&lt;</span>
      <span style="color:#F0F0FF;font-weight:800;font-size:1.2rem">TechGeek</span>
      <span style="color:#7B2FFF;font-family:monospace;font-size:1.1rem">/&gt;</span>
      <span style="color:#0AFF9D;font-family:monospace;font-size:.9rem"> Studio</span>
    </div>
    <div style="background:#13132a;border:1px solid rgba(123,47,255,.3);border-radius:16px;padding:32px;">
      <h2 style="color:#0AFF9D;margin:0 0 16px">Hey {$name}! 👋</h2>
      <p style="color:#C0C0D0;line-height:1.7;margin:0 0 16px">Thanks for reaching out to <strong style="color:#F0F0FF">TechGeekStudio</strong> — India's AI-powered digital marketing studio.</p>
      <p style="color:#C0C0D0;line-height:1.7;margin:0 0 24px">We've received your enquiry and our team will reach out within <strong style="color:#0AFF9D">2 hours</strong> during business hours (10am–7pm IST, Mon–Sat).</p>
      <div style="background:rgba(10,255,157,.08);border:1px solid rgba(10,255,157,.2);border-radius:12px;padding:20px;margin-bottom:24px">
        <p style="color:#0AFF9D;font-weight:700;margin:0 0 12px">What we do best:</p>
        <ul style="color:#C0C0D0;margin:0;padding-left:20px;line-height:2">
          <li>SEO &amp; Google Ads — results in 3–6 months</li>
          <li>Social Media Marketing — 5× engagement growth</li>
          <li>Web Design &amp; Development — 2–4 week delivery</li>
          <li>Custom AI Agents &amp; Automation</li>
        </ul>
      </div>
      <a href="https://techgeekstudio.com/portfolio" style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:600;margin-bottom:24px">View Our Results →</a>
      <p style="color:#8B8BAE;font-size:.85rem;margin:0">Need faster help? <a href="https://wa.me/919354223369" style="color:#25D366">WhatsApp us at +91 93542 23369</a></p>
    </div>
    <p style="text-align:center;color:#8B8BAE;font-size:.8rem;margin-top:24px">© 2026 TechGeekStudio · hello@techgeekstudio.com</p>
  </div>
</body>
</html>
HTML;
    }
}

