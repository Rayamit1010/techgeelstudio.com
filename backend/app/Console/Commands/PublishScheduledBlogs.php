<?php

namespace App\Console\Commands;

use App\Models\Blog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class PublishScheduledBlogs extends Command
{
    protected $signature = 'blogs:publish-scheduled';
    protected $description = 'Publish blog posts that are scheduled for past/current time';

    public function handle(): int
    {
        $blogs = Blog::where('status', 'scheduled')
            ->whereNotNull('scheduled_at')
            ->where('scheduled_at', '<=', now())
            ->get();

        if ($blogs->isEmpty()) {
            $this->info('No scheduled blogs to publish.');
            return self::SUCCESS;
        }

        foreach ($blogs as $blog) {
            $blog->update([
                'status'       => 'published',
                'published_at' => $blog->scheduled_at,
            ]);
            $this->info("Published: {$blog->title}");
            Log::info("[BlogScheduler] Published blog #{$blog->id}: {$blog->title}");
        }

        $this->info("Published {$blogs->count()} blog(s).");
        return self::SUCCESS;
    }
}
