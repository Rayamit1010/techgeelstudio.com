<?php

namespace App\Console\Commands;

use App\Models\MailRule;
use App\Services\MailRuleService;
use Illuminate\Console\Command;

class ProcessMailRulesCommand extends Command
{
    protected $signature = 'mail:process-rules {--limit=50 : Maximum messages per rule}';
    protected $description = 'Apply enabled, non-destructive mailbox automation rules';

    public function handle(MailRuleService $service): int
    {
        $rules = MailRule::with('account')->where('enabled', true)->whereHas('account', fn ($q) => $q->where('active', true))->get();
        foreach ($rules as $rule) {
            try { $result = $service->run($rule, max(1, min(100, (int) $this->option('limit')))); $this->line("{$rule->name}: {$result['applied']} applied"); }
            catch (\Throwable $e) { $rule->update(['last_error' => $e->getMessage(), 'last_run_at' => now()]); $this->warn("{$rule->name}: {$e->getMessage()}"); }
        }
        return self::SUCCESS;
    }
}
