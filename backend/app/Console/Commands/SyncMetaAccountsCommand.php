<?php

namespace App\Console\Commands;

use App\Models\MetaAccount;
use App\Services\MetaGraphService;
use Illuminate\Console\Command;

class SyncMetaAccountsCommand extends Command
{
    protected $signature = 'meta:sync-accounts {--id= : Sync one account}';
    protected $description = 'Verify connected Meta pages and refresh account health';

    public function handle(MetaGraphService $graph): int
    {
        $accounts = MetaAccount::where('status', '!=', 'revoked')->when($this->option('id'), fn ($q) => $q->whereKey($this->option('id')))->get();
        foreach ($accounts as $account) {
            try {
                $page = $graph->page($account->access_token, (string) $account->page_id);
                $instagram = $page['instagram_business_account'] ?? [];
                $account->update(['page_name' => $page['name'] ?? $account->page_name, 'instagram_account_id' => $instagram['id'] ?? $account->instagram_account_id, 'instagram_username' => $instagram['username'] ?? $account->instagram_username, 'status' => 'connected', 'last_error' => null, 'last_sync_at' => now()]);
                $this->info("Synced Meta account {$account->id}");
            } catch (\Throwable $error) {
                $account->update(['status' => 'error', 'last_error' => 'Meta token check failed.', 'last_sync_at' => now()]);
                $this->warn("Meta account {$account->id} needs attention");
            }
        }
        return self::SUCCESS;
    }
}
