<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Invoice #{{ $invoice->invoice_number }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Helvetica', 'Arial', sans-serif; color: #1a1a2e; font-size: 13px; line-height: 1.5; }
        .container { padding: 40px; }
        .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
        .brand { font-size: 22px; font-weight: 800; color: #0a0a1a; letter-spacing: -0.5px; }
        .brand-sub { font-size: 10px; color: #666; margin-top: 2px; }
        .invoice-badge { text-align: right; }
        .invoice-badge h2 { font-size: 28px; font-weight: 800; color: #7B2FFF; text-transform: uppercase; letter-spacing: 2px; }
        .invoice-number { font-size: 12px; color: #666; margin-top: 4px; }
        .meta-section { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .meta-block h4 { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #999; margin-bottom: 6px; }
        .meta-block p { font-size: 13px; color: #333; margin-bottom: 2px; }
        .status-badge { display: inline-block; padding: 3px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
        .status-draft { background: #f0f0f0; color: #666; }
        .status-sent { background: #ede7ff; color: #7B2FFF; }
        .status-paid { background: #e6fff5; color: #0a8c5f; }
        .status-overdue { background: #ffe6e6; color: #cc0000; }
        .status-cancelled { background: #f5f5f5; color: #999; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        table thead th { background: #0a0a1a; color: #fff; padding: 10px 14px; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; }
        table thead th:last-child { text-align: right; }
        table tbody td { padding: 12px 14px; border-bottom: 1px solid #eee; font-size: 13px; }
        table tbody td:last-child { text-align: right; font-weight: 600; }
        .totals { width: 280px; float: right; }
        .totals table { margin-bottom: 0; }
        .totals td { padding: 6px 14px; border: none; font-size: 13px; }
        .totals .total-row td { font-size: 16px; font-weight: 800; color: #0a0a1a; border-top: 2px solid #0a0a1a; padding-top: 10px; }
        .notes { clear: both; margin-top: 40px; padding: 16px; background: #f8f8fc; border-radius: 8px; border-left: 3px solid #7B2FFF; }
        .notes h4 { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #999; margin-bottom: 6px; }
        .notes p { font-size: 12px; color: #555; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; font-size: 11px; color: #999; }
        .footer strong { color: #333; }
    </style>
</head>
<body>
<div class="container">
    <table style="width:100%;margin-bottom:40px;border:none">
        <tr>
            <td style="border:none;padding:0;vertical-align:top">
                <div class="brand">TechGeekStudio</div>
                <div class="brand-sub">AI-Powered Digital Marketing Agency</div>
                <p style="font-size:11px;color:#666;margin-top:10px">
                    hello@techgeekstudio.com<br>
                    +91 93542 23369<br>
                    India
                </p>
            </td>
            <td style="border:none;padding:0;text-align:right;vertical-align:top">
                <div class="invoice-badge">
                    <h2>Invoice</h2>
                    <div class="invoice-number">#{{ $invoice->invoice_number }}</div>
                    <div style="margin-top:8px">
                        <span class="status-badge status-{{ $invoice->status }}">{{ ucfirst($invoice->status) }}</span>
                    </div>
                </div>
            </td>
        </tr>
    </table>

    <table style="width:100%;margin-bottom:30px;border:none">
        <tr>
            <td style="border:none;padding:0;vertical-align:top;width:50%">
                <h4 style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#999;margin-bottom:6px">Bill To</h4>
                <p style="font-weight:700;font-size:14px">{{ $invoice->client_name }}</p>
                <p style="font-size:12px;color:#555">{{ $invoice->client_email }}</p>
                @if($invoice->client_phone)<p style="font-size:12px;color:#555">{{ $invoice->client_phone }}</p>@endif
                @if($invoice->client_company)<p style="font-size:12px;color:#555">{{ $invoice->client_company }}</p>@endif
            </td>
            <td style="border:none;padding:0;vertical-align:top;text-align:right">
                <h4 style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#999;margin-bottom:6px">Invoice Details</h4>
                <p style="font-size:12px;color:#555">Date: {{ $invoice->created_at->format('d M Y') }}</p>
                @if($invoice->due_date)
                <p style="font-size:12px;color:#555">Due: {{ \Carbon\Carbon::parse($invoice->due_date)->format('d M Y') }}</p>
                @endif
                @if($invoice->paid_at)
                <p style="font-size:12px;color:#0a8c5f">Paid: {{ \Carbon\Carbon::parse($invoice->paid_at)->format('d M Y') }}</p>
                @endif
            </td>
        </tr>
    </table>

    <table>
        <thead>
            <tr>
                <th style="width:50%">Description</th>
                <th style="text-align:center">Qty</th>
                <th style="text-align:right">Rate</th>
                <th style="text-align:right">Amount</th>
            </tr>
        </thead>
        <tbody>
            @foreach($invoice->items as $item)
            <tr>
                <td>{{ $item['description'] }}</td>
                <td style="text-align:center">{{ $item['qty'] }}</td>
                <td style="text-align:right">{{ number_format($item['rate'], 2) }}</td>
                <td style="text-align:right">{{ number_format($item['amount'] ?? ($item['qty'] * $item['rate']), 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="totals">
        <table>
            <tr>
                <td style="color:#666">Subtotal</td>
                <td style="text-align:right">{{ number_format($invoice->subtotal, 2) }}</td>
            </tr>
            @if($invoice->tax_percent > 0)
            <tr>
                <td style="color:#666">GST ({{ $invoice->tax_percent }}%)</td>
                <td style="text-align:right">{{ number_format($invoice->tax_amount, 2) }}</td>
            </tr>
            @endif
            @if($invoice->discount > 0)
            <tr>
                <td style="color:#666">Discount</td>
                <td style="text-align:right;color:#cc0000">-{{ number_format($invoice->discount, 2) }}</td>
            </tr>
            @endif
            <tr class="total-row">
                <td>Total (INR)</td>
                <td style="text-align:right">₹{{ number_format($invoice->total, 2) }}</td>
            </tr>
        </table>
    </div>

    @if($invoice->notes)
    <div class="notes">
        <h4>Notes</h4>
        <p>{{ $invoice->notes }}</p>
    </div>
    @endif

    <div class="footer">
        <p><strong>TechGeekStudio</strong> — AI-Powered Digital Marketing Agency</p>
        <p>hello@techgeekstudio.com | +91 93542 23369 | techgeekstudio.com</p>
        <p style="margin-top:8px">Thank you for your business!</p>
    </div>
</div>
</body>
</html>
