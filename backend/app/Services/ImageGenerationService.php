<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * ImageGenerationService
 *
 * Generates relevant featured images for blog posts.
 *
 * Priority order:
 *  1. DALL-E 3 (OpenAI)  — AI-generated, unique, best quality
 *  2. Unsplash API        — Free stock photos (requires UNSPLASH_ACCESS_KEY)
 *  3. Pexels API          — Free stock photos (requires PEXELS_API_KEY)
 */
class ImageGenerationService
{
    /**
     * Generate and store a featured image for a blog post.
     * Returns the public URL of the stored image, or null on failure.
     */
    public function generateForBlog(string $title, string $keyword = '', string $excerpt = ''): ?string
    {
        $topic = $keyword ?: $title;

        // 1. Try DALL-E 3 first
        $url = $this->tryDallE3($title, $keyword, $excerpt);

        // 2. Fallback to Unsplash
        if (!$url) {
            $url = $this->tryUnsplash($topic);
        }

        // 3. Fallback to Pexels
        if (!$url) {
            $url = $this->tryPexels($topic);
        }

        if (!$url) {
            Log::warning('ImageGenerationService: All providers failed.', ['title' => $title]);
            return null;
        }

        // Download & store the image locally
        return $this->downloadAndStore($url, $title);
    }

    // ─────────────────────────────────────────────────────────
    // PROVIDER 1 — DALL-E 3 (OpenAI)
    // ─────────────────────────────────────────────────────────

    private function tryDallE3(string $title, string $keyword, string $excerpt): ?string
    {
        $apiKey = config('services.ai.openai_key');
        if (!$apiKey) {
            return null;
        }

        try {
            $prompt = $this->buildDallePrompt($title, $keyword, $excerpt);

            $response = Http::withOptions(['verify' => base_path('cacert.pem')])
                ->withHeaders([
                    'Authorization' => 'Bearer ' . $apiKey,
                    'Content-Type'  => 'application/json',
                ])
                ->timeout(60)
                ->post('https://api.openai.com/v1/images/generations', [
                    'model'   => 'dall-e-3',
                    'prompt'  => $prompt,
                    'n'       => 1,
                    'size'    => '1792x1024',   // Wide landscape — perfect for blog banners
                    'quality' => 'standard',
                    'style'   => 'vivid',
                ]);

            if ($response->successful()) {
                $imageUrl = $response->json('data.0.url');
                Log::info('ImageGenerationService: DALL-E 3 success', ['title' => $title]);
                return $imageUrl;
            }

            Log::warning('ImageGenerationService: DALL-E 3 failed', [
                'status' => $response->status(),
                'error'  => $response->json('error.message'),
            ]);
        } catch (\Throwable $e) {
            Log::warning('ImageGenerationService: DALL-E 3 exception: ' . $e->getMessage());
        }

        return null;
    }

    private function buildDallePrompt(string $title, string $keyword, string $excerpt): string
    {
        $topic = $keyword ?: $title;

        return "Create a professional, eye-catching blog banner image for an Indian digital marketing agency article. "
            . "Topic: '{$topic}'. "
            . "Style: Modern, corporate, dark background with vibrant accent colors (teal/mint and purple). "
            . "Include abstract data visualizations, charts, or relevant business icons. "
            . "No text, no words, no letters in the image. "
            . "High quality, photorealistic, 16:9 landscape format suitable for a blog featured image. "
            . "The image should convey professionalism, technology, and digital growth.";
    }

    // ─────────────────────────────────────────────────────────
    // PROVIDER 2 — Unsplash (Free stock photos)
    // ─────────────────────────────────────────────────────────

    private function tryUnsplash(string $topic): ?string
    {
        $accessKey = config('services.images.unsplash_key');
        if (!$accessKey) {
            return null;
        }

        try {
            $query = $this->buildSearchQuery($topic);

            $response = Http::timeout(15)
                ->get('https://api.unsplash.com/search/photos', [
                    'query'       => $query,
                    'per_page'    => 5,
                    'orientation' => 'landscape',
                    'client_id'   => $accessKey,
                ]);

            if ($response->successful()) {
                $results = $response->json('results', []);
                if (!empty($results)) {
                    // Pick a random one from top 5 for variety
                    $photo = $results[array_rand($results)];
                    $url   = $photo['urls']['regular'] ?? null;
                    if ($url) {
                        Log::info('ImageGenerationService: Unsplash success', ['query' => $query]);
                        return $url;
                    }
                }
            }

            Log::warning('ImageGenerationService: Unsplash failed', ['status' => $response->status()]);
        } catch (\Throwable $e) {
            Log::warning('ImageGenerationService: Unsplash exception: ' . $e->getMessage());
        }

        return null;
    }

    // ─────────────────────────────────────────────────────────
    // PROVIDER 3 — Pexels (Free stock photos)
    // ─────────────────────────────────────────────────────────

