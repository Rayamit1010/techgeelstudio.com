<?php

namespace Tests\Feature;

use App\Agents\BaseAgent;
use Tests\TestCase;

class AgentRegistrySafetyTest extends TestCase
{
    public function test_every_registered_agent_has_department_and_permission_metadata(): void
    {
        $registered = collect(BaseAgent::all())->map(fn (BaseAgent $agent) => $agent->keyName());
        $departmentAgents = collect(config('agents.departments', []))
            ->flatMap(fn (array $department) => $department['agents'] ?? []);
        $permissions = collect(config('agents.permissions', []));

        $this->assertCount($registered->unique()->count(), $registered, 'Agent keys must be unique.');
        $this->assertSame(
            [],
            $registered->diff($departmentAgents)->values()->all(),
            'Every executable agent must belong to a department.'
        );
        $this->assertSame(
            [],
            $registered->diff($permissions->keys())->values()->all(),
            'Every executable agent must declare explicit permissions.'
        );
    }

    public function test_external_delivery_capabilities_require_approval_autonomy(): void
    {
        $deliveryPermissions = ['mail.outbound', 'whatsapp.outbound', 'social.publish'];
        $permissions = collect(config('agents.permissions', []));
        $autonomy = config('agents.autonomy', []);

        $unsafe = $permissions
            ->filter(fn (array $grants) => collect($grants)->intersect($deliveryPermissions)->isNotEmpty())
            ->keys()
            ->filter(fn (string $agent) => ($autonomy[$agent] ?? 'A') !== 'B')
            ->values()
            ->all();

        $this->assertSame([], $unsafe, 'External delivery must remain approval-gated at autonomy B.');
    }
}
