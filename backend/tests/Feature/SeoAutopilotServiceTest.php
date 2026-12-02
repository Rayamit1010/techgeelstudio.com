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

class SeoAutopilotServiceTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Mockery::close();

        parent::tearDown();
    }

    /**
     * Stop topic research from choosing the keyword for us.
     *
     * selectKeywordsForDailyRun() asks researchDrivenKeyword() FIRST — "a
     * corroborated, uncovered gap beats the static table" — and only falls
     * through to the create/refresh logic when that returns null. These two
     * tests are about the fall-through, and they predate that feature.
     *
     * Left unstubbed the real service resolves out of the container and makes
     * live network calls, so the pipeline chose a researched topic instead of
     * the tracked keyword, the generateArticle() mock had no handler for it,
     * generation failed, and both counters stayed 0. The assertion then said
     * only "0 is not 1", and CI's continue-on-error hid it for months.
     */
    private function withoutTopicResearch(): void
    {
        $this->mock(
            TopicResearchService::class,
            fn ($m) => $m->shouldReceive('bestOpportunity')->andReturn(null),
        );
    }

    public function test_daily_pipeline_refreshes_existing_url_instead_of_creating_duplicate_post(): void
    {
        $this->withoutTopicResearch();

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
            'keyword' => 'seo services india',
            'search_volume' => 3600,
            'difficulty' => 42,
            'status' => 'tracking',
        ]);

        $existing = Blog::create([
            'slug' => 'existing-seo-services-india',
            'title' => 'Old SEO Services India Guide',
            'excerpt' => 'Old excerpt',
            'content' => 'Old content',
            'target_keyword' => 'seo services india',
            'seo_title' => 'Old SEO title',
            'seo_description' => 'Old SEO description that is long enough.',
            'schema_markup' => [],
            'tags' => ['seo'],
            'reading_time' => 5,
            'word_count' => 900,
            'ai_generated' => true,
            'ai_tone_score' => 1.2,
            'status' => 'published',
            'author_id' => $user->id,
            'published_at' => now()->subDays(20),
        ]);

        $ai = Mockery::mock(AiProviderService::class);
        $content = Mockery::mock(HumanToneContentService::class);
        $imageService = Mockery::mock(ImageGenerationService::class);
        $imageService->shouldReceive('generateForBlog')->andReturn(null);
        $content->shouldReceive('generateArticle')
            ->once()
            ->with('seo services india', [], 'technical', [])
            ->andReturn([
                'title' => 'SEO Services India That Actually Rank',
                'content' => 'Updated content for SEO services India.',
                'meta_title' => 'SEO Services India | Fresh Guide',
                'meta_description' => 'Updated SEO services India guide for businesses ready to rank.',
                'schema_markup' => ['article' => ['headline' => 'SEO Services India That Actually Rank']],
                'tags' => ['seo services india', 'agency seo'],
                'reading_time' => 11,
                'word_count' => 2200,
                'ai_tone_score' => 4.5,
                'target_keyword' => 'seo services india',
            ]);

        $service = new SeoAutopilotService($ai, $content, $imageService);

        $result = $service->runDailyPipeline($user->id);

        // The pipeline reports which branch it took in `steps` and `summary`, so
        // dump the whole result on failure. Without this the assertion says only
        // "0 is not 1", which is what left this failing test uninformative while
        // CI's continue-on-error hid it entirely.
        $context = fn (string $what) => $what . ': ' . json_encode(
            $result,
            JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE,
        );

        $this->assertSame(1, Blog::count(), $context('unexpected blog count'));
        $this->assertSame(0, $result['blogs_created'], $context('expected no new post'));
        $this->assertSame(1, $result['blogs_refreshed'], $context('expected the existing URL to be refreshed'));

        $existing->refresh();

        $this->assertSame('existing-seo-services-india', $existing->slug);
        $this->assertSame('SEO Services India That Actually Rank', $existing->title);
        $this->assertSame('published', $existing->status);
        $this->assertSame('seo services india', $existing->target_keyword);
        $this->assertSame(2200, $existing->word_count);
        $this->assertNotNull($existing->published_at);
    }

    public function test_daily_pipeline_skips_refresh_when_auto_publish_is_disabled(): void
    {
        $this->withoutTopicResearch();

        $user = User::factory()->create();

        SeoAutopilotConfig::create([
            'user_id' => $user->id,
            'enabled' => true,
            'blogs_per_day' => 1,
            'auto_publish' => false,
            'content_tone' => 'casual',
        ]);

        Keyword::create([
            'user_id' => $user->id,
            'keyword' => 'seo services india',
            'search_volume' => 3600,
            'difficulty' => 42,
            'status' => 'tracking',
        ]);

        $existing = Blog::create([
            'slug' => 'existing-seo-services-india',
            'title' => 'Old SEO Services India Guide',
            'excerpt' => 'Old excerpt',
            'content' => 'Old content',
            'target_keyword' => 'seo services india',
            'seo_title' => 'Old SEO title',
            'seo_description' => 'Old SEO description that is long enough.',
            'schema_markup' => [],
            'tags' => ['seo'],
            'reading_time' => 5,
            'word_count' => 900,
            'ai_generated' => true,
            'ai_tone_score' => 1.2,
            'status' => 'published',
            'author_id' => $user->id,
            'published_at' => now()->subDays(20),
        ]);

        $ai = Mockery::mock(AiProviderService::class);
        $content = Mockery::mock(HumanToneContentService::class);
        $imageService = Mockery::mock(ImageGenerationService::class);
        $imageService->shouldReceive('generateForBlog')->andReturn(null);
        $content->shouldNotReceive('generateArticle');

        $service = new SeoAutopilotService($ai, $content, $imageService);

        $result = $service->runDailyPipeline($user->id);

        $this->assertSame(1, Blog::count());
        $this->assertSame(0, $result['blogs_created']);
        $this->assertSame(0, $result['blogs_refreshed']);

        $existing->refresh();

        $this->assertSame('Old SEO Services India Guide', $existing->title);
        $this->assertSame('published', $existing->status);

        $contentStep = collect($result['steps'])->firstWhere('action', 'content_generation');
        $this->assertNotNull($contentStep);
        $this->assertSame('skipped', $contentStep['status']);
    }
}
