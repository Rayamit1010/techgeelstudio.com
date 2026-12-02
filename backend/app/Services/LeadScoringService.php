<?php
namespace App\Services;

use App\Models\Lead;

class LeadScoringService
{
    public function score(Lead $lead): int
    {
        $score = 0;

        // Contact completeness
        if (!empty($lead->email))   $score += 20;
        if (!empty($lead->phone))   $score += 15;
        if (!empty($lead->company)) $score += 10;

        $score += $this->budgetPoints($lead->budget_range ?? '');

        // High-value service interest
        $service = strtolower($lead->service_interest ?? '');
        $highValue = ['ai agent', 'ai automation', 'app development', 'crm', 'full funnel', 'custom software', 'shopify'];
        foreach ($highValue as $s) {
            if (str_contains($service, $s)) { $score += 15; break; }
        }

        // Source quality
        $sourceScores = [
            'referral'     => 20,
            'chatbot'      => 10,
            'contact_form' => 8,
            'audit_form'   => 12,
            'whatsapp'     => 10,
        ];
        $score += $sourceScores[$lead->source_type ?? ''] ?? 5;

        // Status progression
        $score += match ($lead->status) {
            'negotiation', 'proposal_sent' => 20,
            'meeting_booked'               => 15,
            'qualified'                    => 10,
            'contacted'                    => 5,
            default                        => 0,
        };

        // A business website is the strongest single signal that this is a
        // real company rather than a job-seeker or a student.
        if (filled($lead->website ?? null)) {
            $score += 5;
        }

        // How time-sensitive the AI judged this to be. Additive only, so the
        // score stays monotone and an unassessed lead is never penalised for
        // not having been looked at yet.
        $score += match ($lead->ai_urgency) {
            'high'   => 12,
            'medium' => 4,
            default  => 0,
        };

        return min($score, 100);
    }

    /**
     * Points for a stated budget.
     *
     * Reads the LOWER bound of a range. The previous regex tested the whole
     * string for /1[\s]?l|lakh/ and so matched the "1L" in "50k-1L", awarding
     * a 50k-to-1L range the same 30 points as a firm 1L+ commitment. Measured
     * on 2026-08-23: that single mismatch was 30 of a test lead's 80 points.
     */
    private function budgetPoints(string $budget): int
    {
        $budget = strtolower(trim($budget));

        if ($budget === '') {
            return 0;
        }

        // "50k-1l", "50k to 1l", "50k – 1l" all commit only to the lower end.
        $lower = preg_split('/\s*(?:-|–|—|to)\s*/', $budget)[0] ?? $budget;

        return match (true) {
            (bool) preg_match('/1\s?l|lakh|\d{6,}/', $lower) => 30,
            (bool) preg_match('/75k|80k|90k/', $lower)         => 25,
            (bool) preg_match('/50k|60k/', $lower)             => 20,
            (bool) preg_match('/30k|40k/', $lower)             => 15,
            (bool) preg_match('/15k|20k/', $lower)             => 10,
            default                                            => 0,
        };
    }

    public function getPriority(int $score): string
    {
        return match (true) {
            $score >= 75 => 'urgent',
            $score >= 50 => 'high',
            $score >= 25 => 'normal',
            default      => 'low',
        };
    }

    public function scoreAndSave(Lead $lead): Lead
    {
        $score = $this->score($lead);
        $lead->score    = $score;
        $lead->priority = $this->priorityFor($lead, $score);
        $lead->save();

        return $lead;
    }

    /**
     * Priority, never contradicting the assessment displayed beside it.
     *
     * Score alone marked a lead 'urgent' on contact completeness and a budget
     * string — a lead whose own AI summary opened "Medium potential" was shown
     * as urgent on 2026-08-23. Whoever works the list sees both, so the label
     * is capped by what the assessment actually said.
     */
    public function priorityFor(Lead $lead, ?int $score = null): string
    {
        $priority = $this->getPriority($score ?? (int) $lead->score);

        $ceiling = match ($lead->ai_potential) {
            'low'    => 'normal',
            'medium' => 'high',
            default  => null,     // 'high', or never assessed: no cap
        };

        if ($ceiling === null) {
            return $priority;
        }

        $rank = ['low' => 0, 'normal' => 1, 'high' => 2, 'urgent' => 3];

        return ($rank[$priority] ?? 0) > ($rank[$ceiling] ?? 3) ? $ceiling : $priority;
    }

    public function rescoreAll(): int
    {
        $count = 0;
        Lead::prospects()->chunk(100, function ($leads) use (&$count) {
            foreach ($leads as $lead) {
                $this->scoreAndSave($lead);
                $count++;
            }
        });
        return $count;
    }
}

