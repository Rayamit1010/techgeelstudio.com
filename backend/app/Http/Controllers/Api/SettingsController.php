<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;

class SettingsController extends Controller
{
    /** Allowed API key names that can be managed via dashboard */
    private const ALLOWED_KEYS = [
        'CLAUDE_API_KEY',
        'OPENAI_API_KEY',
        'AI_PROVIDER',
        'CLAUDE_MODEL',
        'OPENAI_MODEL',
        'GOOGLE_CLIENT_ID',
        'GOOGLE_CLIENT_SECRET',
        'GSC_REFRESH_TOKEN',
        'PAGESPEED_API_KEY',
        'MAIL_HOST',
        'MAIL_PORT',
        'MAIL_USERNAME',
        'MAIL_PASSWORD',
        'MAIL_ENCRYPTION',
        'MAIL_FROM_ADDRESS',
        'WHATSAPP_TOKEN',
        'WHATSAPP_PHONE_ID',
        'UNSPLASH_ACCESS_KEY',
        'PEXELS_API_KEY',
        'RECAPTCHA_SITE_KEY',
        'RECAPTCHA_SECRET_KEY',
        'GOOGLE_ANALYTICS_ID',
    ];

    /** Map env keys to config paths that need live updates */
    private const CONFIG_MAP = [
        'AI_PROVIDER'   => 'services.ai.provider',
        'CLAUDE_API_KEY' => 'services.ai.claude_key',
        'OPENAI_API_KEY' => 'services.ai.openai_key',
        'CLAUDE_MODEL'  => 'services.ai.claude_model',
        'OPENAI_MODEL'  => 'services.ai.openai_model',
    ];

    /** GET /api/dashboard/settings/api-keys */
    public function getApiKeys(): JsonResponse
    {
        $keys = [];
        foreach (self::ALLOWED_KEYS as $k) {
            $val = env($k, '');
            $isSet = !empty($val) && !str_contains($val, 'your-') && !str_contains($val, '-here');
            $keys[$k] = [
                'is_set' => $isSet,
                'value'  => $isSet ? $val : '',
            ];
        }
        return response()->json(['keys' => $keys]);
    }

    /** PUT /api/dashboard/settings/api-keys */
    public function updateApiKeys(Request $request): JsonResponse
    {
        $data = $request->validate([
            'keys' => 'required|array',
        ]);

        $envPath = base_path('.env');
        if (!file_exists($envPath)) {
            return response()->json(['error' => '.env file not found'], 500);
        }

        $envContent = file_get_contents($envPath);
        $updated    = [];

        foreach ($data['keys'] as $key => $value) {
            if (!in_array($key, self::ALLOWED_KEYS, true)) {
                continue;
            }
            $value = trim((string) $value);
            if (empty($value)) continue;

            // Quote value if it contains spaces or special characters
            $quotedValue = $this->quoteEnvValue($value);

            // Update or append in .env file
            if (preg_match("/^{$key}=.*/m", $envContent)) {
                $envContent = preg_replace(
                    "/^{$key}=.*/m",
                    "{$key}={$quotedValue}",
                    $envContent
                );
            } else {
                $envContent .= "\n{$key}={$quotedValue}";
            }

            // Update current process environment immediately
            putenv("{$key}={$value}");
            $_ENV[$key] = $value;

            // Update Laravel config cache for this request
            if (isset(self::CONFIG_MAP[$key])) {
                Config::set(self::CONFIG_MAP[$key], $value);
            }

            $updated[] = $key;
        }

        file_put_contents($envPath, $envContent);

        return response()->json([
            'message' => 'API keys saved successfully. Changes take effect immediately.',
            'updated' => $updated,
        ]);
    }

    /** Quote a .env value if it contains special characters */
    private function quoteEnvValue(string $value): string
    {
        // If already quoted, return as-is
        if ((str_starts_with($value, '"') && str_ends_with($value, '"')) ||
            (str_starts_with($value, "'") && str_ends_with($value, "'"))) {
            return $value;
        }
        // Quote if contains spaces, #, or = (after the key)
        if (preg_match('/[\s#]/', $value)) {
            return '"' . addslashes($value) . '"';
        }
        return $value;
    }
}
