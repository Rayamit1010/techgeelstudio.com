<?php

namespace Tests\Unit;

use App\Services\ChatbotFollowUpService;
use PHPUnit\Framework\TestCase;

class ChatbotFollowUpServiceTest extends TestCase
{
    public function test_crm_question_stays_on_topic_despite_old_seo_and_automation_replies(): void
    {
        $actual = ChatbotFollowUpService::suggest('Can you build a custom CRM?', [
            ['role' => 'user', 'content' => 'What is SEO?'],
            ['role' => 'assistant', 'content' => 'SEO, website and AI automation are options.'],
        ]);

        $this->assertSame([
            'What features should our CRM have?',
            'Can you connect a CRM to our existing tools?',
            'What affects custom CRM cost?',
        ], $actual);
    }

    public function test_explicit_new_topic_wins_and_unrelated_questions_do_not_inherit_it(): void
    {
        $history = [['role' => 'user', 'content' => 'Can you build a custom CRM?']];

        $this->assertContains('How long does SEO take?', ChatbotFollowUpService::suggest('And what about SEO?', $history));
        $this->assertSame([], ChatbotFollowUpService::suggest('What is the weather today?', $history));
    }

    public function test_short_followup_inherits_most_recent_visitor_topic_not_the_assistant(): void
    {
        $history = [
            ['role' => 'user', 'content' => 'Can you help with SEO?'],
            ['role' => 'user', 'content' => 'Can you build a CRM?'],
            ['role' => 'assistant', 'content' => 'Want to see our Google Ads and SEO work?'],
        ];
        $this->assertContains('What affects custom CRM cost?', ChatbotFollowUpService::suggest('How much does it cost?', $history));
        $this->assertNotContains('How long does SEO take?', ChatbotFollowUpService::suggest('How much?', $history));
    }

    public function test_repeated_chips_are_removed_and_hinglish_is_respected(): void
    {
        $actual = ChatbotFollowUpService::suggest('Custom CRM kya banate hain?', [
            ['role' => 'user', 'content' => 'Hamare CRM mein kaunse features hone chahiye?'],
        ]);

        $this->assertSame([
            'CRM ko existing tools se connect kar sakte hain?',
            'Custom CRM ki cost kis par depend karti hai?',
        ], $actual);
    }

    public function test_property_segments_and_tracking_get_distinct_follow_ups(): void
    {
        $this->assertContains('How do I separate tenant and owner leads?', ChatbotFollowUpService::suggest('Property management marketing?', []));
        $this->assertContains('What should a maintenance quote page include?', ChatbotFollowUpService::suggest('Property maintenance marketing?', []));
        $this->assertContains('Can you track calls and forms?', ChatbotFollowUpService::suggest('How does Google Ads conversion tracking work?', []));
    }

    public function test_format_history_preserves_assistant_role_and_bounds_context(): void
    {
        $history = array_fill(0, 12, ['role' => 'user', 'content' => 'Older visitor turn']);
        $history[] = ['role' => 'assistant', 'content' => 'First-party assistant reply'];
        $history[] = ['role' => 'bot', 'content' => 'Legacy assistant reply'];
        $history[] = ['role' => 'system', 'content' => 'Not permitted'];
        $history[] = ['role' => 'user', 'content' => '  '];

        $formatted = ChatbotFollowUpService::formatHistory($history);

        $this->assertCount(12, $formatted);
        $this->assertSame(['role' => 'assistant', 'content' => 'First-party assistant reply'], $formatted[10]);
        $this->assertSame(['role' => 'assistant', 'content' => 'Legacy assistant reply'], $formatted[11]);
    }
}
