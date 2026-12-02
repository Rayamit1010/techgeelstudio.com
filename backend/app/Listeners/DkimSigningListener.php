<?php

namespace App\Listeners;

use Illuminate\Mail\Events\MessageSending;
use Illuminate\Support\Facades\Log;
use Symfony\Component\Mime\Crypto\DkimSigner;

/**
 * DkimSigningListener
 *
 * Optional application signing for a separately verified mail transport.
 * Hostinger signs at the relay; pre-relay signatures can be invalidated by
 * MIME changes. Authentication does not guarantee recipient inbox placement.
 *
 * DNS record required (add in Hostinger hPanel → DNS Zone):
 *   Type : TXT
 *   Name : mail._domainkey
 *   Value: v=DKIM1; k=rsa; p=<public key from storage/dkim/public.pem>
 */
class DkimSigningListener
{
    public function handle(MessageSending $event): void
    {
        // Use the provider's aligned signature unless application signing was
        // explicitly enabled for a transport whose final MIME is verified.
        if (! config('mail.dkim.enabled', false)) {
            return;
        }

        $keyPath = storage_path('dkim/private.pem');

        if (!file_exists($keyPath)) {
            Log::warning('[DKIM] Private key not found at ' . $keyPath);
            return;
        }

        try {
            $privateKey = file_get_contents($keyPath);

            $signer = new DkimSigner(
                $privateKey,
                'techgeekstudio.com',  // domain
                'mail',                // selector  → mail._domainkey.techgeekstudio.com
                [
                    // Only sign stable headers — avoids signature breakage if
                    // the transport adds/modifies other headers later
                    'headers_to_sign' => [
                        'From', 'To', 'Subject',
                        'Content-Type', 'MIME-Version',
                        'Date', 'Message-ID',
                    ],
                ]
            );

            // Sign a clone so the original object isn't mutated during signing
            $clone  = clone $event->message;
            $signed = $signer->sign($clone);

            // Extract the DKIM-Signature header from the signed copy and
            // attach it to the real message that will be sent
            $dkimHeader = $signed->getHeaders()->get('DKIM-Signature');

            if ($dkimHeader) {
                $event->message->getHeaders()->add($dkimHeader);
                Log::debug('[DKIM] Signed email: ' . ($event->message->getSubject() ?? '(no subject)'));
            }

        } catch (\Throwable $e) {
            // Non-fatal — email still sends, just unsigned
            Log::warning('[DKIM] Signing failed: ' . $e->getMessage());
        }
    }
}
