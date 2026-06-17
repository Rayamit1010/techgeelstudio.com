<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = [
        'provider',
        'provider_order_id',
        'provider_payment_id',
        'amount',
        'currency',
        'status',
        'package',
        'description',
        'customer_name',
        'customer_email',
        'customer_phone',
        'meta',
        'paid_at',
    ];

    protected $casts = [
        'meta'    => 'array',
        'paid_at' => 'datetime',
        'amount'  => 'integer',
    ];

    /** Human-readable amount, e.g. "₹15,000.00" / "$180.00". */
    public function formattedAmount(): string
    {
        $symbols = ['INR' => '₹', 'USD' => '$', 'EUR' => '€', 'GBP' => '£', 'AED' => 'AED ', 'AUD' => 'A$'];
        $symbol  = $symbols[$this->currency] ?? ($this->currency . ' ');
        return $symbol . number_format($this->amount / 100, 2);
    }
}
