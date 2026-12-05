<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MetaPilotReportTest extends TestCase
{
    use RefreshDatabase;

    public function test_report_needs_admin_and_filters_by_cohort_dates_and_test_flag(): void
    {
        $url = '/api/dashboard/leads/meta-pilot?from=2026-12-05&to=2026-12-11';
        $this->getJson($url)->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create());

        $rows = [
            ['utm_content' => 'proof', 'status' => 'qualified', 'created_at' => '2026-12-05 00:00:00'],
            ['utm_content' => 'proof', 'status' => 'new', 'created_at' => '2026-12-11 23:59:59'],
            ['utm_content' => 'audit', 'status' => 'won', 'created_at' => '2026-12-10 04:00:00'],
            ['utm_content' => '=arbitrary', 'status' => 'contacted'],
            ['utm_content' => 'audit', 'is_test' => true],
            ['utm_content' => 'audit', 'utm_campaign' => 'other_campaign'],
            ['utm_content' => 'proof', 'channel' => 'organic_search'],
            ['utm_content' => 'proof', 'source_type' => 'newsletter'],
            ['utm_content' => 'proof', 'created_at' => '2026-12-04 23:59:59'],
            ['utm_content' => 'audit', 'created_at' => '2026-12-12 00:00:00'],
        ];
        foreach ($rows as $i => $attributes) {
            $lead = new Lead($attributes + [
                'name' => 'Sample', 'email' => "sample{$i}@example.com", 'is_test' => false,
                'status' => 'new', 'source_type' => 'contact_form', 'channel' => 'meta_ads',
                'utm_campaign' => 'tx_pm_ab',
            ]);
            $lead->created_at = $attributes['created_at'] ?? '2026-12-08 07:00:00';
            $lead->saveQuietly();
        }
        $this->getJson($url)->assertOk()->assertExactJson([
            'campaign' => 'tx_pm_ab', 'timezone' => 'UTC', 'from' => '2026-12-05', 'to' => '2026-12-11',
            'variants' => [
                ['variant' => 'proof', 'inquiries' => 2, 'qualified_or_later' => 1, 'won' => 0],
                ['variant' => 'audit', 'inquiries' => 1, 'qualified_or_later' => 1, 'won' => 1],
                ['variant' => 'unassigned', 'inquiries' => 1, 'qualified_or_later' => 0, 'won' => 0],
            ],
        ]);
        $this->getJson('/api/dashboard/leads/meta-pilot?from=2026-12-05')->assertUnprocessable();
        $this->getJson('/api/dashboard/leads/meta-pilot?from=2026-12-01&to=2027-02-10')->assertUnprocessable();
    }
}
