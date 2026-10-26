<?php

namespace App\Services\Mailbox;

class MailboxException extends \RuntimeException
{
    public function __construct(string $message, public readonly int $status = 503)
    {
        parent::__construct($message);
    }
}
