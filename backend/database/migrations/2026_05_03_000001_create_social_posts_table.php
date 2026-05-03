<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Social Media AI Manager
     * Stores AI-generated content per platform with scheduling & engagement metadata.
     */
    public function up(): void
    {
        Schema::create('social_posts', function (Blueprint $table) {
            $table->id();

            // Topic + niche this post belongs to (groups variations together for A/B tests)
            $table->string('campaign_id', 32)->nullable()->index();
            $table->string('topic', 500);
            $table->string('niche', 100)->nullable();
            $table->string('audience', 200)->nullable();

            // Platform
            $table->string('platform', 30)->index();
            // Variation index (0,1,2 for A/B/C testing)
            $table->unsignedTinyInteger('variation')->default(0);

            // Generated content
            $table->text('content');
            $table->json('hashtags')->nullable();
            $table->json('keywords')->nullable();
            $table->string('cta', 500)->nullable();
            $table->string('hook', 500)->nullable();
            $table->text('media_prompt')->nullable();
            $table->string('media_url', 500)->nullable();
            $table->string('media_type', 20)->nullable();

            // Scheduling
            $table->string('status', 30)->default('draft')->index();
            $table->timestamp('scheduled_at')->nullable()->index();
            $table->timestamp('posted_at')->nullable();
            $table->string('best_time_suggestion', 50)->nullable();

            // Engagement (filled after posting)
            $table->unsignedInteger('impressions')->default(0);
            $table->unsignedInteger('likes')->default(0);
            $table->unsignedInteger('comments')->default(0);
            $table->unsignedInteger('shares')->default(0);
            $table->unsignedInteger('clicks')->default(0);
            $table->decimal('engagement_rate', 5, 2)->default(0);

            // Meta
            $table->unsignedBigInteger('user_id')->nullable();
            $table->json('extra')->nullable();

            $table->timestamps();

            // Composite indexes for efficient dashboard listing
            $table->index(['platform', 'status', 'scheduled_at']);
            $table->index(['campaign_id', 'platform']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('social_posts');
    }
};
