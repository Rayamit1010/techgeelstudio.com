<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: -apple-system, sans-serif; background: #f5f5f5; margin: 0; padding: 20px; }
  .card { background: white; border-radius: 12px; padding: 32px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
  .header { background: linear-gradient(135deg, #050510, #1A0533); border-radius: 8px; padding: 24px; margin-bottom: 24px; text-align: center; }
  .logo { color: #0AFF9D; font-family: monospace; font-size: 1.2rem; font-weight: bold; }
  .badge { display: inline-block; background: #0AFF9D; color: #050510; padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: bold; margin-top: 8px; }
  .field { margin: 12px 0; padding: 12px 16px; background: #f9f9f9; border-radius: 8px; border-left: 3px solid #0AFF9D; }
  .label { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: #999; margin-bottom: 4px; }
  .value { font-size: 1rem; color: #333; font-weight: 500; }
  .cta { text-align: center; margin-top: 24px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #0AFF9D, #7B2FFF); color: #050510; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; }
  .footer { text-align: center; color: #999; font-size: 0.8rem; margin-top: 24px; }
</style>
</head>
<body>
<div class="card">
  <div class="header">
    <div class="logo">&lt;TechGeek/&gt; Studio</div>
    <div class="badge">🔥 New Lead Alert</div>
  </div>

  <h2 style="margin: 0 0 16px; color: #1a1a1a;">New Lead: {{ $lead->name }}</h2>

  <div class="field">
    <div class="label">Name</div>
    <div class="value">{{ $lead->name }}</div>
  </div>

  <div class="field">
    <div class="label">Email</div>
    <div class="value">{{ $lead->email }}</div>
  </div>

  @if($lead->phone)
  <div class="field">
    <div class="label">Phone</div>
    <div class="value">{{ $lead->phone }}</div>
  </div>
  @endif

  @if($lead->company)
  <div class="field">
    <div class="label">Company</div>
    <div class="value">{{ $lead->company }}</div>
  </div>
  @endif

  @if($lead->service_interest)
  <div class="field">
    <div class="label">Interested In</div>
    <div class="value">{{ $lead->service_interest }}</div>
  </div>
  @endif

  @if($lead->budget_range)
  <div class="field">
    <div class="label">Budget</div>
    <div class="value">{{ $lead->budget_range }}</div>
  </div>
  @endif

  @if($lead->message)
  <div class="field">
    <div class="label">Message</div>
    <div class="value">{{ $lead->message }}</div>
  </div>
  @endif

  <div class="field">
    <div class="label">Source</div>
    <div class="value">{{ $lead->source_page ?: 'Direct' }}</div>
  </div>

  <div class="cta">
    <a href="{{ config('services.frontend.url') }}/dashboard/leads" class="btn">
      View in Dashboard →
    </a>
  </div>

  <div class="footer">
    Received {{ now()->format('d M Y, h:i A') }} IST · TechGeekStudio CRM
  </div>
</div>
</body>
</html>
