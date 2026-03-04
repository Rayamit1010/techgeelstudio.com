<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('leads', function (Blueprint $table) {
            if (!Schema::hasColumn('leads', 'score')) {
                $table->integer('score')->default(0)->after('status');
            }
            if (!Schema::hasColumn('leads', 'assigned_to')) {
                $table->string('assigned_to')->nullable()->after('score');
            }
            if (!Schema::hasColumn('leads', 'follow_up_at')) {
                $table->timestamp('follow_up_at')->nullable()->after('assigned_to');
            }
            if (!Schema::hasColumn('leads', 'priority')) {
                $table->string('priority', 20)->default('normal')->after('follow_up_at');
            }
        });
    }

    public function down(): void {
        Schema::table('leads', function (Blueprint $table) {
            $cols = ['score', 'assigned_to', 'follow_up_at', 'priority'];
            $existing = array_filter($cols, fn($c) => Schema::hasColumn('leads', $c));
            if ($existing) $table->dropColumn(array_values($existing));
        });
    }
};
