<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * NewsletterController
 *
 * Public newsletter subscription + compliant one-click unsubscribe.
 * Subscribers are stored as Leads with source_type='newsletter' so they reuse
 * the existing campaign pipeline (EmailAutomationController + ProcessEmailCampaigns),
 * which already segments off the leads table.
 *
 * Fail-safe by design: a welcome-email or tracking failure never fails the
 * subscription itself, and unsubscribe always returns a friendly page.
 */
class NewsletterController extends Controller
{
    /** Public API base used to build absolute unsubscribe links inside emails. */
    private const API_BASE = 'https://techgeekstudio.com/api';

    /**
     * POST /api/subscribe — newsletter opt-in.
     * Idempotent: re-subscribing an existing address is a no-op success, and a
     * previously-unsubscribed address is re-activated.
     */
    public function subscribe(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email|max:255',
            'name'  => 'nullable|string|max:255',
        ]);

        $email = strtolower(trim($data['email']));
        $name  = isset($data['name']) ? strip_tags(trim($data['name'])) : null;

        $existing = Lead::where('email', $email)->first();

        if ($existing) {
            $wasUnsubscribed = !is_null($existing->unsubscribed_at);
            if ($wasUnsubscribed) {
                $existing->update(['unsubscribed_at' => null]);
            }
            // Don't resend the welcome on every repeat submit (avoids inbox spam),
            // but always answer success so the UI stays friendly.
            return response()->json([
                'message' => $wasUnsubscribed
                    ? 'Welcome back — you are subscribed again!'
                    : 'You are already subscribed. Thanks!',
                'status'  => 'subscribed',
            ], 200);
        }

        $referer = filter_var($request->header('Referer', ''), FILTER_SANITIZE_URL) ?: '';

        $lead = Lead::create([
            'name'        => $name ?: 'Subscriber',
            'email'       => $email,
            'source_type' => 'newsletter',
            'source_page' => substr($referer, 0, 500),
            'status'      => 'new',
            'notes'       => '[newsletter-signup:' . now()->toDateTimeString() . ']',
        ]);

        // Fail-safe welcome email — a send failure must not fail the subscription.
        try {
            $this->sendWelcome($lead);
        } catch (\Throwable $e) {
            Log::error('[Newsletter] Welcome email failed', ['email' => $email, 'error' => $e->getMessage()]);
        }

        // Server-side Meta Subscribe; newsletter opt-in alone is not ad consent.
        $meta = \App\Support\MetaMeasurement::fromRequest($request);
        try {
            if ($meta !== []) {
                app(\App\Services\MetaCapiService::class)->track('Subscribe', [
                    'email'      => $email,
                    'ip'         => $request->ip(),
                    'user_agent' => $request->userAgent(),
                    'event_id'   => 'tgs-subscribe-' . $lead->id,
                ] + $meta);
            }
        } catch (\Throwable $e) {
            Log::warning('[Newsletter] Meta CAPI subscribe failed', ['error' => $e->getMessage()]);
        }

        return response()->json([
            'message' => 'You are subscribed! Check your inbox to confirm.',
            'status'  => 'subscribed',
        ], 201);
    }

    /**
     * GET /api/unsubscribe?email=&token= — public one-click unsubscribe.
     * The token is an HMAC of the email so the link can't be forged and the
     * endpoint can't be used to enumerate or unsubscribe arbitrary addresses.
     * Always renders a friendly HTML page (works without JavaScript).
     */
    public function unsubscribe(Request $request)
    {
        $email = strtolower(trim((string) $request->query('email', '')));
        $token = (string) $request->query('token', '');

        $valid = $email !== '' && hash_equals(self::token($email), $token);

        $status = $valid ? 200 : 400;
        if ($valid) {
            try {
                Lead::where('email', $email)
                    ->whereNull('unsubscribed_at')
                    ->update(['unsubscribed_at' => now()]);
            } catch (\Throwable $e) {
                $status = 503;
                Log::error('[Newsletter] Unsubscribe write failed', ['exception_type' => $e::class]);
            }
        }

        return response($this->resultPage($status), $status)
            ->header('Cache-Control', 'no-store')
            ->header('Content-Type', 'text/html; charset=utf-8');
    }

    /** Stable, non-guessable per-email unsubscribe token. */
    public static function token(string $email): string
    {
        return hash_hmac('sha256', strtolower(trim($email)), (string) config('app.key'));
    }

    /** Absolute one-click unsubscribe URL for a given email — used in email footers. */
    public static function unsubscribeUrl(string $email): string
    {
        return self::API_BASE . '/unsubscribe?email=' . urlencode($email) . '&token=' . self::token($email);
    }

    // ─── Dashboard (auth-protected) ──────────────────────────────────────────

    /** Dashboard: paginated newsletter subscribers, with search + status filter. */
    public function dashboardIndex(Request $request): JsonResponse
    {
        $q = Lead::where('source_type', 'newsletter');

        $status = $request->query('status');
        if ($status === 'active') {
            $q->whereNull('unsubscribed_at');
        } elseif ($status === 'unsubscribed') {
            $q->whereNotNull('unsubscribed_at');
        }

        if ($s = $request->query('search')) {
            $q->where(function ($w) use ($s) {
                $w->where('email', 'like', "%{$s}%")->orWhere('name', 'like', "%{$s}%");
            });
        }

        $limit = min((int) $request->get('limit', 100), 500);
        return response()->json(
            $q->latest()->paginate($limit, ['id', 'name', 'email', 'source_page', 'unsubscribed_at', 'created_at'])
        );
    }

    /** Dashboard: subscriber counts. */
    public function dashboardStats(): JsonResponse
    {
        $base  = Lead::where('source_type', 'newsletter');
        $total = (clone $base)->count();
        $unsub = (clone $base)->whereNotNull('unsubscribed_at')->count();
        $week  = (clone $base)->where('created_at', '>=', now()->startOfWeek())->count();

        return response()->json([
            'total'        => $total,
            'active'       => $total - $unsub,
            'unsubscribed' => $unsub,
            'this_week'    => $week,
        ]);
    }

    /** Dashboard: admin marks a subscriber as unsubscribed. */
    public function adminUnsubscribe(Lead $lead): JsonResponse
    {
        if ($lead->source_type !== 'newsletter') {
            return response()->json(['message' => 'Not a newsletter subscriber'], 422);
        }
        if (is_null($lead->unsubscribed_at)) {
            $lead->update(['unsubscribed_at' => now()]);
        }
        return response()->json(['message' => 'Subscriber unsubscribed', 'id' => $lead->id]);
    }

    /** Dashboard: export subscribers as CSV. */
    public function export(): \Symfony\Component\HttpFoundation\StreamedResponse
    {
        $headers = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="subscribers-' . now()->format('Y-m-d') . '.csv"',
        ];

        return response()->stream(function () {
            $fp = fopen('php://output', 'w');
            fputcsv($fp, ['ID', 'Name', 'Email', 'Status', 'Subscribed At', 'Source']);

            Lead::where('source_type', 'newsletter')
                ->latest('id')
                ->limit(50000)
                ->cursor()
                ->each(function (Lead $l) use ($fp) {
                    fputcsv($fp, [
                        $l->id,
                        $this->csvSafe($l->name),
                        $this->csvSafe($l->email),
                        $l->unsubscribed_at ? 'unsubscribed' : 'active',
                        $l->created_at?->format('Y-m-d H:i'),
                        $this->csvSafe($l->source_page),
                    ]);
                });

            fclose($fp);
        }, 200, $headers);
    }

    /** Escape values that could trigger formula injection in spreadsheet apps. */
    private function csvSafe(?string $value): string
    {
        if ($value === null || $value === '') return '';
        if (in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'" . $value;
        }
        return $value;
    }

    private function sendWelcome(Lead $lead): void
    {
        $name  = explode(' ', trim((string) $lead->name))[0] ?: 'there';
        $name  = $name === 'Subscriber' ? 'there' : $name;
        $unsub = self::unsubscribeUrl($lead->email);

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
    <h2 style="color:#0AFF9D;margin:0 0 14px;font-size:1.3rem">You're in, {$name}! 🎉</h2>
    <p style="margin:0 0 16px">Thanks for subscribing to the <strong style="color:#F0F0FF">TechGeekStudio</strong> growth digest. Every Friday you'll get one short, no-fluff email with:</p>
    <ul style="margin:0 0 18px;padding-left:20px;line-height:2">
      <li>🤖 AI marketing tactics that actually work</li>
      <li>📊 SEO &amp; PPC case studies with real numbers</li>
      <li>🎯 Growth frameworks you can implement today</li>
    </ul>
    <p style="margin:0 0 22px">First issue lands this Friday. To make sure it doesn't go to spam, add <strong style="color:#0AFF9D">hello@techgeekstudio.com</strong> to your contacts.</p>
    <div>
      <a href="https://techgeekstudio.com/blog" style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:700;font-size:.9rem">Read the latest insights →</a>
    </div>
  </div>
  <p style="text-align:center;color:#666;font-size:.74rem;margin-top:16px;line-height:1.7">
    TechGeekStudio · <a href="https://techgeekstudio.com" style="color:#0AFF9D;text-decoration:none">techgeekstudio.com</a><br>
    You're receiving this because you subscribed at techgeekstudio.com.<br>
    <a href="{$unsub}" style="color:#8888AA;text-decoration:underline">Unsubscribe in one click</a>
  </p>
</div></body></html>
HTML;

        Mail::html($html, function ($mail) use ($lead) {
            $mail->to($lead->email, $lead->name)
                 ->subject("You're in 🎉 — Weekly growth insights from TechGeekStudio")
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
        });
    }

    /** Minimal branded confirmation page shown after clicking an unsubscribe link. */
    private function resultPage(int $status): string
    {
        [$title, $body, $color] = match ($status) {
            200 => ['You have been unsubscribed', "You won't receive any more newsletter or follow-up emails from us. Changed your mind? You can re-subscribe any time at techgeekstudio.com.", '#0AFF9D'],
            503 => ['Unsubscribe could not be saved', 'Please try this link again later. You can also reply to the original email and ask our team to remove you.', '#FF3CAC'],
            default => ['Invalid unsubscribe link', 'This unsubscribe link is invalid or has expired. If you keep receiving emails, reply to any of them and we will remove you manually.', '#FF3CAC'],
        };

        return <<<HTML
<!DOCTYPE html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<title>{$title} · TechGeekStudio</title></head>
<body style="margin:0;background:#0D0D1F;font-family:'Segoe UI',Arial,sans-serif;color:#C0C0DC;display:flex;min-height:100vh;align-items:center;justify-content:center;">
  <div style="max-width:480px;text-align:center;padding:40px 24px;">
    <div style="margin-bottom:20px;">
      <span style="color:#7B2FFF;font-family:monospace">&lt;</span>
      <span style="color:#F0F0FF;font-weight:800">TechGeek</span>
      <span style="color:#7B2FFF;font-family:monospace">/&gt;</span>
      <span style="color:#0AFF9D;font-family:monospace;font-size:.85rem"> Studio</span>
    </div>
    <h1 style="color:{$color};font-size:1.5rem;margin:0 0 12px">{$title}</h1>
    <p style="line-height:1.7;font-size:.95rem;margin:0 0 24px">{$body}</p>
    <a href="https://techgeekstudio.com" style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:11px 24px;border-radius:8px;font-weight:700;font-size:.9rem">Back to TechGeekStudio →</a>
  </div>
</body></html>
HTML;
    }
}
