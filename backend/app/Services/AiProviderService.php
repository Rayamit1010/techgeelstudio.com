<?php

namespace App\Services;

use App\Models\AiUsage;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AiProviderService
{
    private string $provider;

    /** Which agent is running, so spend can be attributed. Set by BaseAgent. */
    private static ?string $agentKey = null;

    /** Token counts from the most recent HTTP response, or null if it gave none. */
    private ?array $lastUsage = null;

    /**
     * Largest output budget each provider will actually serve.
     *
     * A caller asked for 16,000 tokens per article (sized for Gemini, where a
     * thinking model bills reasoning from the same pool). Groq's free tier caps
     * at 8,000 tokens PER MINUTE across prompt and completion together, so that
     * request could never succeed there - it 429'd every time, three times per
     * article because the caller retries, then failed over to four providers
     * that are all out of credit. The result was a total AI outage that looked
     * like five broken providers instead of one oversized request.
     *
     * Clamping here rather than at the call site means no future caller can
     * reintroduce it.
     */
    private const MAX_OUTPUT_TOKENS = [
        'groq'       => 3000,   // 8k TPM shared with the prompt; leave room for it
        'openrouter' => 4096,
        'gemini'     => 8192,
        'openai'     => 4096,
        'claude'     => 8192,
        'grok'       => 4096,
    ];

    /** Provider => config key holding its API key. Order is the failover order. */
    private const KEYS = [
        'openrouter' => 'services.ai.openrouter_key',
        'gemini'     => 'services.ai.gemini_key',
        'groq'       => 'services.ai.groq_key',
        'openai'     => 'services.ai.openai_key',
        'claude'     => 'services.ai.claude_key',
        'grok'       => 'services.ai.grok_key',
    ];

    public function __construct()
    {
        $this->provider = config('services.ai.provider', 'claude');
    }

    /**
     * Ask the configured provider, falling back to any other provider that has
     * a key when it refuses.
     *
     * This exists because of a real outage, not for symmetry: on 2026-08-22 the
     * image_seo agent processed 1 blog and failed 19, all with "You exceeded
     * your current quota" from Gemini. There was no failover, so one exhausted
     * free tier took down every AI-dependent agent at once. A second configured
     * provider was sitting unused the whole time.
     */
    public function chat(
        string $userMessage,
        string $systemPrompt = '',
        array $history = [],
        int $maxTokens = 1024
    ): string {
        $this->assertWithinBudget();

        $errors = [];

        foreach ($this->chain() as $provider) {
            $this->lastUsage = null;
            $startedAt = microtime(true);

            try {
                $text = $this->dispatch($provider, $userMessage, $systemPrompt, $history, $maxTokens);
                $this->recordUsage($provider, true, null, $startedAt);

                return $text;
            } catch (\Throwable $e) {
                // Record the failure too. A provider that refuses every call
                // still costs us time, and the pattern of refusals is exactly
                // what nobody could see during the 96-day outage.
                $this->recordUsage($provider, false, $e->getMessage(), $startedAt);

                $errors[$provider] = $e->getMessage();
                Log::warning("AI provider [{$provider}] failed, trying next", ['error' => $e->getMessage()]);
            }
        }

        // Every provider refused. Report all of them - being told only about
        // the last one sent us looking in the wrong place for two months.
        $detail = implode(' | ', array_map(
            fn ($p, $m) => "{$p}: " . mb_substr($m, 0, 160),
            array_keys($errors),
            $errors,
        ));

        throw new \RuntimeException(
            $errors ? "All AI providers failed - {$detail}" : 'No AI provider has an API key configured.'
        );
    }

    /** Configured provider first, then every other provider holding a key. */
    private function chain(): array
    {
        $configured = array_keys(array_filter(
            self::KEYS,
            fn ($cfgKey) => (bool) config($cfgKey),
        ));

        return array_values(array_unique(array_merge(
            in_array($this->provider, $configured, true) ? [$this->provider] : [],
            $configured,
        )));
    }

    private function dispatch(
        string $provider,
        string $userMessage,
        string $systemPrompt,
        array $history,
        int $maxTokens
    ): string {
        // Never ask a provider for more than it will serve. Logged, not
        // silent: a quietly shrunk budget would explain a truncated article
        // to nobody.
        $ceiling = self::MAX_OUTPUT_TOKENS[$provider] ?? 0;
        if ($ceiling > 0 && $maxTokens > $ceiling) {
            Log::info("AI budget clamped for [{$provider}]: {$maxTokens} -> {$ceiling}");
            $maxTokens = $ceiling;
        }

        return match ($provider) {
            'openai'      => $this->chatOpenAi($userMessage, $systemPrompt, $history, $maxTokens),
            'gemini'      => $this->chatGemini($userMessage, $systemPrompt, $history, $maxTokens),
            'grok'        => $this->chatGrok($userMessage, $systemPrompt, $history, $maxTokens),
            'groq'        => $this->chatGroq($userMessage, $systemPrompt, $history, $maxTokens),
            'openrouter'  => $this->chatOpenRouter($userMessage, $systemPrompt, $history, $maxTokens),
            default       => $this->chatClaude($userMessage, $systemPrompt, $history, $maxTokens),
        };
    }

    public function generate(string $prompt, string $systemPrompt = '', int $maxTokens = 4096): string
    {
        return $this->chat($prompt, $systemPrompt, [], $maxTokens);
    }

    public function getProvider(): string
    {
        return $this->provider;
    }

    /**
     * Check whether the AI provider is reachable with a lightweight ping.
     * Returns true if available, false otherwise.
     */
    public function isAvailable(): bool
    {
        try {
            $this->chat('Reply with the single word: OK', '', [], 10);
            return true;
        } catch (\Throwable) {
            return false;
        }
    }

    // =====================================================
    // CLAUDE (Anthropic)
    // =====================================================

    private function chatClaude(
        string $userMessage,
        string $systemPrompt,
        array $history,
        int $maxTokens
    ): string {
        $apiKey = config('services.ai.claude_key');
        $model  = config('services.ai.claude_model', 'claude-sonnet-4-6');

        if (!$apiKey) {
            throw new \RuntimeException('Claude API key missing.');
        }

        $messages = [];

        foreach ($history as $h) {
            $messages[] = [
                'role'    => $h['role'],
                'content' => $h['content'],
            ];
        }

        $messages[] = [
            'role'    => 'user',
            'content' => $userMessage,
        ];

        $payload = [
            'model'      => $model,
            'max_tokens' => $maxTokens,
            'messages'   => $messages,
        ];

        if ($systemPrompt) {
            $payload['system'] = $systemPrompt;
        }

        $response = Http::withOptions([
            // 🔥 FIX FOR WINDOWS SSL
            'verify' => base_path('cacert.pem'),
        ])->withHeaders([
            'x-api-key'         => $apiKey,
            'anthropic-version' => '2023-06-01',
            'content-type'      => 'application/json',
        ])->timeout(60)
          ->post('https://api.anthropic.com/v1/messages', $payload);

        if ($response->failed()) {
            $errorBody = $response->json('error.message', $response->body());
            Log::error('Claude API error', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);

            throw new \RuntimeException(
                'Claude API error: ' . $errorBody
            );
        }

        $this->captureUsage($model, $response);
        return $response->json('content.0.text', '');
    }

    // =====================================================
    // OPENAI
    // =====================================================

    private function chatOpenAi(
        string $userMessage,
        string $systemPrompt,
        array $history,
        int $maxTokens
    ): string {
        $apiKey = config('services.ai.openai_key');
        $model  = config('services.ai.openai_model', 'gpt-4o');

        if (!$apiKey) {
            throw new \RuntimeException('OpenAI API key missing.');
        }

        $messages = [];

        if ($systemPrompt) {
            $messages[] = [
                'role'    => 'system',
                'content' => $systemPrompt,
            ];
        }

        foreach ($history as $h) {
            $messages[] = [
                'role'    => $h['role'],
                'content' => $h['content'],
            ];
        }

        $messages[] = [
            'role'    => 'user',
            'content' => $userMessage,
        ];

        $response = Http::withOptions([
            // 🔥 SAME SSL FIX
            'verify' => base_path('cacert.pem'),
        ])->withHeaders([
            'Authorization' => 'Bearer ' . $apiKey,
            'Content-Type'  => 'application/json',
        ])->timeout(60)
          ->post('https://api.openai.com/v1/chat/completions', [
              'model'      => $model,
              'max_tokens' => $maxTokens,
              'messages'   => $messages,
          ]);

        if ($response->failed()) {
            $errorBody = $response->json('error.message', $response->body());
            Log::error('OpenAI API error', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);

            throw new \RuntimeException(
                'OpenAI API error: ' . $errorBody
            );
        }

        $this->captureUsage($model, $response);
        return $response->json('choices.0.message.content', '');
    }

    // =====================================================
    // GOOGLE GEMINI
    // =====================================================

    private function chatGemini(
        string $userMessage,
        string $systemPrompt,
        array $history,
        int $maxTokens
    ): string {
        $apiKey = config('services.ai.gemini_key');
        $model  = config('services.ai.gemini_model', 'gemini-2.0-flash');

        if (!$apiKey) {
            throw new \RuntimeException('Gemini API key missing.');
        }

        $contents = [];

        foreach ($history as $h) {
            $contents[] = [
                'role'  => $h['role'] === 'assistant' ? 'model' : 'user',
                'parts' => [['text' => $h['content']]],
            ];
        }

        $contents[] = [
            'role'  => 'user',
            'parts' => [['text' => $userMessage]],
        ];

        $payload = [
            'contents'         => $contents,
            'generationConfig' => ['maxOutputTokens' => $maxTokens],
        ];

        if ($systemPrompt) {
            $payload['system_instruction'] = [
                'parts' => [['text' => $systemPrompt]],
            ];
        }

        // Use x-goog-api-key header instead of query param — prevents key exposure in server logs
        $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent";

        $response = Http::withOptions([
            'verify' => base_path('cacert.pem'),
        ])->withHeaders([
            'Content-Type'   => 'application/json',
            'x-goog-api-key' => $apiKey,
        ])->timeout(60)
          ->post($url, $payload);

        if ($response->failed()) {
            $errorBody = $response->json('error.message', $response->body());
            Log::error('Gemini API error', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);

            throw new \RuntimeException(
                'Gemini API error: ' . $errorBody
            );
        }

        $this->captureUsage($model, $response);
        return $response->json('candidates.0.content.parts.0.text', '');
    }

    // =====================================================
    // GROK (xAI) — OpenAI-compatible API
    // =====================================================

    private function chatGrok(
        string $userMessage,
        string $systemPrompt,
        array $history,
        int $maxTokens
    ): string {
        $apiKey = config('services.ai.grok_key');
        $model  = config('services.ai.grok_model', 'grok-3');

        if (!$apiKey) {
            throw new \RuntimeException('Grok API key missing.');
        }

        $messages = [];

        if ($systemPrompt) {
            $messages[] = [
                'role'    => 'system',
                'content' => $systemPrompt,
            ];
        }

        foreach ($history as $h) {
            $messages[] = [
                'role'    => $h['role'],
                'content' => $h['content'],
            ];
        }

        $messages[] = [
            'role'    => 'user',
            'content' => $userMessage,
        ];

        $response = Http::withOptions([
            'verify' => base_path('cacert.pem'),
        ])->withHeaders([
            'Authorization' => 'Bearer ' . $apiKey,
            'Content-Type'  => 'application/json',
        ])->timeout(60)
          ->post('https://api.x.ai/v1/chat/completions', [
              'model'      => $model,
              'max_tokens' => $maxTokens,
              'messages'   => $messages,
          ]);

        if ($response->failed()) {
            $errorBody = $response->json('error.message', $response->body());
            Log::error('Grok API error', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);

            throw new \RuntimeException(
                'Grok API error: ' . $errorBody
            );
        }

        $this->captureUsage($model, $response);
        return $response->json('choices.0.message.content', '');
    }

    // =====================================================
    // GROQ — OpenAI-compatible API (fast Llama inference)
    // =====================================================

    private function chatGroq(
        string $userMessage,
        string $systemPrompt,
        array $history,
        int $maxTokens
    ): string {
        $apiKey = config('services.ai.groq_key');
        $model  = config('services.ai.groq_model', 'llama-3.3-70b-versatile');

        if (!$apiKey) {
            throw new \RuntimeException('Groq API key missing.');
        }

        $messages = [];

        if ($systemPrompt) {
            $messages[] = [
                'role'    => 'system',
                'content' => $systemPrompt,
            ];
        }

        foreach ($history as $h) {
            $messages[] = [
                'role'    => $h['role'],
                'content' => $h['content'],
            ];
        }

        $messages[] = [
            'role'    => 'user',
            'content' => $userMessage,
        ];

        $send = fn () => Http::withOptions([
            'verify' => base_path('cacert.pem'),
        ])->withHeaders([
            'Authorization' => 'Bearer ' . $apiKey,
            'Content-Type'  => 'application/json',
        ])->timeout(60)
          ->post('https://api.groq.com/openai/v1/chat/completions', $this->groqPayload($model, $maxTokens, $messages));

        $response = $send();

        // A 429 here is a per-minute budget that refills in seconds, not a dead
        // provider. Failing over immediately spent the call on four providers
        // that are all out of credit and then threw, turning a short wait into
        // a total AI outage. Groq is the only provider with budget, so it is
        // worth waiting for. One retry only - if the minute is genuinely
        // saturated, failing over is then the right move.
        if ($response->status() === 429) {
            // Groq usually puts the wait in the BODY ("Please try again in
            // 26.955s"), not in a Retry-After header. Reading only the header
            // meant falling back to a fixed 12s while Groq was asking for 27,
            // so the retry was guaranteed to fail and the call fell through to
            // four providers with no credit. Prefer the header, then the body
            // hint, then a default; round up and add a small margin because
            // the window has to have fully passed.
            $wait = (int) ($response->header('retry-after') ?: 0);

            if ($wait <= 0 && preg_match('/try again in ([\d.]+)s/i', $response->body(), $m)) {
                $wait = (int) ceil((float) $m[1]) + 1;
            }

            if ($wait <= 0) {
                $wait = 12;
            }

            // Cap the block. Beyond this, failing over (or failing outright) is
            // better than holding an agent run hostage to a free-tier window.
            $wait = min($wait, 40);

            Log::warning("Groq rate-limited (429); waiting {$wait}s then retrying once");
            sleep($wait);
            $response = $send();
        }

        if ($response->failed()) {
            $errorBody = $response->json('error.message', $response->body());
            Log::error('Groq API error', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);

            throw new \RuntimeException(
                'Groq API error: ' . $errorBody
            );
        }

        $this->captureUsage($model, $response);
        return $response->json('choices.0.message.content', '');
    }

    // =====================================================
    // OPENROUTER — OpenAI-compatible, routes to any model
    // =====================================================

    private function chatOpenRouter(
        string $userMessage,
        string $systemPrompt,
        array $history,
        int $maxTokens
    ): string {
        $apiKey = config('services.ai.openrouter_key');
        $model  = config('services.ai.openrouter_model', 'openai/gpt-4o');

        if (!$apiKey) {
            throw new \RuntimeException('OpenRouter API key missing.');
        }

        $messages = [];

        if ($systemPrompt) {
            $messages[] = [
                'role'    => 'system',
                'content' => $systemPrompt,
            ];
        }

        foreach ($history as $h) {
            $messages[] = [
                'role'    => $h['role'],
                'content' => $h['content'],
            ];
        }

        $messages[] = [
            'role'    => 'user',
            'content' => $userMessage,
        ];

        $response = Http::withOptions([
            'verify' => base_path('cacert.pem'),
        ])->withHeaders([
            'Authorization' => 'Bearer ' . $apiKey,
            'Content-Type'  => 'application/json',
            'HTTP-Referer'  => config('services.frontend.url', 'https://techgeekstudio.com'),
            'X-Title'       => 'TechGeekStudio',
        ])->timeout(60)
          ->post('https://openrouter.ai/api/v1/chat/completions', [
              'model'      => $model,
              'max_tokens' => $maxTokens,
              'messages'   => $messages,
          ]);

        if ($response->failed()) {
            $errorBody = $response->json('error.message', $response->body());
            Log::error('OpenRouter API error', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);

            throw new \RuntimeException(
                'OpenRouter API error: ' . $errorBody
            );
        }

        $this->captureUsage($model, $response);
        return $response->json('choices.0.message.content', '');
    }


    /**
     * Groq payload, with the reasoning-model trap handled.
     *
     * gpt-oss spends tokens thinking before it answers, and that thinking is
     * drawn from the same max_tokens budget. Asking for 200 tokens produced an
     * EMPTY content field on 9 of 10 blogs - the model used the whole budget
     * reasoning and had nothing left to say. So: ask for low reasoning effort,
     * and give the budget enough headroom that the answer still fits.
     */
    private function groqPayload(string $model, int $maxTokens, array $messages): array
    {
        $payload = [
            'model'      => $model,
            'max_tokens' => $maxTokens,
            'messages'   => $messages,
        ];

        if (str_contains($model, 'gpt-oss')) {
            $payload['reasoning_effort'] = 'low';
            $payload['max_tokens']       = $maxTokens + 512;
        }

        return $payload;
    }

    // =====================================================
    // COST METERING
    // =====================================================

    /** Attribute subsequent calls to an agent. Pass null to clear. */
    public static function attributeTo(?string $agentKey): void
    {
        self::$agentKey = $agentKey;
    }

    /**
     * Pull token counts out of a provider response.
     *
     * Three different shapes in the wild: Anthropic uses input/output_tokens,
     * the OpenAI-compatible providers use prompt/completion_tokens, and Gemini
     * uses usageMetadata. A provider that reports nothing leaves lastUsage null
     * and the row is stored with zero tokens rather than being dropped.
     */
    private function captureUsage(string $model, $response): void
    {
        $in = $response->json('usage.input_tokens')
            ?? $response->json('usage.prompt_tokens')
            ?? $response->json('usageMetadata.promptTokenCount');

        $out = $response->json('usage.output_tokens')
            ?? $response->json('usage.completion_tokens')
            ?? $response->json('usageMetadata.candidatesTokenCount');

        $this->lastUsage = [
            'model'  => $model,
            'input'  => (int) ($in ?? 0),
            'output' => (int) ($out ?? 0),
        ];
    }

    private function recordUsage(string $provider, bool $success, ?string $error, float $startedAt): void
    {
        $usage = $this->lastUsage ?? ['model' => '(unknown)', 'input' => 0, 'output' => 0];
        $price = $this->priceFor($usage['model']);

        $cost = $price
            ? ($usage['input'] / 1_000_000 * $price['in']) + ($usage['output'] / 1_000_000 * $price['out'])
            : 0.0;

        try {
            AiUsage::create([
                'agent_key'          => self::$agentKey,
                'provider'           => $provider,
                'model'              => mb_substr((string) $usage['model'], 0, 80),
                'prompt_tokens'      => $usage['input'],
                'completion_tokens'  => $usage['output'],
                'total_tokens'       => $usage['input'] + $usage['output'],
                'estimated_cost_usd' => round($cost, 6),
                'cost_known'         => $price !== null,
                'latency_ms'         => (int) round((microtime(true) - $startedAt) * 1000),
                'success'            => $success,
                'error'              => $error ? mb_substr($error, 0, 255) : null,
                'created_at'         => now(),
            ]);
        } catch (\Throwable $e) {
            // Metering must never break the thing it measures.
            Log::warning('Could not record AI usage', ['error' => $e->getMessage()]);
        }
    }


    /**
     * Raise BUDGET_EXCEEDED once per window, not once per refused call.
     *
     * This guard throws on every subsequent AI call for the rest of the day.
     * Emitting from here without a check would put thousands of identical
     * events on the bus — the alarm would become the outage.
     */
    private function announceBudgetStop(string $window, float $spent, float $cap): void
    {
        try {
            $alreadyRaised = \App\Models\AgentEvent::where('name', 'BUDGET_EXCEEDED')
                ->where('created_at', '>=', $window === 'daily' ? now()->startOfDay() : now()->startOfMonth())
                ->exists();

            if ($alreadyRaised) {
                return;
            }

            \App\Services\EventBus::emit('BUDGET_EXCEEDED', [
                'window'    => $window,
                'spent_usd' => round($spent, 4),
                'cap_usd'   => $cap,
            ], null, 'critical', 'ai_provider');
        } catch (\Throwable $e) {
            Log::error('could not raise BUDGET_EXCEEDED', ['error' => $e->getMessage()]);
        }
    }

    /** Longest-prefix match against the pricing table. Null when unpriced. */
    private function priceFor(string $model): ?array
    {
        $table = config('ai.pricing', []);
        $best  = null;
        $bestLen = 0;

        foreach ($table as $prefix => $price) {
            if (str_contains($model, (string) $prefix) && mb_strlen((string) $prefix) > $bestLen) {
                $best    = $price;
                $bestLen = mb_strlen((string) $prefix);
            }
        }

        return $best;
    }

    /**
     * Refuse to spend past the ceiling.
     *
     * Deliberately a hard stop rather than a warning: the failure mode this
     * guards against is an unattended loop at 3am, and a warning nobody reads
     * is what we already had.
     */
    private function assertWithinBudget(): void
    {
        $daily = (float) config('ai.budget.daily_usd', 0);
        if ($daily > 0 && ($spent = AiUsage::spentToday()) >= $daily) {
            $this->announceBudgetStop('daily', $spent, $daily);

            throw new \RuntimeException(
                sprintf('AI daily budget reached: $%.4f of $%.2f. Raise AI_BUDGET_DAILY_USD or wait for midnight.', $spent, $daily)
            );
        }

        $monthly = (float) config('ai.budget.monthly_usd', 0);
        if ($monthly > 0 && ($spent = AiUsage::spentThisMonth()) >= $monthly) {
            $this->announceBudgetStop('monthly', $spent, $monthly);

            throw new \RuntimeException(
                sprintf('AI monthly budget reached: $%.4f of $%.2f. Raise AI_BUDGET_MONTHLY_USD.', $spent, $monthly)
            );
        }
    }
}
