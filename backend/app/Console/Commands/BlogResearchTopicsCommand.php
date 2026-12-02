<?php

namespace App\Console\Commands;

use App\Services\TopicResearchService;
use Illuminate\Console\Command;

/**
 * Show what the competition is publishing, what's trending, and which of those
 * themes we don't cover — with the evidence behind each call.
 *
 *   php artisan blog:research-topics
 *   php artisan blog:research-topics --limit=15
 */
class BlogResearchTopicsCommand extends Command
{
    protected $signature = 'blog:research-topics {--limit=10 : How many candidates to show}';

    protected $description = 'Rank blog topic opportunities from competitor feeds, trends and our coverage gaps';

    public function handle(TopicResearchService $research): int
    {
        $this->info('Gathering competitor feeds and trend signals...');
        $candidates = $research->rankTopics((int) $this->option('limit'));

        if (! $candidates) {
            $this->warn('No corroborated topics found (a phrase needs 2+ independent competitors).');
            return self::SUCCESS;
        }

        $this->newLine();
        $this->line('<comment>Ranked opportunities</comment> — score = competitor breadth x10 + trend hits x6 + 15 if we do not cover it');
        $this->newLine();

        foreach ($candidates as $i => $c) {
            $tag = $c['covered'] ? '<fg=yellow>[covered]</>' : '<info>[GAP]</info>';
            $this->line(sprintf('%2d. %s <options=bold>%s</> (score %d)', $i + 1, $tag, $c['phrase'], $c['score']));
            $this->line('     competitors: ' . implode(', ', $c['competitors']) . ' | trend hits: ' . $c['trend_hits']);
            foreach ($c['evidence'] as $e) {
                $this->line('     evidence: "' . mb_substr($e, 0, 78) . '"');
            }
            $this->newLine();
        }

        $best = null;
        foreach ($candidates as $c) {
            if (! $c['covered']) { $best = $c; break; }
        }

        if ($best) {
            $this->info('RECOMMENDED: "' . $best['phrase'] . '"');
            $this->line('  Why: covered by ' . count($best['competitors']) . ' independent competitors ('
                . implode(', ', $best['competitors']) . ')'
                . ($best['trend_hits'] ? ', appears in current trend feeds' : '')
                . ', and we have no post targeting it.');
        } else {
            $this->comment('No gaps — every corroborated theme is already covered. Nothing new worth publishing today.');
        }

        $this->newLine();
        $this->comment('Not shown: search volume / difficulty / CTR. No free source exists for those,');
        $this->comment('so they are omitted rather than guessed. Wire a SERP API to add them for real.');

        return self::SUCCESS;
    }
}
