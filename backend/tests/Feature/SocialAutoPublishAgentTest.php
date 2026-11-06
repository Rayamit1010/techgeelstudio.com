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
        AgentRun::create([
            'agent_key' => 'social_auto_publish',
            'name' => 'Social copy drafts',
            'enabled' => true,
            'schedule' => 'daily',
        ]);
    }

    private function post(string $slug): Blog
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
        $post = $this->post('provider-outage');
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
        $this->post('missing-provider');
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
        $ready = $this->post('draft-ready');
        $retry = $this->post('draft-retry');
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
        $post = $this->post('database-error');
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
}
