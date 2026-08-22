<?php

namespace App\Console\Commands;

use App\Agents\BaseAgent;
use App\Models\AgentRun;
use Illuminate\Console\Command;

/**
 * Apply config/agents.php to the registry.
 *
 * The org chart lives in config (reviewable in a diff) while the runtime reads
 * the database. This command is the one place the two are reconciled, and it
 * reports drift in both directions: agents in config that have no class, and
 * classes with no department. Both matter — the first makes the registry lie
 * about capability, the second means an agent nobody owns.
 */
class AgentRegistrySyncCommand extends Command
{
    protected $signature = 'agents:registry-sync {--dry-run : Show what would change without writing}';

    protected $description = 'Reconcile config/agents.php (departments, permissions, autonomy) into agent_runs';

    public function handle(): int
    {
        $dry         = (bool) $this->option('dry-run');
        $departments = config('agents.departments', []);
        $permissions = config('agents.permissions', []);
        $autonomy    = config('agents.autonomy', []);

        // Agents that actually exist as classes.
        $implemented = collect(BaseAgent::all())->map(fn ($a) => $a->keyName())->all();

        $assigned = [];
        $updates  = 0;

        foreach ($departments as $slug => $dept) {
            foreach ($dept['agents'] ?? [] as $agentKey) {
                $assigned[] = $agentKey;

                $record = AgentRun::where('agent_key', $agentKey)->first();
                if (! $record) {
                    $this->warn("  config lists '{$agentKey}' in {$slug}, but it has no agent_runs row");
                    continue;
                }

                $changes = [
                    'department'  => $slug,
                    'manager_key' => $dept['manager'] ?? null,
                    'role'        => ($dept['manager'] ?? null) === $agentKey ? 'manager' : 'specialist',
                    'permissions' => $permissions[$agentKey] ?? [],
                    'autonomy'    => $autonomy[$agentKey] ?? 'A',
                ];

                $dirty = collect($changes)->reject(fn ($v, $k) => $record->$k == $v)->all();

                if ($dirty) {
                    $updates++;
                    $this->line("  {$agentKey}: " . implode(', ', array_keys($dirty)));
                    if (! $dry) {
                        $record->update($changes);
                    }
                }
            }
        }

        // Drift, reported rather than silently tolerated.
        $orphans = array_diff($implemented, $assigned);
        $ghosts  = array_diff($assigned, $implemented);

        $this->newLine();
        $this->info($dry ? "Would update {$updates} agent(s)." : "Updated {$updates} agent(s).");

        if ($ghosts) {
            $this->error('  In config but NOT implemented (registry would overstate capability): ' . implode(', ', $ghosts));
        }

        if ($orphans) {
            $this->warn('  Implemented but in no department (nobody owns these): ' . implode(', ', $orphans));
        }

        return self::SUCCESS;
    }
}