    private function tryPexels(string $topic): ?string
    {
        $apiKey = config('services.images.pexels_key');
        if (!$apiKey) {
            return null;
        }

        try {
            $query = $this->buildSearchQuery($topic);

            $response = Http::withHeaders(['Authorization' => $apiKey])
                ->timeout(15)
                ->get('https://api.pexels.com/v1/search', [
                    'query'       => $query,
                    'per_page'    => 5,
                    'orientation' => 'landscape',
                ]);

            if ($response->successful()) {
                $photos = $response->json('photos', []);
                if (!empty($photos)) {
                    $photo = $photos[array_rand($photos)];
                    $url   = $photo['src']['large2x'] ?? $photo['src']['large'] ?? null;
                    if ($url) {
                        Log::info('ImageGenerationService: Pexels success', ['query' => $query]);
                        return $url;
                    }
                }
            }

            Log::warning('ImageGenerationService: Pexels failed', ['status' => $response->status()]);
        } catch (\Throwable $e) {
            Log::warning('ImageGenerationService: Pexels exception: ' . $e->getMessage());
        }

        return null;
    }

    // ─────────────────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────────────────

    /**
     * Build a clean search query from a blog topic/keyword.
     * Maps digital marketing terms to better image search queries.
     */
    private function buildSearchQuery(string $topic): string
    {
        $mappings = [
            'seo'              => 'search engine optimization digital marketing',
            'ppc'              => 'digital advertising pay per click',
            'social media'     => 'social media marketing strategy',
            'content marketing'=> 'content creation marketing',
            'email marketing'  => 'email marketing campaign',
            'web design'       => 'modern website design',
            'graphic design'   => 'creative graphic design',
            'shopify'          => 'ecommerce online store',
            'app development'  => 'mobile app development',
            'crm'              => 'customer relationship management business',
            'digital marketing'=> 'digital marketing strategy business',
            'branding'         => 'brand identity design',
            'analytics'        => 'data analytics dashboard business',
        ];

        $topicLower = strtolower($topic);
        foreach ($mappings as $key => $mapped) {
            if (str_contains($topicLower, $key)) {
                return $mapped;
            }
        }

        // Default: append "business" for better results
        return trim($topic) . ' business professional';
    }

    public function hasPublicCover(string $url): bool
    {
        $parts = parse_url($url);
        if (! $parts || ($parts['scheme'] ?? null) !== 'https'
            || ! in_array(strtolower($parts['host'] ?? ''), ['techgeekstudio.com', 'api.techgeekstudio.com'], true)
            || isset($parts['user']) || isset($parts['pass']) || isset($parts['port'])
            || ! preg_match('~^/storage/blog-images/[a-zA-Z0-9_.-]+\.(?:jpe?g|png|webp)$~iD', $parts['path'] ?? '')) {
            return false;
        }
        try {
            $r = Http::withOptions(['allow_redirects' => false, 'stream' => true])
                ->connectTimeout(3)->timeout(6)->withHeaders(['Range' => 'bytes=0-11'])->get($url);
            $stream = $r->toPsrResponse()->getBody();
            try {
                if (! in_array($r->status(), [200, 206], true)) {
                    return false;
                }
                $bytes = $stream->read(12);
            } finally {
                $stream->close();
            }
            $contentType = strtolower(trim(explode(';', (string) $r->header('Content-Type'), 2)[0]));
            return match ($contentType) {
                'image/jpeg' => str_starts_with($bytes, "\xff\xd8\xff"),
                'image/png' => str_starts_with($bytes, "\x89PNG\r\n\x1a\n"),
                'image/webp' => substr($bytes, 0, 4) === 'RIFF' && substr($bytes, 8, 4) === 'WEBP',
                default => false,
            };
        } catch (\Throwable) {
            return false;
        }
    }

    /**
     * Download an image from a URL and save it to public storage.
     * Returns the storage URL or null on failure.
     */
    private function downloadAndStore(string $imageUrl, string $title): ?string
    {
        try {
            $response = Http::withOptions(['verify' => base_path('cacert.pem')])
                ->timeout(30)
                ->get($imageUrl);

            if (!$response->successful()) {
                Log::warning('ImageGenerationService: Failed to download image', ['url' => $imageUrl]);
                return null;
            }

            $format = @getimagesizefromstring($response->body())[2] ?? 0;
            $extension = match ($format) {
                IMAGETYPE_JPEG => 'jpg',
                IMAGETYPE_PNG => 'png',
                IMAGETYPE_WEBP => 'webp',
                default => null,
            };
            if ($extension === null) {
                Log::warning('ImageGenerationService: Response was not a supported image.');
                return null;
            }
            $filename  = 'blog-images/' . Str::slug($title) . '-' . Str::random(8) . '.' . $extension;

            if (! Storage::disk('public')->put($filename, $response->body())) {
                Log::warning('ImageGenerationService: Public storage write failed.');
                return null;
            }

            $storedUrl = Storage::disk('public')->url($filename);

            if (! $this->hasPublicCover($storedUrl)) {
                Log::warning('ImageGenerationService: Stored image did not pass public delivery verification.', ['path' => $filename]);
                return null;
            }

            Log::info('ImageGenerationService: Image stored', ['path' => $filename]);
            return $storedUrl;

        } catch (\Throwable $e) {
            Log::error('ImageGenerationService: Storage failed: ' . $e->getMessage());
            return null;
        }
    }
}
