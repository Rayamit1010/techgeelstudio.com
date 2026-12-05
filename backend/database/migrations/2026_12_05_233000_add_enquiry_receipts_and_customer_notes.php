<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table): void {
            $table->uuid('submission_key')->nullable()->unique();
            $table->char('submission_fingerprint', 64)->nullable();
            $table->text('customer_notes')->nullable();
            $table->char('quote_currency', 3)->nullable();
            $table->char('deal_currency', 3)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table): void {
            $table->dropUnique(['submission_key']);
            $table->dropColumn(['submission_key', 'submission_fingerprint', 'customer_notes', 'quote_currency', 'deal_currency']);
        });
    }
};
