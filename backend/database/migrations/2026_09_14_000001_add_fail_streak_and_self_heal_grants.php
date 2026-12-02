<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Run-level failure tracking, and the two self-heal grants that use it.
 *
 * fail_streak counts consecutive failed runs. Department managers used to infer
 * it from error-level log rows, which also carry security findings, so an
 * audit that found something looked like a broken agent.
 *
 * Rows with their own permission list override config/agents.php, so the new
 * grants are added to those rows too.
 */
return new class extends Migration
{
    private const GRANTS = [
        'operations_manager' => 'agents.pause',
        'security_audit'     => 'fs.tighten_secret_modes',
    ];

    public function up(): void
    {
        if (! Schema::hasColumn('agent_runs', 'fail_streak')) {
            Schema::table('agent_runs', function (Blueprint $table) {
                $table->unsignedSmallInteger('fail_streak')->default(0)->after('fail_count');
            });
        }

        foreach (self::GRANTS as $agent => $permission) {
            $row = DB::table('agent_runs')->where('agent_key', $agent)->first();

            if (! $row || ! $row->permissions) {
                continue;
            }

            $granted = json_decode($row->permissions, true) ?: [];

            if (! in_array($permission, $granted, true)) {
                $granted[] = $permission;
                DB::table('agent_runs')->where('agent_key', $agent)->update(['permissions' => json_encode($granted)]);
            }
        }
    }

    public function down(): void
    {
        foreach (self::GRANTS as $agent => $permission) {
            $row = DB::table('agent_runs')->where('agent_key', $agent)->first();

            if ($row && $row->permissions) {
                $granted = array_values(array_diff(json_decode($row->permissions, true) ?: [], [$permission]));
                DB::table('agent_runs')->where('agent_key', $agent)->update(['permissions' => json_encode($granted)]);
            }
        }

        if (Schema::hasColumn('agent_runs', 'fail_streak')) {
            Schema::table('agent_runs', fn (Blueprint $table) => $table->dropColumn('fail_streak'));
        }
    }
};
