<?php

namespace Tests\Unit;

use App\Services\IntegrationHealthService;
use Tests\TestCase;

class IntegrationHealthServiceTest extends TestCase
{
    public function test_report_is_secret_free_and_marks_missing_external_credentials(): void
    {
        config([
            'services.google.client_id' => null,
            'services.google.client_secret' => null,
            'services.google.gsc_refresh' => null,
            'services.google.gsc_site' => null,
            'services.google.ga4_refresh_token' => null,
            'services.analytics.property_id' => null,
            'services.pagespeed.key' => null,
            'services.bing.key' => null,
            'services.serper.key' => null,
            'services.dataforseo.login' => null,
            'services.dataforseo.password' => null,
            'services.serp.key' => null,
        ]);

        $report = app(IntegrationHealthService::class)->report();

        $this->assertSame('blocked', $report['checks']['search_console']['status']);
        $this->assertSame('blocked', $report['checks']['ga4']['status']);
        $this->assertSame('blocked', $report['checks']['pagespeed']['status']);
        $this->assertSame('blocked', $report['checks']['backlink_data']['status']);
        $this->assertSame('blocked', $report['checks']['gitlab_hosted_ci']['status']);
        $this->assertSame('ready', $report['checks']['production_deploy']['status']);

        $json = json_encode($report, JSON_THROW_ON_ERROR);
        $this->assertStringNotContainsString('refresh_token', $json);
        $this->assertStringNotContainsString('api_key', $json);
    }
}
