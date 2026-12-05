<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\SeoAutopilotService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class SeoAutopilotCommand extends Command
{
    protected $signature = 'seo:autopilot
        {--userId= : Run for a specific user ID only}
        {--phase=daily : Pipeline phase — daily or weekly}';

    protected $description = 'Run the SEO autopilot pipeline (daily content + weekly research) for all enabled users';

    public function handle(SeoAutopilotService $service): int
    {
        $phase  = $this->option('phase');
        $userId = $this->option('userId');

        if (!in_array($phase, ['daily', 'weekly'])) {
            $this->error("Invalid phase '{$phase}'. Use: daily or weekly");
            return self::FAILURE;
        }

        // Scope to a specific user or all users with autopilot enabled
        if ($userId) {
            $users = User::where('id', (int) $userId)->get();
        } else {
            $users = User::whereHas('seoAutopilotConfig', fn($q) => $q->where('enabled', true))->get();
        }

        if ($users->isEmpty()) {
            $this->info('No users with SEO autopilot enabled.');
            return self::SUCCESS;
        }

        $this->info("Running {$phase} SEO pipeline for {$users->count()} user(s)...");

        $failed = false;
        foreach ($users as $user) {
            $this->info("  → User #{$user->id} ({$user->email})");

            try {
                $result = $phase === 'weekly'
                    ? $service->runWeeklyPipeline($user->id)
                    : $service->runDailyPipeline($user->id);

                if (($result['success'] ?? false) !== true) {
                    $failed = true;
                    $this->error('SEO pipeline did not complete successfully.');
                } elseif (!empty($result['skipped'])) {
                    $this->line("    Skipped (already ran recently).");
                } else {
                    $blogs = $result['blogs_created'] ?? 0;
                    $this->info("    Done. Blogs created: {$blogs}");
                }

                Log::info("[SeoAutopilot] {$phase} pipeline complete for user #{$user->id}", $result);

            } catch (\Throwable $e) {
                $failed = true;
                $this->error("    Failed: " . $e->getMessage());
                Log::error("[SeoAutopilot] Pipeline failed for user #{$user->id}: " . $e->getMessage(), [
                    'exception' => $e,
                ]);
            }

            // 2-second delay between users to avoid API rate-limiting
            if ($users->count() > 1) {
                usleep(2_000_000);
            }
        }

        $this->info("SEO autopilot {$phase} run complete.");
        return $failed ? self::FAILURE : self::SUCCESS;
    }
}
