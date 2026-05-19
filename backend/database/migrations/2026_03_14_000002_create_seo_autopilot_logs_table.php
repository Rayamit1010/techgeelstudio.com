<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seo_autopilot_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->enum('phase', ['daily', 'weekly', 'manual']);
            $table->string('action', 255);
            $table->enum('status', ['success', 'skipped', 'failed']);
            $table->text('details')->nullable();
            $table->json('meta')->nullable(); // blog_id, keyword, etc.
            $table->timestamps();
            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seo_autopilot_logs');
    }
};
