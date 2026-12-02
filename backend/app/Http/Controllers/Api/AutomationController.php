<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AgentOutbox;
use App\Models\AgentRun;
use App\Models\AgentTask;
use App\Models\AiUsage;
use App\Services\AiProviderService;
use App\Services\TaskEngine;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

/**
 * The owner's control panel for the agent fleet.
 *
 * One read that answers "does anything need me, what is AI costing, and is
 * every agent working", plus the decisions only a person may make: sending a
 * customer email an agent drafted, and answering an agent's escalation.
 */
class AutomationController extends Controller
{
    /** Spend and usage window shown per agent. */
    private const USAGE_DAYS = 7;

    /** Callers that are not agents, named the way the owner knows them. */
    private const CALLER_NAMES = [
        'human_tone_content_service' => 'Blog writer (autopilot)',
        'seo_autopilot_service'      => 'SEO autopilot',
        'chatbot_service'            => 'Website chatbot',
        'seo_controller'             => 'Dashboard SEO tools',
        'audit_controller'           => 'Free website audit tool',
        'social_media_ai_service'    => 'Social media AI',
        'whatsapp_controller'        => 'WhatsApp replies',
    ];

    /** GET /api/dashboard/automation */
    public function overview(): JsonResponse
    {
        $agents = AgentRun::orderBy('department')->orderBy('name')->get();
        $names  = $agents->pluck('name', 'agent_key');

        return response()->json([
            'generated_at' => now()->toIso8601String(),
            'fleet'        => [
                'halted'  => ! config('ai.agents_enabled', true),
                'total'   => $agents->count(),
                'enabled' => $agents->where('enabled', true)->count(),
                'paused'  => $agents->filter(fn ($a) => ! $a->enabled && isset(($a->config ?? [])['paused']))->count(),
                'failing' => $agents->where('enabled', true)->filter(fn ($a) => (int) $a->fail_streak >= 3)->count(),
            ],
            'needs_you' => [
                'drafts' => $this->pendingDrafts($names),
                'tasks'  => $this->openDecisions(),
            ],
            'ai'     => $this->aiUsage($names),
            'agents' => $agents->map(fn (AgentRun $a) => [
                'agent_key'    => $a->agent_key,
                'name'         => $a->name,
                'department'   => $a->department ?: $a->category,
                'schedule'     => $a->schedule,
                'enabled'      => (bool) $a->enabled,
                'paused'       => ($a->config ?? [])['paused'] ?? null,
                'fail_streak'  => (int) $a->fail_streak,
                'autonomy'     => $a->autonomy,
                'last_run_at'  => $a->last_run_at?->toIso8601String(),
                'last_status'  => $a->last_status,
                'last_summary' => $a->last_summary,
                'next_run_in'  => $a->nextRunIn(),
            ])->values(),
        ]);
    }

    /** POST /api/dashboard/automation/drafts/{draft}/send */
    public function sendDraft(Request $request, AgentOutbox $draft): JsonResponse
    {
        if ($draft->status !== AgentOutbox::PENDING) {
            return response()->json(['message' => "This draft was already {$draft->status}."], 409);
        }
        if ($reason = $draft->suppressionReason()) {
            return response()->json(['message' => $reason], 422);
        }
        if ($draft->has_attachments) {
            return response()->json(['message' => 'This draft had attachments. Send it from its original record.'], 422);
        }

        // Only one reviewer/request may submit this draft. A second click is
        // rejected before it can reach SMTP or WhatsApp.
        $claimed = AgentOutbox::whereKey($draft->id)->where('status', AgentOutbox::PENDING)
            ->update(['status' => 'sending']);
        if (! $claimed) {
            return response()->json(['message' => 'This draft is already being submitted or reviewed.'], 409);
        }
        $draft->refresh();

        $submissionStarted = false;
        try {
            if ($draft->channel === 'whatsapp') {
                $wa = app(\App\Services\WhatsappService::class);
                if (! $wa->isConfigured()) {
                    throw new \RuntimeException('WhatsApp is not connected.');
                }
                $submissionStarted = true;
                if (! $wa->sendText($draft->to[0] ?? '', (string) $draft->text_body)) {
                    throw new \RuntimeException('WhatsApp submission could not be confirmed. Verify provider history before retrying.');
                }
            } else {
                $configure = function ($mail) use ($draft) {
                    $mail->to($draft->to)->subject($draft->subject);
                    if ($draft->cc) $mail->cc($draft->cc);
                    if ($draft->bcc) $mail->bcc($draft->bcc);
                    if ($draft->from_address) $mail->from($draft->from_address, $draft->from_name);
                };
                $submissionStarted = true;
                $receipt = $draft->html_body
                    ? Mail::html($draft->html_body, $configure)
                    : Mail::raw((string) $draft->text_body, $configure);
                if ($receipt === null) {
                    $submissionStarted = false;
                    throw new \RuntimeException('Mail submission was cancelled. The draft has not been sent.');
                }
            }
        } catch (\Throwable $e) {
            // A timeout can happen after the provider accepted a message.
            // Keep the atomic claim until a person verifies uncertain delivery;
            // reopening it automatically could submit the same message twice.
            $draft->update(['status' => $submissionStarted ? 'sending' : AgentOutbox::PENDING,
                'send_error' => mb_substr($e->getMessage(), 0, 500)]);
            return response()->json(['message' => 'Sending failed: ' . mb_substr($e->getMessage(), 0, 200)], 502);
        }

        $draft->update([
            'status' => AgentOutbox::SENT,
            'reviewed_by' => $this->reviewer($request),
            'reviewed_at' => now(), 'send_error' => null,
        ]);
        if ($draft->agent_key === 'email_reply') {
            app(\App\Services\EmailReplyAgentService::class)->learn($draft, 'approved');
        }
        if (in_array($draft->channel, ['email', 'whatsapp'], true) && $draft->lead_id && $draft->lead_step) {
            if ($lead = \App\Models\Lead::find($draft->lead_id)) {
                \App\Support\LeadContactDelivery::submitted($lead, $draft->lead_step);
            }
        }
        return response()->json(['message' => 'Submitted to ' . implode(', ', $draft->to), 'draft' => $draft->only(['id', 'status'])]);
    }

