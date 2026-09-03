<?php

namespace Tests\Feature;

use App\Agents\AgentResult;
use App\Agents\BaseAgent;
use App\Models\AgentRun;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * The fleet's central safety property: an agent may only do what
 * config/agents.php grants it, and anything ungranted is denied.
 *
 * 45 agents run unattended on cron with authority to publish to a live site,
 * email real subscribers and chase real invoices. Default-deny is what keeps a
 * newly added agent powerless until someone deliberately grants it something —
 * and until now nothing asserted that it actually denies.
 *
 * The last test is the one most likely to catch a real mistake. It does not
 * check the model at all; it checks that every permission an agent ASKS for at
 * runtime is one it was actually GRANTED. That drift has already happened once
 * here: ad_copy_generator was calling Mail::html while its grant list said
 * nothing about mail (see the comment on that entry in config/agents.php). A
 * mismatch in that direction is a crash in production at the moment the agent
 * tries to do its job — on a cron run, where nobody is watching.
 */
class AgentPermissionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_ungranted_permission_is_denied(): void
    {
        $agent = new PermissionProbeAgent();
        config(['agents.permissions.permission_probe' => ['db.read']]);

        $this->assertFalse($agent->probe('mail.outbound'));
        $this->assertFalse($agent->probe('social.publish'));
        $this->assertFalse($agent->probe('db.write.content'));
    }

    public function test_a_granted_permission_is_allowed(): void
    {
        $agent = new PermissionProbeAgent();
        config(['agents.permissions.permission_probe' => ['db.read', 'mail.outbound']]);

        $this->assertTrue($agent->probe('db.read'));
        $this->assertTrue($agent->probe('mail.outbound'));
    }

    public function test_an_agent_with_no_grants_at_all_can_do_nothing(): void
    {
        // The important default. A newly written agent inherits nothing from
        // the fleet by existing.
        $agent = new PermissionProbeAgent();
        config(['agents.permissions' => []]);

        foreach (['db.read', 'db.write.content', 'mail.outbound', 'ai.generate', 'social.publish'] as $p) {
            $this->assertFalse($agent->probe($p), "ungranted '{$p}' must be denied");
        }
    }

    public function test_require_permission_throws_and_names_both_agent_and_permission(): void
    {
        $agent = new PermissionProbeAgent();
        config(['agents.permissions.permission_probe' => ['db.read']]);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage("agent 'permission_probe' is not granted 'mail.outbound'");

        $agent->demand('mail.outbound');
    }

    public function test_the_database_row_overrides_the_config_default(): void
    {
        // Permissions can be tightened or widened per-agent at runtime without a
        // deploy. The row wins; the config is only the fallback.
        $agent = new PermissionProbeAgent();
        config(['agents.permissions.permission_probe' => ['db.read', 'mail.outbound']]);

        AgentRun::create([
            'agent_key'   => 'permission_probe',
            'name'        => 'Permission Probe',   // NOT NULL in the schema
            'permissions' => ['db.read'],
        ]);
        $agent->loadRecord();

        $this->assertTrue($agent->probe('db.read'));
        $this->assertFalse($agent->probe('mail.outbound'), 'the row must be able to REVOKE a config grant');
    }

    /**
     * Every permission asked for in code must exist in the grant list.
     *
     * Parses the requirePermission('x') calls out of each agent source rather
     * than executing them — running the agents would need the whole world
     * stubbed, and the question here is purely "does the config agree with the
     * code", which is answerable statically.
     */
    public function test_every_permission_an_agent_requires_is_one_it_was_granted(): void
    {
        $mismatches = [];

        foreach (BaseAgent::all() as $agent) {
            $key    = $agent->keyName();
            $source = file_get_contents((new \ReflectionClass($agent))->getFileName());

            preg_match_all("/requirePermission\(\s*'([^']+)'\s*\)/", $source, $m);
            if (empty($m[1])) {
                continue;
            }

            $granted = (array) config("agents.permissions.{$key}", []);

            foreach (array_unique($m[1]) as $needed) {
                if (! in_array($needed, $granted, true)) {
                    $mismatches[] = "{$key} calls requirePermission('{$needed}') but is not granted it";
                }
            }
        }

        $this->assertSame([], $mismatches, implode("\n", $mismatches));
    }
}

/**
 * A stand-in agent. can() and requirePermission() are protected, and testing
 * them through a real agent would drag in that agent's whole run() path — this
 * exposes exactly the two methods under test and nothing else.
 */
class PermissionProbeAgent extends BaseAgent
{
    protected function key(): string { return 'permission_probe'; }

    protected function run(): AgentResult
    {
        return AgentResult::success('never called');
    }

    public function loadRecord(): void
    {
        $this->record = AgentRun::firstOrCreate(['agent_key' => $this->key()]);
    }

    public function probe(string $permission): bool
    {
        return $this->can($permission);
    }

    public function demand(string $permission): void
    {
        $this->requirePermission($permission);
    }
}
