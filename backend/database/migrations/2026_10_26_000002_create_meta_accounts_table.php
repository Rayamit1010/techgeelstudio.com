<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('meta_accounts')) return;

        Schema::create('meta_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('account_type', 30)->default('business');
            $table->string('provider_account_id', 120);
            $table->string('business_name', 200)->nullable();
            $table->string('page_id', 120)->nullable();
            $table->string('page_name', 200)->nullable();
            $table->string('instagram_account_id', 120)->nullable();
            $table->string('instagram_username', 120)->nullable();
            $table->text('access_token');
            $table->timestamp('token_expires_at')->nullable();
            $table->json('scopes')->nullable();
            $table->json('settings')->nullable();
            $table->string('status', 24)->default('connected');
            $table->text('last_error')->nullable();
            $table->timestamp('last_sync_at')->nullable();
            $table->timestamps();
            $table->unique(['provider_account_id', 'page_id']);
            $table->index(['client_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('meta_accounts');
    }
};
