<?php

namespace App\Agents;

use App\Models\Invoice;
use App\Services\AiProviderService;
use App\Services\WhatsappService;
use Illuminate\Support\Facades\Mail;

/**
 * ClientHealthAgent — AGENT-11
 *
 * Runs daily. Scores every active client on 6 health dimensions,
 * classifies them as Healthy / At-Risk / Churning, and:
 * - Alerts the internal team about at-risk clients
 * - Triggers automated re-engagement for clients going quiet
 * - Stores health score in invoice notes for tracking
 *
 * Health dimensions (each 0–10):
 *   1. Payment speed    — how quickly they pay invoices
 *   2. Payment history  — proportion of paid vs overdue
 *   3. Recency          — days since last invoice / activity
 *   4. Volume           — revenue volume relative to avg
 *   5. Engagement       — WhatsApp/email responsiveness (inferred from notes)
 *   6. Longevity        — months as a client
 *
 * Config keys:
 *   healthy_threshold  — composite score above which = healthy (default: 70)
 *   atrisk_threshold   — above this = at-risk, below = churning (default: 40)
 *   alert_email        — internal alert recipient (default: from mail config)
 *   auto_reengage      — send re-engagement email to at-risk clients (default: true)
 */
class ClientHealthAgent extends BaseAgent
{
    protected function key(): string { return 'client_health'; }

