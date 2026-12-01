<?php

namespace Tests\Feature;

use App\Models\AiUsage;
use App\Services\AiProviderService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AiProviderServiceTest extends TestCase
{
    use RefreshDatabase;

    private const GROQ_OK = ['choices' => [['message' => ['content' => 'hello']]], 'usage' => ['prompt_tokens' => 10, 'completion_tokens' => 5]];

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.ai.provider'       => 'claude',
            'services.ai.claude_key'     => 'c',
            'services.ai.groq_key'       => 'g',
            'services.ai.openrouter_key' => null,
            'services.ai.gemini_key'     => null,
            'services.ai.openai_key'     => null,
            'services.ai.grok_key'       => null,
            'services.ai.groq_model'       => 'openai/gpt-oss-120b',
            'services.ai.groq_small_model' => 'openai/gpt-oss-20b',
        ]);
        Cache::flush();
        AiProviderService::attributeTo(null);
    }

    protected function tearDown(): void
    {
        AiProviderService::attributeTo(null);
        parent::tearDown();
    }

    public function test_a_provider_out_of_credit_is_not_called_again(): void
    {
        Http::fake([
            'api.anthropic.com/*' => Http::response(['error' => ['message' => 'Your credit balance is too low to access the Anthropic API.']], 400),
            'api.groq.com/*'      => Http::response(self::GROQ_OK),
        ]);

        $ai = new AiProviderService();
        $this->assertSame('hello', $ai->chat('one'));
        $this->assertSame('hello', $ai->chat('two'));

        $claudeCalls = collect(Http::recorded())->filter(fn ($pair) => str_contains($pair[0]->url(), 'anthropic'))->count();
        $this->assertSame(1, $claudeCalls, 'claude should be paused after its first credit error');
        $this->assertArrayHasKey('claude', AiProviderService::breakerStatus());
    }

    public function test_a_per_minute_rate_limit_does_not_pause_the_provider(): void
    {
        $this->assertSame(0, AiProviderService::pauseFor('Groq API error: Rate limit reached for model `openai/gpt-oss-120b` on tokens per minute (TPM): Limit 8000'));
        $this->assertSame(0, AiProviderService::pauseFor('Groq API error: Request too large for model `openai/gpt-oss-120b`'));
        $this->assertSame(6 * 3600, AiProviderService::pauseFor('OpenRouter API error: This request requires more credits, or fewer max_tokens. You requested up to 400 tokens, but can only afford 23.'));
        $this->assertSame(6 * 3600, AiProviderService::pauseFor('OpenAI API error: You have no credits remaining.'));
        $this->assertSame(300, AiProviderService::pauseFor('Gemini API error: This model is currently experiencing high demand.'));
    }

    public function test_calls_are_attributed_to_the_calling_class_and_small_tier_uses_the_small_model(): void
    {
        config(['services.ai.provider' => 'groq', 'ai.tiers.ai_provider_service_test_caller' => 'small']);
        Http::fake(['api.groq.com/*' => Http::response(self::GROQ_OK)]);

        // Attribution keys off the first App\ class on the stack, so the caller
        // has to live in that namespace.
        if (! class_exists('App\Support\AiProviderServiceTestCaller')) {
            eval('namespace App\Support; class AiProviderServiceTestCaller { public function ask(): string { return (new \App\Services\AiProviderService())->chat("hi"); } }');
        }
        (new \App\Support\AiProviderServiceTestCaller())->ask();

        Http::assertSent(fn (Request $r) => $r['model'] === 'openai/gpt-oss-20b');
        $this->assertSame('ai_provider_service_test_caller', AiUsage::first()->agent_key);
    }

    public function test_identical_prompts_are_served_from_cache_when_enabled_for_the_caller(): void
    {
        config(['services.ai.provider' => 'groq', 'ai.cache_ttl.cached_agent' => 60]);
        Http::fake(['api.groq.com/*' => Http::response(self::GROQ_OK)]);
        AiProviderService::attributeTo('cached_agent');

        $ai = new AiProviderService();
        $ai->chat('same prompt');
        $this->assertSame('hello', $ai->chat('same prompt'));

        Http::assertSentCount(1);
        $this->assertSame(1, AiUsage::where('provider', 'cache')->count());
    }

    public function test_invalid_utf8_in_prompt_does_not_break_cache_key_generation(): void
    {
        config(['services.ai.provider' => 'groq', 'ai.cache_ttl.invalid_utf8_agent' => 60]);
        Http::fake(['api.groq.com/*' => Http::response(self::GROQ_OK)]);
        AiProviderService::attributeTo('invalid_utf8_agent');

        $reply = (new AiProviderService())->chat("broken byte \xB5", '', [], 100);

        $this->assertSame('hello', $reply);
        Http::assertSentCount(1);
    }

    public function test_an_agent_over_its_daily_call_cap_is_refused(): void
    {
        config(['services.ai.provider' => 'groq', 'ai.budget.per_agent_daily_calls' => 1, 'ai.budget.per_agent_daily_usd' => 0]);
        Http::fake(['api.groq.com/*' => Http::response(self::GROQ_OK)]);
        AiProviderService::attributeTo('busy_agent');

        $ai = new AiProviderService();
        $ai->chat('first');

        $this->expectExceptionMessage('budget reached for agent busy_agent');
        $ai->chat('second');
    }

    public function test_a_saturated_large_model_serves_short_requests_from_the_small_model(): void
    {
        config(['services.ai.provider' => 'groq']);
        Http::fake(['api.groq.com/*' => Http::sequence()
            ->push(['error' => ['message' => 'Rate limit reached on tokens per minute (TPM). Please try again in 20s']], 429)
            ->push(self::GROQ_OK)]);

        $this->assertSame('hello', (new AiProviderService())->chat('short', '', [], 400));

        $models = collect(Http::recorded())->map(fn ($pair) => $pair[0]['model'])->all();
        $this->assertSame(['openai/gpt-oss-120b', 'openai/gpt-oss-20b'], $models);
    }

    public function test_chat_json_repairs_a_malformed_reply_once(): void
    {
        config(['services.ai.provider' => 'groq']);
        Http::fake(['api.groq.com/*' => Http::sequence()
            ->push(['choices' => [['message' => ['content' => 'Sure! {"a": 1,,}']]]])
            ->push(['choices' => [['message' => ['content' => "```json\n{\"a\": 1}\n```"]]]])]);

        $this->assertSame(['a' => 1], (new AiProviderService())->chatJson('give json'));
    }

    public function test_json_extraction_and_groq_fitting(): void
    {
        $this->assertSame([['q' => 'x']], AiProviderService::extractJson("Here you go:\n[{\"q\": \"x\"}]\nThanks"));
        $this->assertNull(AiProviderService::extractJson('no json here'));

        $this->assertSame(3000, AiProviderService::fitGroqRequest([['content' => str_repeat('a', 3500)]], 3000));
        $this->assertLessThan(3000, AiProviderService::fitGroqRequest([['content' => str_repeat('a', 16000)]], 3000));
    }
}
