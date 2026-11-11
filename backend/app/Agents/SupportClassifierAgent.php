<?php

namespace App\Agents;

use App\Models\ChatbotConversation;
use App\Models\Lead;
use App\Services\AiProviderService;
use Illuminate\Support\Facades\Mail;

/**
 * SupportClassifierAgent — AGENT-12
 *
 * Runs every 30 minutes. Reviews recent chatbot conversations and form
 * submissions, classifies intent (billing/technical/strategy/general/sales),
 * assigns urgency (critical/high/normal/low), and routes to the right person.
 *
 * Config keys:
 *   route_billing    — email for billing queries (default: internal)
 *   route_technical  — email for technical queries (default: internal)
 *   route_strategy   — email for strategy queries (default: internal)
 *   route_default    — fallback routing email
 *   alert_critical   — immediately alert on critical queries (default: true)
 *   max_per_run      — max conversations to process (default: 30)
 */
class SupportClassifierAgent extends BaseAgent
{
    protected function key(): string { return 'support_classifier'; }

    private const INTENT_KEYWORDS = [
        'billing'   => ['invoice', 'payment', 'charge', 'refund', 'bill', 'overdue', 'receipt', 'fee', 'cost'],
        'technical' => ['error', 'broken', 'not working', 'bug', 'down', 'access', 'login', 'password', 'api'],
        'strategy'  => ['strategy', 'plan', 'recommend', 'suggest', 'how to', 'best way', 'advice', 'audit'],
        'sales'     => ['pricing', 'quote', 'proposal', 'how much', 'package', 'service', 'start', 'get started'],
        'complaint' => ['unhappy', 'disappointed', 'frustrated', 'problem', 'issue', 'wrong', 'bad', 'worst'],
    ];

    private const URGENCY_KEYWORDS = [
        'critical' => ['urgent', 'asap', 'immediately', 'down', 'broken', 'emergency', 'critical'],
        'high'     => ['today', 'quickly', 'soon', 'important', 'help', 'issue', 'problem'],
    ];

    protected function run(): AgentResult
    {
        $routeBilling   = $this->cfg('route_billing',  config('mail.from.address', 'hello@techgeekstudio.com'));
        $routeTechnical = $this->cfg('route_technical', config('mail.from.address', 'hello@techgeekstudio.com'));
        $routeStrategy  = $this->cfg('route_strategy',  config('mail.from.address', 'hello@techgeekstudio.com'));
        $routeDefault   = $this->cfg('route_default',   config('mail.from.address', 'hello@techgeekstudio.com'));
        $alertCritical  = (bool) $this->cfg('alert_critical', true);
        $maxPerRun      = (int)  $this->cfg('max_per_run', 30);

        $ai              = app(AiProviderService::class);
        $classified      = $critical = $escalated = 0;

        // 1. Process recent chatbot conversations (last 45 min — with 30-min runs each conv is seen ≤ 2×)
        //    We deliberately avoid metadata storage since the column doesn't exist; dedup by time-window.
        $conversations = ChatbotConversation::where('last_message_at', '>=', now()->subMinutes(45))
            ->orderByDesc('last_message_at')
            ->limit($maxPerRun)
            ->get();

        foreach ($conversations as $conv) {
            try {
                $messages = is_array($conv->messages) ? $conv->messages : [];
                $userText = collect($messages)
                    ->filter(fn($m) => ($m['role'] ?? '') === 'user')
                    ->pluck('content')
                    ->implode(' ');

                if (strlen(trim($userText)) < 5) continue;

                $intent  = $this->classifyIntent($userText);
                $urgency = $this->assessUrgency($userText);
                $route   = $this->getRoute($intent, $routeBilling, $routeTechnical, $routeStrategy, $routeDefault);

                if ($alertCritical && $urgency === 'critical') {
                    // Try to get a name from lead if captured
                    $visitorName = $conv->lead_id
                        ? (optional(\App\Models\Lead::find($conv->lead_id))->name ?? 'Visitor')
                        : 'Visitor';
                    $this->sendCriticalAlert($route, $visitorName, $userText, $intent);
                    $critical++;
                }

                $classified++;
                $this->info('Conversation classified', [
                    'conv_id' => $conv->id,
                    'intent'  => $intent,
                    'urgency' => $urgency,
                ]);

            } catch (\Throwable $e) {
                $this->warning("Classification failed for conv #{$conv->id}: " . $e->getMessage());
            }
        }

        // 2. Classify recent untagged leads (complaint detection)
        $leads = Lead::prospects()->where('created_at', '>=', now()->subHours(2))
            ->where(function ($q) {
                $q->whereNull('notes')
                  ->orWhere('notes', 'not like', '%[classified%');
            })
            ->whereNotNull('message')
            ->limit(20)
            ->get();

        foreach ($leads as $lead) {
            try {
                $intent  = $this->classifyIntent($lead->message ?? '');
                $urgency = $this->assessUrgency($lead->message ?? '');

                $lead->update([
                    'notes' => trim(($lead->notes ?? '') .
                        " [classified:{$intent}:{$urgency}:" . now()->toDateString() . ']'
                    ),
                ]);

                if ($alertCritical && $urgency === 'critical') {
                    $this->sendCriticalAlert($routeDefault, $lead->name, $lead->message, $intent);
                    $critical++;
                }
                $classified++;
            } catch (\Throwable $e) {
                $this->warning("Lead classification failed #{$lead->id}: " . $e->getMessage());
            }
        }

        $summary = "Support classified:{$classified} critical_alerts:{$critical} escalated:{$escalated}";
        return $classified > 0
            ? AgentResult::success($summary, compact('classified', 'critical', 'escalated'))
            : AgentResult::skipped('no unclassified conversations or leads found');
    }

