<?php

namespace Tests\Unit;

use App\Services\ChatbotKnowledgeBaseService;
use Tests\TestCase;

class ChatbotKnowledgeBaseServiceTest extends TestCase
{
    public function test_returns_local_seo_answer_without_external_ai(): void
    {
        $service = new ChatbotKnowledgeBaseService();

        $response = $service->respond('How long does SEO take?', '/services/seo');

        $this->assertNotEmpty($response['reply']);
        $this->assertStringContainsString('3 to 4 months', $response['reply']);
        $this->assertNotEmpty($response['quick_replies']);
    }

    public function test_whatsapp_enquiries_are_directed_to_existing_contact_options(): void
    {
        $response = (new ChatbotKnowledgeBaseService())->respond('How can I reach you on WhatsApp?', '/contact/');

        $this->assertSame('contact', $response['intent']);
        $this->assertStringContainsString('hello@techgeekstudio.com', $response['reply']);
        $this->assertStringContainsString('enquiry form', $response['reply']);
        $this->assertStringNotContainsString('WhatsApp', $response['reply']);
        $this->assertNotContains('WhatsApp now', $response['quick_replies']);
        $this->assertContains('Email the team', $response['quick_replies']);
    }

    public function test_extracts_lead_data_from_message_context(): void
    {
        $service = new ChatbotKnowledgeBaseService();

        $lead = $service->extractLeadData('Hi, my name is Rahul Sharma from Acme Labs. My email is rahul@example.com and my phone is +91 98765 43210. I need SEO help.');

        $this->assertSame('Rahul Sharma', $lead['name']);
        $this->assertSame('rahul@example.com', $lead['email']);
        $this->assertSame('+91 98765 43210', $lead['phone']);
        $this->assertSame('SEO', $lead['service']);
    }
}
