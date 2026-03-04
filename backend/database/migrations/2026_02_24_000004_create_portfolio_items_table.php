<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('portfolio_items', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 500)->unique();
            $table->string('title', 500);
            $table->string('client_name');
            $table->string('industry');
            $table->string('service_type');
            $table->string('duration', 100)->nullable();
            $table->json('results_metrics')->nullable();
            $table->string('thumbnail', 500)->nullable();
            $table->string('hero_image', 500)->nullable();
            $table->longText('challenge')->nullable();
            $table->longText('strategy')->nullable();
            $table->longText('execution')->nullable();
            $table->longText('results_detail')->nullable();
            $table->json('testimonial')->nullable();
            $table->json('tags')->nullable();
            $table->string('seo_title', 60)->nullable();
            $table->string('seo_description', 160)->nullable();
            $table->integer('sort_order')->default(0);
            $table->enum('status', ['draft', 'published'])->default('published');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('portfolio_items');
    }
};
