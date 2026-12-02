<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('seo_autopilot_configs', 'publish_days')) {
            return;
        }
        Schema::table('seo_autopilot_configs', function (Blueprint $table) {
            // Weekday numbers (1 = Monday ... 7 = Sunday) the daily phase may run
            // on. NULL keeps the old behaviour of running every day.
            $table->json('publish_days')->nullable();
        });
    }

    public function down(): void
    {
        if (! Schema::hasColumn('seo_autopilot_configs', 'publish_days')) {
            return;
        }
        Schema::table('seo_autopilot_configs', function (Blueprint $table) {
            $table->dropColumn('publish_days');
        });
    }
};
