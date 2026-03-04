<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PageContentController extends Controller
{
    /** Public: Get page content by slug */
    public function show(string $slug): JsonResponse
    {
        $page = Page::where('slug', $slug)->where('is_published', true)->firstOrFail();
        return response()->json($page);
    }

    /** Dashboard: List all pages */
    public function index(): JsonResponse
    {
        return response()->json(Page::orderBy('page_name')->get());
    }

    /** Dashboard: Get single page for editing */
    public function dashboardShow(string $slug): JsonResponse
    {
        $page = Page::where('slug', $slug)->firstOrFail();
        return response()->json($page);
    }

    /** Dashboard: Update page content — supports both bulk and single-field updates */
    public function update(Request $request, string $slug): JsonResponse
    {
        $page = Page::where('slug', $slug)->firstOrFail();

        // --- Bulk update mode: { content: {...}, meta_title, meta_description } ---
        if ($request->has('content')) {
            $request->validate([
                'content'          => 'nullable|array',
                'meta_title'       => 'nullable|string|max:255',
                'meta_description' => 'nullable|string|max:500',
            ]);

            $updateData = [];
            if ($request->has('content'))          $updateData['content_sections'] = $request->content;
            if ($request->filled('meta_title'))    $updateData['meta_title']        = $request->meta_title;
            if ($request->filled('meta_description')) $updateData['meta_description'] = $request->meta_description;

            $page->update($updateData);
            $this->triggerRevalidation($slug);

            return response()->json([
                'message' => 'Page saved! Changes are live.',
                'page'    => $page->fresh(),
            ]);
        }

        // --- Single-field update mode: { section_key, value } ---
        $request->validate([
            'section_key' => 'required|string',
            'value'       => 'required',
        ]);

        $sections = $page->content_sections ?? [];
        $sections[$request->section_key] = $request->value;
        $page->update(['content_sections' => $sections]);

        $this->triggerRevalidation($slug);

        return response()->json([
            'message' => 'Saved! Changes will be live shortly.',
            'page'    => $page->fresh(),
        ]);
    }

    private function triggerRevalidation(string $slug): void
    {
        try {
            $secret   = config('services.frontend.revalidate_secret');
            $frontUrl = config('services.frontend.url');
            \Illuminate\Support\Facades\Http::post("{$frontUrl}/api/revalidate", [
                'secret' => $secret,
                'tags'   => ["page-{$slug}"],
            ]);
        } catch (\Throwable) {
            // Non-critical — log only
        }
    }
}
