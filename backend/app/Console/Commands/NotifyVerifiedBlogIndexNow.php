<?php

namespace App\Console\Commands;

use App\Models\Blog;
use Carbon\CarbonImmutable;
use DOMDocument;
use DOMXPath;
use Illuminate\Console\Command;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Throwable;

final class NotifyVerifiedBlogIndexNow extends Command
{
    protected $signature = 'seo:indexnow-verified {--preview : Verify public eligibility without submitting or recording receipts}
        {--receipts : Report recent receipt counts without making HTTP requests}';

    protected $description = 'Notify IndexNow only about verified publicly rendered blog revisions';

    private const ORIGIN = 'https://techgeekstudio.com';
    private const HOST = 'techgeekstudio.com';
    private const ENDPOINT = 'https://api.indexnow.org/indexnow';
    private const MAX_BATCH = 3;
    private const MAX_TRIES = 3;
    private const TABLE = 'blog_indexnow_receipts';
    private const BACKOFF = 'indexnow:provider-backoff:v1';

    public function handle(): int
    {
        if ($this->option('receipts')) {
            $counts = DB::table(self::TABLE)->where('updated_at', '>=', now()->subDays(7))
                ->select('state')->selectRaw('count(*) as total')->groupBy('state')->orderBy('state')->pluck('total', 'state');
            $this->line($counts->toJson(JSON_THROW_ON_ERROR));
            return self::SUCCESS;
        }
        $key = (string) config('services.indexnow.key');
        if (!preg_match('/\A[A-Za-z0-9-]{8,128}\z/', $key)) {
            $this->warn('IndexNow skipped: ownership key not configured or invalid.');
            return self::SUCCESS;
        }
        $lock = Cache::store('database')->lock('indexnow-verified-publication', 120);
        if (!$lock->get()) {
            $this->line('IndexNow skipped: another check is active.');
            return self::SUCCESS;
        }
        try {
            $this->runVerified($key);
        } finally {
            $lock->release();
        }

        return self::SUCCESS;
    }

    private function runVerified(string $key): void
    {
        if (!$this->option('preview') && Cache::store('database')->has(self::BACKOFF)) {
            $this->line('IndexNow deferred: provider backoff is active.');
            return;
        }
        $keyLocation = self::ORIGIN.'/'.$key.'.txt';
        $proof = $this->get($keyLocation);
        if (!$proof || $proof->status() !== 200 || strlen($proof->body()) > 512 || !hash_equals($key, trim($proof->body()))) {
            $this->warn('IndexNow skipped: the public ownership file could not be verified.');
            return;
        }

        $sitemap = $this->get(self::ORIGIN.'/sitemap.xml');
        $xml = $sitemap?->status() === 200 ? $this->document($sitemap->body(), false) : null;
        if (!$xml || $xml->documentElement?->localName !== 'urlset') {
            $this->warn('IndexNow skipped: public sitemap verification failed.');
            return;
        }
        $urls = [];
        foreach ($xml->getElementsByTagName('url') as $entry) {
            if ($entry->parentNode !== $xml->documentElement) continue;
            foreach ($entry->childNodes as $child) {
                if ($child->localName === 'loc' && $child->namespaceURI === $entry->namespaceURI) {
                    $urls[trim($child->textContent)] = true;
                }
            }
        }

        $ready = [];
        $checked = 0;
        $posts = Blog::query()->where('status', 'published')->whereNotNull('published_at')
            ->where('published_at', '<=', now())->where('updated_at', '>=', now()->subDays(7))
            ->orderByDesc('updated_at')->orderByDesc('id')->limit(35)->get(['id','slug','published_at','updated_at']);
        foreach ($posts as $post) {
            if (!preg_match('/\A[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*\z/', (string) $post->slug)) continue;
            $url = self::ORIGIN.'/blog/'.$post->slug.'/';
            if (!isset($urls[$url]) || !$post->updated_at || !$post->published_at) continue;
            $modified = $post->updated_at->getTimestamp();
            $published = $post->published_at->getTimestamp();
            $revision = hash('sha256', implode('|', [$post->id, $url, $modified, $published]));
            $receipt = DB::table(self::TABLE)->where('revision', $revision)->first();
            if ($receipt && ($receipt->state !== 'retry' || $receipt->attempts >= self::MAX_TRIES
                || ($receipt->retry_at && CarbonImmutable::parse($receipt->retry_at)->isFuture()))) continue;
            if (++$checked > 8) break;
            if (!$this->verifyArticle($url, $published, $modified)) continue;
            $ready[] = ['revision' => $revision, 'blog_id' => $post->id, 'url' => $url, 'attempts' => ($receipt->attempts ?? 0) + 1];
            if (count($ready) === self::MAX_BATCH) break;
        }
        if ($this->option('preview')) {
            $this->info('IndexNow preview: '.count($ready).' revision(s) eligible, no submissions.');
            return;
        }
        if (!$ready) {
            $this->line('IndexNow: no eligible new public revisions.');
            return;
        }

        // Persist the attempt before the network call. An interrupted response
        // remains unknown and is not automatically resubmitted.
        DB::transaction(function () use ($ready) {
            foreach ($ready as $row) {
                DB::table(self::TABLE)->upsert([$row + [
                    'state' => 'unknown', 'http_status' => null, 'retry_at' => null,
                    'created_at' => now(), 'updated_at' => now(),
                ]], ['revision'], ['state', 'http_status', 'attempts', 'retry_at', 'updated_at']);
            }
        });
        try {
            $res = Http::asJson()->acceptJson()->connectTimeout(3)->timeout(7)->withoutRedirecting()
                ->post(self::ENDPOINT, ['host' => self::HOST, 'key' => $key, 'keyLocation' => $keyLocation, 'urlList' => array_column($ready, 'url')]);
        } catch (Throwable) {
            $this->warn('IndexNow transport outcome unknown; saved for review, not retried automatically.');
            return;
        }
        $status = $res->status();
        $state = match (true) {
            $status === 200 => 'accepted',
            $status === 202 => 'key_pending',
            $status === 429 || $status >= 500 => 'retry',
            default => 'rejected',
        };
        // Apply a minimum hour so a temporarily failing provider is not hammered.
        $after = trim((string) $res->header('Retry-After'));
        $delay = ctype_digit($after) ? max(3600, (int) $after) : 3600;
        if (!ctype_digit($after) && $after !== '') {
            $date = strtotime($after);
            if ($date !== false) $delay = max($delay, $date - now()->timestamp);
        }
        if ($status === 429) {
            Cache::store('database')->put(self::BACKOFF, true, min($delay, 604800));
        }
        DB::transaction(function () use ($ready, $state, $status, $delay) {
            foreach ($ready as $row) {
                $result = $state === 'retry' && $row['attempts'] >= self::MAX_TRIES ? 'exhausted' : $state;
                DB::table(self::TABLE)->where('revision', $row['revision'])->update([
                    'state' => $result, 'http_status' => $status,
                    'retry_at' => $result === 'retry' ? now()->addSeconds(min($delay, 604800)) : null,
                    'updated_at' => now(),
                ]);
            }
        });
        $this->info('IndexNow returned HTTP '.$status.' ('.$state.') for '.count($ready).' verified revision(s).');
    }

