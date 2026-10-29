<?php

namespace Tests\Unit;

use App\Agents\BaseAgent;
use Tests\TestCase;

class AgentCapabilityManifestTest extends TestCase
{
    public function test_registered_agents_have_unique_keys_and_capability_contracts(): void
    {
        $agents = BaseAgent::all();
        $keys = array_map(fn (BaseAgent $agent) => $agent->keyName(), $agents);

        $this->assertNotEmpty($keys);
        $this->assertSame(count($keys), count(array_unique($keys)));

        foreach ($agents as $agent) {
            $this->assertNotSame('', $agent->keyName());
            $this->assertIsArray(config("agents.permissions.{$agent->keyName()}", []));
        }
    }
}
