<?php

namespace Tests\Feature;

use App\Models\Blog;
use App\Models\Keyword;
use App\Models\SeoAutopilotConfig;
use App\Models\User;
use App\Services\AiProviderService;
use App\Services\HumanToneContentService;
use App\Services\ImageGenerationService;
use App\Services\SeoAutopilotService;
use App\Services\TopicResearchService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Mockery;
use Tests\TestCase;

/**
 * When every AI provider failed, the generator returned a canned article with the
 * keyword swapped in, and the autopilot published it. 48 of 96 live posts were
 * that one template, asserting "hundreds of Indian businesses", "3-5x faster",
 * "40-120% more organic traffic" and a price table that wasn't ours.
 */
class FallbackContentNotPublishedTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    public function test_a_failed_generation_is_flagged_and_carries_no_invented_claims(): void
    {
        $ai = Mockery::mock(AiProviderService::class);
        $ai->shouldReceive('generate')->andThrow(new \RuntimeException('all providers out of credit'));

        $result = (new HumanToneContentService($ai))->generateArticle('local seo delhi');

        $this->assertTrue($result['used_fallback'], 'a failed generation must be flagged');

        // Even the flagged text must not assert things nobody measured.
        foreach (['3–5x', '40–120%', 'hundreds of Indian businesses', '25% annually', "India's top", '₹10,000–₹25,000'] as $claim) {
            $this->assertStringNotContainsString($claim, $result['content']);
            $this->assertStringNotContainsString($claim, $result['meta_description']);
        }
    }

    public function test_the_autopilot_publishes_nothing_when_generation_fell_back(): void
    {
        $this->mock(TopicResearchService::class, fn ($m) => $m->shouldReceive('bestOpportunity')->andReturn(null));

        $user = User::factory()->create();
        SeoAutopilotConfig::create([
            'user_id' => $user->id,
            'enabled' => true,
            'blogs_per_day' => 1,
            'auto_publish' => true,
            'content_tone' => 'technical',
        ]);
        Keyword::create([
            'user_id' => $user->id,
            'keyword' => 'local seo delhi',
            'search_volume' => 500,
            'difficulty' => 20,
            'status' => 'tracking',
        ]);

        $content = Mockery::mock(HumanToneContentService::class);
        $content->shouldReceive('generateArticle')->andReturn([
            'title' => 'Local Seo Delhi — Complete Guide 2026',
            'content' => 'canned text',
            'meta_title' => 'Local Seo Delhi Guide',
            'meta_description' => 'A practical guide.',
            'schema_markup' => [],
            'tags' => [],
            'reading_time' => 5,
            'word_count' => 1100,
            'ai_tone_score' => 0,
            'target_keyword' => 'local seo delhi',
            'used_fallback' => true,
        ]);
        $images = Mockery::mock(ImageGenerationService::class);
        $images->shouldReceive('generateForBlog')->andReturn(null);

        $result = (new SeoAutopilotService(Mockery::mock(AiProviderService::class), $content, $images))
            ->runDailyPipeline($user->id);

        $this->assertSame(0, Blog::count(), json_encode($result));
        $this->assertSame(0, $result['blogs_created']);
    }
}
