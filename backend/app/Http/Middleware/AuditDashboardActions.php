<?php

namespace App\Http\Middleware;

use App\Models\AuditLog;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * AuditDashboardActions
 *
 * Logs every mutating request (POST / PUT / PATCH / DELETE) on dashboard routes
 * to the audit_logs table. GET requests are intentionally excluded.
 *
 * Only fires when a response with a 2xx status is returned to avoid logging
 * requests that were rejected by validation or auth guards.
 */
class AuditDashboardActions
{
    /** Route path fragments that map to a human-readable module name */
    private const MODULE_MAP = [
        'dashboard/mailbox'     => 'mailbox',
        'dashboard/leads'       => 'leads',
        'dashboard/blogs'       => 'blogs',
        'dashboard/email'       => 'email_campaigns',
        'dashboard/invoices'    => 'invoices',
        'dashboard/portfolio'   => 'portfolio',
        'dashboard/keywords'    => 'seo_keywords',
        'dashboard/settings'    => 'settings',
        'dashboard/social'      => 'social_media',
        'dashboard/whatsapp'    => 'whatsapp',
        'dashboard/chatbot'     => 'chatbot',
        'dashboard/users'       => 'users',
        'dashboard/pages'       => 'pages',
        'auth/logout'           => 'auth',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Only audit mutating methods on successful responses
        if (!in_array($request->method(), ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
            return $response;
        }

        $statusCode = $response->getStatusCode();
        if ($statusCode < 200 || $statusCode >= 300) {
            return $response;
        }

        // Determine the action verb from HTTP method
        $action = match ($request->method()) {
            'POST'   => 'create',
            'PUT',
            'PATCH'  => 'update',
            'DELETE' => 'delete',
            default  => strtolower($request->method()),
        };

        // Override action for special endpoints
        $path = $request->path();
        if (str_ends_with($path, '/send') || str_ends_with($path, '/dispatch')) {
            $action = 'dispatch';
        } elseif (str_ends_with($path, '/publish')) {
            $action = 'publish';
        } elseif (str_ends_with($path, '/rescore') || str_ends_with($path, '/rescore-all')) {
            $action = 'rescore';
        } elseif (str_ends_with($path, '/login')) {
            $action = 'login';
        } elseif (str_ends_with($path, '/logout')) {
            $action = 'logout';
        }

        // Resolve module from path
        $module = null;
        foreach (self::MODULE_MAP as $fragment => $name) {
            if (str_contains($path, $fragment)) {
                $module = $name;
                break;
            }
        }

        // Sanitize request body — strip secrets before storing
        $body = $this->sanitizeBody($request->except(['password', 'new_password', 'html_body', 'text_body']));
        // Mail content/recipients/credentials never belong in a general audit log.
        if (str_contains($path, 'dashboard/mailbox')) {
            $body = $request->only(['confirmed', 'seen']);
        }

        try {
            AuditLog::create([
                'user_id'    => optional(auth())->id(),
                'action'     => $action,
                'module'     => $module,
                'model_type' => null,
                'model_id'   => null,
                'old_values' => null,
                'new_values' => $body ?: null,
                'ip_address' => $request->ip(),
                'user_agent' => substr($request->userAgent() ?? '', 0, 500),
                'route'      => strtoupper($request->method()) . ' ' . $path,
            ]);
        } catch (\Throwable) {
            // Never let audit logging break the actual response
        }

        return $response;
    }

    /**
     * Remove large / sensitive values and truncate strings to keep audit records lean.
     */
    private function sanitizeBody(array $data): array
    {
        $sensitiveKeys = ['api_key', 'secret', 'token', 'password', 'key'];

        $out = [];
        foreach ($data as $k => $v) {
            // Mask anything that looks like a secret
            foreach ($sensitiveKeys as $kw) {
                if (str_contains(strtolower((string) $k), $kw)) {
                    $out[$k] = '***';
                    continue 2;
                }
            }

            if (is_string($v)) {
                $out[$k] = mb_substr($v, 0, 300);
            } elseif (is_array($v)) {
                $out[$k] = '[array]';
            } else {
                $out[$k] = $v;
            }
        }

        return $out;
    }
}
