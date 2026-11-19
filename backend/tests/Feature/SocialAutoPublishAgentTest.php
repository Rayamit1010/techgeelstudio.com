<?php

namespace Tests\Feature;

use App\Agents\SocialAutoPublishAgent;
use App\Models\AgentLog;
use App\Models\AgentRun;
use App\Models\AgentTask;
use App\Models\Blog;
use App\Services\AiProviderService;
use App\Services\TaskEngine;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Mockery\MockInterface;
use Tests\TestCase;

class SocialAutoPublishAgentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Http::preventStrayRequests();
        AgentRun::updateOrCreate(['agent_key' => 'social_auto_publish'], [
            'name' => 'Social copy drafts',
            'enabled' => true,
            'schedule' => 'daily',
        ]);
    }

    private function createBlog(string $slug): Blog
    {
        return Blog::create([
            'slug' => $slug,
            'title' => $slug,
            'content' => 'An existing blog article.',
            'status' => 'published',
            'published_at' => now(),
            'schema_markup' => ['_needs_social' => true],
        ]);
    }

    public function test_provider_failure_is_actionable_without_copying_raw_errors_into_alerts(): void
    {
        $post = $this->createBlog('provider-outage');
        $this->mock(AiProviderService::class, function (MockInterface $mock): void {
            $mock->shouldReceive('chatJson')->once()->andThrow(new \RuntimeException(
                'All AI providers failed or are paused - provider: invalid API key SECRET_RESPONSE_VALUE'
            ));
        });

        $result = (new SocialAutoPublishAgent())->execute(true);

        $this->assertFalse($result->success);
        $this->assertStringContainsString('provider_unavailable=1', $result->summary);
        $this->assertStringNotContainsString('SECRET_RESPONSE_VALUE', $result->summary);
        $this->assertSame(['provider_unavailable' => 1], $result->metrics['failure_reasons']);
        $this->assertSame([$post->id], $result->metrics['failed_blog_ids']);
        $this->assertTrue($post->fresh()->schema_markup['_needs_social']);
        $this->assertArrayNotHasKey('_social_drafts', $post->fresh()->schema_markup);
        $warning = AgentLog::where('level', 'warning')->firstOrFail();
        $this->assertSame('provider_unavailable', $warning->context['failure_reason']);
        $this->assertSame($post->id, $warning->context['blog_id']);
        Http::assertNothingSent();
    }

    public function test_missing_provider_configuration_has_the_same_safe_diagnostic(): void
    {
        $this->createBlog('missing-provider');
        $this->mock(AiProviderService::class, function (MockInterface $mock): void {
            $mock->shouldReceive('chatJson')->once()->andThrow(new \RuntimeException(
                'No AI provider has an API key configured.'
            ));
        });

        $result = (new SocialAutoPublishAgent())->execute(true);

        $this->assertFalse($result->success);
        $this->assertSame(['provider_unavailable' => 1], $result->metrics['failure_reasons']);
    }

    public function test_mixed_results_keep_the_event_pending_and_retry_only_the_failed_blog(): void
    {
        $ready = $this->createBlog('draft-ready');
        $retry = $this->createBlog('draft-retry');
        AgentTask::create([
            'department' => 'marketing',
            'assigned_agent' => 'social_auto_publish',
            'objective' => 'Draft social copy',
            'context' => ['event' => 'BLOG_PUBLISHED'],
            'status' => AgentTask::PENDING,
            'max_retries' => 3,
        ]);

        $this->mock(AiProviderService::class, function (MockInterface $mock): void {
            $mock->shouldReceive('chatJson')->twice()->andReturnUsing(function (string $prompt): array {
                if (str_contains($prompt, 'Title: draft-retry')) {
                    throw new \RuntimeException('Unexpected worker error SECRET_APPLICATION_DETAIL');
                }

                return ['linkedin' => 'A draft for human review.'];
            });
        });

        $first = (new SocialAutoPublishAgent())->execute(true);

        $this->assertFalse($first->success);
        $this->assertSame(1, $first->metrics['generated']);
        $this->assertSame(1, $first->metrics['failed']);
        $this->assertSame(['application_error' => 1], $first->metrics['failure_reasons']);
        $this->assertStringContainsString('application_error=1', AgentTask::first()->error);
        $this->assertStringNotContainsString('SECRET_APPLICATION_DETAIL', AgentTask::first()->error);
        $this->assertSame(AgentTask::RETRYING, AgentTask::first()->status);
        $this->assertSame(1, (int) AgentTask::first()->retry_count, 'one failed sweep consumes one retry, not all three');
        $savedDrafts = $ready->fresh()->schema_markup['_social_drafts'];
        $this->assertSame('draft', $ready->fresh()->schema_markup['_social_metadata']['approval_status']);
        $this->assertTrue($retry->fresh()->schema_markup['_needs_social']);

        $this->mock(AiProviderService::class, function (MockInterface $mock): void {
            $mock->shouldReceive('chatJson')->once()->withArgs(
                fn (string $prompt, ...$arguments) => str_contains($prompt, 'Title: draft-retry')
            )->andReturn(['linkedin' => 'Recovered draft for human review.']);
        });
        $this->travel(1)->hours();
        (new TaskEngine())->tick();
        $second = (new SocialAutoPublishAgent())->execute(true);

        $this->assertTrue($second->success);
        $this->assertSame(1, $second->metrics['generated']);
        $this->assertSame(AgentTask::COMPLETED, AgentTask::first()->status);
        $this->assertSame($savedDrafts, $ready->fresh()->schema_markup['_social_drafts']);
        $this->assertSame('pending', $retry->fresh()->schema_markup['_social_drafts'][0]['status']);
        $this->assertArrayNotHasKey('_needs_social', $retry->fresh()->schema_markup);
        Http::assertNothingSent();
    }

    public function test_database_failures_are_not_mislabelled_as_provider_outages(): void
    {
        $post = $this->createBlog('database-error');
        $this->mock(AiProviderService::class, function (MockInterface $mock): void {
            $mock->shouldReceive('chatJson')->once()->andThrow(new QueryException(
                'sqlite', 'update blogs set schema_markup = ?', ['private binding'], new \RuntimeException('database unavailable')
            ));
        });

        $result = (new SocialAutoPublishAgent())->execute(true);

        $this->assertFalse($result->success);
        $this->assertSame(['database_error' => 1], $result->metrics['failure_reasons']);
        $this->assertSame([$post->id], $result->metrics['failed_blog_ids']);
        $this->assertStringNotContainsString('private binding', $result->summary);
        $this->assertTrue($post->fresh()->schema_markup['_needs_social']);
    }

    public function test_task_backoff_does_not_block_new_work_and_due_retries_can_be_claimed(): void
    {
        $waiting = AgentTask::create([
            'department' => 'marketing',
            'assigned_agent' => 'social_auto_publish',
            'objective' => 'Wait for the existing backoff',
            'status' => AgentTask::RETRYING,
            'deadline' => now()->addMinutes(5),
        ]);
        $fresh = AgentTask::create([
            'department' => 'marketing',
            'assigned_agent' => 'social_auto_publish',
            'objective' => 'New work can proceed',
            'status' => AgentTask::PENDING,
        ]);

        $engine = new TaskEngine();
        $this->assertSame($fresh->id, $engine->claim('social_auto_publish')->id);
        $this->assertNull($engine->claim('social_auto_publish'));
        $this->assertSame(AgentTask::RETRYING, $waiting->fresh()->status);

        $this->travel(6)->minutes();
        $this->assertSame($waiting->id, $engine->claim('social_auto_publish')->id);
    }

    public function test_existing_drafts_do_not_starve_the_next_batch(): void
    {
        AgentRun::where('agent_key', 'social_auto_publish')->firstOrFail()->update(['config' => ['max_per_run' => 1]]);
        $existing = $this->createBlog('already-drafted');
        $existing->update(['schema_markup' => ['_social_drafts' => [['platform' => 'linkedin', 'copy' => 'Keep me']]]]);
        $pending = $this->createBlog('next-in-line');
        $this->mock(AiProviderService::class, fn (MockInterface $mock) =>
            $mock->shouldReceive('chatJson')->once()->withArgs(fn (string $prompt, ...$args) =>
                str_contains($prompt, 'Title: next-in-line'))->andReturn(['linkedin' => 'New draft'])
        );

        $result = (new SocialAutoPublishAgent())->execute(true);
        $this->assertTrue($result->success);
        $this->assertSame(1, $result->metrics['generated']);
        $this->assertSame('Keep me', $existing->fresh()->schema_markup['_social_drafts'][0]['copy']);
        $this->assertSame('New draft', $pending->fresh()->schema_markup['_social_drafts'][0]['copy']);
        Http::assertNothingSent();
    }

    public function test_provider_outage_stops_repeated_calls_and_preserves_work_beyond_48_hours(): void
    {
        $first = $this->createBlog('manual-first');
        $second = $this->createBlog('manual-second');
        foreach ([$first, $second] as $post) {
            $post->update(['schema_markup' => [], 'published_at' => now()->subHours(47)]);
        }
        $this->mock(AiProviderService::class, fn (MockInterface $mock) =>
            $mock->shouldReceive('chatJson')->once()->andThrow(new \RuntimeException('All AI providers paused SECRET_PROVIDER_BODY'))
        );

        $failed = (new SocialAutoPublishAgent())->execute(true);
        $this->assertFalse($failed->success);
        $this->assertSame(['provider_unavailable' => 2], $failed->metrics['failure_reasons']);
        foreach ([$first, $second] as $post) {
            $this->assertTrue($post->fresh()->schema_markup['_needs_social']);
            $this->assertArrayNotHasKey('_social_drafts', $post->fresh()->schema_markup);
        }
        foreach (AgentLog::where('agent_key', 'social_auto_publish')->get() as $log) {
            $this->assertStringNotContainsString('SECRET_PROVIDER_BODY', $log->message);
        }

        $this->travel(3)->hours();
        $this->mock(AiProviderService::class, fn (MockInterface $mock) =>
            $mock->shouldReceive('chatJson')->twice()->andReturn(['linkedin' => 'Recovered'])
        );
        $recovered = (new SocialAutoPublishAgent())->execute(true);
        $this->assertTrue($recovered->success);
        $this->assertSame(2, $recovered->metrics['generated']);
        Http::assertNothingSent();
    }

    public function test_invalid_provider_output_cannot_become_a_successful_draft(): void
    {
        $post = $this->createBlog('invalid-output');
        $invalid = [[], ['raw' => 'unparsed'], ['linkedin' => '  '],
            ['linkedin' => ['nested']], ['twitter' => ['valid', ['nested']]]];
        foreach ($invalid as $response) {
            $this->mock(AiProviderService::class, fn (MockInterface $mock) =>
                $mock->shouldReceive('chatJson')->once()->andReturn($response)
            );
            $result = (new SocialAutoPublishAgent())->execute(true);
            $this->assertFalse($result->success);
            $this->assertSame(['application_error' => 1], $result->metrics['failure_reasons']);
            $this->assertTrue($post->fresh()->schema_markup['_needs_social']);
            $this->assertArrayNotHasKey('_social_drafts', $post->fresh()->schema_markup);
        }
        $this->mock(AiProviderService::class, fn (MockInterface $mock) =>
            $mock->shouldReceive('chatJson')->once()->andThrow(new \UnexpectedValueException('Invalid JSON after repair'))
        );
        $this->assertFalse((new SocialAutoPublishAgent())->execute(true)->success);
        $this->assertArrayNotHasKey('_social_drafts', $post->fresh()->schema_markup);
        Http::assertNothingSent();
    }

    public function test_metadata_edited_during_generation_is_preserved(): void
    {
        $post = $this->createBlog('metadata-race');
        $this->mock(AiProviderService::class, function (MockInterface $mock) use ($post): void {
            $mock->shouldReceive('chatJson')->once()->andReturnUsing(function () use ($post): array {
                $current = $post->fresh();
                $meta = $current->schema_markup;
                $meta['description'] = 'Concurrent SEO update';
                $current->update(['schema_markup' => $meta]);
                return ['linkedin' => 'A reviewable draft', 'twitter' => ['One', 'Two']];
            });
        });

        $result = (new SocialAutoPublishAgent())->execute(true);
        $this->assertTrue($result->success);
        $meta = $post->fresh()->schema_markup;
        $this->assertSame('Concurrent SEO update', $meta['description']);
        $this->assertSame("One\n\nTwo", $meta['_social_drafts'][1]['copy']);
        $this->assertSame('draft', $meta['_social_metadata']['approval_status']);
        Http::assertNothingSent();
    }

    public function test_newer_drafts_and_unpublished_posts_are_not_overwritten(): void
    {
        $post = $this->createBlog('draft-race');
        $saved = [['platform' => 'linkedin', 'copy' => 'Reviewed elsewhere', 'status' => 'approved']];
        $this->mock(AiProviderService::class, function (MockInterface $mock) use ($post, $saved): void {
            $mock->shouldReceive('chatJson')->once()->andReturnUsing(function () use ($post, $saved): array {
                $post->fresh()->update(['schema_markup' => ['_social_drafts' => $saved]]);
                return ['linkedin' => 'Must not overwrite'];
            });
        });
        $result = (new SocialAutoPublishAgent())->execute(true);
        $this->assertSame(0, $result->metrics['generated']);
        $this->assertSame(1, $result->metrics['superseded']);
        $this->assertSame($saved, $post->fresh()->schema_markup['_social_drafts']);

        $unpublished = $this->createBlog('unpublish-race');
        $this->mock(AiProviderService::class, function (MockInterface $mock) use ($unpublished): void {
            $mock->shouldReceive('chatJson')->once()->andReturnUsing(function () use ($unpublished): array {
                $unpublished->fresh()->update(['status' => 'draft']);
                return ['linkedin' => 'Must not save'];
            });
        });
        $result = (new SocialAutoPublishAgent())->execute(true);
        $this->assertSame(0, $result->metrics['generated']);
        $this->assertArrayNotHasKey('_social_drafts', $unpublished->fresh()->schema_markup);
        Http::assertNothingSent();
    }

    public function test_source_changes_defer_stale_copy_without_losing_pending_work(): void
    {
        $post = $this->createBlog('source-race');
        $this->mock(AiProviderService::class, function (MockInterface $mock) use ($post): void {
            $mock->shouldReceive('chatJson')->once()->andReturnUsing(function () use ($post): array {
                $post->fresh()->update(['title' => 'Updated source']);
                return ['linkedin' => 'Stale title'];
            });
        });
        $result = (new SocialAutoPublishAgent())->execute(true);
        $this->assertFalse($result->success);
        $this->assertTrue($post->fresh()->schema_markup['_needs_social']);
        $this->assertArrayNotHasKey('_social_drafts', $post->fresh()->schema_markup);
        Http::assertNothingSent();
    }

    public function test_database_save_failure_keeps_retry_marker_and_no_partial_drafts(): void
    {
        $post = $this->createBlog('save-failure');
        $this->mock(AiProviderService::class, fn (MockInterface $mock) =>
            $mock->shouldReceive('chatJson')->once()->andReturn(['linkedin' => 'Draft'])
        );
        \Illuminate\Support\Facades\Event::listen('eloquent.saving: ' . Blog::class, function (Blog $blog): void {
            if (! empty($blog->schema_markup['_social_drafts'])) {
                throw new QueryException('sqlite', 'update blogs', [], new \RuntimeException('Save unavailable'));
            }
        });
        $result = (new SocialAutoPublishAgent())->execute(true);
        $this->assertFalse($result->success);
        $this->assertSame(['database_error' => 1], $result->metrics['failure_reasons']);
        $this->assertTrue($post->fresh()->schema_markup['_needs_social']);
        $this->assertArrayNotHasKey('_social_drafts', $post->fresh()->schema_markup);
        Http::assertNothingSent();
    }

    public function test_event_failure_retains_diagnostic_metrics(): void
    {
        $post = $this->createBlog('event-failure');
        $task = AgentTask::create([
            'department' => 'marketing', 'assigned_agent' => 'social_auto_publish',
            'objective' => 'Draft social copy', 'context' => ['event' => 'BLOG_PUBLISHED'],
            'status' => AgentTask::PENDING, 'max_retries' => 3,
        ]);
        $this->mock(AiProviderService::class, fn (MockInterface $mock) =>
            $mock->shouldReceive('chatJson')->once()->andThrow(new \RuntimeException('All AI providers paused'))
        );
        $agent = new class extends SocialAutoPublishAgent {
            public function eventResult(AgentTask $task): \App\Agents\AgentResult
            {
                return $this->runTask($task);
            }
        };
        $agent->execute(true);
        $result = $agent->eventResult($task);
        $this->assertFalse($result->success);
        $this->assertSame(['provider_unavailable' => 1], $result->metrics['failure_reasons']);
        $this->assertSame([$post->id], $result->metrics['failed_blog_ids']);
        $this->assertSame('BLOG_PUBLISHED', $result->metrics['woken_by']);
        $this->assertSame(1, (int) $task->fresh()->retry_count);
        Http::assertNothingSent();
    }

    public function test_zero_batch_and_unavailable_lock_make_no_provider_calls(): void
    {
        $this->createBlog('disabled-batch');
        $this->mock(AiProviderService::class, fn (MockInterface $mock) =>
            $mock->shouldNotReceive('chatJson')
        );
        AgentRun::where('agent_key', 'social_auto_publish')->firstOrFail()->update(['config' => ['max_per_run' => 0]]);
        $this->assertTrue((new SocialAutoPublishAgent())->execute(true)->success);
        \Illuminate\Support\Facades\Cache::shouldReceive('lock')->once()
            ->andThrow(new \RuntimeException('Private cache detail'));
        $result = (new SocialAutoPublishAgent())->execute(true);
        $this->assertFalse($result->success);
        $this->assertSame('Concurrency lock unavailable; no work attempted.', $result->summary);
        Http::assertNothingSent();
    }

    public function test_oversized_batch_configuration_is_capped(): void
    {
        AgentRun::where('agent_key', 'social_auto_publish')->firstOrFail()->update(['config' => ['max_per_run' => 1000]]);
        for ($i = 0; $i < 21; $i++) {
            $this->createBlog('bounded-' . $i);
        }
        $this->mock(AiProviderService::class, fn (MockInterface $mock) =>
            $mock->shouldReceive('chatJson')->times(20)->andReturn(['linkedin' => 'Draft'])
        );
        $result = (new SocialAutoPublishAgent())->execute(true);
        $this->assertTrue($result->success);
        $this->assertSame(20, $result->metrics['generated']);
        Http::assertNothingSent();
    }

    public function test_selection_failure_does_not_leak_sql_or_provider_details(): void
    {
        $this->createBlog('selection-failure');
        $this->mock(AiProviderService::class, fn (MockInterface $mock) => $mock->shouldNotReceive('chatJson'));
        \Illuminate\Support\Facades\Event::listen('eloquent.retrieved: ' . Blog::class, function (): void {
            throw new QueryException('sqlite', 'select private_column from blogs', ['SECRET_BINDING'],
                new \RuntimeException('Database unavailable'));
        });
        $result = (new SocialAutoPublishAgent())->execute(true);
        $this->assertFalse($result->success);
        $this->assertSame(['database_error' => 1], $result->metrics['failure_reasons']);
        $this->assertStringNotContainsString('SECRET_BINDING', $result->summary);
        $this->assertStringNotContainsString('private_column', $result->summary);
        Http::assertNothingSent();
    }
}
