<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('leads', fn (Blueprint $table) => $table->boolean('is_test')->default(false)->index());
        Schema::table('agent_outbox', function (Blueprint $table) {
            $table->unsignedBigInteger('lead_id')->nullable()->index();
            $table->string('lead_step', 40)->nullable();
            $table->json('bcc')->nullable();
        });

        // Only records explicitly verified as tests in the operations review.
        // Do not infer test status from a person's email domain or surname.
        DB::table('leads')->where(fn ($q) => $q
            ->where(fn ($q) => $q->where('id', 52)->where('name', 'TESTING'))
            ->orWhere(fn ($q) => $q->where('id', 53)->where('name', 'TGS DELIVERY TEST 20261029-1537 DO NOT FOLLOW UP'))
        )->update(['is_test' => true]);

        $emails = DB::table('leads')->where('is_test', true)->pluck('email')
            ->map(fn ($email) => strtolower(trim((string) $email)))->all();
        $phones = DB::table('leads')->where('is_test', true)->pluck('phone')
            ->map(fn ($phone) => preg_replace('/\D/', '', (string) $phone))->filter()->all();
        DB::table('agent_outbox')->where('status', 'pending')
            ->whereIn('agent_key', ['lead_nurture', 'follow_up_sequencer', 'stale_lead_reactivation', 'subscriber_reengagement', 'proposal_generator'])
            ->orderBy('id')->chunkById(100, function ($drafts) use ($emails, $phones) {
                foreach ($drafts as $draft) {
                    $to = json_decode((string) $draft->to, true) ?: [];
                    $recipients = array_merge($to, json_decode((string) $draft->cc, true) ?: []);
                    $testEmail = $draft->channel === 'email' && array_intersect($emails, array_map('strtolower', $recipients));
                    $testPhone = $draft->channel === 'whatsapp' && array_intersect($phones,
                        array_map(fn ($phone) => preg_replace('/\D/', '', (string) $phone), $to));
                    if ($testEmail || $testPhone) {
                        DB::table('agent_outbox')->where('id', $draft->id)->update([
                            'status' => 'discarded', 'send_error' => 'Suppressed: verified test lead.',
                            'reviewed_at' => now(), 'reviewed_by' => 'test-lead migration',
                        ]);
                    }
                }
            });
    }

    public function down(): void
    {
        // Deliberately do not reopen suppressed drafts on rollback.
        Schema::table('agent_outbox', fn (Blueprint $table) => $table->dropColumn(['lead_id', 'lead_step', 'bcc']));
        Schema::table('leads', fn (Blueprint $table) => $table->dropColumn('is_test'));
    }
};
