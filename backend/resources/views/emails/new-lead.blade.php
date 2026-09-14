<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body { font-family: Arial, Helvetica, sans-serif; background: #f5f5f5; margin: 0; padding: 20px; }
  .card { background: #ffffff; border-radius: 8px; padding: 32px; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; }
  .header { background: #050510; border-radius: 6px; padding: 20px 24px; margin-bottom: 24px; }
  .logo { color: #0AFF9D; font-family: 'Courier New', monospace; font-size: 1.1rem; font-weight: bold; }
  .badge { display: inline-block; background: #0AFF9D; color: #050510; padding: 3px 10px; border-radius: 4px; font-size: 0.78rem; font-weight: bold; margin-top: 8px; }
  .field { margin: 10px 0; padding: 10px 14px; background: #f9f9f9; border-radius: 6px; border-left: 3px solid #0AFF9D; }
  .label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.05em; color: #888; margin-bottom: 3px; }
  .value { font-size: 0.95rem; color: #222; font-weight: 500; }
  .cta { text-align: center; margin-top: 24px; }
  .btn { display: inline-block; background: #0AFF9D; color: #050510; padding: 11px 26px; border-radius: 6px; text-decoration: none; font-weight: bold; font-family: Arial, sans-serif; }
  .footer { text-align: center; color: #aaa; font-size: 0.78rem; margin-top: 24px; border-top: 1px solid #eee; padding-top: 16px; }
  h2 { margin: 0 0 16px; color: #111; font-size: 1.1rem; }
</style>
</head>
<body>
<div class="card">
  <div class="header">
    <div class="logo">&lt;TechGeek/&gt; Studio</div>
    <div class="badge">New Lead Alert</div>
  </div>

  <h2>New enquiry from {{ $lead->name }}</h2>

  <div class="field">
    <div class="label">Name</div>
    <div class="value">{{ $lead->name }}</div>
  </div>

  <div class="field">
    <div class="label">Email</div>
    <div class="value"><a href="mailto:{{ $lead->email }}" style="color:#0AFF9D;">{{ $lead->email }}</a></div>
  </div>

  @if($lead->phone)
  <div class="field">
    <div class="label">Phone</div>
    <div class="value"><a href="tel:{{ $lead->phone }}" style="color:#0AFF9D;">{{ $lead->phone }}</a></div>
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
    <div class="label">Service Interest</div>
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
    <div class="label">Source Page</div>
    <div class="value">{{ $lead->source_page ?: 'Direct visit' }}</div>
  </div>

  <div class="field">
    <div class="label">Channel</div>
    <div class="value">{{ $lead->channel ?: 'unknown' }}@if($lead->utm_campaign) &middot; campaign {{ $lead->utm_campaign }}@endif</div>
  </div>

  @if($lead->first_landing_page)
  <div class="field">
    <div class="label">First page they landed on</div>
    <div class="value">{{ $lead->first_landing_page }}</div>
  </div>
  @endif

  <div class="cta">
    <a href="{{ config('services.frontend.url', 'https://techgeekstudio.com') }}/dashboard/leads" class="btn">
      Open in Dashboard
    </a>
  </div>

  <div class="footer">
    Received {{ now()->setTimezone('Asia/Kolkata')->format('d M Y, h:i A') }} IST &middot; TechGeekStudio CRM
  </div>
</div>
</body>
</html>
