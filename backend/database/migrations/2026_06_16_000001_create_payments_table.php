<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->string('provider', 20);                       // razorpay | stripe
            $table->string('provider_order_id')->nullable()->index();   // razorpay order id / stripe session id
            $table->string('provider_payment_id')->nullable()->index(); // razorpay payment id / stripe payment_intent
            $table->unsignedBigInteger('amount');                 // in smallest unit (paise / cents)
            $table->string('currency', 3)->default('INR');
            $table->string('status', 20)->default('created');     // created | paid | failed | refunded
            $table->string('package')->nullable();
            $table->string('description')->nullable();
            $table->string('customer_name')->nullable();
            $table->string('customer_email')->nullable()->index();
            $table->string('customer_phone', 30)->nullable();
            $table->json('meta')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
