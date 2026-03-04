<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PortfolioItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PortfolioController extends Controller
{
    /** Public: List published portfolio items */
    public function index(Request $request): JsonResponse
    {
        $query = PortfolioItem::where('status', 'published')->orderBy('sort_order');

        if ($request->service) {
            $query->where('service_type', $request->service);
        }

        return response()->json($query->paginate(12));
    }

    /** Public: Single portfolio item */
    public function show(string $slug): JsonResponse
    {
        $item = PortfolioItem::where('slug', $slug)->where('status', 'published')->firstOrFail();

        // Related: same service type, different item
        $related = PortfolioItem::where('status', 'published')
            ->where('service_type', $item->service_type)
            ->where('id', '!=', $item->id)
            ->limit(3)
            ->get();

        return response()->json(['item' => $item, 'related' => $related]);
    }

    /** Dashboard: List all (including drafts) */
    public function dashboardIndex(): JsonResponse
    {
        return response()->json(PortfolioItem::orderBy('sort_order')->get());
    }

    /** Dashboard: Create */
    public function store(Request $request): JsonResponse
    {
        $data = $this->validatePortfolioData($request);
        $data['slug'] = $data['slug'] ?? Str::slug($data['title']) . '-' . Str::random(4);
        $data['sort_order'] = PortfolioItem::max('sort_order') + 1;

        $item = PortfolioItem::create($data);
        return response()->json($item, 201);
    }

    /** Dashboard: Update */
    public function update(Request $request, PortfolioItem $portfolio): JsonResponse
    {
        $data = $this->validatePortfolioData($request, $portfolio->id);
        $portfolio->update($data);
        return response()->json($portfolio->fresh());
    }

    /** Dashboard: Delete */
    public function destroy(PortfolioItem $portfolio): JsonResponse
    {
        $portfolio->delete();
        return response()->json(['message' => 'Portfolio item deleted']);
    }

    /** Dashboard: Reorder */
    public function reorder(Request $request): JsonResponse
    {
        $request->validate(['ids' => 'required|array']);

        foreach ($request->ids as $order => $id) {
            PortfolioItem::where('id', $id)->update(['sort_order' => $order]);
        }

        return response()->json(['message' => 'Reordered successfully']);
    }

    private function validatePortfolioData(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'title'           => 'required|string|max:500',
            'slug'            => "nullable|string|unique:portfolio_items,slug,{$ignoreId}",
            'client_name'     => 'required|string|max:255',
            'industry'        => 'required|string|max:255',
            'service_type'    => 'required|string|max:255',
            'duration'        => 'nullable|string|max:100',
            'results_metrics' => 'nullable|array',
            'thumbnail'       => 'nullable|string',
            'hero_image'      => 'nullable|string',
            'challenge'       => 'nullable|string',
            'strategy'        => 'nullable|string',
            'execution'       => 'nullable|string',
            'results_detail'  => 'nullable|string',
            'testimonial'     => 'nullable|array',
            'tags'            => 'nullable|array',
            'seo_title'       => 'nullable|string|max:60',
            'seo_description' => 'nullable|string|max:160',
            'status'          => 'nullable|in:draft,published',
        ]);
    }
}
