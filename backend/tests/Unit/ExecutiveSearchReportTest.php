<?php

namespace Tests\Unit;

use App\Console\Commands\ExecutiveReportCommand;
use App\Services\SearchConsoleService;
use Mockery;
use ReflectionMethod;
use Tests\TestCase;

class ExecutiveSearchReportTest extends TestCase
{
    public function test_failed_totals_are_reported_as_unavailable(): void
    {
        $gsc = Mockery::mock(SearchConsoleService::class);
        $gsc->shouldReceive('status')->once()->andReturn(SearchConsoleService::OK);
        $gsc->shouldReceive('totals')->once()->andReturnNull();
        $gsc->shouldReceive('lastError')->once()->andReturn('HTTP 403');
        $this->app->instance(SearchConsoleService::class, $gsc);

        $report = $this->searchSection();

        $this->assertStringContainsString('Search Console data unavailable: HTTP 403', $report);
        $this->assertStringNotContainsString('clicks 0', $report);
    }

    public function test_successful_zero_totals_and_unavailable_comparison_are_distinct(): void
    {
        $totals = ['clicks' => 0, 'impressions' => 0, 'position' => 0.0, 'ctr' => 0.0];
        $gsc = Mockery::mock(SearchConsoleService::class);
        $gsc->shouldReceive('status')->once()->andReturn(SearchConsoleService::OK);
        $gsc->shouldReceive('totals')->times(3)->andReturn($totals, $totals, null);
        $gsc->shouldReceive('searchAnalytics')->once()->andReturnNull();
        $this->app->instance(SearchConsoleService::class, $gsc);

        $report = $this->searchSection();

        $this->assertStringContainsString('clicks 0, impressions 0 (comparison unavailable)', $report);
        $this->assertStringContainsString('Query breakdown unavailable.', $report);
        $this->assertStringContainsString('avg position: unavailable (no impressions)', $report);
    }

    private function searchSection(): string
    {
        $method = new ReflectionMethod(ExecutiveReportCommand::class, 'searchSection');

        return implode("\n", $method->invoke(new ExecutiveReportCommand));
    }
}