    /** POST /api/dashboard/automation/drafts — create a human-authored email draft. */
    public function createDraft(Request $request): JsonResponse
    {
        $data = $this->validatedDraft($request);
        $data['agent_key'] = 'email_accounts';
        $data['status'] = AgentOutbox::PENDING;
        $data['fingerprint'] = $this->draftFingerprint($data);
        $data['attempts'] = 1;

        $draft = AgentOutbox::create($data);

        return response()->json([
            'message' => 'Email draft created. It must be reviewed before sending.',
            'draft' => $draft->only(['id', 'agent_key', 'to', 'cc', 'from_address', 'from_name', 'subject', 'html_body', 'text_body', 'status']),
        ], 201);
    }

    /** PATCH /api/dashboard/automation/drafts/{draft} — edit a pending draft. */
    public function updateDraft(Request $request, AgentOutbox $draft): JsonResponse
    {
        if ($draft->status !== AgentOutbox::PENDING) {
            return response()->json(['message' => "This draft was already {$draft->status}."], 409);
        }

        $data = $this->validatedDraft($request, true);
        // A draft has one canonical body. Editing one representation clears
        // the other so the sender cannot accidentally deliver stale HTML.
        if (array_key_exists('text_body', $data) && ! array_key_exists('html_body', $data)) {
            $data['html_body'] = null;
        } elseif (array_key_exists('html_body', $data) && ! array_key_exists('text_body', $data)) {
            $data['text_body'] = null;
        }
        $merged = array_merge($draft->only(['to', 'cc', 'from_address', 'from_name', 'subject', 'html_body', 'text_body']), $data);
        $draft->update(array_merge($data, ['fingerprint' => $this->draftFingerprint($merged)]));
        if ($draft->agent_key === 'email_reply' && array_key_exists('text_body', $data)) {
            app(\App\Services\EmailReplyAgentService::class)->learn($draft, 'edited', $data['text_body']);
        }

        return response()->json([
            'message' => 'Draft updated.',
            'draft' => $draft->fresh()->only(['id', 'agent_key', 'to', 'cc', 'from_address', 'from_name', 'subject', 'html_body', 'text_body', 'status']),
        ]);
    }

    /** DELETE /api/dashboard/automation/drafts/{draft} — discard, never hard-delete. */
    public function deleteDraft(Request $request, AgentOutbox $draft): JsonResponse
    {
        return $this->discardDraft($request, $draft);
    }

    /** POST /api/dashboard/automation/drafts/{draft}/discard */
    public function discardDraft(Request $request, AgentOutbox $draft): JsonResponse
    {
        if ($draft->status !== AgentOutbox::PENDING) {
            return response()->json(['message' => "This draft was already {$draft->status}."], 409);
        }

        $draft->update([
            'status'      => AgentOutbox::DISCARDED,
            'reviewed_by' => $this->reviewer($request),
            'reviewed_at' => now(),
        ]);
        if ($draft->agent_key === 'email_reply') {
            app(\App\Services\EmailReplyAgentService::class)->learn($draft, 'rejected');
        }

        return response()->json(['message' => 'Draft discarded', 'draft' => $draft->only(['id', 'status'])]);
    }

