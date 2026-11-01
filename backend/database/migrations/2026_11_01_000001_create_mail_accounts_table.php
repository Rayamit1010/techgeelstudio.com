<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mail_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('address', 320);
            $table->string('provider', 30)->default('custom');
            $table->string('username', 320)->nullable();
            // Encrypted at the model layer. Contains passwords, OAuth refresh
            // tokens, hosts and provider-specific connection settings.
            $table->text('connection')->nullable();
            $table->json('capabilities')->nullable();
            $table->boolean('active')->default(true);
            $table->string('status', 30)->default('not_tested');
            $table->text('last_error')->nullable();
            $table->timestamp('last_tested_at')->nullable();
            $table->timestamp('last_synced_at')->nullable();
            $table->timestamps();

            $table->index(['active', 'status']);
            $table->unique(['address', 'provider']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mail_accounts');
    }
};
