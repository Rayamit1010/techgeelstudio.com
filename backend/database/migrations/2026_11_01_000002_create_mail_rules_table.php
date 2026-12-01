<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('mail_rules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mail_account_id')->constrained('mail_accounts')->cascadeOnDelete();
            $table->string('name', 120);
            $table->string('folder', 200)->default('INBOX');
            $table->string('from_contains', 320)->nullable();
            $table->string('subject_contains', 500)->nullable();
            $table->enum('action', ['mark_read', 'flag', 'move']);
            $table->string('destination', 200)->nullable();
            $table->boolean('enabled')->default(true);
            $table->unsignedInteger('run_count')->default(0);
            $table->timestamp('last_run_at')->nullable();
            $table->text('last_error')->nullable();
            $table->timestamps();
            $table->index(['mail_account_id', 'enabled']);
        });
    }

    public function down(): void { Schema::dropIfExists('mail_rules'); }
};
