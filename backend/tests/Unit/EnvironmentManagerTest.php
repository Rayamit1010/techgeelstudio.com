<?php

namespace Tests\Unit;

use App\Services\EnvironmentManager;
use PHPUnit\Framework\TestCase;

class EnvironmentManagerTest extends TestCase
{
    public function test_masks_secret_values_for_display(): void
    {
        $manager = new EnvironmentManager();

        $masked = $manager->formatForDisplay('OPENAI_API_KEY', 'sk-test-12345678');

        $this->assertStringEndsWith('5678', $masked);
        $this->assertNotSame('sk-test-12345678', $masked);
        $this->assertGreaterThan(4, strlen($masked));
    }

    public function test_keeps_plain_text_values_visible_for_safe_keys(): void
    {
        $manager = new EnvironmentManager();

        $value = $manager->formatForDisplay('AI_PROVIDER', 'claude');

        $this->assertSame('claude', $value);
    }
}
