<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MailboxAccount;
use App\Models\MailboxDraft;
use App\Services\Mailbox\HostingerMailbox;
use App\Services\Mailbox\MailboxException;
use App\Services\Mailbox\MailboxSender;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class MailboxController extends Controller
{
    public function __construct(private HostingerMailbox $mailbox, private MailboxSender $sender) {}

    private function result(callable $action)
    {
        try { $response = response()->json($action()); }
        catch (MailboxException $e) { $response = response()->json(['message' => $e->getMessage()], $e->status); }
        return $response->header('Cache-Control', 'private, no-store');
    }

    private function account(Request $request, int $account): MailboxAccount
    {
        return MailboxAccount::where('user_id', $request->user()->id)->findOrFail($account);
    }

    private function reference(Request $request): string
    {
        return $request->validate(['reference' => 'required|string|max:4096'])['reference'];
    }

    public function index(Request $request)
    {
        return $this->result(fn () => [
            'accounts' => MailboxAccount::where('user_id', $request->user()->id)->orderBy('label')->get(),
            'imap_available' => $this->mailbox->available(), 'provider' => 'Hostinger Email',
        ]);
    }

    public function connect(Request $request)
    {
        $data = $request->validate([
            'label' => 'required|string|max:100', 'email' => 'required|email:rfc|max:254',
            'password' => 'required|string|max:512',
        ]);
        return $this->result(function () use ($data, $request) {
            $data['email'] = strtolower($data['email']);
            if (MailboxAccount::where('user_id', $request->user()->id)->where('email', $data['email'])->exists()) {
                throw new MailboxException('This account is already connected. Use Update password if its password changed.', 422);
            }
            $account = new MailboxAccount($data + ['user_id' => $request->user()->id]);
            $folders = $this->mailbox->folders($account); // Test TLS/authentication before persisting.
            $account->verified_at = now();
            $account->save();
            return ['account' => $account, 'folders' => $folders];
        });
    }

    public function credentials(Request $request, int $account)
    {
        $model = $this->account($request, $account);
        $data = $request->validate(['password' => 'required|string|max:512']);
        return $this->result(function () use ($model, $data) {
            $model->password = $data['password'];
            $this->mailbox->folders($model);
            $model->verified_at = now();
            $model->save();
            return ['account' => $model];
        });
    }

    public function folders(Request $request, int $account)
    {
        $model = $this->account($request, $account);
        return $this->result(fn () => ['folders' => $this->mailbox->folders($model)]);
    }

    public function messages(Request $request, int $account)
    {
        $model = $this->account($request, $account);
        $data = $request->validate([
            'folder' => ['required', 'string', 'max:1024', 'not_regex:/[\x00-\x1f\x7f]/'],
            'search' => ['nullable', 'string', 'max:200', 'not_regex:/[\x00-\x1f\x7f]/'],
            'page' => 'sometimes|integer|min:1|max:100000',
        ]);
        return $this->result(fn () => $this->mailbox->messages($model, $data['folder'], $data['search'] ?? '', (int) ($data['page'] ?? 1)));
    }

    public function show(Request $request, int $account)
    {
        $model = $this->account($request, $account);
        $ref = $this->reference($request);
        return $this->result(fn () => $this->mailbox->message($model, $ref));
    }

    public function flags(Request $request, int $account)
    {
        $model = $this->account($request, $account);
        $ref = $this->reference($request);
        $data = $request->validate(['seen' => 'required|boolean']);
        return $this->result(function () use ($model, $ref, $data) {
            $this->mailbox->flags($model, $ref, (bool) $data['seen']);
            return ['updated' => true];
        });
    }

    public function move(Request $request, int $account)
    {
        $model = $this->account($request, $account);
        $ref = $this->reference($request);
        $data = $request->validate(['destination' => 'required|string|max:1024']);
        return $this->result(function () use ($model, $ref, $data) {
            $this->mailbox->move($model, $ref, $data['destination']);
            return ['moved' => true];
        });
    }

    public function trash(Request $request, int $account)
    {
        $model = $this->account($request, $account);
        $ref = $this->reference($request);
        return $this->result(function () use ($model, $ref) {
            $this->mailbox->move($model, $ref, '', true);
            return ['moved_to_trash' => true];
        });
    }

    public function attachment(Request $request, int $account)
    {
        $model = $this->account($request, $account);
        $ref = $this->reference($request);
        $part = $request->validate(['part' => ['required', 'string', 'max:50', 'regex:/^\d+(\.\d+)*$/D']])['part'];
        try {
            $file = $this->mailbox->attachment($model, $ref, $part);
            return response()->streamDownload(fn () => print($file['content']), $file['name'], [
                'Content-Type' => 'application/octet-stream', 'X-Content-Type-Options' => 'nosniff',
                'Cache-Control' => 'private, no-store', 'Content-Security-Policy' => "default-src 'none'; sandbox",
            ]);
        } catch (MailboxException $e) {
            return response()->json(['message' => $e->getMessage()], $e->status)->header('Cache-Control', 'private, no-store');
        }
    }

    public function drafts(Request $request, int $account)
    {
        $model = $this->account($request, $account);
        return $this->result(fn () => MailboxDraft::where('mailbox_account_id', $model->id)->latest()->paginate(25));
    }

    public function saveDraft(Request $request, int $account, ?int $draft = null)
    {
        $model = $this->account($request, $account);
        $data = $request->validate([
            'to' => 'required|email:rfc|max:254',
            'subject' => ['required', 'string', 'max:255', 'not_regex:/[\x00-\x1f\x7f]/'],
            'body' => 'required|string|max:50000', 'reply_reference' => 'nullable|string|max:4096',
        ]);
        return $this->result(function () use ($model, $data, $draft) {
            $content = ['to' => $data['to'], 'subject' => $data['subject'], 'body' => $data['body'], 'in_reply_to' => null];
            if (!empty($data['reply_reference'])) {
                $original = $this->mailbox->message($model, $data['reply_reference']);
                $content['in_reply_to'] = $original['message_id'];
            }
            return DB::transaction(function () use ($model, $content, $draft) {
                if ($draft !== null) {
                    $record = MailboxDraft::where('mailbox_account_id', $model->id)->lockForUpdate()->findOrFail($draft);
                    if ($record->status !== 'draft') throw new MailboxException('Only unsent drafts can be edited.', 409);
                    // Preserve threading when editing a previously saved reply.
                    $content['in_reply_to'] ??= $record->content['in_reply_to'] ?? null;
                    $record->update(['content' => $content]);
                } else {
                    $record = MailboxDraft::create([
                        'mailbox_account_id' => $model->id, 'content' => $content,
                        'message_id' => Str::uuid().'@'.Str::after($model->email, '@'),
                    ]);
                }
                return ['draft' => $record->fresh()];
            });
        });
    }

    public function send(Request $request, int $account, int $draft)
    {
        $model = $this->account($request, $account);
        $request->validate(['confirmed' => 'required|accepted', 'review_token' => 'required|string|size:64']);
        return $this->result(function () use ($model, $draft, $request) {
            $record = DB::transaction(function () use ($model, $draft, $request) {
                $record = MailboxDraft::where('mailbox_account_id', $model->id)->lockForUpdate()->findOrFail($draft);
                if ($record->status !== 'draft') throw new MailboxException('This draft has already been sent or claimed. Refresh its status; do not resend.', 409);
                // The exact saved version shown in review must still be current.
                if (!hash_equals($record->review_token, $request->string('review_token')->toString())) {
                    throw new MailboxException('Draft changed. Reload and review it before sending.', 409);
                }
                $record->update(['status' => 'sending']);
                return $record;
            });
            try {
                $raw = $this->sender->send($model, $record);
            } catch (\Throwable) {
                $record->update(['status' => 'uncertain']);
                // SMTP may have accepted DATA before a timeout. Never retry automatically.
                throw new MailboxException('Delivery could not be confirmed. Check webmail/recipient before creating another message. This draft cannot be resent.', 409);
            }
            $record->update(['status' => 'sent', 'sent_at' => now()]);
            try { $copied = $this->mailbox->appendSent($model, $raw); }
            catch (\Throwable) { $copied = false; }
            return ['draft' => $record->fresh(), 'warning' => $copied ? null : 'Sent successfully, but the Sent-folder copy failed. Do not resend. The sent draft remains available here.'];
        });
    }
}
