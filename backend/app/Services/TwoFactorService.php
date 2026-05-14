<?php

namespace App\Services;

/**
 * TwoFactorService — Pure-PHP RFC 6238 TOTP implementation.
 *
 * No third-party packages required. Uses HMAC-SHA1 exactly as the spec mandates.
 * Compatible with Google Authenticator, Authy, 1Password, and any RFC 6238 app.
 */
class TwoFactorService
{
    private const DIGITS   = 6;
    private const PERIOD   = 30;    // seconds per time window
    private const WINDOW   = 1;     // allow ±1 window for clock drift

    // Base32 alphabet (RFC 4648)
    private const BASE32_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

    // ──────────────────────────────────────────────────────────────────────────
    // Public API
    // ──────────────────────────────────────────────────────────────────────────

    /** Generate a cryptographically random base32 secret (160-bit). */
    public function generateSecret(): string
    {
        return $this->base32Encode(random_bytes(20));
    }

    /**
     * Return the otpauth:// URI for QR code generation.
     * Feed this directly to a QR code library or Google Charts.
     */
    public function getProvisioningUri(string $secret, string $email, string $issuer = 'TechGeekStudio'): string
    {
        return sprintf(
            'otpauth://totp/%s:%s?secret=%s&issuer=%s&digits=%d&period=%d',
            rawurlencode($issuer),
            rawurlencode($email),
            $secret,
            rawurlencode($issuer),
            self::DIGITS,
            self::PERIOD
        );
    }

    /**
     * Verify a 6-digit TOTP code against a secret.
     * Accepts codes from ±WINDOW time windows to tolerate clock skew.
     *
     * @param  string $secret  Base32-encoded secret
     * @param  string $code    6-digit code from authenticator app
     */
    public function verify(string $secret, string $code): bool
    {
        if (!preg_match('/^\d{6}$/', $code)) {
            return false;
        }

        $keyBytes    = $this->base32Decode($secret);
        $currentStep = (int) floor(time() / self::PERIOD);

        for ($i = -self::WINDOW; $i <= self::WINDOW; $i++) {
            if ($this->hotp($keyBytes, $currentStep + $i) === $code) {
                return true;
            }
        }

        return false;
    }

    /**
     * Generate 8 one-time recovery codes (each 8 hex chars, hyphen-separated into groups).
     * @return string[]
     */
    public function generateRecoveryCodes(int $count = 8): array
    {
        $codes = [];
        for ($i = 0; $i < $count; $i++) {
            $raw    = bin2hex(random_bytes(5));          // 10 hex chars
            $codes[] = strtoupper(substr($raw, 0, 5) . '-' . substr($raw, 5, 5));
        }
        return $codes;
    }

    /**
     * Check if a given code matches any unused recovery code.
     * Returns the updated array (with the matched code removed) or null on failure.
     *
     * @param  string[] $storedCodes
     * @return string[]|null  Updated code list if matched, null if no match.
     */
    public function verifyRecoveryCode(array $storedCodes, string $input): ?array
    {
        $input = strtoupper(trim($input));
        foreach ($storedCodes as $idx => $stored) {
            if (hash_equals($stored, $input)) {
                unset($storedCodes[$idx]);
                return array_values($storedCodes);
            }
        }
        return null;
    }

    // ──────────────────────────────────────────────────────────────────────────
    // Private helpers
    // ──────────────────────────────────────────────────────────────────────────

    /** RFC 4226 HOTP: HMAC-SHA1-based OTP for a given counter value. */
    private function hotp(string $keyBytes, int $counter): string
    {
        $counterBytes = pack('N*', 0) . pack('N*', $counter);   // 8-byte big-endian
        $hash         = hash_hmac('sha1', $counterBytes, $keyBytes, true);
        $offset       = ord($hash[strlen($hash) - 1]) & 0x0F;
        $code         = (
            ((ord($hash[$offset])     & 0x7F) << 24) |
            ((ord($hash[$offset + 1]) & 0xFF) << 16) |
            ((ord($hash[$offset + 2]) & 0xFF) <<  8) |
             (ord($hash[$offset + 3]) & 0xFF)
        ) % (10 ** self::DIGITS);

        return str_pad((string) $code, self::DIGITS, '0', STR_PAD_LEFT);
    }

    private function base32Encode(string $bytes): string
    {
        $alphabet = self::BASE32_CHARS;
        $output   = '';
        $buffer   = 0;
        $bitsLeft = 0;

        foreach (str_split($bytes) as $byte) {
            $buffer   = ($buffer << 8) | ord($byte);
            $bitsLeft += 8;
            while ($bitsLeft >= 5) {
                $bitsLeft -= 5;
                $output   .= $alphabet[($buffer >> $bitsLeft) & 31];
            }
        }

        if ($bitsLeft > 0) {
            $output .= $alphabet[($buffer << (5 - $bitsLeft)) & 31];
        }

        return $output;
    }

    private function base32Decode(string $encoded): string
    {
        $alphabet = self::BASE32_CHARS;
        $encoded  = strtoupper(trim($encoded));
        $output   = '';
        $buffer   = 0;
        $bitsLeft = 0;

        for ($i = 0, $len = strlen($encoded); $i < $len; $i++) {
            $char = $encoded[$i];
            if ($char === '=') break;

            $charIndex = strpos($alphabet, $char);
            if ($charIndex === false) continue;

            $buffer   = ($buffer << 5) | $charIndex;
            $bitsLeft += 5;

            if ($bitsLeft >= 8) {
                $bitsLeft -= 8;
                $output   .= chr(($buffer >> $bitsLeft) & 0xFF);
            }
        }

        return $output;
    }
}
