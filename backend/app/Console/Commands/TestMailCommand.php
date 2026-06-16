<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

/**
 * Quick production SMTP / mail check.
 *
 *   php artisan mail:test you@example.com
 *
 * Sends a small test email and reports success or the exact error, so you can
 * confirm the MAIL_* credentials actually work before relying on the email
 * automation agents (LeadNurtureAgent, FollowUpSequencerAgent, etc.).
 */
class TestMailCommand extends Command
{
    protected $signature = 'mail:test {email : Recipient email address}';
    protected $description = 'Send a test email to verify SMTP / mail configuration';

    public function handle(): int
    {
        $to     = (string) $this->argument('email');
        $mailer = config('mail.default');
        $from   = config('mail.from.address', 'hello@techgeekstudio.com');

        $this->info("Mailer: {$mailer}");
        $this->info("From:   {$from}");
        $this->info("Sending test email to {$to} ...");

        try {
            Mail::html(
                '<div style="font-family:Arial,sans-serif;padding:24px;line-height:1.6">'
                . '<h2 style="margin:0 0 12px">&#9989; TechGeekStudio mail test</h2>'
                . '<p>If you are reading this, your mail configuration works.</p>'
                . '<p>Sent at <strong>' . now()->toDateTimeString() . '</strong> via the '
                . '<strong>' . e($mailer) . '</strong> mailer.</p>'
                . '</div>',
                function ($mail) use ($to, $from) {
                    $mail->to($to)
                         ->subject('TechGeekStudio mail test — ' . now()->format('H:i:s'))
                         ->from($from, 'TechGeekStudio');
                }
            );

            $this->info('OK — mail sent without throwing. Check the inbox (and spam folder).');
            return self::SUCCESS;
        } catch (\Throwable $e) {
            $this->error('FAILED — ' . $e->getMessage());
            $this->line('Check MAIL_MAILER, MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD in your .env.');
            return self::FAILURE;
        }
    }
}
