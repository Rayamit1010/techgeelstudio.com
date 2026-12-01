<?php

namespace Tests\Feature;

use App\Agents\AgentResult;
use App\Agents\BaseAgent;
use App\Agents\CompetitorIntelAgent;
use App\Agents\OperationsManagerAgent;
use App\Agents\SecurityAuditAgent;
use App\Models\AgentEvent;
use App\Models\AgentRun;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class AgentPhase2Test extends TestCase
{
    use RefreshDatabase;

    private function failingAgent(): BaseAgent
    {
        return new class extends BaseAgent {
            public bool $fail = true;

            protected function key(): string { return 'flaky_agent'; }

            protected function run(): AgentResult
            {
                return $this->fail ? AgentResult::failure('upstream refused') : AgentResult::success('ok');
            }
        };
    }

    public function test_fail_streak_counts_consecutive_failed_runs_and_resets_on_success(): void
    {
        AgentRun::create(['agent_key' => 'flaky_agent', 'name' => 'Flaky', 'enabled' => true, 'schedule' => 'every_5min']);
        $agent = $this->failingAgent();

        foreach (range(1, 3) as $i) {
            $agent->execute();
            $this->travel(6)->minutes();
        }
        $this->assertSame(3, (int) AgentRun::where('agent_key', 'flaky_agent')->value('fail_streak'));

        $agent->fail = false;
        $agent->execute();
        $this->assertSame(0, (int) AgentRun::where('agent_key', 'flaky_agent')->value('fail_streak'));
    }

    public function test_operations_manager_pauses_a_chronically_failing_agent_but_never_a_monitor(): void
    {
        Mail::fake();
        AgentRun::create(['agent_key' => 'operations_manager', 'name' => 'Ops', 'enabled' => true, 'schedule' => 'every_15min']);
        AgentRun::create(['agent_key' => 'flaky_agent', 'name' => 'Flaky', 'enabled' => true, 'schedule' => 'hourly',
            'fail_streak' => 6, 'last_summary' => 'upstream refused']);
        AgentRun::create(['agent_key' => 'security_audit', 'name' => 'Security', 'enabled' => true, 'schedule' => 'every_6h',
            'fail_streak' => 9]);

        $result = (new OperationsManagerAgent())->execute();

        $flaky = AgentRun::where('agent_key', 'flaky_agent')->first();
        $this->assertStringContainsString('1 agent(s) paused', $result->summary);
        $this->assertFalse($flaky->enabled);
        $this->assertSame(0, (int) $flaky->fail_streak);
        $this->assertSame('upstream refused', $flaky->config['paused']['last_error']);
        $this->assertTrue((bool) AgentRun::where('agent_key', 'security_audit')->value('enabled'));
        $this->assertSame(1, AgentEvent::where('name', 'AGENT_FAILING')->where('payload->agent', 'flaky_agent')->count());
    }

    public function test_secret_file_mode_is_tightened_and_verified(): void
    {
        if (PHP_OS_FAMILY === 'Windows') {
            $this->markTestSkipped('POSIX file modes');
        }

        $file = tempnam(sys_get_temp_dir(), 'env');
        chmod($file, 0644);

        $this->assertTrue(SecurityAuditAgent::tightenToOwnerOnly($file));
        clearstatcache(true, $file);
        $this->assertSame(0600, fileperms($file) & 0777);
        unlink($file);
    }

    public function test_ad_copy_parser_reads_markdown_formatted_replies(): void
    {
        $reply = "**VARIANT 1:**  
**H1:** Delhi SEO Agency  
**H2:** Get More Leads
**H3:** Free Audit

**D1:** Grow organic traffic.
**D2:** Talk to us today.
**QUALITY:** 8/10 — clear

### Variant 2
- H1: PPC That Converts
- H2: Lower Cost Per Lead
- H3: Start This Week
D1: Campaigns built for India.
D2: Book a call.
QUALITY: 7/10";

        $variants = (new \App\Agents\AdCopyGeneratorAgent())->parseGoogleForTest($reply, 2);

        $this->assertSame(['Delhi SEO Agency', 'PPC That Converts'], array_column($variants, 'h1'));
        $this->assertSame('Talk to us today.', $variants[0]['d2']);
    }

    public function test_ad_copy_parser_accepts_numbered_variant_headings(): void
    {
        $reply = "### Variant #1\n- H1: SEO for Delhi businesses\n- H2: Get found locally\n- H3: Start today\n- D1: Practical SEO help.\n- D2: Book a free audit.\n\n2. Variant 2:\nH1: Better leads\nH2: Grow with confidence\nH3: Talk to TechGeek\nD1: Strategy built for your goals.\nD2: Contact our team.";

        $variants = (new \App\Agents\AdCopyGeneratorAgent())->parseGoogleForTest($reply, 2);

        $this->assertCount(2, $variants);
        $this->assertSame('SEO for Delhi businesses', $variants[0]['h1']);
        $this->assertSame('Better leads', $variants[1]['h1']);
    }

    public function test_ad_copy_parser_accepts_structured_json_from_ai_provider(): void
    {
        $reply = json_encode([
            'variants' => [
                ['headlines' => ['SEO for Delhi', 'Get found locally', 'Start today'], 'descriptions' => ['Practical SEO help.', 'Book a free audit.'], 'quality_score' => 8],
            ],
        ]);

        $variants = (new \App\Agents\AdCopyGeneratorAgent())->parseGoogleForTest($reply, 3);

        $this->assertCount(1, $variants);
        $this->assertSame('SEO for Delhi', $variants[0]['h1']);
        $this->assertSame('Book a free audit.', $variants[0]['d2']);
    }

    public function test_competitor_fingerprint_ignores_urls_order_and_dates_but_not_new_topics(): void
    {
        $a = "[SEO trends](https://x.com/a?v=123) [Content ideas](https://x.com/b) Posted 12 Sep";
        $b = "[Content ideas](https://x.com/b?cache=zz9) [SEO trends](https://x.com/a) Posted 19 Sep";
        $c = $a . ' [Voice search guide](https://x.com/c)';

        $this->assertSame(CompetitorIntelAgent::fingerprint($a), CompetitorIntelAgent::fingerprint($b));
        $this->assertNotSame(CompetitorIntelAgent::fingerprint($a), CompetitorIntelAgent::fingerprint($c));
    }

    public function test_competitor_pages_are_only_analysed_when_their_content_changes(): void
    {
        Mail::fake();
        config([
            'services.ai.provider' => 'groq', 'services.ai.groq_key' => 'g',
            'services.ai.groq_model' => 'openai/gpt-oss-120b', 'services.ai.groq_small_model' => 'openai/gpt-oss-20b',
            'services.ai.claude_key' => null, 'services.ai.openai_key' => null, 'services.ai.gemini_key' => null,
            'services.ai.openrouter_key' => null, 'services.ai.grok_key' => null,
            'ai.cache_ttl.competitor_intel' => 0,
        ]);

        $page = 'Blog. How to grow with SEO in 2026. Posted 12 Sep. ' . str_repeat('Content marketing ideas for brands. ', 10);
        Http::fake([
            'r.jina.ai/*'    => Http::sequence()->push($page)->push(str_replace('12 Sep', '19 Sep', $page)),
            'api.groq.com/*' => Http::response(['choices' => [['message' => ['content' => 'analysis']]]]),
        ]);

        AgentRun::create(['agent_key' => 'competitor_intel', 'name' => 'Competitor intel', 'enabled' => true,
            'schedule' => 'weekly', 'config' => ['competitors' => 'https://example.com/blog']]);

        $first = (new CompetitorIntelAgent())->execute();
        $this->travel(8)->days();
        $second = (new CompetitorIntelAgent())->execute();

        $this->assertStringContainsString('brief sent', $first->summary);
        // Only the date changed, so the second week spends no AI calls.
        $this->assertStringContainsString('No competitor changes', $second->summary);
        $this->assertSame(2, collect(Http::recorded())->filter(fn ($p) => str_contains($p[0]->url(), 'groq'))->count());
    }
}
