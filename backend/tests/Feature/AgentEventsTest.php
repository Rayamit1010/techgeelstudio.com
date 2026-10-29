<?php

namespace Tests\Feature;

use App\Agents\AgentResult;
use App\Agents\BaseAgent;
use App\Models\AgentEvent;
use App\Models\AgentRun;
use App\Models\AgentTask;
use App\Models\Blog;
use App\Models\Keyword;
use App\Models\Lead;
use App\Services\EventBus;
use App\Services\TaskEngine;
use App\Services\KeywordPoolService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AgentEventsTest extends TestCase
{
    use RefreshDatabase;

    public function test_different_events_on_one_route_each_get_a_task_and_repeats_fold(): void
    {
        config(['agents.event_routes.TEST_EVENT' => [
            ['department' => 'sales', 'agent' => 'lead_qualifier', 'objective' => 'Qualify it'],
        ]]);

        EventBus::emit('TEST_EVENT', ['lead_id' => 1]);
        EventBus::emit('TEST_EVENT', ['lead_id' => 2]);
        EventBus::emit('TEST_EVENT', ['lead_id' => 2]);
        (new EventBus())->dispatchPending();

        // Before: the second lead's event overwrote the first lead's task, so
        // two enquiries inside one 5-minute tick got one qualification.
        $this->assertSame([1, 2], AgentTask::orderBy('id')->get()->map(fn ($t) => $t->inputs['lead_id'])->all());
    }

    public function test_a_coalescing_route_wakes_the_agent_once(): void
    {
        config(['agents.event_routes.TEST_WAKE' => [
            ['department' => 'seo', 'agent' => 'image_seo', 'coalesce' => true, 'objective' => 'Sweep'],
        ]]);

        EventBus::emit('TEST_WAKE', ['blog_id' => 1]);
        EventBus::emit('TEST_WAKE', ['blog_id' => 2]);
        (new EventBus())->dispatchPending();

        $this->assertSame(1, AgentTask::count());
    }

    public function test_blog_status_changes_emit_the_right_events_once(): void
    {
        $blog = Blog::create(['slug' => 'a', 'title' => 'A', 'content' => 'x', 'status' => 'draft']);
        $blog->update(['title' => 'A2']);
        $this->assertSame(0, AgentEvent::count(), 'drafts and unrelated edits emit nothing');

        $blog->update(['status' => 'ai_review']);
        $blog->update(['status' => 'published']);
        $blog->update(['title' => 'A3']);
        Blog::create(['slug' => 'b', 'title' => 'B', 'content' => 'x', 'status' => 'published']);

        $this->assertSame(['CONTENT_READY', 'BLOG_PUBLISHED', 'BLOG_PUBLISHED'], AgentEvent::orderBy('id')->pluck('name')->all());
    }

    public function test_qualifying_a_lead_emits_lead_qualified(): void
    {
        $lead = Lead::create(['name' => 'N', 'email' => 'n@example.com', 'status' => 'new']);
        $lead->update(['status' => 'qualified']);

        $this->assertSame(1, AgentEvent::where('name', 'LEAD_QUALIFIED')->where('payload->lead_id', $lead->id)->count());
    }

    public function test_an_event_woken_agent_sweeps_once_and_records_the_run(): void
    {
        $agent = new class extends BaseAgent {
            public int $sweeps = 0;

            protected function key(): string { return 'wake_test'; }

            protected function wakesOnEvents(): bool { return true; }

            protected function run(): AgentResult
            {
                $this->sweeps++;

                return AgentResult::success('swept 3 posts', ['posts' => 3]);
            }
        };

        AgentRun::create(['agent_key' => 'wake_test', 'name' => 'Wake test', 'enabled' => true, 'schedule' => 'daily', 'last_run_at' => now()->subHour()]);
        foreach ([1, 2] as $i) {
            AgentTask::create(['department' => 'seo', 'assigned_agent' => 'wake_test', 'objective' => "t{$i}",
                'context' => ['event' => 'BLOG_PUBLISHED'], 'status' => AgentTask::PENDING]);
        }

        $result = $agent->execute();

        $this->assertTrue($result->success);
        $this->assertSame(1, $agent->sweeps, 'two events in one tick need one sweep');
        $this->assertSame(2, AgentTask::where('status', AgentTask::COMPLETED)->count());
        $this->assertStringStartsWith('woken by 2 event task(s)', AgentRun::where('agent_key', 'wake_test')->value('last_summary'));
    }

    public function test_stale_running_task_is_recovered_into_the_retry_ladder(): void
    {
        $task = AgentTask::create([
            'department' => 'operations',
            'assigned_agent' => 'wake_test',
            'objective' => 'recover me',
            'status' => AgentTask::RUNNING,
            'started_at' => now()->subMinutes(25),
            'max_retries' => 3,
        ]);

        $moved = (new TaskEngine())->tick();

        $task->refresh();
        $this->assertSame(1, $moved['recovered']);
        $this->assertSame(AgentTask::RETRYING, $task->status);
        $this->assertSame(1, $task->retry_count);
        $this->assertNotNull($task->deadline);
        $this->assertStringContainsString('stale worker lease', $task->error);
    }

    public function test_keyword_pool_refill_adds_only_distinct_useful_queries(): void
    {
        $user = \App\Models\User::factory()->create();
        Blog::create(['slug' => 'c', 'title' => 'C', 'content' => 'x', 'status' => 'published',
            'author_id' => $user->id, 'target_keyword' => 'best seo services india for startups']);

        Http::fake([
            'suggestqueries.google.com/*' => Http::response(['q', [
                'best seo services india for startups',     // already written
                'seo services india jobs',                  // not a buyer
                'ecommerce seo services in india',          // a provider search: service-page territory
                'best seo services india for dubai brands', // foreign market
                'seo services company indianapolis',        // "india" only as a substring
                'best seo services in noida for startups',  // a city page's search
                'best seo services for startups',           // a provider listicle
                'how to start seo services business',       // wants to be an agency, not hire one
                'what do seo services include in india',    // new
                'how much do seo services cost in india',   // new
                'how much do seo services cost',            // same post as the India one above
            ]]),
            '*' => Http::response([], 404),
        ]);

        $pool  = app(KeywordPoolService::class);
        $first = $pool->refill($user->id, 15, ['seo services india']);
        $again = $pool->refill($user->id, 15, ['seo services india']);

        $this->assertEqualsCanonicalizing(
            ['what do seo services include in india', 'how much do seo services cost in india'],
            $first['added'],
        );
        $this->assertSame([], $again['added'], 'a second refill must not duplicate the first');
        $this->assertSame(2, $pool->eligible($user->id)->count());
        $this->assertSame(2, Keyword::count());
    }
}
