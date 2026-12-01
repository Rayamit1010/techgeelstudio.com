<?php

namespace App\Services;

use DOMDocument;
use DOMXPath;
use Illuminate\Support\Facades\Http;

/** Read-only evidence for CMS records whose public metadata may come from Next.js. */
class RenderedPageMetadataService
{
    private array $observations = [];

    public function inspect(string $slug): array
    {
        if (isset($this->observations[$slug])) {
            return $this->observations[$slug];
        }

        $result = ['status' => 'unavailable', 'source' => 'rendered_html', 'observed_at' => now()->toIso8601String()];
        $path = trim($slug, '/');
        if ($path !== '' && ! preg_match('~\A[a-zA-Z0-9_-]+(?:/[a-zA-Z0-9_-]+)*\z~', $path)) {
            return $result + ['reason' => 'invalid public page path'];
        }

        $url = 'https://techgeekstudio.com/' . ($path === '' || $path === 'home' ? '' : $path . '/');
        $result['url'] = $url;

        // Bound the weekly scan even if many CMS records need reconciliation.
        if (count($this->observations) >= 10) {
            return $result + ['reason' => 'rendered verification budget reached'];
        }

        try {
            $response = Http::connectTimeout(2)->timeout(5)->withoutRedirecting()
                ->withHeaders(['Cache-Control' => 'no-cache'])->get($url);

            if (! $response->ok() || ! str_contains(strtolower($response->header('Content-Type') ?? ''), 'text/html')) {
                return $this->observations[$slug] = $result + ['reason' => 'HTML unavailable', 'http_status' => $response->status()];
            }

            $previous = libxml_use_internal_errors(true);
            try {
                $document = new DOMDocument;
                $document->loadHTML($response->body(), LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
                $nodes = (new DOMXPath($document))->query('//meta[translate(@property,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")="og:image"]/@content');
                $image = '';
                foreach ($nodes as $node) {
                    if (trim($node->nodeValue) !== '') {
                        $image = trim($node->nodeValue);
                        break;
                    }
                }
            } finally {
                libxml_clear_errors();
                libxml_use_internal_errors($previous);
            }

            $result['status'] = $image === '' ? 'missing' : 'verified';
            $result['og_image'] = $image;
        } catch (\Throwable) {
            $result['reason'] = 'rendered verification request failed';
        }

        return $this->observations[$slug] = $result;
    }
}
