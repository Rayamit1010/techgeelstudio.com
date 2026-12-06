<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\AnalyticsController;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class Ga4PeriodTotalsTest extends TestCase
{
    private const URL = 'https://analyticsdata.googleapis.com/v1beta/properties/99999:batchRunReports';

    protected function setUp(): void
    {
        parent::setUp();
        $this->freezeTime();
        config([
            'services.google.client_id' => 'fake-client',
            'services.google.client_secret' => 'fake-secret',
            'services.google.ga4_refresh_token' => 'fake-refresh',
            'services.analytics.property_id' => '99999',
        ]);
        Cache::put('ga4_access_token', 'fake-token', 60);
        Http::preventStrayRequests();
    }

    public function test_dashboard_route_still_requires_authentication(): void
    {
        $this->getJson('/api/dashboard/analytics/ga4?days=2')->assertUnauthorized();
        Http::assertNothingSent();
    }

    public function test_period_totals_come_from_dimensionless_report_and_trend_stays_daily(): void
    {
        Cache::put('ga4_overview_'.now()->subDay()->toDateString().'_'.now()->toDateString(), ['obsolete' => true], 60);
        Http::fake([
            self::URL => Http::response(['reports' => [
                $this->report([$this->row([150, 100, 60, 0.22, 48.6])]),
                $this->report([$this->row([140, 90, 58, 0.14, 53.9], '20261128'), $this->row([10, 10, 9, 0.94, 1], '20261129')]),
            ]]),
        ]);

        $result = $this->query();
        $this->assertSame(200, $result->getStatusCode());
        $data = $result->getData(true)['data'];
        $this->assertEquals(['page_views' => 150, 'sessions' => 100, 'users' => 60, 'bounce_rate' => 22, 'avg_session' => 49], $data['totals']);
        $this->assertSame([58, 9], array_column($data['trend'], 'users'));
        $this->assertSame(['2026-11-28', '2026-11-29'], array_column($data['trend'], 'date'));
        Http::assertSent(function (HttpRequest $request): bool {
            $batch = $request->data()['requests'];
            return $request->url() === self::URL
                && !isset($batch[0]['dimensions'])
                && $batch[1]['dimensions'] === [['name' => 'date']]
                && $batch[0]['dateRanges'] === [['startDate' => now()->subDay()->toDateString(), 'endDate' => now()->toDateString()]]
                && $batch[0]['dateRanges'] === $batch[1]['dateRanges']
                && $batch[0]['metrics'] === $batch[1]['metrics'];
        });
        $this->assertSame('cache', $this->query()->getData(true)['source']);
        Http::assertSentCount(1);
    }

    public function test_valid_empty_reports_return_zero_without_inventing_a_trend(): void
    {
        Http::fake([self::URL => Http::response(['reports' => [$this->report(), $this->report()]])]);

        $result = $this->query()->getData(true);
        $this->assertSame('ga4', $result['source']);
        $this->assertSame(0, $result['data']['totals']['users']);
        $this->assertSame([], $result['data']['trend']);
    }

    public function test_missing_period_totals_are_not_reconstructed_from_daily_rows_or_cached(): void
    {
        Http::fake([self::URL => Http::response(['reports' => [
            $this->report(),
            $this->report([$this->row([10, 5, 2, 0.1, 22], '20261129')]),
        ]])]);

        for ($i = 0; $i < 2; $i++) {
            $result = $this->query();
            $this->assertSame(502, $result->getStatusCode());
            $this->assertSame('error', $result->getData(true)['source']);
            $this->assertNull($result->getData(true)['data']);
        }
        Http::assertSentCount(2);
    }

    public function test_empty_thresholded_report_is_unavailable_not_zero(): void
    {
        Http::fake([self::URL => Http::response(['reports' => [
            $this->report() + ['metadata' => ['subjectToThresholding' => true]],
            $this->report(),
        ]])]);
        $result = $this->query();
        $this->assertSame(502, $result->getStatusCode());
        $this->assertNull($result->getData(true)['data']);
    }

    private function query(): \Illuminate\Http\JsonResponse
    {
        return app(AnalyticsController::class)->ga4Data(Request::create('/api/dashboard/analytics/ga4?days=2'));
    }

    private function report(array $rows = []): array
    {
        $names = ['screenPageViews', 'sessions', 'totalUsers', 'bounceRate', 'averageSessionDuration'];
        return ['metricHeaders' => array_map(static fn ($name) => ['name' => $name], $names)] + ($rows === [] ? [] : ['rows' => $rows]);
    }

    private function row(array $metrics, ?string $date = null): array
    {
        return ['metricValues' => array_map(static fn ($n) => ['value' => (string) $n], $metrics)]
            + ($date === null ? [] : ['dimensionValues' => [['value' => $date]]]);
    }
}
