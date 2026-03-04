<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Invoice extends Model
{
    use HasFactory;

    protected $fillable = [
        'invoice_number', 'lead_id', 'client_name', 'client_email',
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

    public static function generateNumber(): string
    {
        $year  = date('Y');
        $month = date('m');
        $count = static::whereYear('created_at', $year)->count() + 1;
        return 'TGS-' . $year . $month . '-' . str_pad($count, 4, '0', STR_PAD_LEFT);
    }

    public function recalculate(): void
    {
        $items = is_array($this->items) ? $this->items : [];
        $sub   = collect($items)->sum(fn($i) => (float)($i['qty'] ?? 1) * (float)($i['rate'] ?? 0));
        $tax   = round($sub * ((float)$this->tax_percent / 100), 2);

        $this->subtotal   = round($sub, 2);
        $this->tax_amount = $tax;
        $this->total      = round($sub + $tax - (float)($this->discount ?? 0), 2);
    }
}
