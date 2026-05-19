<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('seo_fixes', function (Blueprint $table) {
            $table->id();

            // What resource was fixed
            $table->enum('resource_type', ['blog', 'page', 'redirect', 'technical'])->index();
            $table->unsignedBigInteger('resource_id')->nullable()->index();
            $table->string('resource_url', 500)->nullable();

            // What kind of fix was applied
            $table->enum('fix_type', [
                'seo_title',
                'seo_description',
                'target_keyword',
                'tags',
                'schema_markup',
                'alt_text',
                'redirect',
                'canonical',
                'technical',
            ])->index();

            // The fix data
            $table->text('old_value')->nullable();
            $table->text('new_value')->nullable();

            // Status tracking
            $table->enum('status', ['applied', 'pending', 'dismissed'])->default('applied')->index();
            $table->timestamp('applied_at')->nullable();
            $table->text('error')->nullable();

            // Which agent applied it
            $table->string('applied_by', 100)->nullable()->default('on_page_seo_fix');

            $table->timestamps();
        });

        // Index for fast lookups by resource
        Schema::table('seo_fixes', function (Blueprint $table) {
            $table->index(['resource_type', 'resource_id']);
            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seo_fixes');
    }
};
