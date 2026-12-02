<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

class Invoice extends Model
{
    use HasFactory;

    /** A paid invoice is a new client: start onboarding now, not on tomorrow's sweep. */
    protected static function booted(): void
    {
        $announce = function (self $invoice): void {
            if ($invoice->status !== 'paid') {
                return;
            }

            try {
                \App\Services\EventBus::emit('INVOICE_PAID', [
                    'invoice_id'   => $invoice->id,
                    'client_email' => $invoice->client_email,
                ], null, 'info', 'invoice_model');
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::error('INVOICE_PAID emit failed', ['invoice_id' => $invoice->id, 'error' => $e->getMessage()]);
            }
        };

        static::created($announce);
        static::updated(function (self $invoice) use ($announce) {
            if ($invoice->wasChanged('status')) {
                $announce($invoice);
            }
        });
    }

    protected $fillable = [
        'invoice_number', 'lead_id', 'client_id', 'client_name', 'client_email',
        'client_phone', 'client_company', 'items', 'subtotal',
        'tax_percent', 'tax_amount', 'discount', 'total', 'currency',
        'status', 'payment_link', 'payment_method', 'notes',
        'due_date', 'sent_at', 'paid_at',
    ];

    protected $casts = [
        'items'       => 'array',
        'subtotal'    => 'float',
        'tax_percent' => 'float',
        'tax_amount'  => 'float',
        'discount'    => 'float',
        'total'       => 'float',
        'due_date'    => 'date',
        'sent_at'     => 'datetime',
        'paid_at'     => 'datetime',
    ];

    public function lead()
    {
        return $this->belongsTo(Lead::class);
    }

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    /**
     * Generate a collision-free invoice number using the record's auto-increment ID.
     * Must be called AFTER the record has been saved (so $id is available).
     */
    public static function generateNumberForId(int $id): string
    {
        return sprintf('TGS-%s-%05d', now()->format('Ym'), $id);
    }

    /** @deprecated Kept for backward compat. Use generateNumberForId(). */
    public static function generateNumber(): string
    {
        return sprintf('TGS-%s-%s', now()->format('Ym'), Str::upper(Str::random(6)));
    }

    /**
     * Recalculate invoice totals.
     * GST-compliant: discount is applied BEFORE tax (per Indian GST rules).
     * Formula: taxable = subtotal - discount; tax = taxable × rate%; total = taxable + tax
     */
    public function recalculate(): void
    {
        $items    = is_array($this->items) ? $this->items : [];
        $subtotal = collect($items)->sum(fn($i) => (float)($i['qty'] ?? 1) * (float)($i['rate'] ?? 0));
        $discount = min((float)($this->discount ?? 0), $subtotal); // Discount cannot exceed subtotal

        $taxableAmount = max(0.0, $subtotal - $discount);
        $taxAmount     = round($taxableAmount * ((float)$this->tax_percent / 100), 2);

        $this->subtotal   = round($subtotal, 2);
        $this->discount   = round($discount, 2);
        $this->tax_amount = $taxAmount;
        $this->total      = round($taxableAmount + $taxAmount, 2);
    }
}
