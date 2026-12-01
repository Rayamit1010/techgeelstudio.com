<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SocialPost;
use App\Services\SocialMediaAiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class SocialMediaController extends Controller
{
    public function __construct(private SocialMediaAiService $ai) {}

    // =====================================================
    // GENERATION
    // =====================================================

    /**
     * Generate a multi-platform campaign with N variations per platform.
     * POST /api/dashboard/social/generate
     */
    public function generate(Request $request): JsonResponse
    {
        $data = $request->validate([
            'client_id'   => 'nullable|exists:clients,id',
            'topic'      => 'required|string|max:500',
            'niche'      => 'nullable|string|max:100',
            'audience'   => 'nullable|string|max:200',
            'tone'       => 'nullable|string|max:50',
            'platforms'  => 'required|array|min:1',
            'platforms.*' => 'required|string|in:' . implode(',', SocialPost::PLATFORMS),
            'variations' => 'nullable|integer|min:1|max:5',
            'save'       => 'nullable|boolean',
        ]);

        $variations = $data['variations'] ?? 3;
        $shouldSave = $data['save'] ?? true;

        try {
            $campaign = $this->ai->generateCampaign(
                $data['topic'],
                $data['platforms'],
                $data['niche'] ?? null,
                $data['audience'] ?? null,
                $variations,
                $data['tone'] ?? null
            );

            $savedPosts = [];
            if ($shouldSave) {
                foreach ($campaign['platforms'] as $platform => $variations) {
                    foreach ($variations as $v) {
                        $post = SocialPost::create([
                            'client_id'             => $data['client_id'] ?? null,
                            'campaign_id'           => $campaign['campaign_id'],
                            'topic'                 => $campaign['topic'],
                            'niche'                 => $campaign['niche'],
                            'audience'              => $campaign['audience'],
                            'platform'              => $platform,
                            'variation'             => $v['variation'],
                            'content'               => $v['content'] ?? '',
                            'hashtags'              => $v['hashtags'] ?? [],
                            'keywords'              => $v['keywords'] ?? [],
                            'cta'                   => $v['cta'] ?? null,
                            'hook'                  => $v['hook'] ?? null,
                            'media_prompt'          => $v['media_prompt'] ?? null,
                            'best_time_suggestion'  => $v['best_time'] ?? null,
                            'status'                => 'draft',
                            'user_id'               => $request->user()?->id,
                        ]);
                        $savedPosts[] = $post;
                    }
                }
            }

            // If save was on and ALL variations across ALL platforms produced nothing,
            // the AI silently failed for every call. Surface this as a 503 so the user
            // knows to check API key / credits.
            if ($shouldSave && count($savedPosts) === 0 && !empty($data['platforms'])) {
                return response()->json([
                    'message'     => 'AI generation produced no usable content. Likely cause: AI provider has insufficient credits or invalid API key. Check Dashboard → API Keys.',
                    'campaign_id' => $campaign['campaign_id'] ?? null,
                    'platforms'   => [],
                    'saved_count' => 0,
                ], 503);
            }

            return response()->json([
                'message'     => 'Campaign generated successfully.',
                'campaign_id' => $campaign['campaign_id'],
                'topic'       => $campaign['topic'],
                'platforms'   => $campaign['platforms'],
                'saved_count' => count($savedPosts),
            ]);
        } catch (\Throwable $e) {
            Log::error('Social media generation failed', ['error' => $e->getMessage()]);
            return response()->json([
                'message' => 'AI generation failed. ' . $this->extractAiHint($e->getMessage()),
                'error'   => $e->getMessage(),
            ], 503);
        }
    }

    /**
     * Suggest trending topics for a niche.
     * GET /api/dashboard/social/trends?niche=...&region=...&count=8
     */
    public function trends(Request $request): JsonResponse
    {
        $niche  = $request->validate(['niche' => 'required|string|max:100'])['niche'];
        $region = $request->get('region', 'India');
        $count  = (int) min(max((int) $request->get('count', 8), 1), 20);

        try {
            $topics = $this->ai->suggestTrendingTopics($niche, $region, $count);
            return response()->json(['topics' => $topics]);
        } catch (\Throwable $e) {
            Log::error('Trend suggestion failed', ['error' => $e->getMessage()]);
            return response()->json([
                'message' => 'Could not fetch trends. ' . $this->extractAiHint($e->getMessage()),
                'topics'  => [],
            ], 503);
        }
    }

    /**
     * Generate a reply suggestion for a comment/DM.
     * POST /api/dashboard/social/reply
     */
    public function reply(Request $request): JsonResponse
    {
        $data = $request->validate([
            'platform' => 'required|string|in:' . implode(',', SocialPost::PLATFORMS),
            'message'  => 'required|string|max:2000',
            'intent'   => 'nullable|in:engage,convert,acknowledge,redirect',
            'tone'     => 'nullable|string|max:50',
        ]);

        try {
            $reply = $this->ai->generateReply($data['platform'], $data['message'], $data['intent'] ?? 'engage', $data['tone'] ?? null);
            return response()->json(['reply' => $reply]);
        } catch (\Throwable $e) {
            Log::error('Reply generation failed', ['error' => $e->getMessage()]);
            return response()->json([
                'message' => 'Reply generation failed. ' . $this->extractAiHint($e->getMessage()),
            ], 503);
        }
    }

    /** Extract a user-friendly hint from an AI provider error message. */
    private function extractAiHint(string $err): string
    {
        if (stripos($err, 'credit balance') !== false || stripos($err, 'insufficient') !== false) {
            return 'AI provider has insufficient credits — top up Claude/OpenAI billing in API Keys → Settings.';
        }
        if (stripos($err, 'invalid_api_key') !== false || stripos($err, 'incorrect api key') !== false || stripos($err, 'unauthorized') !== false) {
            return 'AI API key is invalid — update it in Dashboard → API Keys.';
        }
        if (stripos($err, 'rate limit') !== false || stripos($err, '429') !== false) {
            return 'AI provider is rate-limiting — try again in a minute.';
        }
        if (stripos($err, 'timeout') !== false || stripos($err, 'timed out') !== false) {
            return 'AI provider timed out — try again.';
        }
        if (stripos($err, 'api key missing') !== false) {
            return 'No AI API key configured — set one in Dashboard → API Keys.';
        }
        return 'Check AI provider configuration in Dashboard → API Keys.';
    }

    // =====================================================
    // CRUD
    // =====================================================

    /**
     * GET /api/dashboard/social/posts
     */
    public function index(Request $request): JsonResponse
    {
        $query = SocialPost::query()->latest();

        if ($request->filled('platform')) {
            $query->where('platform', $request->platform);
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('campaign_id')) {
            $query->where('campaign_id', $request->campaign_id);
        }
        if ($request->filled('search')) {
            $q = $request->search;
            $query->where(function ($qb) use ($q) {
                $qb->where('topic', 'like', "%{$q}%")
                   ->orWhere('content', 'like', "%{$q}%");
            });
        }

        $limit = min((int) $request->get('limit', 50), 200);
        return response()->json($query->paginate($limit));
    }

    /** GET /api/dashboard/social/posts/{post} */
    public function show(SocialPost $post): JsonResponse
    {
        return response()->json($post);
    }

    /** PUT /api/dashboard/social/posts/{post} */
    public function update(Request $request, SocialPost $post): JsonResponse
    {
        $data = $request->validate([
            'content'              => 'sometimes|string',
            'hashtags'             => 'sometimes|array',
            'keywords'             => 'sometimes|array',
            'cta'                  => 'sometimes|nullable|string|max:500',
            'hook'                 => 'sometimes|nullable|string|max:500',
            'media_url'            => 'sometimes|nullable|string|max:500',
            'media_type'           => 'sometimes|nullable|string|max:20',
            'status'               => 'sometimes|in:' . implode(',', SocialPost::STATUSES),
            'scheduled_at'         => 'sometimes|nullable|date',
            'best_time_suggestion' => 'sometimes|nullable|string|max:50',
        ]);

        $post->update($data);
        return response()->json($post);
    }

    /** POST /api/dashboard/social/posts/{post}/schedule */
    public function schedule(Request $request, SocialPost $post): JsonResponse
    {
        $data = $request->validate([
            'scheduled_at' => 'required|date|after:now',
        ]);
        $post->update([
            'scheduled_at' => $data['scheduled_at'],
            'status'       => 'scheduled',
        ]);
        return response()->json($post);
    }

    /** POST /api/dashboard/social/posts/{post}/mark-posted */
    public function markPosted(Request $request, SocialPost $post): JsonResponse
    {
        $post->update([
            'status'    => 'posted',
            'posted_at' => now(),
        ]);
        return response()->json($post);
    }

    /** PATCH /api/dashboard/social/posts/{post}/engagement */
    public function updateEngagement(Request $request, SocialPost $post): JsonResponse
    {
        $data = $request->validate([
            'impressions' => 'nullable|integer|min:0',
            'likes'       => 'nullable|integer|min:0',
            'comments'    => 'nullable|integer|min:0',
            'shares'      => 'nullable|integer|min:0',
            'clicks'      => 'nullable|integer|min:0',
        ]);

        $post->fill($data);
        $post->recomputeEngagementRate();
        $post->save();

        return response()->json($post);
    }

    /** DELETE /api/dashboard/social/posts/{post} */
    public function destroy(SocialPost $post): JsonResponse
    {
        $post->delete();
        return response()->json(['message' => 'Deleted']);
    }

    /**
     * GET /api/dashboard/social/stats
     * Aggregated metrics for the social dashboard overview.
     */
    public function stats(): JsonResponse
    {
        $byStatus   = SocialPost::selectRaw('status, COUNT(*) as count')->groupBy('status')->pluck('count', 'status')->toArray();
        $byPlatform = SocialPost::selectRaw('platform, COUNT(*) as count')->groupBy('platform')->pluck('count', 'platform')->toArray();

        $topPerforming = SocialPost::where('engagement_rate', '>', 0)
            ->orderByDesc('engagement_rate')
            ->limit(5)
            ->get(['id','platform','topic','engagement_rate','impressions','likes','comments','shares']);

        return response()->json([
            'total'          => array_sum($byStatus),
            'by_status'      => $byStatus,
            'by_platform'    => $byPlatform,
            'top_performing' => $topPerforming,
        ]);
    }
}
