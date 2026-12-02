<?php

namespace App\Console\Commands;

use App\Models\Keyword;
use App\Models\SeoAutopilotConfig;
use App\Services\KeywordPoolService;
use Illuminate\Console\Command;

/**
 * Load config/content_calendar.php into the tracked keywords, in order.
 *
 * Existing keywords keep their history and just gain the brief and a rank.
 * Keywords that are no longer in the calendar lose their rank, so re-running
 * after editing the calendar is always safe.
 */
class LoadContentCalendar extends Command
{
    protected $signature = 'seo:load-calendar {--userId= : Only this user} {--dry-run : Show what would change}';

    protected $description = 'Load the editorial content calendar into the autopilot keyword pool, in priority order';

    public function handle(KeywordPoolService $pool): int
    {
        $calendar = config('content_calendar') ?? [];
        if ($calendar === []) {
            $this->error('config/content_calendar.php is empty.');
            return self::FAILURE;
        }

        $userIds = $this->option('userId')
            ? [(int) $this->option('userId')]
            : SeoAutopilotConfig::pluck('user_id')->all();

        if ($userIds === []) {
            $this->warn('No SEO autopilot users.');
            return self::SUCCESS;
        }

        $dry = (bool) $this->option('dry-run');

        foreach ($userIds as $userId) {
            $keep = [];
            foreach (array_values($calendar) as $i => [$keyword, $title, $intent, $cta, $secondary]) {
                $keyword = mb_strtolower(trim($keyword));
                $keep[] = $keyword;
                $values = [
                    'planned_title'      => $title,
                    'intent'             => $intent,
                    'cta'                => $cta,
                    'secondary_keywords' => $secondary,
                    'calendar_rank'      => $i + 1,
                    'status'             => 'tracking',
                ];
                if (! $dry) {
                    Keyword::updateOrCreate(['user_id' => $userId, 'keyword' => $keyword], $values);
                }
            }

            $dropped = Keyword::where('user_id', $userId)
                ->whereNotNull('calendar_rank')
                ->whereNotIn('keyword', $keep);
            $droppedCount = $dropped->count();
            if (! $dry) {
                $dropped->update(['calendar_rank' => null]);
            }

            $ranked = Keyword::where('user_id', $userId)->whereNotNull('calendar_rank')->get();
            $eligible = $dry ? collect() : $pool->eligible($userId)->whereNotNull('calendar_rank');

            $this->info(sprintf(
                'User #%d: %d calendar topics loaded%s, %d removed from the calendar, %d not yet covered by a post.',
                $userId,
                count($calendar),
                $dry ? ' (dry run)' : '',
                $droppedCount,
                $eligible->count(),
            ));
            if (! $dry) {
                foreach ($eligible->take(5) as $k) {
                    $this->line("  next: #{$k->calendar_rank} {$k->intent} {$k->keyword}");
                }
                $covered = $ranked->count() - $eligible->count();
                if ($covered > 0) {
                    $this->line("  {$covered} topic(s) skipped because an existing post already covers them.");
                }
            }
        }

        return self::SUCCESS;
    }
}
