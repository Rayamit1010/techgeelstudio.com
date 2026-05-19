<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Proposal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProposalController extends Controller
{
    // GET /api/dashboard/proposals
    public function index(Request $request): JsonResponse
    {
        $q = Proposal::latest();

        if ($request->filled('status')) {
            $q->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $s = '%' . $request->search . '%';
            $q->where(function ($query) use ($s) {
                $query->where('client_name', 'like', $s)
                      ->orWhere('client_email', 'like', $s);
            });
        }

        $limit = min((int) $request->get('per_page', 100), 500);
        $proposals = $q->limit($limit)->get();

        return response()->json(['data' => $proposals]);
    }

    // POST /api/dashboard/proposals
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'client_name'  => 'required|string|max:255',
            'client_email' => 'nullable|email|max:255',
            'lead_id'      => 'nullable|integer|exists:leads,id',
            'lines'        => 'nullable|array',
            'lines.*.name'        => 'required|string',
            'lines.*.description' => 'nullable|string',
            'lines.*.price'       => 'required|numeric|min:0',
            'lines.*.period'      => 'required|in:one-time,monthly',
            'total'        => 'nullable|numeric|min:0',
            'notes'        => 'nullable|string',
            'valid_until'  => 'nullable|date',
            'status'       => 'nullable|in:draft,sent,viewed,accepted,declined',
        ]);

        // Auto-calculate total if not provided
        if (empty($data['total']) && !empty($data['lines'])) {
            $data['total'] = collect($data['lines'])->sum('price');
        }

        $proposal = Proposal::create($data);

        return response()->json(['data' => $proposal], 201);
    }

    // GET /api/dashboard/proposals/{proposal}
    public function show(Proposal $proposal): JsonResponse
    {
        return response()->json(['data' => $proposal]);
    }

    // PUT /api/dashboard/proposals/{proposal}
    public function update(Request $request, Proposal $proposal): JsonResponse
    {
        $data = $request->validate([
            'client_name'  => 'sometimes|string|max:255',
            'client_email' => 'sometimes|nullable|email|max:255',
            'lead_id'      => 'sometimes|nullable|integer|exists:leads,id',
            'lines'        => 'sometimes|nullable|array',
            'total'        => 'sometimes|nullable|numeric|min:0',
            'notes'        => 'sometimes|nullable|string',
            'valid_until'  => 'sometimes|nullable|date',
            'status'       => 'sometimes|in:draft,sent,viewed,accepted,declined',
        ]);

        // Recalculate total if lines updated and total not explicitly provided
        if (isset($data['lines']) && !isset($data['total'])) {
            $data['total'] = collect($data['lines'])->sum('price');
        }

        $proposal->update($data);

        return response()->json(['data' => $proposal->fresh()]);
    }

    // DELETE /api/dashboard/proposals/{proposal}
    public function destroy(Proposal $proposal): JsonResponse
    {
        $proposal->delete();
        return response()->json(['message' => 'Proposal deleted'], 200);
    }
}
