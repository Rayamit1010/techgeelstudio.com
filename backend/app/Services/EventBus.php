<?php

namespace App\Services;

use App\Models\AgentEvent;
use App\Models\AgentTask;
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
        $routes    = config('agents.event_routes', []);
        $processed = $tasks = $skipped = 0;

        foreach (AgentEvent::pending(self::MAX_ATTEMPTS)->limit($limit)->get() as $event) {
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
