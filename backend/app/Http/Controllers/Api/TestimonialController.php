<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Testimonials — public read, dashboard CRUD.
 *
 * The rule this class exists to enforce: an invented quote is never served as
 * if it were a real client. `is_illustrative` always travels with the payload,
 * so the frontend cannot render one without knowing it must be labelled, and
 * it can never be quietly stripped by a caller that forgot about it.
 */
class TestimonialController extends Controller
{
    /** Public list — published only. */
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Testimonial::published()->get()->map(fn ($t) => $this->shape($t)),
        ]);
    }

    /** Dashboard list — everything, including drafts. */
    public function adminIndex(): JsonResponse
    {
        return response()->json([
            'data' => Testimonial::orderBy('sort_order')->orderByDesc('id')->get()
                ->map(fn ($t) => $this->shape($t, true)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $t = Testimonial::create($data);

        return response()->json(['message' => 'Testimonial created', 'data' => $this->shape($t, true)], 201);
    }

    public function update(Request $request, Testimonial $testimonial): JsonResponse
    {
        $testimonial->update($this->validated($request, $testimonial));

        return response()->json(['message' => 'Testimonial updated', 'data' => $this->shape($testimonial->fresh(), true)]);
    }

    public function destroy(Testimonial $testimonial): JsonResponse
    {
        $testimonial->delete();

        return response()->json(['message' => 'Testimonial deleted']);
    }

    private function validated(Request $request, ?Testimonial $existing = null): array
    {
        $required = $existing ? 'sometimes|required' : 'required';

        $data = $request->validate([
            'name'            => "{$required}|string|max:120",
            'position'        => 'nullable|string|max:120',
            'company'         => 'nullable|string|max:160',
            'company_logo'    => 'nullable|url|max:500',
            'quote'           => "{$required}|string|max:2000",
            'rating'          => 'nullable|integer|min:1|max:5',
            'is_illustrative' => 'sometimes|boolean',
            'is_published'    => 'sometimes|boolean',
            'sort_order'      => 'sometimes|integer|min:0',
        ]);

        // Default to ILLUSTRATIVE when the caller does not say. Getting this
        // backwards would publish an invented quote as a real endorsement,
        // so the unsafe value is never the default.
        if (! $existing && ! array_key_exists('is_illustrative', $data)) {
            $data['is_illustrative'] = true;
        }

        foreach (['name', 'position', 'company', 'quote'] as $field) {
            if (isset($data[$field])) {
                $data[$field] = strip_tags($data[$field]);
            }
        }

        return $data;
    }

    private function shape(Testimonial $t, bool $admin = false): array
    {
        $out = [
            'id'              => $t->id,
            'name'            => $t->name,
            'position'        => $t->position,
            'company'         => $t->company,
            'company_logo'    => $t->company_logo,
            'quote'           => $t->quote,
            'rating'          => $t->rating,
            // Never optional in the payload — see the class docblock.
            'is_illustrative' => (bool) $t->is_illustrative,
        ];

        if ($admin) {
            $out['is_published'] = (bool) $t->is_published;
            $out['sort_order']   = $t->sort_order;
            $out['updated_at']   = $t->updated_at;
        }

        return $out;
    }
}
