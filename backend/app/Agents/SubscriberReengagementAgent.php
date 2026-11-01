<?php

namespace App\Agents;

use App\Http\Controllers\Api\NewsletterController;
use App\Models\EmailCampaign;
use App\Models\EmailEvent;
use App\Models\Lead;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Mail;

/**
 * SubscriberReengagementAgent — AGENT-19
 *
 * Win back or sunset disengaged newsletter subscribers, using the email_events
 * open log as the engagement signal.
 *
 * Phase A (re-engage): a subscriber who is mature enough, has been sent at least
 * `min_campaigns_missed` newsletter campaigns since joining, and has ZERO opens
 * gets one "still want these?" email and a [reengage:<ts>] tag.
 *
 * Phase B (sunset): a subscriber tagged [reengage:] more than `sunset_after_days`
 * ago who STILL has no opens since that tag is unsubscribed (list hygiene, protects
 * sender reputation) and tagged [sunset:<ts>].
 *
 * Config:
 *   auto_send            — false (default): dry-run, only counts who WOULD be
 *                          re-engaged/sunset. true: actually send + sunset.
 *   min_campaigns_missed — sent campaigns since join with no open (default 3)
 *   min_age_days         — minimum subscriber age before re-engaging (default 30)
 *   sunset_after_days    — days after re-engagement before sunsetting (default 21)
 *   max_per_run          — cap per phase per run (default 25)
 */
class SubscriberReengagementAgent extends BaseAgent
{
    protected function key(): string { return 'subscriber_reengagement'; }

    protected function run(): AgentResult
    {
        $autoSend     = (bool) $this->cfg('auto_send', false);
        $minCampaigns = (int)  $this->cfg('min_campaigns_missed', 3);
        $minAgeDays   = (int)  $this->cfg('min_age_days', 30);
        $sunsetDays   = (int)  $this->cfg('sunset_after_days', 21);
        $maxPerRun    = (int)  $this->cfg('max_per_run', 25);

        $reengaged = 0;
        $sunset    = 0;

        // ── Phase A: re-engage disengaged subscribers ────────────────────────
        $candidates = Lead::prospects()->where('source_type', 'newsletter')
            ->whereNull('unsubscribed_at')
            ->where('created_at', '<=', now()->subDays($minAgeDays))
            ->where(fn ($q) => $q->whereNull('notes')->orWhere('notes', 'not like', '%[reengage:%'))
            ->whereNotNull('email')
            ->orderBy('id')
            ->limit($maxPerRun * 5)
            ->get();

        foreach ($candidates as $sub) {
            if ($reengaged >= $maxPerRun) break;

            $campaignsSent = EmailCampaign::whereIn('segment', ['newsletter', 'all'])
                ->where('status', 'sent')
                ->where('sent_at', '>=', $sub->created_at)
                ->count();
            if ($campaignsSent < $minCampaigns) continue;

            if (EmailEvent::where('lead_id', $sub->id)->where('type', 'open')->exists()) {
                continue; // already engaged
            }

            if ($autoSend) {
                try {
                    if (\App\Support\LeadContactDelivery::blocked($sub, 'reengage')) continue;
                    if (! $this->sendReengagement($sub)) continue;
                } catch (\Throwable $e) {
                    continue; // skip on send failure; retry next run
                }
                \App\Support\LeadContactDelivery::submitted($sub, 'reengage');
            }
            $reengaged++;
        }

        // ── Phase B: sunset still-cold subscribers ───────────────────────────
        $stale = Lead::prospects()->where('source_type', 'newsletter')
            ->whereNull('unsubscribed_at')
            ->where('notes', 'like', '%[reengage:%')
            ->where('notes', 'not like', '%[sunset:%')
            ->whereNotNull('email')
            ->orderBy('id')
            ->limit($maxPerRun * 5)
            ->get();

        foreach ($stale as $sub) {
            if ($sunset >= $maxPerRun) break;

            if (!preg_match('/\[reengage:([^\]]+)\]/', (string) $sub->notes, $m)) continue;
            try {
                $reengagedAt = Carbon::parse(trim($m[1]));
            } catch (\Throwable $e) {
                continue;
            }
            if ($reengagedAt->gt(now()->subDays($sunsetDays))) continue; // not old enough yet

            // Opened any campaign since the re-engagement nudge? Then they're back.
            $cameBack = EmailEvent::where('lead_id', $sub->id)
                ->where('type', 'open')
                ->where('created_at', '>=', $reengagedAt)
                ->exists();
            if ($cameBack) continue;

            if ($autoSend) {
                $sub->update([
                    'unsubscribed_at' => now(),
                    'notes'           => trim(($sub->notes ?? '') . ' [sunset:' . now()->toDateTimeString() . ']'),
                ]);
            }
            $sunset++;
        }

        $mode    = $autoSend ? 'live' : 'dry-run';
        $summary = "Re-engagement ({$mode}): {$reengaged} win-back, {$sunset} sunset.";
        $this->success($summary, ['reengaged' => $reengaged, 'sunset' => $sunset, 'mode' => $mode]);

        return AgentResult::success($summary, ['reengaged' => $reengaged, 'sunset' => $sunset]);
    }

    private function sendReengagement(Lead $sub): bool
    {
        $name  = explode(' ', trim((string) $sub->name))[0] ?: 'there';
        $name  = $name === 'Subscriber' ? 'there' : $name;
        $unsub = NewsletterController::unsubscribeUrl($sub->email);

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
    <h2 style="color:#0AFF9D;margin:0 0 14px;font-size:1.3rem">Still want our growth tips, {$name}? 👀</h2>
    <p style="margin:0 0 16px">We noticed you haven't opened our last few emails — no hard feelings! We'd rather send to people who find them useful than clutter your inbox.</p>
    <p style="margin:0 0 22px">If you still want practical AI marketing, SEO &amp; PPC tactics every week, just click below and we'll keep them coming:</p>
    <div style="margin-bottom:22px">
      <a href="https://techgeekstudio.com/blog" style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:12px 26px;border-radius:8px;font-weight:700;font-size:.92rem">Yes, keep me subscribed →</a>
    </div>
    <p style="margin:0;color:#8888AA;font-size:.85rem">No action needed if you'd rather not — we'll quietly stop emailing so we don't crowd your inbox.</p>
  </div>
  <p style="text-align:center;color:#666;font-size:.74rem;margin-top:16px;line-height:1.7">
    TechGeekStudio · <a href="https://techgeekstudio.com" style="color:#0AFF9D;text-decoration:none">techgeekstudio.com</a><br>
    <a href="{$unsub}" style="color:#8888AA;text-decoration:underline">Unsubscribe now</a>
  </p>
</div></body></html>
HTML;

        return Mail::html($html, function ($mail) use ($sub) {
            \App\Support\LeadContactDelivery::headers($mail, $sub, 'reengage');
            $mail->to($sub->email, $sub->name)
                 ->subject('Still want our growth tips? 👀')
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
        }) !== null;
    }
}

