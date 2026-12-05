<?php

namespace Tests\Feature;

use App\Models\Blog;
use App\Models\Keyword;
use App\Models\SeoAutopilotConfig;
use App\Models\User;
use App\Services\AiProviderService;
use App\Services\HumanToneContentService;
use App\Services\KeywordPoolService;
use App\Services\SeoAutopilotService;
use App\Services\TopicResearchService;
use App\Support\PublishedPricing;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Mockery;
use Tests\TestCase;

class ContentCalendarTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    private function autopilotUser(): User
    {
        $user = User::factory()->create();
        SeoAutopilotConfig::create([
            'user_id' => $user->id, 'enabled' => true, 'blogs_per_day' => 1,
            'auto_publish' => true, 'content_tone' => 'professional',
        ]);

        return $user;
    }

    public function test_loading_the_calendar_ranks_topics_and_skips_covered_ones(): void
    {
        config(['content_calendar' => [
            ['google ads management cost india', 'Google Ads Cost', 'BOFU', 'Get Free Google Ads Audit', 'ppc fees'],
            ['seo agency vs freelancer', 'Agency vs Freelancer', 'BOFU', 'Get My Free SEO Audit', 'hire seo expert'],
            ['google ads quality score', 'Quality Score Explained', 'TOFU', 'Get Free Google Ads Audit', 'ad rank'],
        ]]);
        $user = $this->autopilotUser();

        // An older keyword with more volume must not jump the calendar.
        Keyword::create(['user_id' => $user->id, 'keyword' => 'crm software for real estate', 'search_volume' => 9000, 'status' => 'tracking']);
        // A previously ranked keyword that has left the calendar loses its rank.
        Keyword::create(['user_id' => $user->id, 'keyword' => 'old calendar topic', 'calendar_rank' => 1, 'status' => 'tracking']);
        // The first topic is already written.
        Blog::create(['slug' => 'gads-cost', 'title' => 'What does Google Ads management cost in India', 'content' => 'x',
            'status' => 'published', 'author_id' => $user->id, 'target_keyword' => 'what does google ads management cost in india']);

        $this->artisan('seo:load-calendar')->assertSuccessful();
        $this->artisan('seo:load-calendar')->assertSuccessful(); // idempotent

        $this->assertSame(5, Keyword::where('user_id', $user->id)->count());
        $this->assertNull(Keyword::where('keyword', 'old calendar topic')->value('calendar_rank'));

        $ordered = app(KeywordPoolService::class)->eligible($user->id)->pluck('keyword')->all();
        $this->assertSame(['seo agency vs freelancer', 'google ads quality score'], array_slice($ordered, 0, 2));
        $this->assertContains('crm software for real estate', $ordered);

        $k = Keyword::where('keyword', 'seo agency vs freelancer')->first();
        $this->assertSame(['title' => 'Agency vs Freelancer', 'intent' => 'BOFU', 'cta' => 'Get My Free SEO Audit', 'secondary' => 'hire seo expert'], $k->brief());
    }

    public function test_the_daily_run_writes_the_calendar_topic_with_its_brief(): void
    {
        $this->mock(TopicResearchService::class, fn ($m) => $m->shouldReceive('bestOpportunity')->andReturn(null));
        Http::fake();
        $user = $this->autopilotUser();
        Keyword::create(['user_id' => $user->id, 'keyword' => 'crm software for real estate', 'search_volume' => 9000, 'status' => 'tracking']);
        Keyword::create(['user_id' => $user->id, 'keyword' => 'seo agency vs freelancer', 'planned_title' => 'SEO Agency vs Freelancer',
            'intent' => 'BOFU', 'cta' => 'Get My Free SEO Audit', 'calendar_rank' => 4, 'status' => 'tracking']);

        $content = Mockery::mock(HumanToneContentService::class);
        $content->shouldReceive('generateArticle')->once()
            ->with('seo agency vs freelancer', [], 'professional', ['title' => 'SEO Agency vs Freelancer', 'intent' => 'BOFU', 'cta' => 'Get My Free SEO Audit'])
            ->andReturn([
                'title' => 'SEO Agency vs Freelancer', 'content' => str_repeat('word ', 300), 'meta_title' => 'SEO Agency vs Freelancer',
                'meta_description' => 'Which to hire.', 'schema_markup' => [], 'tags' => [], 'reading_time' => 2,
                'word_count' => 300, 'ai_tone_score' => 1, 'target_keyword' => 'seo agency vs freelancer',
            ]);
        $images = Mockery::mock(\App\Services\ImageGenerationService::class);
        $images->shouldReceive('generateForBlog')->andReturn(null);

        $result = (new SeoAutopilotService(Mockery::mock(AiProviderService::class), $content, $images))->runDailyPipeline($user->id);

        $this->assertSame(1, $result['blogs_created'], json_encode($result));
        $this->assertSame('seo agency vs freelancer', Blog::value('target_keyword'));
    }

    public function test_the_article_prompt_carries_the_brief_and_only_published_prices(): void
    {
        $prompts = [];
        $ai = Mockery::mock(AiProviderService::class);
        $ai->shouldReceive('generate')->andReturnUsing(function (string $prompt) use (&$prompts) {
            $prompts[] = $prompt;
            return str_contains($prompt, 'JSON')
                ? json_encode(['title' => 'Model title', 'meta_title' => 'Meta', 'meta_description' => 'Desc', 'tags' => ['a'], 'faqs' => []])
                : "# Draft\n\n" . str_repeat('useful words here ', 700);
        });

        $result = (new HumanToneContentService($ai))->generateArticle('seo agency vs freelancer', [], 'professional', [
            'title' => 'SEO Agency vs Freelancer: Which Is Right for Your Business?', 'intent' => 'BOFU', 'cta' => 'Get My Free SEO Audit',
        ]);

        $body = $prompts[0];
        $this->assertStringContainsString('Use this exact H1 title: "SEO Agency vs Freelancer: Which Is Right for Your Business?"', $body);
        $this->assertStringContainsString('ready to hire or buy', $body);
        $this->assertStringContainsString('"Get My Free SEO Audit"', $body);
        $this->assertStringContainsString('Starter: ₹25,000/month', $body);
        $this->assertSame('SEO Agency vs Freelancer: Which Is Right for Your Business?', $result['title']);
    }

    public function test_an_imported_article_is_held_for_editorial_review(): void
    {
        Http::fake();
        $user = $this->autopilotUser();
        $file = tempnam(sys_get_temp_dir(), 'article');
        file_put_contents($file, json_encode([
            'keyword' => 'Digital Marketing Agency Cost India',
            'title' => 'How Much Does a Digital Marketing Agency Cost in India?',
            'meta_title' => 'Digital Marketing Agency Cost in India',
            'meta_description' => 'What agencies charge and why.',
            'tags' => ['pricing'],
            'faqs' => [['question' => 'Is there a setup fee?', 'answer' => 'Not with us.']],
            'content' => "# How Much Does a Digital Marketing Agency Cost in India?\n\n" . str_repeat('plain words ', 400),
        ]));

        $this->artisan('blog:import-article', ['file' => $file])->assertSuccessful();

        $blog = Blog::firstOrFail();
        $this->assertSame('ai_review', $blog->status);
        $this->assertNull($blog->published_at);
        $this->assertSame($user->id, $blog->author_id);
        $this->assertSame('digital marketing agency cost india', $blog->target_keyword);
        $this->assertStringContainsString('Is there a setup fee?', $blog->content);
        $this->assertSame('FAQPage', $blog->schema_markup['faq']['@type']);

        // Importing twice does not duplicate the post.
        $this->artisan('blog:import-article', ['file' => $file])->assertSuccessful();
        $this->assertSame(1, Blog::count());
        unlink($file);
    }

    public function test_prospect_facing_prompts_quote_only_published_prices_and_no_invented_results(): void
    {
        $chatbot = (new \ReflectionMethod(\App\Services\ChatbotService::class, 'systemPrompt'))->invoke(null);
        $this->assertStringContainsString('Starter: ₹25,000/month', $chatbot);

        $sources = [
            $chatbot,
            file_get_contents(app_path('Services/ChatbotKnowledgeBaseService.php')),
            file_get_contents(app_path('Agents/ProposalGeneratorAgent.php')),
            file_get_contents(app_path('Agents/WhatsAppAiAgent.php')),
            file_get_contents(app_path('Http/Controllers/Api/FaqController.php')),
        ];
        foreach ($sources as $text) {
            foreach (['₹15,000/month', '₹12,000/month', '₹15K', 'Rs15,000', '4.2× ROAS', 'We guarantee a 40%'] as $stale) {
                $this->assertStringNotContainsString($stale, $text);
            }
        }
        $this->assertStringContainsString('₹25,000/month', PublishedPricing::oneLiner());
    }
}
