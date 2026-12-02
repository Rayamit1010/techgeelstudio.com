<?php

namespace App\Agents;

use App\Models\Blog;
use App\Models\EmailCampaign;
use App\Models\Lead;
use App\Services\AiProviderService;

/**
 * NewsletterComposerAgent — AGENT-07
 *
 * Runs weekly (Monday mornings). Composes an AI-written newsletter from the
 * latest published blog posts and creates an EmailCampaign targeting the
 * 'newsletter' segment. The hardened ProcessEmailCampaigns cron then handles
 * batched, unsubscribe-aware delivery (replacing the {{unsubscribe}} token per
 * recipient) — a single sending path for all outbound email.
 *
 * Config keys:
 *   auto_send         — true: queue for immediate send to subscribers.
 *                       false (default): create a draft in the dashboard for
 *                       one-click human review & send.
 *   blogs_to_feature  — number of blogs to include (default: 3)
 *   newsletter_name   — newsletter title for branding (default: "Growth Dispatch")
 */
class NewsletterComposerAgent extends BaseAgent
{
    protected function key(): string { return 'newsletter_composer'; }

    protected function run(): AgentResult
    {
        $autoSend       = (bool) $this->cfg('auto_send', false);
        $blogsToFeature = (int)  $this->cfg('blogs_to_feature', 3);
        $newsletterName = $this->cfg('newsletter_name', 'Growth Dispatch');

        // Only run on Mondays (or if manually triggered — execute() bypass handles that)
        if (now()->dayOfWeek !== 1) {
            return AgentResult::skipped('newsletter runs on Mondays only');
        }

        // Check if already ran this week
        if ($this->record->last_run_at &&
            $this->record->last_run_at->weekOfYear === now()->weekOfYear &&
            $this->record->last_run_at->year === now()->year &&
            $this->record->last_status === 'success') {
            return AgentResult::skipped('newsletter already sent this week');
        }

        $blogs = Blog::where('status', 'published')
            ->where('published_at', '>=', now()->subDays(14))
            ->orderByDesc('published_at')
            ->limit($blogsToFeature)
            ->select(['id', 'title', 'slug', 'excerpt', 'target_keyword', 'published_at', 'reading_time'])
            ->get();

        if ($blogs->isEmpty()) {
            return AgentResult::skipped('no recent blogs found for newsletter');
        }

        $ai   = app(AiProviderService::class);
        $html = $this->composeNewsletter($ai, $blogs, $newsletterName);
        $week = now()->format('d M Y');

        // How many opted-in subscribers will this reach?
        $subscriberCount = Lead::prospects()->where('source_type', 'newsletter')
            ->whereNull('unsubscribed_at')
            ->whereNotNull('email')
            ->count();

        // Compose into an EmailCampaign and let ProcessEmailCampaigns deliver it
        // (batched, throttled, unsubscribe-aware, {{unsubscribe}} token replaced
        // per recipient). Never auto-queue an empty send — fall back to a draft.
        $willQueue = $autoSend && $subscriberCount > 0;

        $campaign = EmailCampaign::create([
            'name'       => "{$newsletterName} — Week of {$week}",
            'subject'    => "{$newsletterName} — Week of {$week}",
            'html_body'  => $html,
            'segment'    => 'newsletter',
            'status'     => $willQueue ? 'queued' : 'draft',
            'sent_count' => 0,
        ]);

        if ($willQueue) {
            $this->success('Newsletter queued for subscribers', [
                'campaign_id' => $campaign->id,
                'subscribers' => $subscriberCount,
                'blogs'       => $blogs->count(),
            ]);
            return AgentResult::success(
                "Newsletter queued (#{$campaign->id}) to ~{$subscriberCount} subscriber(s), featuring {$blogs->count()} articles",
                ['campaign_id' => $campaign->id, 'subscribers' => $subscriberCount, 'mode' => 'queued']
            );
        }

        $reason = $subscriberCount === 0 ? 'no subscribers yet' : 'auto_send=false';
        $this->success('Newsletter draft created', [
            'campaign_id' => $campaign->id,
            'subscribers' => $subscriberCount,
            'blogs'       => $blogs->count(),
            'blog_titles' => $blogs->pluck('title')->toArray(),
        ]);

        return AgentResult::success(
            "Newsletter draft #{$campaign->id} created ({$reason}) — review & send from the dashboard. "
            . "{$blogs->count()} articles, ~{$subscriberCount} subscriber(s)",
            ['campaign_id' => $campaign->id, 'mode' => 'draft']
        );
    }

