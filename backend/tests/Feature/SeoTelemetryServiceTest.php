<?php

namespace Tests\Feature;

use App\Models\Blog;
use App\Models\Keyword;
use App\Models\KeywordRanking;
use App\Models\SeoAlert;
use App\Models\User;
use App\Services\SeoTelemetryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SeoTelemetryServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_sync_rankings_persists_new_positions_and_creates_alerts_for_large_drops(): void
    {
        config([
            'services.serp.key' => 'serp-test-key',
            'services.frontend.url' => 'https://techgeekstudio.com',
        ]);

        $user = User::factory()->create();

        $keyword = Keyword::create([
            'user_id' => $user->id,
            'keyword' => 'seo services india',
            'target_url' => 'https://techgeekstudio.com/services/seo',
            'search_volume' => 3600,
            'difficulty' => 42,
            'status' => 'tracking',
        ]);

        KeywordRanking::create([
            'keyword_id' => $keyword->id,
            'position' => 4,
            'checked_at' => now()->subDay(),
        ]);

        Http::fake([
            'https://serpapi.com/*' => Http::response([
                'organic_results' => [
                    ['position' => 9, 'link' => 'https://techgeekstudio.com/services/seo'],
                ],
            ], 200),
        ]);

        $result = app(SeoTelemetryService::class)->syncRankingsForUser($user->id, true);

        $this->assertSame('success', $result['status']);
        $this->assertSame(1, $result['checked_keywords']);
        $this->assertSame(1, $result['synced_keywords']);
        $this->assertSame(1, $result['alerts_created']);
        $this->assertDatabaseHas('keyword_rankings', [
            'keyword_id' => $keyword->id,
            'position' => 9,
        ]);
        $this->assertDatabaseHas('seo_alerts', [
            'user_id' => $user->id,
            'type' => 'ranking_drop',
            'resolved' => false,
        ]);
    }

    public function test_audit_snapshot_reports_not_configured_pagespeed_instead_of_fake_scores(): void
    {
        config([
            'services.pagespeed.key' => null,
            'services.frontend.url' => 'https://techgeekstudio.com',
        ]);

        Cache::flush();

        $user = User::factory()->create();

        Blog::withoutEvents(fn () => Blog::create([
            'slug' => 'thin-blog-post',
            'title' => 'Thin Blog Post',
            'excerpt' => 'Short excerpt',
            'content' => 'Content',
            'target_keyword' => 'seo audit checklist',
            'seo_title' => null,
            'seo_description' => null,
            'schema_markup' => [],
            'canonical_url' => null,
            'reading_time' => 1,
            'word_count' => 250,
            'ai_generated' => true,
            'ai_tone_score' => 2.0,
            'status' => 'published',
            'author_id' => $user->id,
            'published_at' => now()->subDay(),
        ]));

        $audit = app(SeoTelemetryService::class)->getAuditSnapshotForUser($user->id);

        $this->assertNull($audit['mobile_score']);
        $this->assertNull($audit['pagespeed_score']);
        $this->assertGreaterThanOrEqual(1, count($audit['issues']));
        $messages = collect($audit['issues'])->pluck('message')->implode(' ');
        $this->assertStringContainsString('PageSpeed Insights API key is not configured', $messages);
    }

    public function test_resolve_alert_endpoint_marks_alert_as_resolved(): void
    {
        $user = User::factory()->create();
        $alert = SeoAlert::create([
            'user_id' => $user->id,
            'type' => 'ranking_drop',
            'severity' => 'high',
            'page_url' => 'https://techgeekstudio.com/services/seo',
            'message' => 'Ranking dropped for "seo services india" from #4 to #9.',
            'data' => ['keyword' => 'seo services india'],
            'resolved' => false,
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson("/api/dashboard/seo/alerts/{$alert->id}/resolve");

        $response->assertOk()
            ->assertJsonPath('data.id', $alert->id)
            ->assertJsonPath('data.resolved', true);

        $this->assertDatabaseHas('seo_alerts', [
            'id' => $alert->id,
            'resolved' => true,
        ]);
    }
}
