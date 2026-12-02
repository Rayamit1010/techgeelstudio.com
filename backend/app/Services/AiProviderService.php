<?php

namespace App\Services;

use App\Models\AiUsage;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class AiProviderService
{
    private string $provider;

    /** Which agent is running, so spend can be attributed. Set by BaseAgent. */
    private static ?string $agentKey = null;
    private static ?int $clientId = null;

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
        'litellm'    => 8192,
        'groq'       => 3000,   // 8k TPM shared with the prompt; leave room for it
        'openrouter' => 4096,
        'gemini'     => 8192,
        'openai'     => 4096,
        'claude'     => 8192,
        'grok'       => 4096,
    ];

    /** Cache prefix for per-provider circuit breakers. */
    private const BREAKER_PREFIX = 'ai:breaker:';

    /** Provider => config key holding its API key. Order is the failover order. */
    private const KEYS = [
        'litellm'    => 'services.ai.litellm_key',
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
        int $maxTokens = 1024,
        ?string $tier = null
    ): string {
        // Scraped content can contain broken byte sequences. Normalize all
        // provider-bound text once so JSON encoding never fails downstream.
        $userMessage = self::normalizeUtf8($userMessage);
        $systemPrompt = self::normalizeUtf8($systemPrompt);
        $history = array_map(static function (array $message): array {
            foreach (['role', 'content'] as $field) {
                if (array_key_exists($field, $message)) {
                    $message[$field] = self::normalizeUtf8((string) $message[$field]);
                }
            }

            return $message;
        }, $history);

        // Every call gets an owner. Only agents set one explicitly, so the blog
        // autopilot, the chatbot and the dashboard tools - 48% of all tokens -
        // were recorded against nobody and could not be budgeted or tuned.
        $caller = self::$agentKey ?? $this->inferCaller();

        // 'small' routes to a cheaper model with its own rate-limit bucket.
        // Chosen per caller in config/ai.php so no call site has to change.
        $tier ??= (string) (($caller ? config("ai.tiers.{$caller}") : null) ?? 'standard');

        // Reply cache, opt-in per caller. Checked before the budget: a hit
        // costs nothing, so it must not be refused for being over one.
        $ttl      = $caller ? (int) (config("ai.cache_ttl.{$caller}") ?? 0) : 0;
        $cacheKey = $ttl > 0
            // Prompts can contain scraped pages with a broken byte sequence.
            // A cache key must never turn that into a fatal json_encode error;
            // replacing invalid bytes is safe because this key is only a
            // cache identity, not content sent to a provider.
            ? 'ai:reply:' . hash('sha256', json_encode(
                [$systemPrompt, $history, $userMessage, $maxTokens, $tier],
                JSON_INVALID_UTF8_SUBSTITUTE | JSON_UNESCAPED_UNICODE
            ))
            : null;

        if ($cacheKey && is_string($hit = Cache::get($cacheKey)) && trim($hit) !== '') {
            $this->recordCacheHit($caller);

            return $hit;
        }

        $this->assertWithinBudget();

        $errors = [];
        $paused = [];

        foreach ($this->chain() as $provider) {
            // A provider that just told us it has no credit will say the same
            // thing on the next call. In 14 days, 146 calls went to four such
            // providers - each adding latency, some 18s - before reaching the
            // one that works.
            if ($wait = self::breakerOpen($provider)) {
                $paused[$provider] = $wait;
                continue;
            }

            $this->lastUsage = null;
            $startedAt = microtime(true);

            try {
                $text = $this->dispatch($provider, $userMessage, $systemPrompt, $history, $maxTokens, $tier);
                $this->recordUsage($provider, true, null, $startedAt, $caller);
                Cache::forget(self::BREAKER_PREFIX . $provider . ':strikes');

                if ($cacheKey && trim($text) !== '') {
                    Cache::put($cacheKey, $text, $ttl);
                }

                return $text;
            } catch (\Throwable $e) {
                // Record the failure too. A provider that refuses every call
                // still costs us time, and the pattern of refusals is exactly
                // what nobody could see during the 96-day outage.
                $this->recordUsage($provider, false, $e->getMessage(), $startedAt, $caller);
                $this->tripBreaker($provider, $e->getMessage());

                $errors[$provider] = $e->getMessage();
                Log::warning("AI provider [{$provider}] failed, trying next", ['error' => $e->getMessage()]);
            }
        }

        // Every provider refused. Report all of them - being told only about
        // the last one sent us looking in the wrong place for two months.
        $detail = implode(' | ', array_merge(
            array_map(fn ($p, $m) => "{$p}: " . mb_substr($m, 0, 160), array_keys($errors), $errors),
            array_map(fn ($p, $w) => "{$p}: paused {$w}", array_keys($paused), $paused),
        ));

        throw new \RuntimeException(
            ($errors || $paused) ? "All AI providers failed or are paused - {$detail}" : 'No AI provider has an API key configured.'
        );
    }

    private static function normalizeUtf8(string $value): string
    {
        if (preg_match('//u', $value) === 1) {
            return $value;
        }

        $clean = @iconv('UTF-8', 'UTF-8//IGNORE', $value);

        return $clean === false ? '' : $clean;
    }

    /**
     * Ask for JSON and get a decoded array back.
     *
     * Models wrap JSON in fences, add a preamble, or stop mid-object, and each
     * agent had grown its own regex and fallback for it. One repair pass on
     * the small model recovers most bad replies for a fraction of a re-ask.
     *
     * Throws \UnexpectedValueException when the reply is still not JSON; the
     * original text is left in $raw so a caller can keep it.
     */
    public function chatJson(
        string $prompt,
        string $systemPrompt = '',
        int $maxTokens = 1024,
        ?string $tier = null,
        ?string &$raw = null
    ): array {
        $raw  = $this->chat($prompt, $systemPrompt, [], $maxTokens, $tier);
        $data = self::extractJson($raw);

        if ($data === null && trim($raw) !== '') {
            $fixed = $this->chat(
                "Rewrite the following as strictly valid JSON, keeping its structure and content. Output only the JSON.\n\n" . mb_substr($raw, 0, 6000),
                'You repair malformed JSON. You output JSON only.',
                [],
                $maxTokens,
                'small',
            );
            $data = self::extractJson($fixed);
        }

        if ($data === null) {
            throw new \UnexpectedValueException('AI reply was not valid JSON after one repair attempt');
        }

        return $data;
    }

    /** Decode JSON from a model reply, tolerating fences and surrounding prose. */
    public static function extractJson(string $reply): ?array
    {
        $text = trim((string) preg_replace('/^```(?:json)?\s*|\s*```$/m', '', trim($reply)));

        $decoded = json_decode($text, true);
        if (is_array($decoded)) {
            return $decoded;
        }

        $starts = array_filter([strpos($text, '{'), strpos($text, '[')], fn ($p) => $p !== false);
        if (! $starts) {
            return null;
        }

        $start = min($starts);
        $end   = strrpos($text, $text[$start] === '{' ? '}' : ']');
        if ($end === false || $end <= $start) {
            return null;
        }

        $decoded = json_decode(substr($text, $start, $end - $start + 1), true);

        return is_array($decoded) ? $decoded : null;
    }

    // =====================================================
    // CIRCUIT BREAKER
    // =====================================================

    /**
     * How long to stop calling a provider after this error, in seconds.
     *
     * Only errors that predict the next call are worth pausing for. Running
     * out of credit does; a per-minute rate limit or one oversized request
     * does not, and pausing on those would take down the only working
     * provider for no reason.
     */
    public static function pauseFor(string $error): int
    {
        $e = strtolower($error);

        foreach (['credit', 'billing', 'insufficient_quota', 'current quota', 'can only afford',
                  'invalid api key', 'api key not valid', 'invalid x-api-key', 'unauthorized',
                  'does not exist', 'decommissioned'] as $needle) {
            if (str_contains($e, $needle)) {
                return 6 * 3600;
            }
        }

        if (str_contains($e, 'per day')) {
            return 1800;
        }

        if (str_contains($e, 'per minute') || str_contains($e, 'request too large')) {
            return 0;
        }

        foreach (['high demand', 'overloaded', 'timed out', 'curl error 28', 'service unavailable', 'bad gateway'] as $needle) {
            if (str_contains($e, $needle)) {
                return 300;
            }
        }

        return 0;
    }

    /** Human-readable time until the provider is retried, or null if it is not paused. */
    public static function breakerOpen(string $provider): ?string
    {
        $state = Cache::get(self::BREAKER_PREFIX . $provider);
        $left  = is_array($state) ? (int) ($state['until'] ?? 0) - time() : 0;

        if ($left <= 0) {
            return null;
        }

        return $left >= 3600 ? round($left / 3600, 1) . 'h' : max(1, (int) ceil($left / 60)) . 'm';
    }

    /** Every paused provider => ['resumes_in' => '5.8h', 'reason' => '...']. */
    public static function breakerStatus(): array
    {
        $out = [];

        foreach (array_keys(self::KEYS) as $provider) {
            if ($wait = self::breakerOpen($provider)) {
                $out[$provider] = [
                    'resumes_in' => $wait,
                    'reason'     => (string) (Cache::get(self::BREAKER_PREFIX . $provider)['reason'] ?? ''),
                ];
            }
        }

        return $out;
    }

    private function tripBreaker(string $provider, string $error): void
    {
        $seconds = self::pauseFor($error);
        if ($seconds <= 0) {
            return;
        }

        // Long pauses double on each repeat so a provider that stays unpaid
        // costs one probe a day rather than four.
        if ($seconds >= 3600) {
            $strikeKey = self::BREAKER_PREFIX . $provider . ':strikes';
            $strikes   = (int) Cache::get($strikeKey, 0) + 1;
            Cache::put($strikeKey, $strikes, now()->addDays(3));
            $seconds = (int) min($seconds * (2 ** ($strikes - 1)), 86400);
        }

        Cache::put(self::BREAKER_PREFIX . $provider, [
            'until'  => time() + $seconds,
            'reason' => mb_substr($error, 0, 160),
        ], $seconds);

        Log::info("AI provider [{$provider}] paused for {$seconds}s", ['error' => mb_substr($error, 0, 160)]);
    }

    /** The App class that made this call, as a snake_case label. */
    private function inferCaller(): ?string
    {
        foreach (debug_backtrace(DEBUG_BACKTRACE_IGNORE_ARGS, 15) as $frame) {
            $class = $frame['class'] ?? '';

            if ($class !== '' && $class !== self::class && str_starts_with($class, 'App\\')) {
                return mb_substr(Str::snake(class_basename($class)), 0, 60);
            }
        }

        return null;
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
        int $maxTokens,
        string $tier = 'standard'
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
            'litellm'    => $this->chatLiteLlm($userMessage, $systemPrompt, $history, $maxTokens),
            'openai'      => $this->chatOpenAi($userMessage, $systemPrompt, $history, $maxTokens),
            'gemini'      => $this->chatGemini($userMessage, $systemPrompt, $history, $maxTokens),
            'grok'        => $this->chatGrok($userMessage, $systemPrompt, $history, $maxTokens),
            'groq'        => $this->chatGroq($userMessage, $systemPrompt, $history, $maxTokens, $tier),
            'openrouter'  => $this->chatOpenRouter($userMessage, $systemPrompt, $history, $maxTokens),
            default       => $this->chatClaude($userMessage, $systemPrompt, $history, $maxTokens),
        };
    }

    public function generate(string $prompt, string $systemPrompt = '', int $maxTokens = 4096, ?string $tier = null): string
    {
        return $this->chat($prompt, $systemPrompt, [], $maxTokens, $tier);
    }

    public function getProvider(): string
    {
        return $this->provider;
    }

    /**
     * Optional OpenAI-compatible LiteLLM gateway.
     *
     * This path is deliberately opt-in: when LITELLM_API_KEY is absent the
     * existing direct-provider chain is unchanged, making rollback a config
     * change rather than a code rollback.
     */
    private function chatLiteLlm(
        string $userMessage,
        string $systemPrompt,
        array $history,
        int $maxTokens
    ): string {
        $apiKey = config('services.ai.litellm_key');
        $base   = rtrim((string) config('services.ai.litellm_base_url', 'http://127.0.0.1:4000/v1'), '/');
        $model  = (string) config('services.ai.litellm_model', 'techgeek-reasoning');

        if (! $apiKey) {
            throw new \RuntimeException('LiteLLM API key missing.');
        }

        $messages = [];
        if ($systemPrompt !== '') {
            $messages[] = ['role' => 'system', 'content' => $systemPrompt];
        }
        foreach ($history as $h) {
            $messages[] = ['role' => $h['role'], 'content' => $h['content']];
        }
        $messages[] = ['role' => 'user', 'content' => $userMessage];

        $response = Http::withOptions([
            'verify' => base_path('cacert.pem'),
        ])->withToken($apiKey)
          ->acceptJson()
          ->timeout(90)
          ->post($base . '/chat/completions', [
              'model' => $model,
              'max_tokens' => $maxTokens,
              'messages' => $messages,
          ]);

        if ($response->failed()) {
            $errorBody = $response->json('error.message', $response->body());
            Log::error('LiteLLM gateway error', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);
            throw new \RuntimeException('LiteLLM gateway error: ' . $errorBody);
        }

        $this->captureUsage($model, $response);

        return (string) $response->json('choices.0.message.content', '');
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
        int $maxTokens,
        string $tier = 'standard'
    ): string {
        $apiKey     = config('services.ai.groq_key');
        $smallModel = (string) (config('services.ai.groq_small_model') ?: 'openai/gpt-oss-20b');
        $model      = $tier === 'small'
            ? $smallModel
            : (string) (config('services.ai.groq_model') ?: 'openai/gpt-oss-120b');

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

        $fitted = self::fitGroqRequest($messages, $maxTokens, (int) (config('ai.groq_tpm') ?? 8000));
        if ($fitted < $maxTokens) {
            Log::info("Groq output budget fitted to the per-minute bucket: {$maxTokens} -> {$fitted}");
            $maxTokens = $fitted;
        }

        $send = fn (string $useModel) => Http::withOptions([
            'verify' => base_path('cacert.pem'),
        ])->withHeaders([
            'Authorization' => 'Bearer ' . $apiKey,
            'Content-Type'  => 'application/json',
        ])->timeout(60)
          ->post('https://api.groq.com/openai/v1/chat/completions', $this->groqPayload($useModel, $maxTokens, $messages));

        $response = $send($model);

        // Each Groq model has its own per-minute bucket. When the large one is
        // saturated, a short request can go to the small model immediately
        // instead of sleeping for up to 40 seconds. Long-form writing keeps
        // waiting for the large model, where quality matters more than speed.
        if ($response->status() === 429 && $model !== $smallModel && $maxTokens <= 1500
            && ! str_contains(strtolower($response->body()), 'per day')) {
            $fallback = $send($smallModel);

            if ($fallback->successful()) {
                Log::info("Groq {$model} rate-limited; served by {$smallModel} instead of waiting");
                $model    = $smallModel;
                $response = $fallback;
            }
        }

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
            $response = $send($model);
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
     * Shrink the output budget so prompt + output fits one per-minute bucket.
     *
     * Groq counts the prompt plus max_tokens against the limit before it runs
     * anything, and refused 12 requests in 14 days as "Request too large" that
     * would have fit with a smaller output budget. The estimate is deliberately
     * pessimistic (3.5 characters per token) and includes the reasoning
     * headroom groqPayload() adds. A prompt that cannot fit is left to fail.
     */
    public static function fitGroqRequest(array $messages, int $maxTokens, int $tokensPerMinute = 8000): int
    {
        $chars = array_sum(array_map(fn ($m) => mb_strlen((string) ($m['content'] ?? '')), $messages));
        $room  = ($tokensPerMinute - 200) - ((int) ceil($chars / 3.5) + 512);

        return $room >= $maxTokens ? $maxTokens : max(256, $room);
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

    public static function withClientAttribution(?int $clientId, callable $operation): mixed
    {
        $previous = self::$clientId;
        self::$clientId = $clientId;
        try {
            return $operation();
        } finally {
            self::$clientId = $previous;
        }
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

    private function recordUsage(string $provider, bool $success, ?string $error, float $startedAt, ?string $caller = null): void
    {
        $usage = $this->lastUsage ?? ['model' => '(unknown)', 'input' => 0, 'output' => 0];
        $price = $this->priceFor($usage['model']);

        $cost = $price
            ? ($usage['input'] / 1_000_000 * $price['in']) + ($usage['output'] / 1_000_000 * $price['out'])
            : 0.0;

        try {
            AiUsage::create([
                'agent_key'          => $caller ?? self::$agentKey,
                'client_id'          => self::$clientId,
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


    /** A reply served from cache: recorded so the savings are visible, at zero cost. */
    private function recordCacheHit(?string $caller): void
    {
        try {
            AiUsage::create([
                'agent_key'  => $caller,
                'client_id'  => self::$clientId,
                'provider'   => 'cache',
                'model'      => 'cache',
                'cost_known' => true,
                'success'    => true,
                'created_at' => now(),
            ]);
        } catch (\Throwable $e) {
            Log::warning('Could not record AI cache hit', ['error' => $e->getMessage()]);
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

        // Per-agent ceilings. The fleet-wide cap alone let one looping agent
        // spend the whole day's allowance - and on Groq's free tier the scarcer
        // resource is requests (1,000 a day per model, shared with the blog
        // autopilot), not dollars. Only agents are capped; the autopilot and
        // the chatbot are the work the caps protect.
        if (! self::$agentKey) {
            return;
        }

        $record = \App\Agents\BaseAgent::currentRecord();
        $calls  = (int) ($record?->config['ai_daily_calls'] ?? config('ai.budget.per_agent_daily_calls') ?? 0);
        $usd    = (float) ($record?->cost_limit_usd ?: (config('ai.budget.per_agent_daily_usd') ?? 0));

        if ($calls <= 0 && $usd <= 0) {
            return;
        }

        $today = AiUsage::where('agent_key', self::$agentKey)
            ->where('created_at', '>=', now()->startOfDay())
            ->where('provider', '!=', 'cache');

        if ($calls > 0 && ($made = (clone $today)->count()) >= $calls) {
            throw new \RuntimeException(sprintf(
                'AI daily budget reached for agent %s: %d of %d calls. Raise ai_daily_calls in its config.',
                self::$agentKey, $made, $calls
            ));
        }

        if ($usd > 0 && ($spent = (float) $today->sum('estimated_cost_usd')) >= $usd) {
            throw new \RuntimeException(sprintf(
                'AI daily budget reached for agent %s: $%.4f of $%.2f. Raise its cost_limit_usd.',
                self::$agentKey, $spent, $usd
            ));
        }
    }
}
