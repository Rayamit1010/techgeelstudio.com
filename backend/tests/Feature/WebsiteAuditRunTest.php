<?php

namespace Tests\Feature;

use App\Models\WebsiteAuditRun;
use App\Services\WebsiteAuditService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WebsiteAuditRunTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_report_exposes_raw_metrics_and_is_stored_without_visitor_data(): void
    {
        $html = '<html lang="en"><head><title>Dental Clinic in Noida | Smile Care</title>'
            . '<meta name="viewport" content="width=device-width">'
            . '<meta name="description" content="Family dental clinic in Noida Sector 62 offering cleanings, braces and implants.">'
            . '</head><body><h1>Smile Care</h1><img src="a.jpg" alt="Clinic"><img src="b.jpg"></body></html>';

        $report = app(WebsiteAuditService::class)->buildReport('https://smile.example/', $html, 800, 200);

        $this->assertSame(1, $report['metrics']['h1_count']);
        $this->assertSame(2, $report['metrics']['images']);
        $this->assertSame(1, $report['metrics']['images_alt']);
        $this->assertTrue($report['metrics']['viewport']);
        $this->assertFalse($report['metrics']['canonical']);

        $run = WebsiteAuditRun::record($report, 'tool');

        $this->assertSame('smile.example', $run->host);
        $this->assertSame('pass', $run->checks['H1 heading']);
        $this->assertSame('warn', $run->checks['Canonical tag']);
        $this->assertSame($report['score'], $run->score);
        $this->assertArrayNotHasKey('ip', $run->getAttributes());
    }
}