    private function composeNewsletter(AiProviderService $ai, $blogs, string $name): string
    {
        // Build blog summary context for AI
        $blogContext = '';
        foreach ($blogs as $b) {
            $date         = $b->published_at?->format('d M Y') ?? 'Recent';
            $readingTime  = $b->reading_time ?? '5';
            $blogContext .= "- \"{$b->title}\" ({$date}, {$readingTime} min read): {$b->excerpt}\n";
        }

        // AI-written intro and key insight
        $introPrompt = <<<PROMPT
Write a brief, engaging newsletter intro (3–4 sentences) for TechGeekStudio's "{$name}" newsletter.
This edition features these articles:
{$blogContext}

Tone: Smart, forward-looking, like a knowledgeable friend. Mention the theme connecting these articles.
Include one compelling stat or insight relevant to digital marketing / AI in 2026.
Output plain text only (no HTML, no markdown).
PROMPT;

        $intro = '';
        try {
            $intro = $ai->generate($introPrompt, 'You are a sharp content strategist writing newsletter intros.', 200);
        } catch (\Throwable) {
            $intro = "This week we're sharing practical insights to help your business grow with AI and digital marketing.";
        }

        // Build blog cards HTML
        $blogCards = '';
        foreach ($blogs as $b) {
            $title    = htmlspecialchars($b->title);
            $excerpt  = htmlspecialchars($b->excerpt ?? '');
            $slug     = $b->slug;
            $date     = $b->published_at?->format('d M Y') ?? '';
            $rt       = $b->reading_time ?? '5';
            $kw       = $b->target_keyword ? '<span style="background:rgba(123,47,255,.2);color:#7B2FFF;padding:2px 8px;border-radius:4px;font-size:.72rem;">' . htmlspecialchars($b->target_keyword) . '</span>' : '';

            $blogCards .= <<<CARD
<div style="background:#0D0D25;border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:20px;margin-bottom:14px;">
  {$kw}
  <h3 style="color:#F0F0FF;font-size:1rem;font-weight:700;margin:10px 0 8px;line-height:1.4">{$title}</h3>
  <p style="color:#8888AA;font-size:.85rem;line-height:1.6;margin:0 0 12px">{$excerpt}</p>
  <div style="display:flex;justify-content:space-between;align-items:center;">
    <span style="color:#555;font-size:.75rem">{$date} · {$rt} min read</span>
    <a href="https://techgeekstudio.com/blog/{$slug}"
       style="color:#0AFF9D;text-decoration:none;font-size:.82rem;font-weight:600">Read more →</a>
  </div>
</div>
CARD;
        }

        $week = now()->format('d M Y');

        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#07071A;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:620px;margin:0 auto;padding:40px 16px;">

  <!-- Header -->
  <div style="text-align:center;margin-bottom:28px;">
    <div style="background:linear-gradient(135deg,rgba(123,47,255,.15),rgba(10,255,157,.08));border:1px solid rgba(123,47,255,.3);border-radius:12px;padding:14px 24px;display:inline-block;">
      <p style="color:#0AFF9D;font-weight:700;font-size:.78rem;letter-spacing:.1em;text-transform:uppercase;margin:0">TechGeekStudio</p>
      <p style="color:#F0F0FF;font-weight:800;font-size:1.5rem;margin:4px 0 2px">{$name}</p>
      <p style="color:#8888AA;font-size:.78rem;margin:0">Week of {$week}</p>
    </div>
  </div>

  <!-- Intro -->
  <div style="background:#13132a;border-radius:12px;padding:22px;margin-bottom:22px;">
    <p style="color:#D0D0E8;line-height:1.75;font-size:.93rem;margin:0">{$intro}</p>
  </div>

  <!-- Blog Articles -->
  <p style="color:#7B2FFF;font-weight:700;font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 14px">This Week's Insights</p>
  {$blogCards}

  <!-- CTA Section -->
  <div style="background:linear-gradient(135deg,rgba(123,47,255,.2),rgba(255,60,172,.1));border:1px solid rgba(123,47,255,.3);border-radius:12px;padding:22px;text-align:center;margin-top:22px;">
    <p style="color:#F0F0FF;font-weight:700;font-size:.98rem;margin:0 0 6px">Want results like these for your business?</p>
    <p style="color:#8888AA;font-size:.83rem;margin:0 0 14px">Book a free strategy audit — no commitment required.</p>
    <a href="https://techgeekstudio.com/free-audit"
       style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:700;font-size:.88rem;">
      Get Your Free Audit →
    </a>
  </div>

  <!-- Footer -->
  <div style="text-align:center;margin-top:22px;">
    <p style="color:#444;font-size:.73rem;">
      TechGeekStudio · Delhi, India ·
      <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a><br>
      <a href="{{unsubscribe}}" style="color:#444">Unsubscribe</a> ·
      <a href="https://techgeekstudio.com/blog" style="color:#444">All Articles</a>
    </p>
  </div>

</div></body></html>
HTML;
    }
}

