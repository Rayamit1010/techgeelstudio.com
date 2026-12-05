<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Services\LeadScoringService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\DB;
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
            'website'          => 'nullable|string|max:500',
            'goal'             => 'nullable|string|max:100',
            'turnstile_token'  => 'nullable|string',
            'quote_currency'    => 'nullable|in:USD,INR',
            'submission_key'   => 'nullable|uuid',
        ] + \App\Support\LeadAttribution::rules());

        // Strip HTML/script tags from free-text fields to prevent stored XSS
        foreach (array_merge(['name', 'company', 'message', 'website', 'goal'], \App\Support\LeadAttribution::FIELDS) as $field) {
            if (isset($data[$field])) {
                $data[$field] = strip_tags($data[$field]);
            }
        }

        // Unrecognised values fall back to 'contact_form', so a surface missing
        // from this list is not rejected — it is silently misattributed.
        $data['source_type'] = in_array($request->input('source_type'), ['contact_form','chatbot','audit_form','free_audit','whatsapp','referral','landing_page','organic','seo_checklist','lead_magnet','ppc_budget_template','website_audit','exit_intent_popup','cta_banner','google_ads_audit','local_seo_audit','website_cost_calculator'])
            ? $request->input('source_type')
            : 'contact_form';
        $submissionKey = $data['submission_key'] ?? null;
        unset($data['submission_key']);
        $submissionFingerprint = null;
        if ($submissionKey !== null) {
            $identityFields = ['name', 'email', 'phone', 'company', 'service_interest', 'budget_range', 'message', 'website', 'goal', 'quote_currency', 'source_type'];
            $identity = [];
            foreach ($identityFields as $field) {
                $identity[$field] = $data[$field] ?? null;
            }
            $submissionFingerprint = hash_hmac('sha256', json_encode($identity, JSON_THROW_ON_ERROR), (string) config('app.key'));
            $accepted = Lead::where('submission_key', $submissionKey)->first();
            if ($accepted !== null) {
                return $this->replayIntakeReceipt($accepted, $submissionFingerprint);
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
                $response = Http::asForm()->connectTimeout(3)->timeout(7)->post('https://challenges.cloudflare.com/turnstile/v0/siteverify', [
                    'secret'   => $turnstileSecret,
                    'response' => $data['turnstile_token'],
                    'remoteip' => $request->ip(),
                ]);
                if (! $response->successful()) {
                    return response()->json(['message' => 'Verification is temporarily unavailable. Please try again.'], 503);
                }
                if (! $response->json('success')) {
                    return response()->json(['message' => 'CAPTCHA verification failed. Please try again.'], 422);
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('Turnstile verification failed', ['error' => $e->getMessage()]);
                return response()->json(['message' => 'Verification is temporarily unavailable. Please try again.'], 503);
            }
        }

        unset($data['turnstile_token']);

        // Sanitize the Referer header — it is client-controlled and stored in the DB
        $referer = $request->header('Referer', '');
        $referer = filter_var($referer, FILTER_SANITIZE_URL) ?: '';
        $data['source_page'] = substr($referer, 0, 500);
        $data['status']      = 'new';

        // Which channel produced this lead. Every lead before 2026-09-14 was
        // stored without one, which made "revenue per channel" unanswerable.
        $data['channel'] = \App\Support\LeadAttribution::channel($data);

        $lead = $submissionKey === null
            ? Lead::create($data)
            : Lead::firstOrCreate(['submission_key' => $submissionKey], $data + ['submission_fingerprint' => $submissionFingerprint]);
        if ($submissionKey !== null && ! $lead->wasRecentlyCreated) {
            return $this->replayIntakeReceipt($lead, $submissionFingerprint);
        }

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

            // A lead is the whole point of the site, so never let it hinge on one
            // mailbox existing. ADMIN_EMAIL is admin@, which may not be a real
            // inbox; the SMTP account (MAIL_USERNAME / MAIL_FROM_ADDRESS)
            // definitely is, since it authenticates the send. CC it as a
            // guaranteed second copy whenever it differs from the primary.
            $mailbox = config('mail.from.address') ?: config('mail.mailers.smtp.username');
            if (! $ccEmail && $mailbox && strcasecmp($mailbox, $adminEmail) !== 0) {
                $ccEmail = $mailbox;
            }
            $service    = $lead->service_interest ? " [{$lead->service_interest}]" : '';
            $subject    = "New Lead: {$lead->name}{$service}";

            $notification = Mail::send(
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
            if ($notification === null) {
                throw new \RuntimeException('Lead notification was not submitted to the mail transport.');
            }
        } catch (\Throwable $e) {
            // Don't fail the request if email fails — the lead is already saved.
            \Illuminate\Support\Facades\Log::error('Lead email failed', ['error' => $e->getMessage()]);

            // ...but don't let it fail SILENTLY either. A bounced notification
            // looks exactly like "no leads" from the outside, so tag the record
            // (same [tag:DATE] convention the agents use) to make it visible in
            // the dashboard instead of only in a log nobody reads.
            try {
                $tag = '[notify-failed:' . now()->toDateString() . '] ' . mb_substr($e->getMessage(), 0, 140);
                $lead->forceFill([
                    'notes' => trim((string) $lead->notes . "\n" . $tag),
                ])->saveQuietly();
            } catch (\Throwable) {
                // never let bookkeeping break the submission
            }
        }

        // Lead-magnet downloaders get an instant welcome email that re-delivers the asset.
        // We tag the lead so the generic LeadNurtureAgent doesn't also send a follow-up;
        // the FollowUpSequencerAgent still runs its D+1..D+30 drip on top of this.
        if (! $lead->is_test && in_array($lead->source_type, ['seo_checklist', 'lead_magnet', 'ppc_budget_template', 'google_ads_audit', 'local_seo_audit', 'website_cost_calculator'], true)) {
            try {
                $this->sendLeadMagnetWelcome($lead);
                $lead->update([
                    'notes' => trim(($lead->notes ?? '') . ' [lead-magnet-welcome:' . now()->toDateTimeString() . ']'),
                ]);
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::error('Lead-magnet welcome email failed', [
                    'lead_id' => $lead->id,
                    'error'   => $e->getMessage(),
                ]);
            }
        }

        // Operator tests exercise CRM and owner mail without inflating ad reporting.
        $meta = \App\Support\MetaMeasurement::fromRequest($request, includeAdIds: true);
        if (! $lead->is_test && $meta !== []) {
            try {
                app(\App\Services\MetaCapiService::class)->track('Lead', [
                    'email'            => $lead->email,
                    'phone'            => $lead->phone,
                    'ip'               => $request->ip(),
                    'user_agent'       => $request->userAgent(),
                    'event_id'         => 'tgs-lead-' . $lead->id,
                    'custom_data'      => ['content_name' => $lead->source_type],
                ] + $meta);
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('Meta CAPI lead failed', [
                    'lead_id' => $lead->id,
                    'error'   => $e->getMessage(),
                ]);
            }
        }

        return response()->json([
            'message'       => 'Thank you! We will reply within 1 business day.',
            'is_test'       => (bool) $lead->is_test,
            'lead_id'       => $lead->id,
            // Lets step 2 of the form add qualification details to THIS lead
            // without an account. See details().
            'details_token' => \App\Support\LeadAttribution::detailsToken($lead),
            'replayed' => false,
        ], 201);
    }

    private function replayIntakeReceipt(Lead $lead, string $fingerprint): JsonResponse
    {
        if (! hash_equals((string) $lead->submission_fingerprint, $fingerprint)) {
            return response()->json(['message' => 'This enquiry reference belongs to a different submission.'], 409);
        }

        return response()->json([
            'message' => 'We already received this enquiry.',
            'is_test' => (bool) $lead->is_test,
            'lead_id' => $lead->id,
            'details_token' => \App\Support\LeadAttribution::detailsToken($lead),
            'replayed' => true,
        ]);
    }

    /**
     * Public: step 2 of the lead form - add qualification details.
     *
     * Step 1 saves the lead immediately, so a visitor who stops at step 2 is
     * still captured. This fills in business, website, goal and budget
     * afterwards. It needs the signed token step 1 returned, only fills empty
     * fields, and expires after a day, so it cannot be used to rewrite
     * someone else's enquiry.
     */
    public function details(Request $request, Lead $lead): JsonResponse
    {
        $data = $request->validate([
            'details_token' => 'required|string',
            'company'       => 'nullable|string|max:255',
            'website'       => 'nullable|string|max:500',
            'goal'          => 'nullable|string|max:100',
            'budget_range'  => 'nullable|string|max:100',
            'message'       => 'nullable|string|max:5000',
        ]);

        if (! \App\Support\LeadAttribution::detailsTokenValid($lead, $data['details_token'])) {
            return response()->json(['message' => 'This form has expired. Please send a new enquiry.'], 403);
        }

        $updates = DB::transaction(function () use ($lead, $data): array {
            $current = Lead::query()->whereKey($lead->id)->lockForUpdate()->firstOrFail();
            $updates = [];
            foreach (['company', 'website', 'goal', 'budget_range', 'message'] as $field) {
                $column = $field === 'message' ? 'customer_notes' : $field;
                $value = trim(strip_tags((string) ($data[$field] ?? '')));
                if ($value !== '' && blank($current->{$column})) {
                    $updates[$column] = $value;
                }
            }
            if ($updates) {
                $current->update($updates);
            }
            return $updates;
        });

        if ($updates) {
            try {
                app(LeadScoringService::class)->scoreAndSave($lead->fresh());
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('Lead rescoring after details failed', ['lead_id' => $lead->id, 'error' => $e->getMessage()]);
            }
        }

        return response()->json(['message' => 'Thanks - that helps us prepare.', 'updated' => array_keys($updates)]);
    }

    /**
     * Instant, on-brand welcome email for lead-magnet downloaders.
     * Re-delivers the asset (in case the on-page download was missed), sets
     * expectations, and offers a soft next step. Static HTML — fast and reliable,
     * no AI call in the request path. Maps the source_type to the right asset.
     */
    private function sendLeadMagnetWelcome(Lead $lead): void
    {
        $name = explode(' ', trim((string) $lead->name))[0] ?: 'there';

        // Asset per lead magnet — extendable as more magnets are added.
        // Per-asset copy. The old single template told PPC calculator users to
        // "download your checklist" and claimed "most sites we review fail
        // 15-20 of these checks", a figure nobody measured.
        $assets = [
            'seo_checklist' => [
                'label'  => 'the 50-Point SEO Audit Checklist',
                'url'    => 'https://techgeekstudio.com/resources/seo-audit-checklist.pdf',
                'button' => 'Download your checklist',
                'intro'  => 'In case your download did not start, here it is again:',
                'body'   => 'Work through it section by section and tick off what you already have. The gaps you find are your roadmap.',
            ],
            'ppc_budget_template' => [
                'label'  => 'your PPC Budget Calculator & Plan',
                'url'    => 'https://techgeekstudio.com/free-ppc-budget-template',
                'button' => 'Open your budget plan',
                'intro'  => 'You can come back to the calculator any time:',
                'body'   => 'Try a couple of budget and cost-per-click scenarios before you commit spend, and check that conversion tracking is in place so you can compare the plan with real results.',
            ],
            'google_ads_audit' => [
                'label'  => 'your Google Ads audit request',
                'url'    => 'https://techgeekstudio.com/free-google-ads-audit',
                'button' => 'Revisit the scorecard',
                'intro'  => 'We have your request and will reply within one business day to arrange read-only access to your account. You never need to share your password. Your scorecard is here if you want another look:',
                'body'   => 'If you can, check that conversion tracking and location targeting are set up before we look. They affect every other number in the account.',
            ],
            'website_cost_calculator' => [
                'label'  => 'your website quote request',
                'url'    => 'https://techgeekstudio.com/tools/website-cost-calculator',
                'button' => 'Revisit the calculator',
                'intro'  => 'We have the scope you sent and will reply within one business day with any questions and a quote. The calculator is here if you want to change anything:',
                'body'   => 'If you have examples of websites you like, or text and photos ready, send them to hello@techgeekstudio.com. They make the quote more accurate.',
            ],
            'local_seo_audit' => [
                'label'  => 'your local SEO review request',
                'url'    => 'https://techgeekstudio.com/free-local-seo-audit',
                'button' => 'Revisit the scorecard',
                'intro'  => 'We have your request and will reply within one business day. We review your Google Business Profile, reviews, listings and website from the outside, so you never need to share a password. Your scorecard is here if you want another look:',
                'body'   => 'Before we look, check that you can log in to your Google Business Profile and that your business name, address and phone number match on your website and main listings.',
            ],
        ];
        $asset = $assets[$lead->source_type] ?? [
            'label'  => 'your free resource',
            'url'    => 'https://techgeekstudio.com/tools',
            'button' => 'See the free tools',
            'intro'  => 'Here is the link again:',
            'body'   => 'Take a look at the other free tools too.',
        ];
        $assetLabel  = $asset['label'];
        $assetUrl    = $asset['url'];
        $assetButton = $asset['button'];
        $assetIntro  = $asset['intro'];
        $assetBody   = $asset['body'];

        $html = <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0D0D1F;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;padding:40px 20px;">
  <div style="text-align:center;margin-bottom:24px;">
    <span style="color:#7B2FFF;font-family:monospace">&lt;</span>
    <span style="color:#F0F0FF;font-weight:800;font-size:1.1rem">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace;font-size:.88rem"> Studio</span>
  </div>
  <div style="background:#13132a;border:1px solid rgba(123,47,255,.25);border-radius:14px;padding:28px;color:#C0C0DC;line-height:1.7;font-size:.94rem;">
    <p style="margin-top:0">Hi {$name},</p>
    <p>Thanks for <strong style="color:#F0F0FF">{$assetLabel}</strong>. {$assetIntro}</p>
    <div style="margin:22px 0;">
      <a href="{$assetUrl}" style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:700;font-size:.9rem">{$assetButton}</a>
    </div>
    <p>{$assetBody}</p>
    <p>Over the next couple of weeks we will share a few genuinely useful tips to help you act on it. And if you would rather we ran the audit for you — free — just hit reply or use the button below.</p>
    <div style="margin-top:22px;padding-top:18px;border-top:1px solid rgba(255,255,255,.06);">
      <a href="https://techgeekstudio.com/free-audit" style="display:inline-block;background:rgba(10,255,157,.12);border:1px solid rgba(10,255,157,.35);color:#0AFF9D;text-decoration:none;padding:11px 22px;border-radius:8px;font-weight:700;font-size:.87rem">Get a free professional audit →</a>
      &nbsp;&nbsp;
      <a href="https://wa.me/919354223369" style="display:inline-block;background:#1B5E20;color:#fff;text-decoration:none;padding:11px 22px;border-radius:8px;font-weight:700;font-size:.87rem">WhatsApp us</a>
    </div>
  </div>
  <p style="text-align:center;color:#444;font-size:.74rem;margin-top:16px">
    TechGeekStudio · <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>
</div></body></html>
HTML;

        Mail::html($html, function ($mail) use ($lead, $assetLabel) {
            $mail->to($lead->email, $lead->name)
                 ->subject('Here is ' . $assetLabel . ' — TechGeekStudio')
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
        });
    }

    /** Dashboard: Aggregated stats for the dashboard overview */
    public function stats(): JsonResponse
    {
        $now = now();
        $byStatus = Lead::prospects()->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

        $total      = array_sum($byStatus);
        $won        = $byStatus['won']        ?? 0;

        $today    = Lead::prospects()->whereDate('created_at', $now->toDateString())->count();
        $thisWeek = Lead::prospects()->whereBetween('created_at', [$now->copy()->startOfWeek(), $now->copy()->endOfWeek()])->count();

        // 7-day trend (date → count)
        $trend = [];
        for ($i = 6; $i >= 0; $i--) {
            $date  = $now->copy()->subDays($i)->toDateString();
            $count = Lead::prospects()->whereDate('created_at', $date)->count();
            $trend[] = ['date' => $date, 'total' => $count];
        }

        $conversionRate = $total > 0 ? round(($won / $total) * 100, 1) : 0;

        $pipeline = [];
        foreach (Lead::STATUSES as $status) {
            $pipeline[$status] = (int) ($byStatus[$status] ?? 0);
        }

        return response()->json([
            'total'           => $total,
            // 'converted' kept as an alias of won for older dashboard builds.
            'by_status'       => $pipeline + ['converted' => $won],
            // Deprecated INR-facing alias. Never add explicit USD amounts to it.
            'revenue_won'     => (float) Lead::prospects()->where('status', 'won')
                ->where(fn ($q) => $q->where('deal_currency', 'INR')->orWhereNull('deal_currency'))->sum('deal_value'),
            'revenue_won_by_currency' => Lead::prospects()->where('status', 'won')->whereNotNull('deal_value')
                ->selectRaw("COALESCE(deal_currency, 'unclassified') as currency, SUM(deal_value) as total")
                ->groupBy('deal_currency')->get(),
            'by_channel'      => Lead::prospects()->selectRaw("COALESCE(channel, 'unknown') as channel, COUNT(*) as leads, SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) as won, SUM(CASE WHEN status = 'won' AND (deal_currency = 'INR' OR deal_currency IS NULL) THEN COALESCE(deal_value, 0) ELSE 0 END) as revenue")
                ->groupBy('channel')->orderByDesc('leads')->get(),
            'today'           => $today,
            'this_week'       => $thisWeek,
            'conversion_rate' => $conversionRate,
            'trend'           => $trend,
        ]);
    }

    /** CRM-side evidence for this exact pilot; no ad spend or delivery is inferred. */
    public function metaPilot(Request $request): JsonResponse
    {
        $window = $request->validate([
            'from' => 'required_with:to|date_format:Y-m-d',
            'to' => 'required_with:from|date_format:Y-m-d|after_or_equal:from',
        ]);
        $to = isset($window['to'])
            ? \Illuminate\Support\Carbon::parse($window['to'], 'UTC')->startOfDay()
            : now('UTC')->startOfDay();
        $from = isset($window['from'])
            ? \Illuminate\Support\Carbon::parse($window['from'], 'UTC')->startOfDay()
            : $to->copy()->subDays(6);
        if ($from->diffInDays($to) > 30) {
            return response()->json(['message' => 'Choose a range of up to 31 calendar days.'], 422);
        }

        $cohort = "CASE WHEN utm_content IN ('proof', 'audit') THEN utm_content ELSE 'unassigned' END";
        $rows = Lead::prospects()
            ->where('source_type', 'contact_form')
            ->where('channel', 'meta_ads')
            ->where('utm_campaign', 'tx_pm_ab')
            ->where('created_at', '>=', $from)
            ->where('created_at', '<', $to->copy()->addDay())
            ->selectRaw("$cohort AS variant, COUNT(*) AS inquiries,
                SUM(CASE WHEN status IN ('qualified', 'meeting_booked', 'proposal_sent', 'negotiation', 'won') THEN 1 ELSE 0 END) AS qualified_or_later,
                SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) AS won")
            ->groupByRaw($cohort)
            ->get()->keyBy('variant');

        return response()->json([
            'campaign' => 'tx_pm_ab',
            'timezone' => 'UTC',
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'variants' => array_map(static fn ($variant) => [
                'variant' => $variant,
                'inquiries' => (int) ($rows[$variant]->inquiries ?? 0),
                'qualified_or_later' => (int) ($rows[$variant]->qualified_or_later ?? 0),
                'won' => (int) ($rows[$variant]->won ?? 0),
            ], ['proof', 'audit', 'unassigned']),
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

        $limit = max(1, min((int) $request->get('limit', 50), 200));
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
            'is_test'     => 'sometimes|boolean',
            'status'      => 'sometimes|in:' . implode(',', Lead::STATUSES) . ',converted',
            'deal_value'  => 'sometimes|nullable|numeric|min:0|max:9999999999.99',
            'deal_currency' => 'sometimes|nullable|in:USD,INR',
            'notes'       => 'sometimes|nullable|string',
            'priority'    => 'sometimes|in:urgent,high,normal,low',
            'follow_up_at'=> 'sometimes|nullable|date',
            'assigned_to' => 'sometimes|nullable|string|max:255',
        ]);

        // 'converted' was the old name for a won deal; accept it from any
        // client still sending it.
        if (($data['status'] ?? null) === 'converted') {
            $data['status'] = 'won';
        }

        if (($data['status'] ?? null) === 'won' && ! $lead->won_at) {
            $data['won_at'] = now();
        }

        $lead = DB::transaction(function () use ($lead, $data): Lead {
            $current = Lead::query()->whereKey($lead->id)->lockForUpdate()->firstOrFail();
            $current->fill($data);
            if (array_key_exists('deal_value', $data) && $current->deal_value === null) {
                $current->deal_currency = null;
            }
            if ($current->isDirty('status')) {
                // Refresh score but preserve any operator-selected priority.
                $current->score = app(LeadScoringService::class)->score($current);
            }
            $current->save();
            return $current;
        });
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
            fputcsv($fp, ['ID', 'Name', 'Email', 'Phone', 'Company', 'Service', 'Budget', 'Status', 'Date', 'Channel', 'Campaign', 'Variant', 'Notification issue']);

            Lead::prospects()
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
                    $this->csvSafe($lead->channel),
                    $this->csvSafe($lead->utm_campaign),
                    $this->csvSafe($lead->utm_content),
                    str_contains((string) $lead->notes, '[notify-failed:') ? 'yes' : 'no',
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