    /**
     * POST /api/dashboard/automation/tasks/{task}/{action}
     *
     * approve  - let the assigned agent do the work it asked permission for
     * resolve  - a person handled it; closes the task with their note as evidence
     * dismiss  - not worth doing; cancels it
     */
    public function decideTask(Request $request, AgentTask $task, string $action): JsonResponse
    {
        $data     = $request->validate(['note' => 'nullable|string|max:1000']);
        $reviewer = $this->reviewer($request);

        if (in_array($task->status, [AgentTask::COMPLETED, AgentTask::CANCELLED], true)) {
            return response()->json(['message' => 'This task is already closed.'], 409);
        }

        switch ($action) {
            case 'approve':
                if (! $task->assigned_agent || ! $task->approval_required || $task->approved_at) {
                    return response()->json([
                        'message' => 'There is nothing to approve: no agent is waiting to act on this. Resolve or dismiss it instead.',
                    ], 422);
                }
                app(TaskEngine::class)->approve($task, $reviewer);
                $message = "Approved — {$task->assigned_agent} will pick it up within 5 minutes";
                break;

            case 'resolve':
            case 'dismiss':
                $task->update([
                    'status'       => $action === 'resolve' ? AgentTask::COMPLETED : AgentTask::CANCELLED,
                    'completed_at' => now(),
                    'approved_by'  => $reviewer,
                    'evidence'     => array_filter([
                        'decided_by' => $reviewer,
                        'decision'   => $action,
                        'note'       => $data['note'] ?? null,
                    ]),
                ]);
                $message = $action === 'resolve' ? 'Marked as resolved' : 'Dismissed';
                break;

            default:
                return response()->json(['message' => 'Unknown action.'], 404);
        }

        return response()->json(['message' => $message, 'task' => $task->fresh()->only(['id', 'status'])]);
    }

    private function pendingDrafts($names): array
    {
        return AgentOutbox::whereIn('status', [AgentOutbox::PENDING, 'sending'])->latest('id')->limit(50)->get()
            ->map(fn (AgentOutbox $d) => [
                'id'              => $d->id,
                'status'          => $d->status,
                'agent_key'       => $d->agent_key,
                'agent_name'      => $names[$d->agent_key] ?? Str::headline($d->agent_key),
                'channel'         => $d->channel ?? 'email',
                'to'              => $d->to,
                'cc'              => $d->cc,
                'bcc'             => $d->bcc,
                'subject'         => $d->subject,
                'preview'         => Str::limit(trim((string) preg_replace('/\s+/', ' ', strip_tags((string) ($d->text_body ?: $d->html_body)))), 280),
                'html_body'       => $d->html_body,
                'text_body'       => $d->text_body,
                'has_attachments' => $d->has_attachments,
                'attempts'        => $d->attempts,
                'send_error'      => $d->send_error,
                'created_at'      => $d->created_at?->toIso8601String(),
            ])->all();
    }

    /** @return array<string, mixed> */
    private function validatedDraft(Request $request, bool $partial = false): array
    {
        $rules = [
            'to'           => ($partial ? 'sometimes' : 'required') . '|array|min:1|max:50',
            'to.*'         => 'email:rfc|max:254',
            'cc'           => 'nullable|array|max:50',
            'cc.*'         => 'email:rfc|max:254',
            'from_address' => 'nullable|email:rfc|max:254',
            'from_name'    => 'nullable|string|max:120',
            'subject'      => ($partial ? 'sometimes' : 'required') . '|string|max:500',
            'html_body'    => 'nullable|string|max:1000000',
            'text_body'    => 'nullable|string|max:500000',
        ];
        $data = $request->validate($rules);

        if (! $partial && blank($data['html_body'] ?? null) && blank($data['text_body'] ?? null)) {
            abort(response()->json(['message' => 'An email draft needs html_body or text_body.'], 422));
        }

        if (array_key_exists('from_address', $data) && filled($data['from_address'])) {
            $allowed = array_filter(array_map('strtolower', [
                (string) config('mail.from.address'),
                (string) config('mail.mailers.smtp.username'),
                (string) config('services.admin.email'),
                (string) env('REPORTS_FROM_EMAIL'),
                (string) env('RESEND_FROM_EMAIL'),
            ]));
            if (! in_array(strtolower($data['from_address']), $allowed, true)) {
                abort(response()->json(['message' => 'The from_address is not a configured TechGeekStudio sender.'], 422));
            }
            $data['from_address'] = strtolower($data['from_address']);
        }

        foreach (['to', 'cc'] as $key) {
            if (isset($data[$key])) {
                $data[$key] = array_values(array_unique(array_map('strtolower', $data[$key])));
            }
        }

        return $data;
    }

