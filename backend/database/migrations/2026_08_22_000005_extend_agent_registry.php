<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Turn agent_runs into a real registry.
 *
 * It already held identity and scheduling. What was missing was everything
 * needed to run agents as an organisation: which department they sit in, who
 * manages them, what they are permitted to touch, and what they may spend.
 *
 * `permissions` is the least-privilege list from the security model. Null or
 * empty means the agent may do nothing beyond read its own inputs, so a newly
 * registered agent is powerless until something is granted explicitly.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('agent_runs', function (Blueprint $table) {
            $table->string('department', 40)->nullable()->after('category');
            $table->string('role', 20)->default('specialist')->after('department'); // executive|manager|specialist
            $table->string('manager_key', 60)->nullable()->after('role');

            $table->json('permissions')->nullable()->after('config');
            $table->json('kpis')->nullable()->after('permissions');

            // Autonomy level: A autonomous, B needs approval, C must escalate.
            $table->char('autonomy', 1)->default('A')->after('kpis');

            $table->decimal('cost_limit_usd', 8, 4)->nullable()->after('autonomy');
            $table->unsignedTinyInteger('retry_limit')->default(3)->after('cost_limit_usd');

            $table->string('health_status', 12)->default('ONLINE')->after('last_summary');
        });
    }

    public function down(): void
    {
        Schema::table('agent_runs', function (Blueprint $table) {
            $table->dropColumn([
                'department', 'role', 'manager_key', 'permissions', 'kpis',
                'autonomy', 'cost_limit_usd', 'retry_limit', 'health_status',
            ]);
        });
    }
};
