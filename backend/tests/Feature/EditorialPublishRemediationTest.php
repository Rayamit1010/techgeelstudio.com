<?php

namespace Tests\Feature;

use App\Models\Blog;
use App\Models\User;
use App\Services\ImageGenerationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class EditorialPublishRemediationTest extends TestCase
{
    use RefreshDatabase;

    public function test_ai_article_requires_approval_for_current_revision_and_public_cover(): void
    {
        $this->mock(ImageGenerationService::class, fn ($m) => $m->shouldReceive('hasPublicCover')->once()
            ->with('https://techgeekstudio.com/storage/blog-images/fixture.jpg')->andReturnTrue());
        $article = Blog::create(['author_id'=>User::factory()->create()->id, 'title'=>'Synthetic blog', 'slug'=>'synthetic-blog',
            'content'=>'Initial fixture', 'status'=>'ai_review', 'ai_generated'=>true, 'featured_image'=>'https://techgeekstudio.com/storage/blog-images/fixture.jpg']);
        foreach (['scheduled', 'published'] as $target) {
            try { $article->fresh()->update(['status'=>$target]); $this->fail("Unreviewed {$target} accepted"); }
            catch (ValidationException $e) { $this->assertArrayHasKey('status', $e->errors()); }
        }
        $article->update(['schema_markup'=>['quality_passed'=>true, 'quality_revision'=>$article->editorialRevision()]]);
        $article->update(['content'=>'Edited after review']);
        $this->assertArrayNotHasKey('quality_revision', $article->fresh()->schema_markup);
        $article->update(['schema_markup'=>['quality_passed'=>true, 'quality_revision'=>$article->editorialRevision()]]);
        $article->update(['status'=>'published', 'published_at'=>now()]);
        $this->assertSame('published', $article->fresh()->status);
    }
}
