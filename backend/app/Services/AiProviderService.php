<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AiProviderService
{
    private string $provider;

    public function __construct()
    {
        $this->provider = config('services.ai.provider', 'claude');
    }

    public function chat(
        string $userMessage,
        string $systemPrompt = '',
        array $history = [],
        int $maxTokens = 1024
    ): string {
        return match ($this->provider) {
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

        $response = Http::withOptions([
            'verify' => base_path('cacert.pem'),
        ])->withHeaders([
            'Authorization' => 'Bearer ' . $apiKey,
            'Content-Type'  => 'application/json',
        ])->timeout(60)
          ->post('https://api.groq.com/openai/v1/chat/completions', [
              'model'      => $model,
              'max_tokens' => $maxTokens,
              'messages'   => $messages,
          ]);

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

        return $response->json('choices.0.message.content', '');
    }
}