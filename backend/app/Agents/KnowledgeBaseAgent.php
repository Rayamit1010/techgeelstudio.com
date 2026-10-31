<?php

namespace App\Agents;

use App\Models\Blog;
use App\Models\Invoice;
use App\Models\Lead;
use App\Services\AiProviderService;

/**
 * KnowledgeBaseAgent — AGENT-17
 *
 * Runs weekly (Sunday night). Rebuilds an internal knowledge summary from:
 * - Published blog content (SEO/service knowledge)
 * - Pricing data from invoices
 * - Lead source intelligence
 * - Team FAQ content
 *
 * The summary is stored in agent config so it can be used by the chatbot
 * and other agents as internal context without a vector DB.
 *
 * Also provides a query() helper that other services can call to get
 * AI-powered answers from internal knowledge.
 *
 * Config keys:
 *   last_rebuilt_at      — timestamp of last full rebuild
 *   blog_count           — number of blogs indexed
 *   faq_summary          — AI-compiled FAQ summary
 *   pricing_summary      — AI-compiled pricing intelligence
 *   top_services         — most frequently requested services from leads
 */
class KnowledgeBaseAgent extends BaseAgent
{
    protected function key(): string { return 'knowledge_base'; }

    protected function run(): AgentResult
    {
        $ai = app(AiProviderService::class);

        $this->info('Starting knowledge base rebuild...');

        // 1. Compile blog topic summary
        $blogSummary   = $this->compileBlogTopics();

        // 2. Compile pricing intelligence from invoices
        $pricingData   = $this->compilePricingIntelligence();

        // 3. Compile service demand from leads
        $serviceDemand = $this->compileServiceDemand();

        // 4. Build AI-generated FAQ summary
        $faqSummary = $this->buildFaqSummary($ai, $blogSummary, $pricingData, $serviceDemand);

        // 5. Store in agent config for use by other agents
        $config = [
            'last_rebuilt_at'  => now()->toIso8601String(),
            'blog_count'       => $blogSummary['count'],
            'blog_topics'      => $blogSummary['topics'],
            'faq_summary'      => $faqSummary,
            'pricing_summary'  => $pricingData,
            'top_services'     => $serviceDemand,
        ];

        $this->record->update(['config' => $config]);

        $this->success('Knowledge base rebuilt', [
            'blogs_indexed' => $blogSummary['count'],
            'pricing_tiers' => count($pricingData),
            'top_services'  => array_slice($serviceDemand, 0, 5),
        ]);

        return AgentResult::success(
            "KB rebuilt — {$blogSummary['count']} blogs indexed, pricing + FAQ compiled",
            ['blogs' => $blogSummary['count'], 'services' => count($serviceDemand)]
        );
    }

    private function compileBlogTopics(): array
    {
        $blogs  = Blog::where('status', 'published')
            ->select(['title', 'target_keyword', 'excerpt', 'category_id'])
            ->latest('published_at')
            ->limit(100)
            ->get();

        $topics = $blogs->groupBy('category_id')
            ->map(fn($group) => $group->pluck('title')->take(5)->toArray())
            ->toArray();

        return [
            'count'  => $blogs->count(),
            'topics' => $topics,
            'keywords' => $blogs->pluck('target_keyword')->filter()->unique()->take(50)->values()->toArray(),
        ];
    }

