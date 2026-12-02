<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MailAccount;
use App\Services\MailAccountService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

class MailController extends Controller
{
    public function test(MailAccount $account, MailAccountService $service): JsonResponse
    {
        try { return response()->json(['result' => $service->test($account)]); }
        catch (\Throwable $e) { $account->update(['status' => 'error']); return response()->json(['message' => 'Mailbox test failed: ' . mb_substr($e->getMessage(), 0, 240)], 503); }
    }
    public function testAll(MailAccountService $service): JsonResponse
    {
        $results = MailAccount::query()->where('active', true)->latest('id')->get()->map(function (MailAccount $account) use ($service): array {
            try { $result = $service->test($account); return ['id' => $account->id, 'address' => $account->address, 'status' => 'ready', 'folders' => $result['folders'], 'message' => $result['message']]; }
            catch (\Throwable $e) { $account->update(['status' => 'error']); return ['id' => $account->id, 'address' => $account->address, 'status' => 'error', 'folders' => 0, 'message' => mb_substr($e->getMessage(), 0, 240)]; }
        })->values();
        return response()->json(['results' => $results, 'summary' => ['total' => $results->count(), 'ready' => $results->where('status', 'ready')->count(), 'error' => $results->where('status', 'error')->count()]]);
    }
    public function __construct(private MailAccountService $mail) {}
    public function folders(MailAccount $account): JsonResponse { return $this->run(fn()=>['folders'=>$this->mail->folders($account)]); }
    public function index(Request $request, MailAccount $account): JsonResponse { $d=$request->validate(['folder'=>['sometimes','string','max:200'],'search'=>['sometimes','nullable','string','max:200'],'limit'=>['sometimes','integer','between:1,100']]); return $this->run(fn()=>['messages'=>$this->mail->messages($account,$d['folder']??'INBOX',$d['search']??null,(int)($d['limit']??50))]); }
    public function show(Request $request, MailAccount $account, int $uid): JsonResponse { return $this->run(fn()=>['message'=>$this->mail->message($account,(string)$request->input('folder','INBOX'),$uid)]); }
    public function triage(Request $request, MailAccount $account, int $uid, \App\Services\EmailReplyAgentService $reply): JsonResponse
    {
        return $this->run(function () use ($request, $account, $uid, $reply) {
            $message = $this->mail->message($account, (string) $request->input('folder', 'INBOX'), $uid);
            return ['triage' => $reply->triage($message)];
        });
    }
    public function replyDraft(Request $request, MailAccount $account, int $uid, \App\Services\EmailReplyAgentService $reply): JsonResponse
    {
        return $this->run(fn () => $reply->createDraft($account, (string) $request->input('folder', 'INBOX'), $uid));
    }
    public function learnReply(Request $request, int $draft, \App\Services\EmailReplyAgentService $reply): JsonResponse
    {
        $data = $request->validate(['action' => ['required', 'in:approved,rejected,edited'], 'edited_body' => ['sometimes', 'nullable', 'string', 'max:20000']]);
        $outbox = \App\Models\AgentOutbox::where('agent_key', 'email_reply')->findOrFail($draft);
        return response()->json($reply->learn($outbox, $data['action'], $data['edited_body'] ?? null));
    }
    public function learningProfile(\App\Services\EmailReplyAgentService $reply): JsonResponse
    {
        return response()->json(['profile' => $reply->profile()]);
    }
    public function resetLearning(\App\Services\EmailReplyAgentService $reply): JsonResponse
    {
        $reply->resetLearning();
        return response()->json(['message' => 'Email Reply Agent learning profile reset.', 'profile' => $reply->profile()]);
    }
    public function flags(Request $request, MailAccount $account, int $uid): JsonResponse { $d=$request->validate(['folder'=>['sometimes','string','max:200'],'seen'=>['sometimes','boolean'],'flagged'=>['sometimes','boolean'],'answered'=>['sometimes','boolean']]); $this->mail->updateFlags($account,$d['folder']??'INBOX',$uid,$d); return response()->json(['message'=>'Message flags updated.']); }
    public function move(Request $request, MailAccount $account, int $uid): JsonResponse
    {
        $data = $request->validate(['folder' => ['sometimes', 'string', 'max:200'], 'destination' => ['required', 'string', 'max:200']]);
        return $this->run(function () use ($account, $uid, $data) {
            $this->mail->move($account, $data['folder'] ?? 'INBOX', $uid, $data['destination']);
            return ['message' => 'Message moved.'];
        });
    }
    public function destroy(Request $request, MailAccount $account, int $uid): JsonResponse
    {
        $data = $request->validate(['folder' => ['sometimes', 'string', 'max:200']]);
        return $this->run(function () use ($account, $uid, $data) {
            $destination = $this->mail->delete($account, $data['folder'] ?? 'INBOX', $uid);
            return ['message' => 'Message moved to Trash. You can restore it from Trash.', 'destination' => $destination];
        });
    }
    public function send(Request $request, MailAccount $account): JsonResponse { $d=$request->validate(['to'=>['required','email:rfc'],'cc'=>['sometimes','nullable','email:rfc'],'subject'=>['required','string','max:500'],'html_body'=>['sometimes','nullable','string'],'text_body'=>['required_without:html_body','nullable','string'],'from_name'=>['sometimes','nullable','string','max:120']]); return $this->run(function()use($account,$d){$this->mail->send($account,$d);return ['message'=>'Message sent.'];}); }
    private function run(\Closure $callback): JsonResponse { try{return response()->json($callback());}catch(RuntimeException $e){return response()->json(['message'=>$e->getMessage()],503);} }
}

