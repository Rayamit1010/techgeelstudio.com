<?php

namespace App\Support;

/**
 * Collects agent email into ONE digest instead of sending nineteen.
 *
 * 17 of the 29 agents mail independently (19 call sites). A full cycle
 * therefore produced a burst that Hostinger throttled with
 * "421 4.4.2 timeout exceeded", silently losing a report — and even when the
 * throttle fixed the delivery, nineteen separate emails a day is noise that
 * trains its recipient to ignore all of them. An ignored alert is worse than
 * no alert; that is exactly how a 29-agent fleet went 96 days unnoticed.
 *
 * Only active INSIDE agents:run. Mail sent from an HTTP request — a new lead
 * notification, a password reset — must never be swallowed into a digest that
 * arrives later, so collection is switched on explicitly by the runner and off
 * again in a finally block.
 */
class AgentMailDigest
{
    private static bool $collecting = false;

    /** @var array<int, array{subject: string, body: string}> */
    private static array $messages = [];

    public static function start(): void
    {
        self::$collecting = true;
        self::$messages   = [];
    }

    public static function isCollecting(): bool
    {
        return self::$collecting;
    }

    public static function capture(string $subject, string $body): void
    {
        self::$messages[] = ['subject' => $subject, 'body' => $body];
    }

    public static function count(): int
    {
        return count(self::$messages);
    }

    /** Stop collecting and return everything captured. */
    public static function flush(): array
    {
        self::$collecting = false;
        $out = self::$messages;
        self::$messages = [];

        return $out;
    }

    /** One readable email from many agent reports. */
    public static function compose(array $messages): string
    {
        $lines = [
            'Agent run digest — ' . now()->toDayDateTimeString(),
            str_repeat('=', 60),
            '',
            count($messages) . ' agent report(s) in this cycle:',
            '',
        ];

        foreach ($messages as $i => $m) {
            $lines[] = sprintf('%d. %s', $i + 1, $m['subject']);
        }

        $lines[] = '';
        $lines[] = str_repeat('=', 60);

        foreach ($messages as $i => $m) {
            $lines[] = '';
            $lines[] = sprintf('--- %d. %s ---', $i + 1, $m['subject']);
            $lines[] = '';
            // Reports are sent as HTML by several agents; strip to text so one
            // digest stays readable rather than becoming nested markup.
            $body = trim(html_entity_decode(strip_tags($m['body'])));
            $body = preg_replace("/\n{3,}/", "\n\n", $body);
            $lines[] = mb_substr($body, 0, 4000);
        }

        return implode(PHP_EOL, $lines);
    }
}