    protected function run(): AgentResult
    {
        $healthyThreshold = (int)  $this->cfg('healthy_threshold', 70);
        $atRiskThreshold  = (int)  $this->cfg('atrisk_threshold', 40);
        $alertEmail       = $this->cfg('alert_email', config('mail.from.address', 'hello@techgeekstudio.com'));
        $autoReengage     = (bool) $this->cfg('auto_reengage', true);

        // Build client list from invoice history
        $clients = Invoice::whereNotNull('client_email')
            ->selectRaw('
                client_name, client_email, client_phone, client_company,
                COUNT(*) as invoice_count,
                SUM(CASE WHEN status = "paid" THEN total ELSE 0 END) as total_paid,
                SUM(CASE WHEN status IN ("sent","overdue") THEN total ELSE 0 END) as total_outstanding,
                MAX(paid_at) as last_paid_at,
                MIN(created_at) as first_invoice_at,
                AVG(CASE WHEN status = "paid" AND sent_at IS NOT NULL
                    THEN DATEDIFF(paid_at, sent_at) ELSE NULL END) as avg_payment_days
            ')
            ->groupBy('client_name', 'client_email', 'client_phone', 'client_company')
            ->havingRaw('COUNT(*) >= 1')
            ->get();

        if ($clients->isEmpty()) {
            return AgentResult::skipped('no clients found for health scoring');
        }

        $ai        = app(AiProviderService::class);
        $healthy   = $atRisk = $churning = 0;
        $atRiskList = [];

        // Average revenue across all clients for relative scoring
        $avgRevenue = $clients->avg('total_paid') ?: 1;

        foreach ($clients as $client) {
            $score  = $this->computeHealthScore($client, $avgRevenue);
            $status = $this->classifyHealth($score, $healthyThreshold, $atRiskThreshold);

            if ($status === 'healthy') {
                $healthy++;
            } elseif ($status === 'at_risk') {
                $atRisk++;
                $atRiskList[] = $this->buildClientSummary($client, $score, $status);
            } elseif ($status === 'churning') {
                $churning++;
                $atRiskList[] = $this->buildClientSummary($client, $score, $status);
            }

            // Store score in latest invoice notes
            Invoice::where('client_email', $client->client_email)
                ->latest()
                ->first()
                ?->update(['notes' => '[health-score:' . $score . ':' . now()->toDateString() . ':' . $status . ']']);
        }

        // Alert internal team about at-risk + churning clients
        if (!empty($atRiskList)) {
            $this->sendHealthAlertEmail($ai, $alertEmail, $atRiskList, $healthy, $atRisk, $churning);

            if ($autoReengage) {
                foreach ($atRiskList as $clientData) {
                    if ($clientData['status'] === 'at_risk') {
                        $this->sendReEngagementEmail($ai, $clientData);
                    }
                }
            }
        }

        $summary = "Client health — healthy:{$healthy} at_risk:{$atRisk} churning:{$churning}";
        return AgentResult::success($summary, compact('healthy', 'atRisk', 'churning'));
    }

    private function computeHealthScore($client, float $avgRevenue): int
    {
        $score = 0;

        // 1. Payment speed (0–10): lower avg payment days = better
        $avgDays = (float) ($client->avg_payment_days ?? 30);
        $score  += $avgDays <= 7  ? 10 :
                  ($avgDays <= 14 ? 8  :
                  ($avgDays <= 21 ? 6  :
                  ($avgDays <= 30 ? 4  : 2)));

        // 2. Payment health (0–10): proportion of paid vs outstanding
        $totalAll   = ($client->total_paid + $client->total_outstanding) ?: 1;
        $paidRatio  = $client->total_paid / $totalAll;
        $score     += (int) ($paidRatio * 10);

        // 3. Recency (0–10): days since last paid invoice
        $daysSinceLastPaid = $client->last_paid_at
            ? \Carbon\Carbon::parse($client->last_paid_at)->diffInDays(now())
            : 999;
        $score += $daysSinceLastPaid <= 30  ? 10 :
                 ($daysSinceLastPaid <= 60  ? 7  :
                 ($daysSinceLastPaid <= 90  ? 4  :
                 ($daysSinceLastPaid <= 180 ? 2  : 0)));

        // 4. Revenue volume (0–10): relative to average client value
        $revRatio = $client->total_paid / $avgRevenue;
        $score   += $revRatio >= 2   ? 10 :
                   ($revRatio >= 1.5 ? 8  :
                   ($revRatio >= 1   ? 6  :
                   ($revRatio >= 0.5 ? 4  : 2)));

        // 5. Invoice count / engagement proxy (0–10)
        $count  = (int) $client->invoice_count;
        $score += $count >= 6 ? 10 :
                 ($count >= 3 ? 7  :
                 ($count >= 2 ? 5  : 3));

        // 6. Longevity (0–10): months as a client
        $months  = \Carbon\Carbon::parse($client->first_invoice_at)->diffInMonths(now());
        $score  += $months >= 12 ? 10 :
                  ($months >= 6  ? 7  :
                  ($months >= 3  ? 5  : 3));

        // Max raw = 60, normalize to 100
        return (int) min(100, round(($score / 60) * 100));
    }

    private function classifyHealth(int $score, int $healthyThreshold, int $atRiskThreshold): string
    {
        return match (true) {
            $score >= $healthyThreshold => 'healthy',
            $score >= $atRiskThreshold  => 'at_risk',
            default                     => 'churning',
        };
    }

    private function buildClientSummary($client, int $score, string $status): array
    {
        return [
            'name'         => $client->client_name,
            'email'        => $client->client_email,
            'phone'        => $client->client_phone,
            'company'      => $client->client_company,
            'score'        => $score,
            'status'       => $status,
            'total_paid'   => $client->total_paid,
            'outstanding'  => $client->total_outstanding,
            'last_paid_at' => $client->last_paid_at,
        ];
    }

    private function sendHealthAlertEmail(AiProviderService $ai, string $alertEmail, array $atRiskList, int $healthy, int $atRisk, int $churning): void
    {
        // AI brief for each at-risk client
        $rows = '';
        foreach ($atRiskList as $c) {
            $statusColor = $c['status'] === 'churning' ? '#FF3CAC' : '#FF9800';
            $statusLabel = $c['status'] === 'churning' ? '⚠️ Churning' : '🔴 At Risk';
            $paid        = number_format($c['total_paid'], 0, '.', ',');
            $outstanding = number_format($c['outstanding'], 0, '.', ',');
            $lastPaid    = $c['last_paid_at'] ? \Carbon\Carbon::parse($c['last_paid_at'])->format('d M Y') : 'Never';

            $rows .= <<<ROW
<div style="background:#0D0D25;border-left:3px solid {$statusColor};border-radius:0 10px 10px 0;padding:14px;margin-bottom:10px;">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;">
    <div>
      <p style="color:#F0F0FF;font-weight:700;margin:0 0 4px">{$c['name']}</p>
      <p style="color:#8888AA;font-size:.8rem;margin:0">{$c['company']} · {$c['email']}</p>
    </div>
    <div style="text-align:right;">
      <p style="color:{$statusColor};font-weight:700;font-size:.82rem;margin:0">{$statusLabel}</p>
      <p style="color:#0AFF9D;font-weight:700;margin:2px 0 0">Score: {$c['score']}/100</p>
    </div>
  </div>
  <div style="margin-top:10px;display:flex;gap:20px;font-size:.78rem;">
    <span style="color:#8888AA">Paid: <strong style="color:#0AFF9D">₹{$paid}</strong></span>
    <span style="color:#8888AA">Outstanding: <strong style="color:#FF3CAC">₹{$outstanding}</strong></span>
    <span style="color:#8888AA">Last paid: <strong style="color:#F0F0FF">{$lastPaid}</strong></span>
  </div>
</div>
ROW;
        }

        $html = <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#07071A;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:640px;margin:0 auto;padding:36px 16px;">
  <div style="text-align:center;margin-bottom:22px;">
    <span style="color:#7B2FFF;font-family:monospace">&lt;</span>
    <span style="color:#F0F0FF;font-weight:800">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace"> Studio</span>
    <p style="color:#FF3CAC;font-size:.82rem;font-weight:700;margin:8px 0 0">⚠️ Client Health Alert — Action Required</p>
  </div>
  <div style="display:flex;gap:12px;margin-bottom:20px;">
    <div style="flex:1;background:#13132a;border-radius:10px;padding:14px;text-align:center;">
      <p style="color:#8888AA;font-size:.72rem;text-transform:uppercase;margin:0 0 4px">Healthy</p>
      <p style="color:#0AFF9D;font-size:1.8rem;font-weight:800;margin:0">{$healthy}</p>
    </div>
    <div style="flex:1;background:#13132a;border-radius:10px;padding:14px;text-align:center;">
      <p style="color:#8888AA;font-size:.72rem;text-transform:uppercase;margin:0 0 4px">At Risk</p>
      <p style="color:#FF9800;font-size:1.8rem;font-weight:800;margin:0">{$atRisk}</p>
    </div>
    <div style="flex:1;background:#13132a;border-radius:10px;padding:14px;text-align:center;">
      <p style="color:#8888AA;font-size:.72rem;text-transform:uppercase;margin:0 0 4px">Churning</p>
      <p style="color:#FF3CAC;font-size:1.8rem;font-weight:800;margin:0">{$churning}</p>
    </div>
  </div>
  <p style="color:#7B2FFF;font-weight:700;font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 12px">Clients Requiring Immediate Attention</p>
  {$rows}
  <div style="text-align:center;margin-top:18px;">
    <a href="https://techgeekstudio.com/dashboard/leads"
       style="display:inline-block;background:linear-gradient(135deg,#FF3CAC,#7B2FFF);color:#fff;text-decoration:none;padding:11px 22px;border-radius:8px;font-weight:700;font-size:.87rem;">
      View CRM Dashboard →
    </a>
  </div>
  <p style="text-align:center;color:#333;font-size:.72rem;margin-top:16px;">Auto-generated by Client Health Agent · <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a></p>
</div></body></html>
HTML;

        Mail::html($html, function ($mail) use ($alertEmail) {
            $mail->to($alertEmail)
                 ->subject('Client Health Alert — ' . now()->format('d M Y') . ' — Action Required')
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio Agents');
        });
    }

    private function sendReEngagementEmail(AiProviderService $ai, array $client): void
    {
        $name    = explode(' ', trim($client['name']))[0];
        $company = $client['company'] ?? 'your business';

        $prompt = <<<PROMPT
Write a warm, genuine re-engagement email for a client who has gone quiet.

Client: {$name} from {$company}
Context: They've been a client of TechGeekStudio (digital marketing agency).
Their engagement seems to have dropped — last payment was a while ago.

Write a 2–3 paragraph email that:
1. Opens with genuine appreciation (not salesy)
2. Offers something of value — a free mini-audit, a new report, or an insight
3. Asks a soft open-ended question about their current challenges
4. Does NOT mention their payment or inactivity

Output ONLY email body HTML using <p> tags. Keep it under 180 words.
PROMPT;

        try {
            $body = $ai->generate($prompt, 'You are writing warm client re-engagement emails.', 400);
            $html = <<<HTML
<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#0A0A1E;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:580px;margin:0 auto;padding:36px 16px;">
  <div style="background:#13132a;border:1px solid rgba(10,255,157,.2);border-radius:14px;padding:28px;color:#C0C0DC;line-height:1.75;font-size:.92rem;">
    {$body}
    <div style="margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,.07);">
      <a href="https://techgeekstudio.com/contact"
         style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:10px 20px;border-radius:8px;font-weight:700;font-size:.85rem;">
        Let's Catch Up →
      </a>
    </div>
  </div>
</div></body></html>
HTML;
            Mail::html($html, function ($mail) use ($client) {
                $mail->to($client['email'], $client['name'])
                     ->subject("Checking in — how's everything going at " . ($client['company'] ?? 'your business') . "?")
                     ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
            });
        } catch (\Throwable $e) {
            $this->warning("Re-engagement email failed for {$client['email']}: " . $e->getMessage());
        }
    }
}
