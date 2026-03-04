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

        // Budget scoring
        $budget = strtolower($lead->budget_range ?? '');
        if (preg_match('/1[\s]?l|lakh|\d{6,}/', $budget)) {
            $score += 30;
        } elseif (preg_match('/75k|80k|90k/', $budget)) {
            $score += 25;
        } elseif (preg_match('/50k|60k/', $budget)) {
            $score += 20;
        } elseif (preg_match('/30k|40k/', $budget)) {
            $score += 15;
        } elseif (preg_match('/15k|20k/', $budget)) {
            $score += 10;
        }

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
        if ($lead->status === 'qualified')  $score += 10;
        elseif ($lead->status === 'contacted') $score += 5;

        return min($score, 100);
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
        $lead->priority = $this->getPriority($score);
        $lead->save();
        return $lead;
    }

    public function rescoreAll(): int
    {
        $count = 0;
        Lead::chunk(100, function ($leads) use (&$count) {
            foreach ($leads as $lead) {
                $this->scoreAndSave($lead);
                $count++;
            }
        });
        return $count;
    }
}
