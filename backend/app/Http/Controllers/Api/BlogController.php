<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Blog;
use App\Services\HumanToneContentService;
use App\Services\ImageGenerationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BlogController extends Controller
{
    public function __construct(
        private HumanToneContentService $contentService,
        private ImageGenerationService  $imageService,
    ) {}

    /** Public: List published blogs */
    public function index(Request $request): JsonResponse
    {
        $query = Blog::with(['author:id,name', 'category:id,name,slug'])
            ->where('status', 'published')
            ->latest('published_at')
            // Carries everything a rendered post page needs, not just card fields.
            //
            // The static build used to fetch this list for the slugs and then
            // re-fetch every post individually — one request per published
            // post, fired at a shared host by 11 parallel workers. A slice of
            // those requests was dropped on every run, and each drop shipped a
            // post as an empty SPA shell, so the build gate refused to deploy:
            // 18 of 20 runs to 2026-08-24 failed this way, on a DIFFERENT set
            // of slugs each time.
            //
            // canonical_url and schema_markup were the only two fields the
            // post page needed that this list did not already carry. With them
            // here one crawl of this endpoint renders every page, so there is
            // no burst of per-post requests left to drop.
            ->select(['id','title','slug','excerpt','content','featured_image','seo_title','seo_description',
                      'canonical_url','schema_markup',
                      'published_at','reading_time','word_count','author_id','category_id','status',
                      'tags','target_keyword','ai_generated','created_at','updated_at']);

        // ?fields=card: what a post card needs, nothing more. The full select
        // above exists for the static build, but three BROWSER fetches used it
        // too - the homepage's latest posts, /blog, and "related posts" on
        // every article - and downloaded every article's full text to draw
        // cards: 95 KB for 3 cards, 181 KB for related posts on each article
        // view, 1 MB on /blog.
        // ?fields=sitemap: just enough to list a post and decide whether it
        // belongs in the sitemap (canonical_url), for the static build.
        if ($request->query('fields') === 'sitemap') {
            $query->select(['id', 'slug', 'canonical_url', 'published_at', 'updated_at']);
        }

        if ($request->query('fields') === 'card') {
            // target_keyword and canonical_url let the build group posts by
            // service and skip posts consolidated onto another post.
            $query->select(['id', 'title', 'slug', 'excerpt', 'featured_image', 'published_at',
                            'reading_time', 'author_id', 'category_id', 'tags', 'target_keyword', 'canonical_url']);
        }

        if ($request->category) {
            $query->whereHas('category', fn($q) => $q->where('slug', $request->category));
        }

        if ($request->search) {
            $query->where(fn($q) => $q
                ->where('title', 'like', "%{$request->search}%")
                ->orWhere('excerpt', 'like', "%{$request->search}%")
            );
        }

        // Accept both 'per_page' (Next.js static build) and 'limit' (default)
        $perPage = $request->integer('per_page') ?: $request->integer('limit', 9);
        $perPage = min($perPage, 200); // allow up to 200 for static site generation
        return response()->json($query->paginate($perPage));
    }

    /** Public: Featured posts */
    public function featured(): JsonResponse
    {
        $posts = Blog::with(['author:id,name', 'category:id,name,slug'])
            ->where('status', 'published')
            ->latest('published_at')
            ->select(['id','title','slug','excerpt','featured_image','seo_title',
                      'published_at','reading_time','author_id','category_id'])
            ->limit(3)
            ->get();

        return response()->json($posts);
    }

    /** Public: Single blog post */
    public function show(string $slug): JsonResponse
    {
        $blog = Blog::with(['author', 'category'])
            ->where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        return response()->json($blog);
    }

    /** Public: Blog categories */
    public function categories(): JsonResponse
    {
        $cats = \App\Models\BlogCategory::withCount(['blogs' => fn($q) => $q->where('status', 'published')])->get();
        return response()->json($cats);
    }

    /** Dashboard: Single blog by ID */
    public function dashboardShow(Blog $blog): JsonResponse
    {
        return response()->json(['data' => $blog->load(['author:id,name', 'category:id,name,slug'])]);
    }

    /** Dashboard: List all blogs (all statuses) */
    public function dashboardIndex(Request $request): JsonResponse
    {
        $query = Blog::with(['author:id,name', 'category:id,name,slug'])->latest();

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->search) {
            $query->where('title', 'like', "%{$request->search}%");
        }

        return response()->json($query->paginate(20));
    }

    /** Dashboard: Create blog */
    public function store(Request $request): JsonResponse
    {
        $data = $this->validateBlogData($request);
        $data['slug'] = $data['slug'] ?? Str::slug($data['title']) . '-' . Str::random(6);
        $data['author_id'] = $request->user()->id;

        $blog = Blog::create($data);
        return response()->json($blog, 201);
    }

    /** Dashboard: Update blog */
    public function update(Request $request, Blog $blog): JsonResponse
    {
        $data = $this->validateBlogData($request, $blog->id);
        $blog->update($data);
        return response()->json($blog->fresh());
    }

    /** Dashboard: Delete blog */
    public function destroy(Blog $blog): JsonResponse
    {
        $blog->delete();
        return response()->json(['message' => 'Blog deleted']);
    }

    /** Dashboard: AI Generate */
    public function aiGenerate(Request $request): JsonResponse
    {
        $request->validate([
            'keyword' => 'nullable|string|max:255',
            'topic'   => 'nullable|string|max:500',
        ]);

        $keyword = $request->keyword ?? $request->topic ?? 'digital marketing';

        try {
            $result = $this->contentService->generateArticle($keyword);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('[AI Generate] Content generation failed: ' . $e->getMessage());
            return response()->json([
                'message' => 'AI content generation failed. Please check your AI provider API key in Settings → API Keys.',
                'error'   => app()->isLocal() ? $e->getMessage() : 'AI service unavailable',
            ], 503);
        }

        // Auto-generate featured image — silently continues if image APIs fail
        $imageUrl = null;
        try {
            $imageUrl = $this->imageService->generateForBlog(
                $result['title'],
                $result['target_keyword'] ?? $keyword,
                Str::limit(strip_tags($result['content']), 200)
            );
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('[AI Generate] Image generation failed: ' . $e->getMessage());
        }

        // Create a draft blog
        $blog = Blog::create([
            'slug'             => Str::slug($result['title']) . '-' . Str::random(4),
            'title'            => $result['title'],
            'excerpt'          => Str::limit(strip_tags($result['content']), 200),
            'content'          => $result['content'],
            'featured_image'   => $imageUrl,
            'target_keyword'   => $result['target_keyword'],
            'seo_title'        => \App\Services\HumanToneContentService::truncateSeoTitle($result['meta_title'] ?? ''),
            'seo_description'  => mb_substr($result['meta_description'] ?? '', 0, 155),
            'schema_markup'    => $result['schema_markup'],
            'reading_time'     => $result['reading_time'],
            'word_count'       => $result['word_count'],
            'ai_generated'     => true,
            'ai_tone_score'    => $result['ai_tone_score'],
            'status'           => 'ai_review',
            'author_id'        => $request->user()->id,
        ]);

        return response()->json(['blog' => $blog, 'generated' => $result]);
    }

    /** Dashboard: Publish — auto-generates featured image if missing (never blocks publish) */
    public function publish(Blog $blog): JsonResponse
    {
        $updates = ['status' => 'published', 'published_at' => now()];

        // Auto-generate featured image if not already set — failure is non-fatal
        if (! $blog->ai_generated && empty($blog->featured_image)) {
            try {
                $imageUrl = $this->imageService->generateForBlog(
                    $blog->title,
                    $blog->target_keyword ?? '',
                    $blog->excerpt ?? ''
                );
                if ($imageUrl) {
                    $updates['featured_image'] = $imageUrl;
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('[Blog Publish] Image generation failed, publishing without image: ' . $e->getMessage());
                // Blog publishes successfully even without a featured image
            }
        }

        $blog->update($updates);
        $this->triggerRevalidation($blog->slug);
        return response()->json($blog->fresh());
    }

    /** Dashboard: Manually regenerate featured image */
    public function generateImage(Blog $blog): JsonResponse
    {
        $imageUrl = $this->imageService->generateForBlog(
            $blog->title,
            $blog->target_keyword ?? '',
            $blog->excerpt ?? ''
        );

        if (!$imageUrl) {
            return response()->json([
                'message' => 'Image generation failed. Please add OPENAI_API_KEY, UNSPLASH_ACCESS_KEY or PEXELS_API_KEY to your .env file.',
            ], 422);
        }

        $blog->update(['featured_image' => $imageUrl]);

        return response()->json([
            'message'        => 'Featured image generated successfully!',
            'featured_image' => $imageUrl,
            'blog'           => $blog->fresh(),
        ]);
    }

    /** Dashboard: Schedule */
    public function schedule(Request $request, Blog $blog): JsonResponse
    {
        $request->validate(['scheduled_at' => 'required|date|after:now']);
        $blog->update(['status' => 'scheduled', 'scheduled_at' => $request->scheduled_at]);
        return response()->json($blog);
    }

    private function validateBlogData(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'title'           => 'required|string|max:500',
            'slug'            => "nullable|string|max:500|unique:blogs,slug,{$ignoreId}",
            'excerpt'         => 'nullable|string',
            'content'         => 'required|string',
            'featured_image'  => 'nullable|string',
            'category_id'     => 'nullable|exists:blog_categories,id',
            'target_keyword'  => 'nullable|string|max:255',
            'seo_title'       => 'nullable|string|max:60',
            'seo_description' => 'nullable|string|max:160',
            'tags'            => 'nullable|array',
            'status'          => 'nullable|in:draft,published,scheduled,ai_review',
        ]);
    }

    private function triggerRevalidation(string $slug): void
    {
        try {
            $secret   = config('services.frontend.revalidate_secret');
            $frontUrl = config('services.frontend.url');
            \Illuminate\Support\Facades\Http::post("{$frontUrl}/api/revalidate", [
                'secret' => $secret,
                'tags'   => ["blog-{$slug}", 'blogs', 'blogs-featured'],
            ]);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('ISR revalidation failed: ' . $e->getMessage());
        }
    }
}
