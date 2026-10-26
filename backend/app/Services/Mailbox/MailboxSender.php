<?php

namespace App\Services\Mailbox;

use App\Models\MailboxAccount;
use App\Models\MailboxDraft;
use Symfony\Component\Mailer\Mailer;
use Symfony\Component\Mailer\Transport\Smtp\EsmtpTransport;
use Symfony\Component\Mime\Email;

class MailboxSender
{
    public function send(MailboxAccount $account, MailboxDraft $draft): string
    {
        $content = $draft->content;
        // Dedicated authenticated transport: never use a campaign's/default sender.
        $transport = new EsmtpTransport(config('mailbox.smtp_host'), 465, true);
        $transport->setUsername($account->email);
        $transport->setPassword($account->password);
        $transport->getStream()->setTimeout((int) config('mailbox.timeout', 15));
        $message = (new Email())->from($account->email)->to($content['to'])
            ->subject($content['subject'])->text($content['body'])->date(new \DateTimeImmutable());
        $message->getHeaders()->addIdHeader('Message-ID', $draft->message_id);
        if (!empty($content['in_reply_to'])) {
            $message->getHeaders()->addIdHeader('In-Reply-To', $content['in_reply_to']);
            $message->getHeaders()->addIdHeader('References', [$content['in_reply_to']]);
        }
        try {
            (new Mailer($transport))->send($message);
            return $message->toString();
        } finally {
            // Once send() returned successfully, a QUIT failure must not change the outcome.
            try { $transport->stop(); } catch (\Throwable) {}
        }
    }
}
