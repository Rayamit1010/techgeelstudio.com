<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('blogs', 'pruned_at')) {
            return;
        }
        Schema::table('blogs', function (Blueprint $table) {
            // Set when blog:prune-duplicates unpublishes a near-duplicate onto a
            // pillar, so --restore can undo exactly those posts and nothing else.
            $table->timestamp('pruned_at')->nullable()->index();
        });
    }

    public function down(): void
    {
        if (! Schema::hasColumn('blogs', 'pruned_at')) {
            return;
        }
        Schema::table('blogs', function (Blueprint $table) {
            $table->dropColumn('pruned_at');
        });
    }
};