    private function compilePricingIntelligence(): array
    {
        // Extract pricing tiers from invoice items
        $invoices = Invoice::where('status', 'paid')
            ->where('paid_at', '>=', now()->subMonths(6))
            ->select(['items', 'total'])
            ->limit(100)
            ->get();

        $tiers = [
            'under_15k'    => 0,
            '15k_to_30k'   => 0,
            '30k_to_60k'   => 0,
            '60k_to_1L'    => 0,
            'above_1L'     => 0,
        ];

        $avgByService = [];

        foreach ($invoices as $inv) {
            $total = $inv->total;
            if ($total < 15000)       $tiers['under_15k']++;
            elseif ($total < 30000)   $tiers['15k_to_30k']++;
            elseif ($total < 60000)   $tiers['30k_to_60k']++;
            elseif ($total < 100000)  $tiers['60k_to_1L']++;
            else                      $tiers['above_1L']++;

            foreach (($inv->items ?? []) as $item) {
                $serviceName = strtolower($item['name'] ?? $item['description'] ?? '');
                if ($serviceName) {
                    $avgByService[$serviceName][] = $total;
                }
            }
        }

        $avgPerService = [];
        foreach ($avgByService as $service => $amounts) {
            $avgPerService[$service] = round(array_sum($amounts) / count($amounts));
        }
        arsort($avgPerService);

        return [
            'distribution' => $tiers,
            'avg_by_service' => array_slice($avgPerService, 0, 10, true),
            'total_invoices_analyzed' => $invoices->count(),
        ];
    }

    private function compileServiceDemand(): array
    {
        $leads = Lead::prospects()->whereNotNull('service_interest')
            ->where('created_at', '>=', now()->subMonths(3))
            ->pluck('service_interest');

        $demand = [];
        foreach ($leads as $service) {
            $key = strtolower(trim($service));
            $demand[$key] = ($demand[$key] ?? 0) + 1;
        }

        arsort($demand);
        return array_slice($demand, 0, 20, true);
    }

    private function buildFaqSummary(AiProviderService $ai, array $blogSummary, array $pricing, array $demand): string
    {
        $topServices   = implode(', ', array_keys(array_slice($demand, 0, 5)));
        $topAvgPrices  = '';
        foreach (array_slice($pricing['avg_by_service'] ?? [], 0, 5, true) as $svc => $amt) {
            $topAvgPrices .= "{$svc}: ₹" . number_format($amt) . ", ";
        }

        $prompt = <<<PROMPT
Generate an internal FAQ summary for TechGeekStudio's team.

Context:
- {$blogSummary['count']} published blog articles covering topics in these categories
- Top services requested by clients: {$topServices}
- Average project values by service: {$topAvgPrices}
- Agency: Full-service digital marketing + AI development, Delhi, India

Write 8–10 Q&A pairs covering:
1. Our most common services and pricing ranges
2. How long typical projects take
3. What results clients can realistically expect
4. Our process from lead to delivery
5. What makes TechGeekStudio different
6. Payment terms we typically offer
7. How our AI automation services work
8. Cities and industries we primarily serve

Format: Q: [question]\nA: [answer]\n\n
Keep answers factual and concise. Output plain text only.
PROMPT;

        try {
            return $ai->generate($prompt, 'You are compiling an internal knowledge base for a digital marketing agency team.', 1500);
        } catch (\Throwable) {
            return "FAQ summary generation failed. Please rebuild knowledge base manually.";
        }
    }

    /**
     * Public method — allows other services/agents to query the knowledge base.
     * Returns AI answer using stored KB as context.
     */
    public function query(string $question): string
    {
        $this->record = $this->getRecord();
        $config       = $this->record->config ?? [];
        $faq          = $config['faq_summary'] ?? '';
        $topServices  = json_encode($config['top_services'] ?? []);
        $lastBuilt    = $config['last_rebuilt_at'] ?? 'never';

        $context = <<<CONTEXT
Internal TechGeekStudio Knowledge Base (last rebuilt: {$lastBuilt})

FAQ Summary:
{$faq}

Top Services Demand:
{$topServices}
CONTEXT;

        $ai = app(AiProviderService::class);
        return $ai->generate(
            "Answer this team question using the knowledge base below:\n\nQuestion: {$question}\n\nKnowledge Base:\n{$context}",
            'You are an internal knowledge assistant for TechGeekStudio. Answer concisely and accurately.',
            600
        );
    }
}

