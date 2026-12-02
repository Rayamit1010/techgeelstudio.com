<?php

namespace Tests\Feature;

use App\Models\Lead;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class KpiExportTest extends TestCase
{
    use RefreshDatabase;

    private function lead(array $attrs): Lead
    {
        $lead = Lead::create(array_merge(['name' => 'Test Person', 'email' => uniqid() . '@example.com', 'status' => 'new', 'score' => 50], $attrs));
        if (isset($attrs['created_at'])) {
            $lead->forceFill(['created_at' => $attrs['created_at']])->saveQuietly();
        }
        return $lead;
    }

    public function test_the_export_is_hidden_until_a_token_is_configured_and_rejects_wrong_tokens(): void
    {
        config(['services.kpi_export.token' => null]);
        $this->get('/api/reports/kpi.csv?token=anything')->assertNotFound();

        config(['services.kpi_export.token' => 'right-token']);
        $this->get('/api/reports/kpi.csv')->assertNotFound();
        $this->get('/api/reports/kpi.csv?token=wrong')->assertNotFound();
        $this->get('/api/reports/kpi.csv?token=right-token')->assertOk();
    }

    public function test_it_aggregates_leads_by_day_and_channel_without_personal_data(): void
    {
        config(['services.kpi_export.token' => 't']);
        $day = Carbon::parse('2026-09-10 06:00:00', 'UTC');
        $this->lead(['channel' => 'google_ads', 'status' => 'won', 'deal_value' => 60000, 'score' => 80, 'created_at' => $day]);
        $this->lead(['channel' => 'google_ads', 'status' => 'meeting_booked', 'score' => 60, 'created_at' => $day]);
        $this->lead(['channel' => 'google_ads', 'status' => 'lost', 'score' => 20, 'created_at' => $day]);
        $this->lead(['channel' => null, 'status' => 'new', 'name' => 'Secret Name', 'created_at' => $day]);
        Carbon::setTestNow('2026-09-14 12:00:00');

        $res = $this->get('/api/reports/kpi.csv?token=t&days=30')->assertOk();
        $csv = $res->getContent();
        $lines = array_map('str_getcsv', array_filter(explode("\n", trim($csv))));

        $this->assertSame(['date', 'channel', 'leads', 'qualified_leads', 'meetings', 'proposals', 'won', 'lost', 'revenue_won_inr', 'avg_lead_score'], $lines[0]);
        $google = array_values(array_filter($lines, fn ($l) => $l[1] === 'google_ads'))[0];
        $this->assertSame(['2026-09-10', 'google_ads', '3', '2', '2', '1', '1', '1', '60000', '53.3'], $google);
        $this->assertContains('unknown', array_column($lines, 1));
        $this->assertStringNotContainsString('Secret Name', $csv);
        $this->assertStringNotContainsString('@example.com', $csv);
        $noHeader = $this->get('/api/reports/kpi.csv?token=t&days=30&header=0')->getContent();
        $this->assertStringStartsWith('2026-09-10,', $noHeader);
        Carbon::setTestNow();
    }
}
