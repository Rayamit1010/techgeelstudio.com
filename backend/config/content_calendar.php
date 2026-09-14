<?php

/*
 * Editorial calendar from the September 2026 growth audit, in priority order:
 * bottom-of-funnel (people comparing prices and providers) first, then
 * middle, then top. Load it with `php artisan seo:load-calendar`; the autopilot
 * writes the highest-ranked topic that no existing post covers.
 *
 * Left out on purpose, because a page already targets them:
 *   seo cost india             -> /guides/how-much-does-seo-cost-in-india/
 *   ppc vs seo                 -> /guides/seo-vs-ppc/
 *   meta ads vs google ads     -> /guides/google-ads-vs-meta-ads/
 *   what is technical seo      -> /guides/technical-seo-basics/
 *   google business profile optimization -> /guides/local-seo-guide/
 *   what is conversion rate optimization -> /guides/improve-website-conversion-rate/
 *   ai automation ideas small business   -> /guides/ai-automation-for-small-business/
 *   digital marketing agency delhi       -> /locations/delhi/
 *
 * Fields: [keyword, planned title, intent, call to action, secondary keywords]
 */
return [
    ['digital marketing agency cost india', 'How Much Does a Digital Marketing Agency Cost in India?', 'BOFU', 'Get Your Free Growth Plan', 'retainer pricing, packages'],
    ['website development cost india', 'Website Development Cost in India: 2026 Breakdown by Website Type', 'BOFU', 'Get a Website Development Quote', 'website design price'],
    ['google ads management cost india', 'Google Ads Management Cost in India: Fees, Budgets and What You Get', 'BOFU', 'Get Free Google Ads Audit', 'ppc agency fees'],
    ['seo agency vs freelancer', 'SEO Agency vs Freelancer: Which Is Right for Your Business?', 'BOFU', 'Get My Free SEO Audit', 'hire seo expert'],
    ['google ads agency vs diy', 'Google Ads Agency vs Doing It Yourself: The Real Trade-offs', 'BOFU', 'Get Free Google Ads Audit', 'manage google ads yourself'],
    ['how to choose an seo agency', 'How to Choose an SEO Agency: 12 Questions to Ask Before You Sign', 'BOFU', 'Get My Free SEO Audit', 'seo agency checklist'],
    ['ai automation cost', 'AI Automation Pricing: What Small Businesses Actually Pay', 'BOFU', 'Find What You Can Automate', 'chatbot development cost'],
    ['whatsapp business api pricing india', 'WhatsApp Business API Pricing in India Explained', 'BOFU', 'Find What You Can Automate', 'whatsapp chatbot cost'],
    ['shopify vs wordpress', 'Shopify vs WordPress for an Indian Business: Cost, SEO and Speed', 'BOFU', 'Get a Website Development Quote', 'ecommerce platform india'],
    ['local seo pricing', 'Local SEO Pricing: What a Delhi Business Should Budget', 'BOFU', 'Get Local Growth Plan', 'google business profile management cost'],
    ['white label seo india', 'White-Label SEO from India: How Agencies Abroad Outsource Safely', 'BOFU', 'Book a Strategy Call', 'outsource seo'],
    ['social media management packages india', 'Social Media Management Packages in India: What’s Included', 'BOFU', 'Get Your Free Growth Plan', 'smm pricing'],
    ['landing page design cost', 'Landing Page Design Cost and What Makes One Convert', 'BOFU', 'Get a Website Development Quote', 'landing page services'],
    ['automate lead follow up', 'How to Automate Lead Follow-Up Without Losing the Personal Touch', 'MOFU', 'Find What You Can Automate', 'lead nurturing automation'],
    ['website not getting leads', 'Why Your Website Gets Traffic but No Enquiries: 9 Fixes', 'MOFU', 'Get My Growth Audit', 'improve website conversions'],
    ['google ads mistakes', 'Google Ads Mistakes That Waste Budget for Small Businesses', 'MOFU', 'Get Free Google Ads Audit', 'ppc wasted spend'],
    ['crm automation small business', 'Best CRM Automation for Small Businesses in India', 'MOFU', 'Find What You Can Automate', 'crm workflows'],
    ['ai chatbot vs live chat', 'AI Chatbot vs Live Chat: Which Captures More Leads?', 'MOFU', 'Find What You Can Automate', 'website chatbot leads'],
    ['technical seo audit checklist', 'Technical SEO Audit Checklist for Growing Websites', 'MOFU', 'Get My Free SEO Audit', 'site audit'],
    ['shopify seo', 'Ecommerce SEO for Shopify Stores: A Practical Playbook', 'MOFU', 'Get My Free SEO Audit', 'ecommerce seo'],
    ['real estate lead generation india', 'How Real Estate Developers in India Generate Qualified Leads Online', 'MOFU', 'Get Your Free Growth Plan', 'property leads'],
    ['seo for saas', 'SEO for SaaS Startups: From First Page to Pipeline', 'MOFU', 'Get My Free SEO Audit', 'saas content marketing'],
    ['google ads for ecommerce', 'Google Ads for Ecommerce: Shopping, Performance Max and Search', 'MOFU', 'Get Free Google Ads Audit', 'performance max ecommerce'],
    ['healthcare digital marketing india', 'Digital Marketing for Clinics and Hospitals: What Works in India', 'MOFU', 'Get Your Free Growth Plan', 'clinic seo'],
    ['lead generation for local businesses', 'Lead Generation for Local Businesses: Channels Ranked by Cost', 'MOFU', 'Get Local Growth Plan', 'local leads'],
    ['b2b lead generation', 'How B2B Companies Build a Predictable Lead Pipeline', 'MOFU', 'Book a Strategy Call', 'b2b pipeline'],
    ['whatsapp marketing india', 'WhatsApp Marketing for Indian Businesses: Rules, Costs, Results', 'MOFU', 'Find What You Can Automate', 'whatsapp broadcast'],
    ['website speed conversion', 'Website Speed and Conversions: How Much Does a Second Cost?', 'MOFU', 'Get My Growth Audit', 'core web vitals'],
    ['marketing automation vs crm', 'Marketing Automation vs CRM: What Each Does and When You Need Both', 'MOFU', 'Find What You Can Automate', 'crm integration'],
    ['marketing roi by channel', 'How to Measure Revenue per Marketing Channel (Not Just Traffic)', 'MOFU', 'Book a Strategy Call', 'lead attribution'],
    ['outsource digital marketing india uk', 'Outsourcing Digital Marketing to India: A Guide for UK Businesses', 'MOFU', 'Book a Strategy Call', 'offshore agency'],
    ['offshore marketing agency australia', 'Working With an Indian Agency From Australia: Time Zones, Costs, Quality', 'MOFU', 'Book a Strategy Call', 'outsource seo australia'],
    ['digital marketing cost uae', 'Digital Marketing in the UAE: What Businesses Should Budget', 'MOFU', 'Book a Strategy Call', 'dubai agency pricing'],
    ['local seo ranking factors', 'Local SEO Ranking Factors for 2026', 'TOFU', 'Get Local Growth Plan', 'map pack'],
    ['ai lead scoring', 'How AI Lead Scoring Works', 'TOFU', 'Find What You Can Automate', 'lead qualification'],
    ['google ads quality score', 'Google Ads Quality Score Explained', 'TOFU', 'Get Free Google Ads Audit', 'ad rank'],
    ['website trust signals', 'What Makes a Website Trustworthy to First-Time Visitors', 'TOFU', 'Get My Growth Audit', 'credibility'],
    ['email marketing benchmarks india', 'Email Marketing Benchmarks for Indian Businesses', 'TOFU', 'Get Your Free Growth Plan', 'open rates'],
    ['ai search visibility', 'How Search Engines and AI Assistants Choose Which Businesses to Recommend', 'TOFU', 'Get My Free SEO Audit', 'chatgpt recommendations'],
    ['instagram reels local business', 'Instagram Reels for Local Businesses: A 30-Day Plan', 'TOFU', 'Get Your Free Growth Plan', 'reels strategy'],
    ['ga4 lead tracking', 'Setting Up GA4 Conversion Tracking for Leads', 'TOFU', 'Book a Strategy Call', 'ga4 key events'],
    ['lead funnel metrics', 'The Lead-to-Customer Funnel: Metrics Every Owner Should Track', 'TOFU', 'Book a Strategy Call', 'sales funnel kpis'],
];
