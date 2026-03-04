<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Keywords — tracks what the user wants to rank for
        Schema::create('keywords', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('keyword', 500);
            $table->string('target_url', 500)->nullable();
            $table->integer('search_volume')->nullable();
            $table->integer('difficulty')->nullable();
            $table->enum('status', ['tracking', 'paused'])->default('tracking');
            $table->timestamps();
        });

        // Keyword Rankings — position history per keyword
        Schema::create('keyword_rankings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('keyword_id')->constrained('keywords')->cascadeOnDelete();
            $table->integer('position')->nullable();
            $table->timestamp('checked_at')->useCurrent();
            $table->timestamps();
        });

        // SEO Strategy Plans — AI-generated growth strategies
        Schema::create('seo_strategy_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->text('summary');
            $table->enum('status', ['active', 'archived'])->default('active');
            $table->json('keywords')->nullable();
            $table->timestamps();
        });

        // SEO Alerts
        Schema::create('seo_alerts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('type', 100);
            $table->enum('severity', ['low', 'medium', 'high', 'critical'])->default('medium');
            $table->string('page_url', 500)->nullable();
            $table->text('message');
            $table->json('data')->nullable();
            $table->boolean('resolved')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seo_alerts');
        Schema::dropIfExists('seo_strategy_plans');
        Schema::dropIfExists('keyword_rankings');
        Schema::dropIfExists('keywords');
    }
};
