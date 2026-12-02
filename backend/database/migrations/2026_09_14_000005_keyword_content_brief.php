<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A tracked keyword can carry an editorial brief: the planned title, the
 * buying stage it serves and the call to action. Keywords loaded from the
 * content calendar (seo:load-calendar) also get a rank, and the autopilot
 * writes ranked keywords before anything else.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('keywords', function (Blueprint $table) {
            $table->string('planned_title', 255)->nullable()->after('keyword');
            $table->string('intent', 10)->nullable()->after('planned_title');
            $table->string('cta', 100)->nullable()->after('intent');
            $table->string('secondary_keywords', 255)->nullable()->after('cta');
            $table->unsignedSmallInteger('calendar_rank')->nullable()->after('secondary_keywords');
            $table->index('calendar_rank');
        });
    }

    public function down(): void
    {
        Schema::table('keywords', function (Blueprint $table) {
            $table->dropIndex(['calendar_rank']);
            $table->dropColumn(['planned_title', 'intent', 'cta', 'secondary_keywords', 'calendar_rank']);
        });
    }
};