    /** @param array<string, mixed> $data */
    private function draftFingerprint(array $data): string
    {
        return hash('sha256', json_encode([
            'agent' => 'email_accounts',
            'to' => $data['to'] ?? [],
            'cc' => $data['cc'] ?? [],
            'subject' => $data['subject'] ?? '',
            'html' => $data['html_body'] ?? '',
            'text' => $data['text_body'] ?? '',
        ], JSON_UNESCAPED_SLASHES));
    }

    /** Waiting for a person: open approval requests, and recent escalations nobody closed. */
    private function openDecisions(): array
    {
        return AgentTask::where(function ($q) {
            $q->where(fn ($q) => $q->where('approval_required', true)->whereNull('approved_at')
                ->whereNotIn('status', AgentTask::TERMINAL));
            $q->orWhere(fn ($q) => $q->where('status', AgentTask::ESCALATED)->where('updated_at', '>=', now()->subDays(14)));
        })
            ->orderBy('priority')->latest('id')->limit(50)->get()
            ->map(fn (AgentTask $t) => [
                'id'               => $t->id,
                'objective'        => $t->objective,
                'department'       => $t->department,
                'assigned_agent'   => $t->assigned_agent,
                'status'           => $t->status,
                'priority'         => $t->priority,
                'risk'             => $t->risk,
                'can_approve'      => (bool) ($t->assigned_agent && $t->approval_required && ! $t->approved_at),
                'inputs'           => $t->inputs,
                'error'            => $t->error,
                'duplicate_events' => (int) (($t->context ?? [])['duplicate_events'] ?? 0),
                'created_at'       => $t->created_at?->toIso8601String(),
            ])->all();
    }

    private function aiUsage($names): array
    {
        $since = now()->subDays(self::USAGE_DAYS);

        $rows = AiUsage::where('created_at', '>=', $since)
            ->select(
                'agent_key',
                DB::raw("SUM(CASE WHEN provider = 'cache' THEN 0 ELSE 1 END) as calls"),
                DB::raw("SUM(CASE WHEN provider = 'cache' THEN 1 ELSE 0 END) as cache_hits"),
                DB::raw("SUM(CASE WHEN success = 0 THEN 1 ELSE 0 END) as failures"),
                DB::raw('SUM(total_tokens) as tokens'),
                DB::raw('SUM(estimated_cost_usd) as cost'),
            )
            ->groupBy('agent_key')->get()
            ->map(fn ($r) => [
                'key'        => $r->agent_key ?: '(unattributed)',
                'name'       => $r->agent_key
                    ? ($names[$r->agent_key] ?? self::CALLER_NAMES[$r->agent_key] ?? Str::headline($r->agent_key))
                    : 'Unattributed (before 13 Sep)',
                'is_agent'   => isset($names[$r->agent_key ?? '']),
                'calls'      => (int) $r->calls,
                'cache_hits' => (int) $r->cache_hits,
                'failures'   => (int) $r->failures,
                'tokens'     => (int) $r->tokens,
                'cost_usd'   => round((float) $r->cost, 4),
            ])
            ->sortByDesc('tokens')->values()->all();

        $paused = AiProviderService::breakerStatus();

        $providers = AiUsage::where('created_at', '>=', $since)->where('provider', '!=', 'cache')
            ->select('provider', DB::raw('COUNT(*) as calls'), DB::raw('SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END) as ok'))
            ->groupBy('provider')->get()
            ->map(fn ($p) => [
                'provider'   => $p->provider,
                'calls'      => (int) $p->calls,
                'ok'         => (int) $p->ok,
                'paused_for' => $paused[$p->provider]['resumes_in'] ?? null,
                'reason'     => $paused[$p->provider]['reason'] ?? null,
            ])->values()->all();

        return [
            'window_days' => self::USAGE_DAYS,
            'today_usd'   => round(AiUsage::spentToday(), 4),
            'month_usd'   => round(AiUsage::spentThisMonth(), 4),
            'daily_cap'   => (float) config('ai.budget.daily_usd', 0),
            'monthly_cap' => (float) config('ai.budget.monthly_usd', 0),
            'calls_today' => AiUsage::where('created_at', '>=', now()->startOfDay())->where('provider', '!=', 'cache')->count(),
            'by_caller'   => $rows,
            'providers'   => $providers,
        ];
    }

    private function reviewer(Request $request): string
    {
        $user = $request->user();

        return (string) ($user?->email ?? $user?->name ?? 'dashboard');
    }
}