    private function get(string $url): ?Response
    {
        try {
            return Http::withHeaders(['Cache-Control' => 'no-cache'])->connectTimeout(3)->timeout(7)->withoutRedirecting()->get($url);
        } catch (Throwable) {
            return null;
        }
    }

    private function verifyArticle(string $url, int $published, int $modified): bool
    {
        $res = $this->get($url);
        if (!$res || $res->status() !== 200 || !str_starts_with(strtolower($res->header('Content-Type')), 'text/html') ||
            preg_match('/\b(noindex|none)\b/i', $res->header('X-Robots-Tag'))) return false;
        $html = $this->document($res->body(), true);
        if (!$html) return false;
        $xpath = new DOMXPath($html);
        $canonical = $xpath->query('/html/head/link[@rel="canonical"]/@href');
        if (!$canonical || $canonical->length !== 1 || $canonical->item(0)->nodeValue !== $url) return false;
        $robots = $xpath->query('/html/head/meta[@name="robots" or @name="bingbot" or @name="yandex"]/@content');
        foreach ($robots ?: [] as $node) {
            if (preg_match('/\b(noindex|none)\b/i', $node->nodeValue)) return false;
        }
        if (!$xpath->query('/html/body//article//h1|/html/body//main//h1')?->length) return false;
        foreach (['published_time' => $published, 'modified_time' => $modified] as $field => $expected) {
            $nodes = $xpath->query('/html/head/meta[@property="article:'.$field.'"]/@content');
            $value = $nodes?->length === 1 ? $nodes->item(0)->nodeValue : '';
            if (!preg_match('/\A\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})\z/', $value)
                || strtotime($value) !== $expected) return false;
        }

        return true;
    }

    private function document(string $body, bool $isHtml): ?DOMDocument
    {
        if ($body === '' || strlen($body) > 2_000_000 || (!$isHtml && stripos($body, '<!DOCTYPE') !== false)) return null;
        $doc = new DOMDocument;
        $flags = LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING;
        $parsed = $isHtml ? $doc->loadHTML($body, $flags) : $doc->loadXML($body, $flags);

        return $parsed ? $doc : null;
    }
}
