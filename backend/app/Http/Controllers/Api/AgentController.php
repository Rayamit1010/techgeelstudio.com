<?php

namespace App\Http\Controllers\Api;

use App\Agents\BaseAgent;
use App\Http\Controllers\Controller;
use App\Models\AgentLog;
use App\Models\AgentRun;
use App\Models\Blog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AgentController extends Controller
{
    /** GET /api/dashboard/agents — list all registered agents with status */
    public function index(): JsonResponse
    {
        $agents = BaseAgent::all();

        $data = array_map(function ($agent) {
            $record = $agent->getRecord();
            return [
                'agent_key'    => $record->agent_key,
                'name'         => $record->name,
                'description'  => $record->description,
                'category'     => $record->category,
                'schedule'     => $record->schedule,
                'enabled'      => $record->enabled,
                'last_run_at'  => $record->last_run_at?->toIso8601String(),
                'last_status'  => $record->last_status,
                'last_summary' => $record->last_summary,
                'next_run_in'  => $record->nextRunIn(),
                'run_count'    => $record->run_count,
                'success_count'=> $record->success_count,
                'fail_count'   => $record->fail_count,
                'fail_streak'  => $record->fail_streak,
                'retry_limit'  => $record->retry_limit,
                'health_status'=> $record->health_status,
                'success_rate' => $record->run_count > 0 ? round(($record->success_count / $record->run_count) * 100, 1) : null,
                'config'       => $record->config ?? [],
                'autonomy'     => config("agents.autonomy.{$record->agent_key}", 'A'),
                'capabilities' => $record->permissions ?? config("agents.permissions.{$record->agent_key}", []),
                'capability_profile' => $agent->capabilityProfile(),
                'health'       => ! $record->enabled ? 'disabled' : (in_array($record->health_status, ['failing', 'overdue'], true) || $record->last_status === 'failed' ? 'attention' : 'healthy'),
            ];
        }, $agents);

        return response()->json(['data' => array_values($data)]);
    }

    /** GET /api/dashboard/agents/{key} — single agent detail */
    public function show(string $key): JsonResponse
    {
        $record = AgentRun::where('agent_key', $key)->firstOrFail();
        $agent = BaseAgent::only([$key]);
        $agent = $agent ? reset($agent) : null;

        return response()->json([
            'data' => [
                'agent_key'    => $record->agent_key,
                'name'         => $record->name,
                'description'  => $record->description,
                'category'     => $record->category,
                'schedule'     => $record->schedule,
                'enabled'      => $record->enabled,
                'last_run_at'  => $record->last_run_at?->toIso8601String(),
                'last_status'  => $record->last_status,
                'last_summary' => $record->last_summary,
                'next_run_in'  => $record->nextRunIn(),
                'run_count'    => $record->run_count,
                'success_count'=> $record->success_count,
                'fail_count'   => $record->fail_count,
                'fail_streak'  => $record->fail_streak,
                'retry_limit'  => $record->retry_limit,
                'health_status'=> $record->health_status,
                'success_rate' => $record->run_count > 0 ? round(($record->success_count / $record->run_count) * 100, 1) : null,
                'config'       => $record->config ?? [],
                'autonomy'     => config("agents.autonomy.{$record->agent_key}", 'A'),
                'capabilities' => $record->permissions ?? config("agents.permissions.{$record->agent_key}", []),
                'capability_profile' => $agent?->capabilityProfile(),
                'health'       => ! $record->enabled ? 'disabled' : (in_array($record->health_status, ['failing', 'overdue'], true) || $record->last_status === 'failed' ? 'attention' : 'healthy'),
            ],
        ]);
    }

    /** PATCH /api/dashboard/agents/{key}/toggle — enable/disable */
    public function toggle(string $key): JsonResponse
    {
        $record = AgentRun::where('agent_key', $key)->firstOrFail();
        $enabling = ! $record->enabled;
        $changes  = ['enabled' => $enabling];

        // Re-enabling is the "fixed it" signal for an agent operations_manager
        // paused: clear the pause note and give it a clean failure streak.
        if ($enabling) {
            $config = $record->config ?? [];
            unset($config['paused']);
            $changes += ['config' => $config, 'fail_streak' => 0];
        }

        $record->update($changes);

        return response()->json([
            'message' => "Agent {$key} " . ($record->enabled ? 'enabled' : 'disabled'),
            'enabled' => $record->enabled,
        ]);
    }

    /** PUT /api/dashboard/agents/{key}/config — update agent config */
    public function updateConfig(Request $request, string $key): JsonResponse
    {
        $record = AgentRun::where('agent_key', $key)->firstOrFail();

        $validated = $request->validate([
            'config' => 'required|array',
        ]);

        $record->update(['config' => $validated['config']]);

        return response()->json([
            'message' => 'Config updated',
            'config'  => $record->config,
        ]);
    }

    /** POST /api/dashboard/agents/{key}/run — manually trigger a single agent */
    public function run(string $key): JsonResponse
    {
        $agents = BaseAgent::only([$key]);

        if (empty($agents)) {
            return response()->json(['message' => 'Agent not found'], 404);
        }

        $agent  = reset($agents);
        $record = $agent->getRecord();

        // Bypass cooldown for manual run
        if ($record) {
            $record->update(['last_run_at' => null]);
        }

        $result = $agent->execute();

        return response()->json([
            'success' => $result->success,
            'summary' => $result->summary,
            'metrics' => $result->metrics,
        ], $result->success ? 200 : 422);
    }

    /** GET /api/dashboard/agents/{key}/logs — recent logs for an agent */
    public function logs(Request $request, string $key): JsonResponse
    {
        $limit = min((int) $request->query('limit', 50), 200);

        $logs = AgentLog::where('agent_key', $key)
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get(['level', 'message', 'context', 'run_id', 'created_at']);

        return response()->json(['data' => $logs]);
    }

    /** DELETE /api/dashboard/agents/{key}/logs — clear logs for an agent (housekeeping) */
    public function clearLogs(string $key): JsonResponse
    {
        $count = AgentLog::where('agent_key', $key)->delete();

        return response()->json(['message' => "Cleared {$count} log entries for {$key}"]);
    }

    // ── Social Drafts Review ──────────────────────────────────────────────────

    /**
     * GET /api/dashboard/agents/social-drafts
     * Returns published blogs that have AI-generated social copy awaiting review.
     */
    public function socialDrafts(Request $request): JsonResponse
    {
        $limit = min((int) $request->query('limit', 20), 100);

        $blogs = Blog::where('status', 'published')
            ->whereNotNull('schema_markup')
            ->latest('published_at')
            ->limit($limit * 3) // over-fetch then filter in PHP
            ->select(['id', 'title', 'slug', 'featured_image', 'published_at', 'schema_markup', 'target_keyword'])
            ->get()
            ->filter(function ($blog) {
                $meta = is_array($blog->schema_markup) ? $blog->schema_markup : [];
                return !empty($meta['_social_drafts']);
            })
            ->take($limit)
            ->map(function ($blog) {
                $meta = is_array($blog->schema_markup) ? $blog->schema_markup : [];
                return [
                    'id'           => $blog->id,
                    'title'        => $blog->title,
                    'slug'         => $blog->slug,
                    'featured_image' => $blog->featured_image,
                    'published_at' => $blog->published_at?->toIso8601String(),
                    'target_keyword' => $blog->target_keyword,
                    'drafts'       => $meta['_social_drafts'],
                    'generated_at' => $meta['_social_generated_at'] ?? null,
                    'metadata'     => $meta['_social_metadata'] ?? null,
                ];
            })
            ->values();

        return response()->json(['data' => $blogs, 'total' => $blogs->count()]);
    }

    /**
     * POST /api/dashboard/agents/social-drafts/{blog}/approve
     * Mark social drafts as approved while retaining the immutable provenance trail.
     * Optionally accepts edited copy in the request body.
     */
    public function approveSocialDraft(Request $request, int $blogId): JsonResponse
    {
        $blog = Blog::findOrFail($blogId);
        $meta = is_array($blog->schema_markup) ? $blog->schema_markup : [];

        if (empty($meta['_social_drafts'])) {
            return response()->json(['message' => 'No pending drafts for this blog'], 404);
        }

        // Optionally store edited copy if provided. Approval is explicit per asset
        // so the scheduler can safely pick up only reviewed variants.
        $edited = $request->input('edited_drafts');
        if ($edited && is_array($edited)) {
            $meta['_social_drafts'] = $edited;
        }

        $meta['_social_drafts'] = array_map(function (array $draft): array {
            $draft['status'] = 'approved';
            $draft['approved_at'] = now()->toIso8601String();
            return $draft;
        }, array_values($meta['_social_drafts']));

        $meta['_social_approved']    = true;
        $meta['_social_approved_at'] = now()->toIso8601String();
        $meta['_social_metadata'] = array_merge($meta['_social_metadata'] ?? [], [
            'approval_status' => 'approved',
            'approved_at' => $meta['_social_approved_at'],
            'approved_by' => auth()->id(),
        ]);
        unset($meta['_needs_social']);

        $blog->update(['schema_markup' => $meta]);

        return response()->json(['message' => 'Social drafts approved', 'blog_id' => $blogId]);
    }

    /**
     * DELETE /api/dashboard/agents/social-drafts/{blog}
     * Dismiss social drafts without approving (won't be regenerated unless post is re-flagged).
     */
    public function dismissSocialDraft(int $blogId): JsonResponse
    {
        $blog = Blog::findOrFail($blogId);
        $meta = is_array($blog->schema_markup) ? $blog->schema_markup : [];

        unset($meta['_needs_social']);
        $meta['_social_dismissed_at'] = now()->toIso8601String();
        $meta['_social_metadata'] = array_merge($meta['_social_metadata'] ?? [], [
            'approval_status' => 'rejected',
            'rejected_at' => $meta['_social_dismissed_at'],
            'rejected_by' => auth()->id(),
        ]);

        // Keep the audit record but make the assets ineligible for scheduling.
        if (!empty($meta['_social_drafts']) && is_array($meta['_social_drafts'])) {
            $meta['_social_drafts'] = array_map(function (array $draft): array {
                $draft['status'] = 'rejected';
                $draft['rejected_at'] = now()->toIso8601String();
                return $draft;
            }, array_values($meta['_social_drafts']));
        }

        $blog->update(['schema_markup' => $meta]);

        return response()->json(['message' => 'Social drafts dismissed']);
    }

    /** GET /api/dashboard/agents/logs/all — global log stream across all agents */
    public function allLogs(Request $request): JsonResponse
    {
        $limit = min((int) $request->query('limit', 100), 500);
        $level = $request->query('level'); // optional filter: info|warning|error|success

        $query = AgentLog::orderByDesc('created_at')->limit($limit);

        if ($level) {
            $query->where('level', $level);
        }

        $logs = $query->get(['agent_key', 'level', 'message', 'context', 'run_id', 'created_at']);

        return response()->json(['data' => $logs]);
    }
}
