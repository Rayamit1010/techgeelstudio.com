<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $permissions = json_encode([
            'db.read', 'alerts.write', 'mail.draft', 'mail.edit', 'mail.send', 'mail.delete',
        ]);

        DB::table('agent_runs')->updateOrInsert(
            ['agent_key' => 'email_accounts'],
            [
                'name'        => 'Email Accounts Agent',
                'description' => 'Inventories configured email identities and manages admin-reviewed drafts, edits, sends, and discards without exposing mailbox credentials or inbox contents.',
                'category'    => 'devops',
                'department'  => 'devops',
                'role'        => 'specialist',
                'schedule'    => 'every_6h',
                'enabled'     => true,
                'config'      => json_encode([]),
                'permissions' => $permissions,
                'autonomy'    => 'B',
                'health_status' => 'ONLINE',
                'updated_at'  => now(),
                'created_at'  => now(),
            ],
        );
    }

    public function down(): void
    {
        DB::table('agent_runs')->where('agent_key', 'email_accounts')->delete();
    }
};
