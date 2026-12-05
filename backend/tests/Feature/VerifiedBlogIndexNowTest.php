<?php

namespace Tests\Feature;

use App\Models\Blog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class VerifiedBlogIndexNowTest extends TestCase
{
    use RefreshDatabase;

    private const ROOT = 'https://techgeekstudio.com';
    private const ENDPOINT = 'https://api.indexnow.org/indexnow';
    private const KEY = 'Example-Key-123';
    private array $articles = [];
    private array $sitemap = [];
    private int $status = 200;
    private string $proof = self::KEY;
    private bool $loseResponse = false;

    private function fixture(): void
    {
        config(['services.indexnow.key' => self::KEY]);
        Http::preventStrayRequests();
        Http::fake(function (Request $request) {
            if ($request->url() === self::ROOT.'/'.self::KEY.'.txt') return Http::response($this->proof, 200);
            if ($request->url() === self::ROOT.'/sitemap.xml') {
                $entries = array_map(fn ($u) => '<url><loc>'.htmlspecialchars($u).'</loc></url>', $this->sitemap);
                return Http::response('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'.implode('', $entries).'</urlset>');
            }
            if ($request->url() === self::ENDPOINT) {
                if ($this->loseResponse) throw new \Illuminate\Http\Client\ConnectionException('Private fake timeout');
                return Http::response('', $this->status, ['Retry-After' => '7200']);
            }
            return Http::response($this->articles[$request->url()] ?? '', 200, ['Content-Type'=>'text/html']);
        });
    }

    private function makePost(string $slug, string $status = 'published', bool $recent = true): Blog
    {
        return Blog::withoutEvents(fn () => Blog::forceCreate([
            'author_id' => User::factory()->create()->id, 'title' => 'Synthetic fixture', 'slug' => $slug,
            'content' => 'Synthetic article data', 'status' => $status,
            'published_at' => now()->subDays($recent ? 1 : 12),
            'updated_at' => now()->subDays($recent ? 1 : 12),
        ]));
    }

    private function publicPage(Blog $post, ?string $canonical = null, ?string $modified = null, string $extra = ''): string
    {
        $url = self::ROOT.'/blog/'.$post->slug.'/';
        $canonical ??= $url;
        $modified ??= $post->updated_at->toIso8601String();
        $published = $post->published_at->toIso8601String();
        $this->sitemap[] = $url;
        $this->articles[$url] = <<<HTML
<!DOCTYPE html><html><head><link rel="canonical" href="{$canonical}">{$extra}
<meta property="article:published_time" content="{$published}">
<meta property="article:modified_time" content="{$modified}">
</head><body><main><h1>Synthetic article</h1></main></body></html>
HTML;
        return $url;
    }

    private function submissions(): int
    {
        return Http::recorded(fn (Request $req) => $req->url() === self::ENDPOINT)->count();
    }

    public function test_notifies_only_verified_public_revision_then_deduplicates(): void
    {
        $this->fixture();
        $right = $this->publicPage($this->makePost('good-article'));
        $old = $this->makePost('stale-web');
        $this->publicPage($old, modified: now()->subDays(3)->toIso8601String());
        $this->publicPage($this->makePost('draft-article', 'draft'));
        $this->publicPage($this->makePost('old-update', recent: false));
        $this->publicPage($this->makePost('alternate'), canonical: self::ROOT.'/another/');
        $this->publicPage($this->makePost('noindex'), extra: '<meta name="robots" content="noindex">');
        $this->artisan('seo:indexnow-verified --preview')->expectsOutputToContain('1 revision(s) eligible')->assertSuccessful();
        $this->assertSame(0, $this->submissions());
        $this->assertDatabaseCount('blog_indexnow_receipts', 0);
        $this->artisan('seo:indexnow-verified')->assertSuccessful();
        Http::assertSent(fn (Request $r) => $r->url() === self::ENDPOINT && $r['urlList'] === [$right]);
        $this->assertDatabaseHas('blog_indexnow_receipts', ['url' => $right, 'state'=>'accepted', 'http_status'=>200]);
        $this->artisan('seo:indexnow-verified')->assertSuccessful();
        $this->assertSame(1, $this->submissions());
    }

    public function test_missing_ownership_stops_any_submission(): void
    {
        $this->fixture();
        $this->proof = 'incorrect';
        $this->publicPage($this->makePost('accepted-if-owned'));
        $this->artisan('seo:indexnow-verified')->expectsOutputToContain('public ownership file could not be verified')->assertSuccessful();
        $this->assertSame(0, $this->submissions());
        $this->assertDatabaseCount('blog_indexnow_receipts', 0);
    }

    public function test_202_never_claims_acceptance_and_is_not_repeated(): void
    {
        $this->fixture();
        $url = $this->publicPage($this->makePost('pending-article'));
        $this->status = 202;
        $this->artisan('seo:indexnow-verified')->assertSuccessful();
        $this->assertDatabaseHas('blog_indexnow_receipts', ['url'=>$url, 'state'=>'key_pending', 'http_status'=>202]);
        $this->artisan('seo:indexnow-verified')->assertSuccessful();
        $this->assertSame(1, $this->submissions());
    }

    public function test_429_backoff_and_later_retry_record_the_real_status(): void
    {
        $this->fixture();
        $url = $this->publicPage($this->makePost('retry-article'));
        $this->status = 429;
        $this->artisan('seo:indexnow-verified')->assertSuccessful();
        $this->assertDatabaseHas('blog_indexnow_receipts', ['url'=>$url,'state'=>'retry','attempts'=>1]);
        $this->travel(1)->hours();
        $this->artisan('seo:indexnow-verified')->assertSuccessful();
        $this->assertSame(1, $this->submissions());
        $this->travel(2)->hours();
        $this->status = 200;
        $this->artisan('seo:indexnow-verified')->assertSuccessful();
        $this->assertDatabaseHas('blog_indexnow_receipts', ['url'=>$url,'state'=>'accepted','attempts'=>2]);
        $this->assertSame(2, $this->submissions());
    }
    public function test_transport_ambiguity_leaves_a_receipt_and_is_not_retried(): void
    {
        $this->fixture();
        $url = $this->publicPage($this->makePost('unknown-article'));
        $this->loseResponse = true;
        $this->artisan('seo:indexnow-verified')->expectsOutputToContain('outcome unknown')->assertSuccessful();
        $this->assertDatabaseHas('blog_indexnow_receipts', ['url'=>$url, 'state'=>'unknown', 'attempts'=>1]);
        $this->loseResponse = false;
        $this->artisan('seo:indexnow-verified')->assertSuccessful();
        $this->assertDatabaseCount('blog_indexnow_receipts', 1);
        $this->assertSame(0, $this->submissions());
    }

    public function test_receipt_report_never_calls_a_provider(): void
    {
        $this->fixture();
        $this->artisan('seo:indexnow-verified --receipts')->assertSuccessful();
        Http::assertNothingSent();
    }

}
