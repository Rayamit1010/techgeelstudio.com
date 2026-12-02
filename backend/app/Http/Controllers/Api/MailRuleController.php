<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MailAccount;
use App\Models\MailRule;
use App\Services\MailRuleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use RuntimeException;

class MailRuleController extends Controller
{
    public function index(MailAccount $account): JsonResponse { return response()->json(['rules' => $account->rules()->latest('id')->get()->map->summary()->values()]); }
    public function store(Request $request, MailAccount $account): JsonResponse { $rule = MailRule::create($this->data($request, $account)); return response()->json(['rule' => $rule->summary()], 201); }
    public function update(Request $request, MailAccount $account, MailRule $rule): JsonResponse { $this->assertOwner($account, $rule); $rule->update($this->data($request, $account, true)); return response()->json(['rule' => $rule->fresh()->summary()]); }
    public function destroy(MailAccount $account, MailRule $rule): JsonResponse { $this->assertOwner($account, $rule); $rule->delete(); return response()->json(['message' => 'Mail rule deleted.']); }
    public function run(MailAccount $account, MailRule $rule, Request $request, MailRuleService $service): JsonResponse { $this->assertOwner($account, $rule); try { return response()->json(['result' => $service->run($rule, (int) $request->input('limit', 50))]); } catch (RuntimeException $e) { $rule->update(['last_error' => $e->getMessage()]); return response()->json(['message' => $e->getMessage()], 503); } }
    private function data(Request $request, MailAccount $account, bool $partial = false): array { $r = $partial ? 'sometimes' : 'required'; $d = $request->validate(['name' => [$r, 'string', 'max:120'], 'folder' => ['sometimes', 'string', 'max:200'], 'from_contains' => ['sometimes', 'nullable', 'string', 'max:320'], 'subject_contains' => ['sometimes', 'nullable', 'string', 'max:500'], 'action' => [$r, Rule::in(['mark_read', 'flag', 'move'])], 'destination' => ['sometimes', 'nullable', 'string', 'max:200'], 'enabled' => ['sometimes', 'boolean']]); $d['mail_account_id'] = $account->id; return $d; }
    private function assertOwner(MailAccount $account, MailRule $rule): void { abort_unless($rule->mail_account_id === $account->id, 404); }
}
