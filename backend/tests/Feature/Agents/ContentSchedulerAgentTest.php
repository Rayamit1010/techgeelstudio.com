<?php

namespace Tests\Feature\Agents;

use App\Agents\ContentSchedulerAgent;
use App\Models\AgentRun;
use App\Models\Blog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * The agent that puts content on the live site, unattended, every five minutes.
 *
 * Two mistakes matter here and they point in opposite directions: publishing a
 * post before its scheduled time (an embargo broken, on a public URL, with no
 * human in the loop) and failing to publish one that is due (a silent no-show).
 * The date boundary is the whole job, so that is what these pin down.
 */
class ContentSchedulerAgentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        AgentRun::updateOrCreate(
            ['agent_key' => 'content_scheduler'],
            ['name' => 'Content Scheduler', 'schedule' => 'every_5min', 'enabled' => true, 'last_run_at' => null],
        );
    }

    private function makePost(string $status, ?string $scheduledAt, string $slug): Blog
    {
        return Blog::create([
            'slug'         => $slug,
            'title'        => 'Test Post ' . $slug,
            'content'      => '<p>body</p>',
            'status'       => $status,
            'scheduled_at' => $scheduledAt,
        ]);
    }

    public function test_a_post_whose_time_has_come_is_published(): void
    {
        $due = $this->makePost('scheduled', now()->subMinutes(5)->toDateTimeString(), 'due-post');

        $result = (new ContentSchedulerAgent())->execute();

        $this->assertTrue($result->success);
        $this->assertSame('published', $due->fresh()->status);
    }

    public function test_a_post_scheduled_for_later_is_left_alone(): void
    {
        // The embargo case. Publishing this early puts unfinished work on a
        // public URL, and the sitemap follows.
        $future = $this->makePost('scheduled', now()->addHours(6)->toDateTimeString(), 'future-post');

        (new ContentSchedulerAgent())->execute();

        $this->assertSame('scheduled', $future->fresh()->status);
        $this->assertNull($future->fresh()->published_at);
    }

    public function test_a_draft_is_never_published_however_old(): void
    {
        // A draft with a stale scheduled_at must stay a draft — status is the
        // gate, not the date.
        $draft = $this->makePost('draft', now()->subDays(30)->toDateTimeString(), 'old-draft');

        (new ContentSchedulerAgent())->execute();

        $this->assertSame('draft', $draft->fresh()->status);
    }

    public function test_published_at_honours_the_scheduled_time_not_the_run_time(): void
    {
        // The agent ticks every 5 minutes, so run time is up to 5 minutes late.
        // Stamping that instead of the intended slot would drift every post's
        // canonical date away from the editorial calendar.
        $slot = now()->subMinutes(4)->startOfMinute();
        $post = $this->makePost('scheduled', $slot->toDateTimeString(), 'slot-post');

        (new ContentSchedulerAgent())->execute();

        $this->assertSame(
            $slot->toDateTimeString(),
            $post->fresh()->published_at->toDateTimeString(),
        );
    }

    public function test_a_published_post_is_flagged_for_social_copy(): void
    {
        // The handoff to SocialAutoPublishAgent. Without the flag the post is
        // live and silently never promoted.
        $post = $this->makePost('scheduled', now()->subMinute()->toDateTimeString(), 'social-post');

        (new ContentSchedulerAgent())->execute();

        $meta = $post->fresh()->schema_markup;
        $this->assertIsArray($meta);
        $this->assertTrue($meta['_needs_social'] ?? false);
    }

    public function test_nothing_due_is_reported_as_skipped_not_failed(): void
    {
        $this->makePost('scheduled', now()->addDay()->toDateTimeString(), 'nothing-due');

        $result = (new ContentSchedulerAgent())->execute();

        $this->assertStringContainsString('Skipped', $result->summary);
    }

    public function test_the_batch_size_is_capped_per_run(): void
    {
        // Guards the fleet against one agent monopolising a tick.
        for ($i = 0; $i < 6; $i++) {
            $this->makePost('scheduled', now()->subMinutes(10)->toDateTimeString(), "bulk-{$i}");
        }
        AgentRun::where('agent_key', 'content_scheduler')->update(['config' => ['max_per_run' => 2]]);

        (new ContentSchedulerAgent())->execute();

        $this->assertSame(2, Blog::where('status', 'published')->count());
        $this->assertSame(4, Blog::where('status', 'scheduled')->count());
    }
}
