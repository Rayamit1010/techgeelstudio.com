<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seo_autopilot_configs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->boolean('enabled')->default(false);
            $table->tinyInteger('blogs_per_day')->default(1); // 1–5
            $table->boolean('auto_publish')->default(true);
            $table->string('content_tone', 50)->default('professional'); // professional|casual|technical
            $table->string('seed_keyword', 255)->nullable();
            $table->timestamp('last_daily_run_at')->nullable();
            $table->timestamp('last_weekly_run_at')->nullable();
            $table->json('last_run_result')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seo_autopilot_configs');
    }
};
