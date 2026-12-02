<?php

namespace Tests\Feature;

use App\Models\Blog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BlogCardFieldsTest extends TestCase
{
    use RefreshDatabase;

    public function test_card_listing_omits_article_bodies_and_the_full_listing_keeps_them(): void
    {
        Blog::create(['slug' => 'a', 'title' => 'A', 'excerpt' => 'short', 'content' => str_repeat('body ', 500),
            'status' => 'published', 'published_at' => now()]);

        $card = $this->getJson('/api/blogs?limit=3&status=published&fields=card')->assertOk()->json('data.0');
        $this->assertSame('a', $card['slug']);
        $this->assertSame('short', $card['excerpt']);
        $this->assertArrayNotHasKey('content', $card);
        $this->assertArrayHasKey('category', $card);

        $full = $this->getJson('/api/blogs?limit=3&status=published')->assertOk()->json('data.0');
        $this->assertArrayHasKey('content', $full);
    }
}
