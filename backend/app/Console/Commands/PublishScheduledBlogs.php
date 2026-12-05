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

        $published = $blocked = 0;
        foreach ($blogs as $blog) {
            try {
                $blog->update([
                    'status'       => 'published',
                    'published_at' => $blog->scheduled_at,
                ]);
                $published++;
                $this->info("Published: {$blog->title}");
                Log::info("[BlogScheduler] Published blog #{$blog->id}: {$blog->title}");
            } catch (\Illuminate\Validation\ValidationException) {
                $blocked++;
                $this->warn("Blog #{$blog->id} is blocked pending editorial or image verification.");
            }
        }
        $this->info("Published {$published} blog(s); {$blocked} blocked.");
        return $blocked > 0 ? self::FAILURE : self::SUCCESS;
    }
}
