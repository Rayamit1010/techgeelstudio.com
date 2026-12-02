<?php

namespace App\Console\Commands;

use App\Models\AgentEvent;
use App\Models\AgentTask;
use App\Services\EventBus;
use Illuminate\Console\Command;

/**
 * Drain the event bus into tasks.
 *
 * Runs on the same cron tick as the agents. There is no long-lived worker on
 * this host, so "event-driven" here means "picked up within a few minutes",
 * not "instantly" — which is honest about what shared hosting can deliver and
 * is fast enough for every event this business actually raises.
 */
class AgentEventsCommand extends Command
{
    protected $signature = 'agents:events
                            {--limit=50 : Maximum events to dispatch this run}
                            {--emit=    : Emit a test event by name, then dispatch}
                            {--status   : Show bus state without dispatching}';

    protected $description = 'Route pending events onto the task queue';

    public function handle(): int
    {
        if ($this->option('status')) {
            return $this->showStatus();
        }

        if ($name = $this->option('emit')) {
            $event = EventBus::emit($name, ['emitted_by' => 'console', 'at' => now()->toIso8601String()], null, 'info', 'console');
            $this->info("Emitted {$event->name} (id {$event->id})");
        }

        $result = (new EventBus())->dispatchPending((int) $this->option('limit'));

        $this->info(sprintf(
            'Events routed: %d  |  tasks created: %d  |  no route: %d',
            $result['processed'], $result['tasks'], $result['skipped'],
        ));

        $stuck = AgentEvent::whereNull('processed_at')
            ->where('attempts', '>=', EventBus::MAX_ATTEMPTS)->count();

        if ($stuck > 0) {
            $this->warn("  {$stuck} event(s) exhausted their retries and are no longer being dispatched.");
        }

        return self::SUCCESS;
    }

    private function showStatus(): int
    {
        $this->info('Event bus');
        $this->line(str_repeat('─', 54));
        $this->line('  unprocessed : ' . AgentEvent::whereNull('processed_at')->count());
        $this->line('  processed   : ' . AgentEvent::whereNotNull('processed_at')->count());
        $this->newLine();

        $this->info('Task queue');
        $this->line(str_repeat('─', 54));
        $rows = AgentTask::selectRaw('status, COUNT(*) c')->groupBy('status')->pluck('c', 'status');

        if ($rows->isEmpty()) {
            $this->line('  (empty)');

            return self::SUCCESS;
        }

        foreach ($rows as $status => $count) {
            $this->line(sprintf('  %-18s %d', $status, $count));
        }

        return self::SUCCESS;
    }
}
