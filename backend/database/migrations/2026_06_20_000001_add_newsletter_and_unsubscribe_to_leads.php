<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Widen source_type from a fixed enum to a plain string. Newsletter signups
        // and lead-magnet sources (seo_checklist, ppc_budget_template, …) are written
        // by the controllers but were never valid enum members. Using the portable
        // schema builder keeps this correct on both MySQL (MODIFY COLUMN) and SQLite
        // (where an enum is a CHECK constraint that would otherwise reject them).
        Schema::table('leads', function (Blueprint $table) {
            $table->string('source_type', 50)->default('contact_form')->change();
        });

        // One-click unsubscribe support. Any lead with unsubscribed_at set must be
        // excluded from every campaign send (CAN-SPAM / GDPR compliance).
        if (!Schema::hasColumn('leads', 'unsubscribed_at')) {
            Schema::table('leads', function (Blueprint $table) {
                $table->timestamp('unsubscribed_at')->nullable()->after('status');
                $table->index('unsubscribed_at');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('leads', 'unsubscribed_at')) {
            Schema::table('leads', function (Blueprint $table) {
                $table->dropIndex(['unsubscribed_at']);
                $table->dropColumn('unsubscribed_at');
            });
        }
    }
};
