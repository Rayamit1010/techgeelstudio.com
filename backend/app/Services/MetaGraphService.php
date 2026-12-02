<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/** Small, defensive wrapper around Meta Graph for account validation and sync. */
class MetaGraphService
{
    private string $base;

    public function __construct()
    {
        $this->base = rtrim((string) config('services.meta.graph_url'), '/');
    }

    public function inspect(string $token): array
    {
        $profile = $this->request($token)->get($this->base . '/me', ['fields' => 'id,name'])->throw()->json();
        $pages = $this->request($token)->get($this->base . '/me/accounts', [
            'fields' => 'id,name,access_token,instagram_business_account{id,username}',
            'limit' => 100,
        ])->throw()->json('data', []);

        return ['profile' => $profile, 'pages' => $pages];
    }

    public function page(string $token, string $pageId): array
    {
        $page = $this->request($token)->get($this->base . '/' . rawurlencode($pageId), [
            'fields' => 'id,name,instagram_business_account{id,username}',
        ])->throw()->json();
        if (empty($page['id'])) throw new RuntimeException('Meta did not return a page for this account.');
        return $page;
    }

    private function request(string $token): PendingRequest
    {
        if ($token === '') throw new RuntimeException('A Meta access token is required.');
        return Http::withToken($token)->acceptJson()->timeout(20)->retry(2, 250);
    }
}