    private function classifyIntent(string $text): string
    {
        $lower = strtolower($text);
        foreach (self::INTENT_KEYWORDS as $intent => $keywords) {
            foreach ($keywords as $kw) {
                if (preg_match('/\b' . preg_quote($kw, '/') . '\b/u', $lower) === 1) return $intent;
            }
        }
        return 'general';
    }

    private function assessUrgency(string $text): string
    {
        $lower = strtolower($text);
        foreach (self::URGENCY_KEYWORDS as $level => $keywords) {
            foreach ($keywords as $kw) {
                if (preg_match('/\b' . preg_quote($kw, '/') . '\b/u', $lower) === 1) return $level;
            }
        }
        return 'normal';
    }

    private function getRoute(string $intent, string $billing, string $technical, string $strategy, string $default): string
    {
        return match ($intent) {
            'billing'   => $billing,
            'technical' => $technical,
            'strategy'  => $strategy,
            default     => $default,
        };
    }

    private function sendCriticalAlert(string $email, string $name, string $message, string $intent): void
    {
        $safeMessage = htmlspecialchars(substr($message, 0, 500));
        $html = <<<HTML
<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#1a0000;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:580px;margin:0 auto;padding:32px 16px;">
  <div style="background:#2a0000;border:2px solid #FF3CAC;border-radius:12px;padding:24px;">
    <p style="color:#FF3CAC;font-weight:800;font-size:1.1rem;margin:0 0 12px">🚨 CRITICAL SUPPORT ALERT</p>
    <p style="color:#F0F0FF;margin:0 0 8px"><strong>From:</strong> {$name}</p>
    <p style="color:#F0F0FF;margin:0 0 8px"><strong>Intent:</strong> {$intent}</p>
    <p style="color:#F0F0FF;margin:0 0 14px"><strong>Message:</strong></p>
    <div style="background:#1a0000;border-radius:8px;padding:14px;color:#FFB3B3;font-size:.9rem;line-height:1.65;">
      {$safeMessage}
    </div>
    <div style="margin-top:18px;">
      <a href="https://techgeekstudio.com/dashboard/chatbot"
         style="display:inline-block;background:#FF3CAC;color:#fff;text-decoration:none;padding:10px 20px;border-radius:8px;font-weight:700;font-size:.85rem;">
        Respond Now →
      </a>
    </div>
  </div>
</div></body></html>
HTML;

        Mail::html($html, function ($mail) use ($email, $intent) {
            $mail->to($email)
                 ->subject("🚨 CRITICAL: {$intent} query requires immediate response")
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio Alerts');
        });
    }
}

