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
            'openai' => $this->chatOpenAi($userMessage, $systemPrompt, $history, $maxTokens),
            default  => $this->chatClaude($userMessage, $systemPrompt, $history, $maxTokens),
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
}