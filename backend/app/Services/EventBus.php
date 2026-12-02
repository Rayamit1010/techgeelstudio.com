<?php

namespace App\Services;

use App\Models\AgentEvent;
use App\Models\AgentTask;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * The company event bus.
 *
 * Emitting records a durable row; dispatching turns each unprocessed row into
 * agent tasks according to the declarative routes in config/agents.php.
 *
 * A route creates TASKS. It never executes arbitrary code and never calls an
 * agent directly. That is deliberate: an event arriving from a webhook or a
 * scraped page is untrusted input, and the worst it can do here is enqueue a
 * task that a permitted agent later picks up, inside its own authority and
 * cost limits.
 */
class EventBus
{
    /** How many times a failing event is retried before it is left alone. */
    public const MAX_ATTEMPTS = 3;

    public static function emit(
        string $name,
        array $payload = [],
        ?int $clientId = null,
        string $severity = 'info',
        ?string $source = null,
    ): AgentEvent {
        $event = AgentEvent::create([
            'name'       => strtoupper($name),
            'source'     => $source,
            'client_id'  => $clientId,
            'payload'    => $payload,
            'severity'   => $severity,
            'created_at' => now(),
        ]);

        Log::info("event emitted: {$event->name}", ['id' => $event->id, 'client' => $clientId]);

        return $event;
    }

    /**
     * Turn pending events into tasks.
     *
     * @return array{processed:int, tasks:int, skipped:int}
     */
    public function dispatchPending(int $limit = 50): array
    {
        // Lock the selected events until their task records and routing receipts commit.
        return DB::transaction(fn () => $this->dispatchLocked($limit), 3);
    }

    private function dispatchLocked(int $limit): array
    {
        $routes    = config('agents.event_routes', []);
        $processed = $tasks = $skipped = 0;

        foreach (AgentEvent::pending(self::MAX_ATTEMPTS)->orderBy('id')->limit($limit)->lockForUpdate()->get() as $event) {
            $event->increment('attempts');

            $handlers = $routes[$event->name] ?? null;

            if (! $handlers) {
                // An event nobody listens to is not a failure. Mark it done so
                // it stops being re-read, but say so in the record.
                $event->update([
                    'processed_at'   => now(),
                    'handler_result' => 'no route configured',
                ]);
                $skipped++;
                continue;
            }

            try {
                $created = [];

                foreach ($handlers as $handler) {
                    // A condition nobody has resolved yet re-emits its event on
                    // every scan. Creating a fresh task each time turned ONE
                    // unresolved finding into 378 identical approval requests
                    // over 19 days — the world-readable .env backups were asked
                    // about every 6 hours, and the pile made operations_manager
                    // warn "the queue is not draining" 1,683 times.
                    //
                    // A human-approval task is a question. Asking it 378 times
                    // does not make it 378 questions, and the duplicates buried
                    // the 9 genuinely different ones. Attach the new evidence to
                    // the open request instead.
                    $objective = $handler['objective'] ?? "Handle {$event->name}";
                    $department = $handler['department'] ?? 'operations';

                    // Fold only a genuine repeat. Folding every event with the
                    // same objective also merged DIFFERENT work: two leads in one
                    // tick shared one "qualify the new lead" task, the second
                    // lead's id overwrote the first, and the first lead was
                    // never qualified. Escalations fold (one question, asked
                    // once); a route marked 'coalesce' wakes a sweep that covers
                    // every event, so it folds while the task is still queued;
                    // anything else folds only into a task with the same payload.
                    $approval = (bool) ($handler['approval'] ?? false);
                    $coalesce = (bool) ($handler['coalesce'] ?? false);

                    $open = AgentTask::whereNotIn('status', AgentTask::TERMINAL)
                        ->where('objective', $objective)
                        ->where('department', $department)
                        ->where('client_id', $event->client_id)
                        ->where('assigned_agent', $handler['agent'] ?? null)
                        ->where('context->event', $event->name)
                        ->orderBy('id')
                        ->get()
                        ->first(fn (AgentTask $t) => $approval
                            || ($coalesce && $t->status !== AgentTask::RUNNING)
                            || (! $coalesce && $t->inputs == $event->payload));

                    if ($open) {
                        // Keep the newest evidence and count how long this has
                        // gone unanswered, so the age of the request is visible.
                        $ctx = $open->context ?? [];
                        $ctx['duplicate_events'] = ($ctx['duplicate_events'] ?? 0) + 1;
                        $ctx['last_seen_event_id'] = $event->id;
                        $ctx['last_seen_at'] = now()->toDateTimeString();

                        $open->update(['context' => $ctx, 'inputs' => $event->payload]);
                        $created[] = $open->task_uid . ' (existing)';
                        continue;
                    }

                    $task = AgentTask::create([
                        'department'        => $handler['department'] ?? 'operations',
                        'manager_key'       => $handler['manager'] ?? null,
                        'assigned_agent'    => $handler['agent'] ?? null,
                        'client_id'         => $event->client_id,
                        'objective'         => $handler['objective'] ?? "Handle {$event->name}",
                        'context'           => ['event' => $event->name, 'event_id' => $event->id],
                        'inputs'            => $event->payload,
                        'priority'          => $handler['priority'] ?? self::priorityFor($event->severity),
                        'risk'              => $handler['risk'] ?? 'low',
                        'approval_required' => (bool) ($handler['approval'] ?? false),
                        'status'            => AgentTask::PENDING,
                    ]);

                    $created[] = $task->task_uid;
                    $tasks++;
                }

                $event->update([
                    'processed_at'   => now(),
                    'handled_by'     => 'event_bus',
                    'handler_result' => count($created) . ' task(s): ' . implode(', ', $created),
                ]);
                $processed++;
            } catch (\Throwable $e) {
                // Leave processed_at null so it is retried, up to MAX_ATTEMPTS.
                $event->update(['handler_result' => 'error: ' . mb_substr($e->getMessage(), 0, 200)]);
                Log::error("event routing failed: {$event->name}", ['error' => $e->getMessage()]);
            }
        }

        return ['processed' => $processed, 'tasks' => $tasks, 'skipped' => $skipped];
    }

    private static function priorityFor(string $severity): int
    {
        return match ($severity) {
            'critical' => 1,
            'warning'  => 3,
            default    => 5,
        };
    }
}
