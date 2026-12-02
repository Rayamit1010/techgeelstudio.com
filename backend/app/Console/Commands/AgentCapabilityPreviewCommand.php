<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Process;

class AgentCapabilityPreviewCommand extends Command
{
    protected $signature = 'agents:capability-preview
        {agent : Existing agent key}
        {--service=automation}
        {--audience=b2b}
        {--publisher= : Optional Postiz or TryPost API-shaped preview}
        {--crawl4ai : Use the optional installed Crawl4AI parser on local data}';

    protected $description = 'Review an optional agent capability without running the agent or sending anything';

    public function handle(): int
    {
        if (! app()->environment('local', 'testing', 'staging') || config('marketing_preview.enabled') !== true) {
            $this->error('Capability preview is disabled in this environment.');

            return self::FAILURE;
        }

        $agent = (string) $this->argument('agent');
        $allowed = [
            'smm_manager', 'social_scheduler', 'social_auto_publish',
            'seo_manager', 'competitor_intel', 'technical_seo', 'content_manager', 'follow_up_sequencer',
            'analytics_manager', 'integration_health',
        ];
        if (! in_array($agent, $allowed, true) || ! array_key_exists($agent, config('agents.permissions', []))) {
            $this->error('This agent does not have a capability preview.');

            return self::INVALID;
        }

        $root = dirname(base_path());
        $entry = $root.'/integrations/marketing-preview/extension_preview.py';
        if (! is_file($entry)) {
            $this->error('The preview companion must be installed in this checkout.');

            return self::FAILURE;
        }
        $argv = [
            (string) config('marketing_preview.python'), '-B', $entry,
            '--agent='.$agent,
            '--service='.(string) $this->option('service'),
            '--audience='.(string) $this->option('audience'),
        ];
        if ($this->option('publisher') !== null) {
            $argv[] = '--publisher='.(string) $this->option('publisher');
        }
        if ($this->option('crawl4ai') === true) {
            $argv[] = '--crawl4ai';
        }

        // Do not pass backend, lead or social account credentials to the companion.
        $inherited = array_fill_keys(array_keys(array_merge(getenv(), $_SERVER, $_ENV)), false);
        $env = array_replace($inherited, [
            'PATH' => getenv('PATH') ?: '/usr/local/bin:/usr/bin:/bin',
            'LANG' => 'C.UTF-8',
            'PYTHONNOUSERSITE' => '1',
            'LANGSMITH_TRACING' => 'false',
        ]);

        try {
            $process = Process::path($root)->timeout(45)->env($env)->run($argv);
            $report = json_decode($process->output(), true, 64, JSON_THROW_ON_ERROR);
            if (! $process->successful() || ! is_array($report)
                || ($report['status'] ?? null) !== 'needs_review'
                || ($report['agent'] ?? null) !== $agent
                || ($report['publishable'] ?? null) !== false
                || ($report['sendable'] ?? null) !== false) {
                throw new \RuntimeException('Invalid capability preview result.');
            }
        } catch (\Throwable) {
            $this->error('Preview failed. Existing agents and schedules were not changed.');

            return self::FAILURE;
        }

        $this->output->write($process->output(), false, \Symfony\Component\Console\Output\OutputInterface::OUTPUT_RAW);

        return self::SUCCESS;
    }
}
