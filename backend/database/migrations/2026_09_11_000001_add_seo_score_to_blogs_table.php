<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Add blogs.seo_score.
 *
 * OnPageSeoFixAgent has always computed a per-blog SEO score across seven
 * criteria (title, description, keyword, tags, schema, word count, image) and
 * then written it inside a bare `try { ... } catch (\Throwable) {}` commented
 * "Only update if column exists (some installs may not have it)".
 *
 * This install never had it. No migration defines the column, so every write
 * threw and was swallowed, on every blog, on every run — the scoring work was
 * discarded in full and nothing could ever read a score back.
 *
 * The column is what the code always intended; adding it makes the existing
 * logic do what it says. Nullable because a blog has no score until the agent
 * has looked at it, and "not yet scored" must not read as zero.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('blogs', 'seo_score')) {
            return;
        }

        Schema::table('blogs', function (Blueprint $table) {
            $table->unsignedTinyInteger('seo_score')->nullable()->after('status');
            // Queried as "show me the worst-scoring posts", which is the whole
            // point of having the number.
            $table->index('seo_score');
        });
    }

    public function down(): void
    {
        if (! Schema::hasColumn('blogs', 'seo_score')) {
            return;
        }

        Schema::table('blogs', function (Blueprint $table) {
            $table->dropIndex(['seo_score']);
            $table->dropColumn('seo_score');
        });
    }
};
