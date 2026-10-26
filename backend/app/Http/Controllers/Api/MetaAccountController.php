<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MetaAccount;
use App\Services\MetaGraphService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MetaAccountController extends Controller
{
    public function __construct(private MetaGraphService $graph) {}

    public function index(Request $request): JsonResponse
    {
        $accounts = MetaAccount::query()
            ->when($request->filled('client_id'), fn ($q) => $q->where('client_id', $request->integer('client_id')))
            ->latest()->get()
            ->map(fn (MetaAccount $account) => $this->publicAccount($account));

        return response()->json([
            'workspace' => config('creative.default_company', 'TechGeekStudio.com'),
            'legacy_configured' => (bool) config('services.facebook.page_token') && (bool) config('services.facebook.page_id'),
            'accounts' => $accounts,
        ]);
    }

    public function setupStatus(): JsonResponse
    {
        $connectedInstagram = MetaAccount::where('status', 'connected')->whereNotNull('instagram_account_id')->exists();
        return response()->json([
            'facebook_page' => (bool) config('services.facebook.page_token') && (bool) config('services.facebook.page_id'),
            'instagram_business' => ((bool) config('services.instagram.token') && (bool) config('services.instagram.business_id')) || $connectedInstagram,
            'meta_pixel' => (bool) config('services.meta.pixel_id'),
            'meta_capi' => (bool) config('services.meta.capi_token'),
        ]);
    }

    /** Import the existing global Facebook Page credential into the encrypted account registry. */
    public function importLegacy(Request $request): JsonResponse
    {
        $token = (string) config('services.facebook.page_token');
        $pageId = (string) config('services.facebook.page_id');
        if ($token === '' || $pageId === '') return response()->json(['message' => 'No existing Facebook Page credential is configured.'], 422);

        try {
            $page = $this->graph->page($token, $pageId);
            $instagram = $page['instagram_business_account'] ?? [];
            $account = MetaAccount::updateOrCreate(
                ['provider_account_id' => $pageId, 'page_id' => $pageId],
                [
                    'client_id' => null,
                    'user_id' => $request->user()?->id,
                    'account_type' => 'business',
                    'business_name' => $page['name'] ?? config('creative.default_company'),
                    'page_name' => $page['name'] ?? null,
                    'instagram_account_id' => $instagram['id'] ?? null,
                    'instagram_username' => $instagram['username'] ?? null,
                    'access_token' => $token,
                    'scopes' => ['legacy_facebook_page_config'],
                    'settings' => ['auto_publish' => false, 'source' => 'legacy_api_keys'],
                    'status' => 'connected',
                    'last_error' => null,
                    'last_sync_at' => now(),
                ]
            );
            return response()->json($this->publicAccount($account), 201);
        } catch (\Throwable $error) {
            Log::warning('Legacy Facebook credential import failed', ['page_id' => $pageId, 'error' => $error->getMessage()]);
            return response()->json(['message' => 'The existing Facebook credential could not be verified with Meta. Recheck the Page token and Page ID.'], 422);
        }
    }

    public function connect(Request $request): JsonResponse
    {
        $data = $request->validate([
            'client_id' => 'nullable|exists:clients,id',
            'access_token' => 'required|string|min:20|max:10000',
            'page_id' => 'nullable|string|max:120',
            'account_name' => 'nullable|string|max:200',
            'auto_publish' => 'nullable|boolean',
        ]);

        $token = $data['access_token'];
        try {
            $inspection = $this->graph->inspect($token);
            $profile = $inspection['profile'] ?? [];
            $pages = $inspection['pages'] ?? [];
            $page = collect($pages)->first(fn (array $candidate) => empty($data['page_id']) || (string) ($candidate['id'] ?? '') === (string) $data['page_id']);
            if (!$page && !empty($data['page_id'])) $page = $this->graph->page($token, $data['page_id']);
        } catch (\Throwable $error) {
            // Page access tokens often cannot enumerate /me/accounts. Validate the page directly.
            if (empty($data['page_id'])) return response()->json(['message' => 'Meta rejected this token. Add a valid user/business token or provide a Page ID for a Page token.'], 422);
            try {
                $profile = $this->graph->page($token, $data['page_id']);
                $page = $profile;
            } catch (\Throwable $fallbackError) {
                Log::warning('Meta account validation failed', ['error' => $fallbackError->getMessage()]);
                return response()->json(['message' => 'Meta rejected this token or Page ID. Check the token permissions and try again.'], 422);
            }
        }

        if (!$page || empty($page['id'])) return response()->json(['message' => 'No Meta Page was available for this token.'], 422);
        $instagram = $page['instagram_business_account'] ?? [];
        $account = MetaAccount::updateOrCreate(
            ['provider_account_id' => (string) ($profile['id'] ?? $page['id']), 'page_id' => (string) $page['id']],
            [
                'client_id' => $data['client_id'] ?? null,
                'user_id' => $request->user()?->id,
                'account_type' => 'business',
                'business_name' => $data['account_name'] ?? ($profile['name'] ?? $page['name'] ?? config('creative.default_company')),
                'page_name' => $page['name'] ?? null,
                'instagram_account_id' => $instagram['id'] ?? null,
                'instagram_username' => $instagram['username'] ?? null,
                'access_token' => $page['access_token'] ?? $token,
                'scopes' => ['pages_manage_posts', 'pages_read_engagement', 'instagram_basic', 'instagram_content_publish'],
                'settings' => ['auto_publish' => (bool) ($data['auto_publish'] ?? false)],
                'status' => 'connected',
                'last_error' => null,
                'last_sync_at' => now(),
            ]
        );

        return response()->json($this->publicAccount($account), 201);
    }

    public function sync(MetaAccount $account): JsonResponse
    {
        try {
            $page = $this->graph->page($account->access_token, (string) $account->page_id);
            $instagram = $page['instagram_business_account'] ?? [];
            $account->update(['page_name' => $page['name'] ?? $account->page_name, 'instagram_account_id' => $instagram['id'] ?? $account->instagram_account_id, 'instagram_username' => $instagram['username'] ?? $account->instagram_username, 'status' => 'connected', 'last_error' => null, 'last_sync_at' => now()]);
            return response()->json($this->publicAccount($account->fresh()));
        } catch (\Throwable $error) {
            $account->update(['status' => 'error', 'last_error' => 'Meta token check failed.', 'last_sync_at' => now()]);
            return response()->json(['message' => 'Meta account sync failed. Reconnect the account if the token has expired.'], 422);
        }
    }

    public function disconnect(MetaAccount $account): JsonResponse
    {
        $account->update(['status' => 'revoked', 'settings' => array_merge($account->settings ?? [], ['auto_publish' => false]), 'last_error' => null]);
        return response()->json(['status' => 'revoked']);
    }

    private function publicAccount(MetaAccount $account): array
    {
        return [
            'id' => $account->id,
            'client_id' => $account->client_id,
            'business_name' => $account->business_name,
            'page_id' => $account->page_id,
            'page_name' => $account->page_name,
            'instagram_account_id' => $account->instagram_account_id,
            'instagram_username' => $account->instagram_username,
            'status' => $account->status,
            'auto_publish' => (bool) data_get($account->settings, 'auto_publish', false),
            'last_sync_at' => $account->last_sync_at,
            'last_error' => $account->last_error,
        ];
    }
}
