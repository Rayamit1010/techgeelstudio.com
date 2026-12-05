<?php

use App\Http\Controllers\Api\AuditController;
use App\Http\Controllers\Api\KpiExportController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\GoogleReviewsController;
use App\Http\Controllers\Api\ClientAuthController;
use App\Http\Controllers\Api\ClientAdminController;
use App\Http\Controllers\Api\ClientDocumentController;
use App\Http\Controllers\Api\ClientPortalController;
use App\Http\Controllers\Api\BlogController;
use App\Http\Controllers\Api\TwoFactorController;
use App\Http\Controllers\Api\ChatbotController;
use App\Http\Controllers\Api\TrackController;
use App\Http\Controllers\Api\TestimonialController;
use App\Http\Controllers\Api\EmailAutomationController;
use App\Http\Controllers\Api\EmailTrackController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\NewsletterController;
use App\Http\Controllers\Api\PageContentController;
use App\Http\Controllers\Api\PortfolioController;
use App\Http\Controllers\Api\SeoController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\UploadController;
use App\Http\Controllers\Api\FaqController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\AgentController;
use App\Http\Controllers\Api\WhatsappController;
use App\Http\Controllers\Api\GoogleOAuthController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\CreativeStudioController;
use App\Http\Controllers\Api\MetaAccountController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

// =============================================
// PUBLIC ROUTES (no auth required)
// =============================================

// Health check — minimal response only (avoids leaking internal state to attackers)
// Both /ping and /health are supported so the frontend can use either
Route::get('/ping', function () {
    try {
        DB::connection()->getPdo();
        return response()->json(['status' => 'ok']);
    } catch (\Exception $e) {
        return response()->json(['status' => 'error'], 503);
    }
});
Route::get('/health', function () {
    try {
        DB::connection()->getPdo();
        return response()->json(['status' => 'ok', 'db' => 'connected']);
    } catch (\Exception $e) {
        return response()->json(['status' => 'error', 'db' => 'disconnected'], 503);
    }
});

Route::get('/health/scheduled-agents', \App\Http\Controllers\Api\ScheduledAgentHealthController::class)->middleware('throttle:20,1');

// Auth — rate-limited to 5 attempts/minute per IP
Route::post('/auth/login',          [AuthController::class, 'login'])->middleware('throttle:5,1');
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:3,1');
Route::post('/auth/reset-password',  [AuthController::class, 'resetPassword'])->middleware('throttle:5,1');

// 2FA challenge — public but rate-limited (only reachable after a successful password check)
Route::post('/auth/2fa/challenge', [AuthController::class, 'verify2fa'])->middleware('throttle:10,1');

// Public content
Route::get('/faq',                [FaqController::class, 'index']);
Route::get('/pages/{slug}',       [PageContentController::class, 'show']);
Route::get('/blogs',              [BlogController::class, 'index']);
Route::get('/blogs/featured',     [BlogController::class, 'featured']);
Route::get('/blogs/categories',   [BlogController::class, 'categories']);
Route::get('/blogs/{slug}',       [BlogController::class, 'show']);
Route::get('/portfolio',          [PortfolioController::class, 'index']);
Route::get('/portfolio/{slug}',   [PortfolioController::class, 'show']);
// Live Google reviews (server-side cached 6h; returns configured:false until
// GOOGLE_PLACES_API_KEY + GOOGLE_PLACE_ID are set).
Route::get('/google-reviews',     [GoogleReviewsController::class, 'index']);

// Aggregated lead KPIs (no personal data) for Looker Studio; 404 until
// KPI_EXPORT_TOKEN is set.
Route::get('/reports/kpi.csv',    KpiExportController::class)->middleware('throttle:30,1');

// Contact form lead submission — rate-limited to 10/minute per IP
Route::post('/leads', [LeadController::class, 'store'])->middleware('throttle:10,1');
Route::post('/leads/{lead}/details', [LeadController::class, 'details'])->middleware('throttle:10,1');

// Newsletter — public opt-in (throttled) + one-click HMAC-token unsubscribe
Route::post('/subscribe',   [NewsletterController::class, 'subscribe'])->middleware('throttle:10,1');
Route::get('/unsubscribe',  [NewsletterController::class, 'unsubscribe'])->middleware('throttle:30,1');

// AI Website Audit — public on-demand on-page audit (SSRF-guarded, tightly throttled)
Route::post('/audit', [AuditController::class, 'analyze'])->middleware('throttle:6,1');

// ── Client Portal ─────────────────────────────────────────────────────────────
// Public login (throttled); everything else requires a client token + the
// EnsureClient gate (an admin token can never reach these routes).
Route::post('/client/login', [ClientAuthController::class, 'login'])->middleware('throttle:10,1');
Route::middleware(['auth:sanctum', \App\Http\Middleware\EnsureClient::class])->prefix('client')->group(function () {
    Route::get('/me',            [ClientAuthController::class, 'me']);
    Route::post('/logout',       [ClientAuthController::class, 'logout']);
    Route::get('/overview',      [ClientPortalController::class, 'overview']);
    Route::get('/invoices',      [ClientPortalController::class, 'invoices']);
    Route::get('/invoices/{id}', [ClientPortalController::class, 'invoice'])->where('id', '[0-9]+');
    Route::get('/documents',              [ClientDocumentController::class, 'clientIndex']);
    Route::get('/documents/{id}/download',[ClientDocumentController::class, 'clientDownload'])->where('id', '[0-9]+');
});

// Email campaign open/click tracking — public (hit from recipients' inboxes)
Route::get('/email/track/open/{id}', [EmailTrackController::class, 'open'])->where('id', '[0-9]+')->middleware('throttle:240,1');
Route::get('/email/track/click',     [EmailTrackController::class, 'click'])->middleware('throttle:240,1');

// Chatbot — rate-limited to 10/minute per IP
Route::post('/chatbot/message', [ChatbotController::class, 'message'])->middleware('throttle:10,1');

// First-party pageview beacon. Throttled generously because it fires on every
// page view, not per form submit; it only ever increments an aggregate counter.
Route::post('/track', [TrackController::class, 'store'])->middleware('throttle:120,1');

// Testimonials — public read. is_illustrative always travels with the payload
// so an invented quote can never be rendered as a real endorsement.
Route::get('/testimonials', [TestimonialController::class, 'index']);

// WhatsApp webhook (public — verified by token)
Route::get('/whatsapp/webhook',  [WhatsappController::class, 'verify']);
Route::post('/whatsapp/webhook', [WhatsappController::class, 'webhook']);

// Google Search Console OAuth callback (public — Google redirects here after user authorization)
Route::get('/gsc/callback', [GoogleOAuthController::class, 'callback']);

// GA4 OAuth callback (public — Google redirects here after user authorization)
Route::get('/dashboard/analytics/ga4/callback', [AnalyticsController::class, 'ga4Callback']);

// Payments — one-time (Razorpay for INR, Stripe otherwise). Order creation and
// Razorpay verify are rate-limited; webhooks are public but signature-verified
// inside the controller.
Route::post('/payments/create-order',     [PaymentController::class, 'createOrder'])->middleware('throttle:10,1');
Route::post('/payments/verify',           [PaymentController::class, 'verifyRazorpay'])->middleware('throttle:20,1');
Route::get('/payments/{payment}/status',  [PaymentController::class, 'status'])->middleware('throttle:60,1');
Route::post('/payments/webhook/razorpay', [PaymentController::class, 'razorpayWebhook']);
Route::post('/payments/webhook/stripe',   [PaymentController::class, 'stripeWebhook']);

// =============================================
// PROTECTED ROUTES (Sanctum token required)
// =============================================

Route::middleware(['auth:sanctum', \App\Http\Middleware\EnsureAdmin::class, \App\Http\Middleware\AuditDashboardActions::class])->group(function () {

    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me',      [AuthController::class, 'me']);
    Route::put('/auth/me',      [AuthController::class, 'updateProfile'])->middleware('throttle:10,1');

    // Read-only, secret-free integration readiness report for the admin
    // dashboard. Network probes are opt-in because PageSpeed and Google OAuth
    // calls consume quota and should never run on every dashboard refresh.
    Route::get('/dashboard/integrations/health', function (\Illuminate\Http\Request $request) {
        return response()->json(app(\App\Services\IntegrationHealthService::class)
            ->report($request->boolean('probe')));
    })->middleware('throttle:30,1');

    // Phase 1 mailbox inventory. Credentials are encrypted at rest and never
    // returned. Message contents arrive only after a provider adapter is live.
    Route::prefix('dashboard/mail/accounts')->group(function () {
        Route::get('/',             [\App\Http\Controllers\Api\MailAccountController::class, 'index']);
        Route::post('/',            [\App\Http\Controllers\Api\MailAccountController::class, 'store']);
        Route::post('/test-all',    [\App\Http\Controllers\Api\MailController::class, 'testAll']);
        Route::get('/{account}',    [\App\Http\Controllers\Api\MailAccountController::class, 'show']);
        Route::put('/{account}',    [\App\Http\Controllers\Api\MailAccountController::class, 'update']);
        Route::delete('/{account}', [\App\Http\Controllers\Api\MailAccountController::class, 'destroy']);
        Route::post('/{account}/test', [\App\Http\Controllers\Api\MailController::class, 'test']);
        Route::get('/{account}/folders', [\App\Http\Controllers\Api\MailController::class, 'folders']);
        Route::get('/{account}/messages', [\App\Http\Controllers\Api\MailController::class, 'index']);
        Route::get('/{account}/messages/{uid}', [\App\Http\Controllers\Api\MailController::class, 'show']);
        Route::post('/{account}/messages/{uid}/triage', [\App\Http\Controllers\Api\MailController::class, 'triage']);
        Route::post('/{account}/messages/{uid}/reply-draft', [\App\Http\Controllers\Api\MailController::class, 'replyDraft']);
        Route::patch('/{account}/messages/{uid}/flags', [\App\Http\Controllers\Api\MailController::class, 'flags']);
        Route::post('/{account}/messages/{uid}/move', [\App\Http\Controllers\Api\MailController::class, 'move']);
        Route::delete('/{account}/messages/{uid}', [\App\Http\Controllers\Api\MailController::class, 'destroy']);
        Route::post('/{account}/send', [\App\Http\Controllers\Api\MailController::class, 'send']);
        Route::get('/{account}/rules', [\App\Http\Controllers\Api\MailRuleController::class, 'index']);
        Route::post('/{account}/rules', [\App\Http\Controllers\Api\MailRuleController::class, 'store']);
        Route::put('/{account}/rules/{rule}', [\App\Http\Controllers\Api\MailRuleController::class, 'update']);
        Route::delete('/{account}/rules/{rule}', [\App\Http\Controllers\Api\MailRuleController::class, 'destroy']);
        Route::post('/{account}/rules/{rule}/run', [\App\Http\Controllers\Api\MailRuleController::class, 'run']);
    });
    Route::post('/dashboard/mail/reply-drafts/{draft}/learn', [\App\Http\Controllers\Api\MailController::class, 'learnReply']);
    Route::get('/dashboard/mail/reply-learning', [\App\Http\Controllers\Api\MailController::class, 'learningProfile']);
    Route::post('/dashboard/mail/reply-learning/reset', [\App\Http\Controllers\Api\MailController::class, 'resetLearning']);

    // 2FA management (requires existing Sanctum token)
    Route::get('/auth/2fa/setup',                              [TwoFactorController::class, 'setup']);
    Route::post('/auth/2fa/enable',                            [TwoFactorController::class, 'enable']);
    Route::post('/auth/2fa/disable',                           [TwoFactorController::class, 'disable']);
    Route::get('/auth/2fa/recovery-codes',                     [TwoFactorController::class, 'recoveryCodes']);
    Route::post('/auth/2fa/recovery-codes/regenerate',         [TwoFactorController::class, 'regenerateRecoveryCodes']);

    // Dashboard — Payments
    Route::get('/dashboard/payments', [PaymentController::class, 'index']);

    // Dashboard — Page Content
    Route::prefix('dashboard/pages')->group(function () {
        Route::get('/',     [PageContentController::class, 'index']);
        Route::get('/{id}', [PageContentController::class, 'dashboardShow']);
        Route::put('/{id}', [PageContentController::class, 'update']);
    });

    // Dashboard — Blogs
    Route::prefix('dashboard/blogs')->group(function () {
        Route::get('/',                [BlogController::class, 'dashboardIndex']);
        Route::post('/',               [BlogController::class, 'store']);
        Route::post('/generate',       [BlogController::class, 'aiGenerate']);
        Route::get('/{blog}',          [BlogController::class, 'dashboardShow']);
        Route::put('/{blog}',          [BlogController::class, 'update']);
        Route::delete('/{blog}',       [BlogController::class, 'destroy']);
        Route::post('/{blog}/publish',        [BlogController::class, 'publish']);
        Route::post('/{blog}/schedule',       [BlogController::class, 'schedule']);
        Route::post('/{blog}/generate-image', [BlogController::class, 'generateImage']);
    });

    // Dashboard — Portfolio
    Route::prefix('dashboard/portfolio')->group(function () {
        Route::get('/',               [PortfolioController::class, 'dashboardIndex']);
        Route::post('/',              [PortfolioController::class, 'store']);
        Route::put('/{portfolio}',    [PortfolioController::class, 'update']);
        Route::delete('/{portfolio}', [PortfolioController::class, 'destroy']);
        Route::post('/reorder',       [PortfolioController::class, 'reorder']);
    });

    // Dashboard — Leads & CRM
    Route::prefix('dashboard/leads')->group(function () {
        Route::get('/csv-import', [\App\Http\Controllers\Api\CrmCsvImportController::class, 'index']);
        Route::post('/csv-import/preview', [\App\Http\Controllers\Api\CrmCsvImportController::class, 'preview'])->middleware('throttle:8,1');
        Route::post('/csv-import/commit', [\App\Http\Controllers\Api\CrmCsvImportController::class, 'commit'])->middleware('throttle:4,1');
        // Specific routes BEFORE the /{lead} wildcard so they don't get swallowed
        Route::get('/export',    [LeadController::class, 'export']);
        Route::get('/stats',     [LeadController::class, 'stats']);
        Route::get('/meta-pilot', [LeadController::class, 'metaPilot']);
        Route::get('/',          [LeadController::class, 'index']);
        Route::get('/{lead}',    [LeadController::class, 'show']);
        Route::put('/{lead}',    [LeadController::class, 'update']);
        Route::delete('/{lead}', [LeadController::class, 'destroy']);
    });

    // Dashboard — Client-portal accounts (admin provisioning)
    Route::prefix('dashboard/clients')->group(function () {
        Route::get('/',           [ClientAdminController::class, 'index']);
        Route::post('/',          [ClientAdminController::class, 'store']);
        Route::put('/{client}',   [ClientAdminController::class, 'update']);
        Route::delete('/{client}',[ClientAdminController::class, 'destroy']);
        // Documents shared with a client
        Route::get('/{client}/documents',              [ClientDocumentController::class, 'adminIndex']);
        Route::post('/{client}/documents',             [ClientDocumentController::class, 'adminStore']);
        Route::delete('/{client}/documents/{document}',[ClientDocumentController::class, 'adminDestroy']);
    });

    // Dashboard — Newsletter subscribers
    Route::prefix('dashboard/subscribers')->group(function () {
        Route::get('/export',             [NewsletterController::class, 'export']);
        Route::get('/stats',              [NewsletterController::class, 'dashboardStats']);
        Route::get('/',                   [NewsletterController::class, 'dashboardIndex']);
        Route::post('/{lead}/unsubscribe', [NewsletterController::class, 'adminUnsubscribe']);
    });
    // Lead scoring
    Route::post('/dashboard/leads/{lead}/score', function (\App\Models\Lead $lead) {
        $scorer = app(\App\Services\LeadScoringService::class);
        return response()->json($scorer->scoreAndSave($lead));
    });
    Route::post('/dashboard/leads/rescore-all', function () {
        $scorer = app(\App\Services\LeadScoringService::class);
        $count  = $scorer->rescoreAll();
        return response()->json(['message' => "Rescored {$count} leads"]);
    });

    // Dashboard — Chatbot
    Route::prefix('dashboard/chatbot')->group(function () {
        Route::get('/conversations',      [ChatbotController::class, 'conversations']);
        Route::get('/conversations/{id}', [ChatbotController::class, 'show']);
    });

    // Dashboard — SEO Autopilot
    Route::prefix('dashboard/seo')->group(function () {
        Route::get('/keywords',           [SeoController::class, 'getKeywords']);
        Route::post('/keywords',          [SeoController::class, 'addKeyword']);
        Route::delete('/keywords/{id}',   [SeoController::class, 'deleteKeyword']);
        Route::post('/keywords/research', [SeoController::class, 'keywordResearch']);
        Route::get('/rankings',           [SeoController::class, 'getRankings']);
        Route::get('/quick-wins',         [SeoController::class, 'getQuickWins']);
        Route::get('/strategy',           [SeoController::class, 'getStrategy']);
        Route::post('/strategy/generate', [SeoController::class, 'generateStrategy']);
        Route::post('/strategy/approve',  [SeoController::class, 'approveStrategy']);
        Route::post('/content-plan',      [SeoController::class, 'generateContentPlan']);
        Route::get('/content-queue',      [SeoController::class, 'getContentQueue']);
        Route::post('/auto-publish',      [SeoController::class, 'autoPublish']);
        Route::get('/on-page',            [SeoController::class, 'getOnPageAnalysis']);
        Route::get('/pagespeed',          [SeoController::class, 'getPagespeed']);
        Route::get('/audit',              [SeoController::class, 'getAudit']);
        Route::get('/alerts',             [SeoController::class, 'getAlerts']);
        Route::post('/alerts/{id}/resolve', [SeoController::class, 'resolveAlert']);
        // SEO Agent — 15-step workflow
        Route::post('/analyze-website',     [SeoController::class, 'analyzeWebsite']);
        Route::post('/market-keywords',     [SeoController::class, 'marketKeywordResearch']);
        Route::post('/keyword-clusters',    [SeoController::class, 'generateKeywordClusters']);
        Route::post('/competitor-analysis', [SeoController::class, 'competitorAnalysis']);
        Route::post('/local-seo',           [SeoController::class, 'generateLocalSeoStrategy']);
        Route::post('/offpage-strategy',    [SeoController::class, 'generateOffPageStrategy']);
        Route::post('/growth-roadmap',      [SeoController::class, 'generateGrowthRoadmap']);
        // Autopilot
        Route::post('/autopilot/run',       [SeoController::class, 'autopilotRun']);
        Route::get('/autopilot/status',     [SeoController::class, 'autopilotStatus']);
        Route::put('/autopilot/config',     [SeoController::class, 'updateAutopilotConfig']);
        Route::get('/autopilot/logs',       [SeoController::class, 'autopilotLogs']);
        // Auto-Fix Engine
        Route::get('/health',               [SeoController::class, 'getSeoHealth']);
        Route::get('/fixes',                [SeoController::class, 'getSeoFixes']);
        Route::post('/fix/run',             [SeoController::class, 'runOnPageFix']);
        Route::post('/technical/run',       [SeoController::class, 'runTechnicalAudit']);
        Route::get('/technical/issues',     [SeoController::class, 'getTechnicalIssues']);
        Route::post('/fixes/{id}/dismiss',  [SeoController::class, 'dismissFix']);
        Route::post('/technical/issues/{id}/resolve', [SeoController::class, 'resolveTechnicalAlert']);
    });

    // Dashboard — Social Media AI Manager
    Route::prefix('dashboard/social')->group(function () {
        // AI generation (rate-limited to prevent runaway AI bills)
        Route::post('/generate',                       [\App\Http\Controllers\Api\SocialMediaController::class, 'generate'])->middleware('throttle:10,1');
        Route::get('/trends',                          [\App\Http\Controllers\Api\SocialMediaController::class, 'trends'])->middleware('throttle:20,1');
        Route::post('/reply',                          [\App\Http\Controllers\Api\SocialMediaController::class, 'reply'])->middleware('throttle:20,1');
        // Stats overview
        Route::get('/stats',                           [\App\Http\Controllers\Api\SocialMediaController::class, 'stats']);
        // CRUD on saved posts
        Route::get('/posts',                           [\App\Http\Controllers\Api\SocialMediaController::class, 'index']);
        Route::get('/posts/{post}',                    [\App\Http\Controllers\Api\SocialMediaController::class, 'show']);
        Route::put('/posts/{post}',                    [\App\Http\Controllers\Api\SocialMediaController::class, 'update']);
        Route::delete('/posts/{post}',                 [\App\Http\Controllers\Api\SocialMediaController::class, 'destroy']);
        Route::post('/posts/{post}/schedule',          [\App\Http\Controllers\Api\SocialMediaController::class, 'schedule']);
        Route::post('/posts/{post}/mark-posted',       [\App\Http\Controllers\Api\SocialMediaController::class, 'markPosted']);
        Route::patch('/posts/{post}/engagement',       [\App\Http\Controllers\Api\SocialMediaController::class, 'updateEngagement']);
    });

    Route::prefix('dashboard/creative')->group(function () {
        Route::get('/campaigns', [CreativeStudioController::class, 'campaigns']);
        Route::post('/campaigns', [CreativeStudioController::class, 'createCampaign']);
        Route::get('/projects', [CreativeStudioController::class, 'projects']);
        Route::post('/projects', [CreativeStudioController::class, 'createProject']);
        Route::put('/projects/{project}/timeline', [CreativeStudioController::class, 'replaceTimeline']);
        Route::post('/projects/{project}/quality', [CreativeStudioController::class, 'quality']);
        Route::post('/projects/{project}/approval', [CreativeStudioController::class, 'approve']);
        Route::post('/projects/{project}/render', [CreativeStudioController::class, 'queueRender']);
        Route::post('/renders/{render}/cancel', [CreativeStudioController::class, 'cancelRender']);
        Route::get('/providers', [CreativeStudioController::class, 'providers']);
        Route::put('/providers/{provider}', [CreativeStudioController::class, 'updateProvider']);
        Route::post('/metrics', [CreativeStudioController::class, 'recordMetrics']);
        Route::get('/analytics', [CreativeStudioController::class, 'analytics']);
        Route::get('/brands', [CreativeStudioController::class, 'brands']);
        Route::post('/brands', [CreativeStudioController::class, 'createBrand']);
        Route::post('/brands/{brand}/activate', [CreativeStudioController::class, 'activateBrand']);
        Route::get('/assets', [CreativeStudioController::class, 'assets']);
        Route::post('/assets', [CreativeStudioController::class, 'uploadAsset']);
        Route::post('/assets/{asset}/approve', [CreativeStudioController::class, 'approveAsset']);
        Route::post('/assets/{asset}/analyze-reference', [CreativeStudioController::class, 'analyzeReference']);
        Route::get('/meta-accounts', [MetaAccountController::class, 'index']);
        Route::get('/meta-accounts/setup-status', [MetaAccountController::class, 'setupStatus']);
        Route::post('/meta-accounts', [MetaAccountController::class, 'connect']);
        Route::post('/meta-accounts/import-legacy', [MetaAccountController::class, 'importLegacy']);
        Route::post('/meta-accounts/{account}/sync', [MetaAccountController::class, 'sync']);
        Route::delete('/meta-accounts/{account}', [MetaAccountController::class, 'disconnect']);
    });

    // Dashboard — Analytics
    // Dashboard — Testimonials CRUD
    Route::prefix('dashboard/testimonials')->group(function () {
        Route::get('/',            [TestimonialController::class, 'adminIndex']);
        Route::post('/',           [TestimonialController::class, 'store']);
        Route::put('/{testimonial}',    [TestimonialController::class, 'update']);
        Route::delete('/{testimonial}', [TestimonialController::class, 'destroy']);
    });

    Route::prefix('dashboard/analytics')->group(function () {
        // First-party traffic, so "did anyone visit last week" is answerable
        // without a Google login. See TrackController.
        Route::get('/traffic',    [TrackController::class, 'summary']);
        Route::get('/overview',   [AnalyticsController::class, 'overview']);
        Route::get('/leads',      [AnalyticsController::class, 'leadAnalytics']);
        Route::get('/content',    [AnalyticsController::class, 'contentAnalytics']);
        Route::get('/chatbot',    [AnalyticsController::class, 'chatbotAnalytics']);
        Route::get('/gsc',              [AnalyticsController::class, 'gscData']);
        Route::get('/top-pages',        [AnalyticsController::class, 'topPages']);
        Route::get('/ga4',              [AnalyticsController::class, 'ga4Data']);
        Route::get('/pagespeed-summary',[AnalyticsController::class, 'pageSpeedSummary']);
        Route::get('/ga4/auth-url',     [AnalyticsController::class, 'ga4AuthUrl']);
    });

    // Google Search Console OAuth management (auth required)
    Route::prefix('dashboard/gsc')->group(function () {
        Route::get('/auth-url',    [GoogleOAuthController::class, 'getAuthUrl']);
        Route::get('/status',      [GoogleOAuthController::class, 'status']);
        Route::delete('/disconnect', [GoogleOAuthController::class, 'disconnect']);

        // Full GSC data dashboard endpoints
        Route::get('/overview',      [\App\Http\Controllers\Api\GscController::class, 'overview']);
        Route::get('/performance',   [\App\Http\Controllers\Api\GscController::class, 'performance']);
        Route::get('/url-inspect',   [\App\Http\Controllers\Api\GscController::class, 'inspectUrl']);
        Route::get('/sitemaps',      [\App\Http\Controllers\Api\GscController::class, 'sitemaps']);
        Route::get('/coverage',      [\App\Http\Controllers\Api\GscController::class, 'coverage']);
    });

    // Dashboard — Invoices
    Route::prefix('dashboard/invoices')->group(function () {
        Route::get('/stats',              [InvoiceController::class, 'stats']);
        Route::get('/',                   [InvoiceController::class, 'index']);
        Route::post('/',                  [InvoiceController::class, 'store']);
        Route::get('/{invoice}',          [InvoiceController::class, 'show']);
        Route::put('/{invoice}',          [InvoiceController::class, 'update']);
        Route::delete('/{invoice}',       [InvoiceController::class, 'destroy']);
        Route::post('/{invoice}/send',    [InvoiceController::class, 'send']);
        Route::get('/{invoice}/pdf',      [InvoiceController::class, 'downloadPdf']);
    });

    // Dashboard — Email Automation
    Route::prefix('dashboard/email')->group(function () {
        Route::get('/stats',           [EmailAutomationController::class, 'stats']);
        Route::post('/welcome',        [EmailAutomationController::class, 'sendWelcome']);
        Route::get('/',                [EmailAutomationController::class, 'index']);
        Route::post('/',               [EmailAutomationController::class, 'store']);
        Route::get('/{campaign}/report', [EmailAutomationController::class, 'report']);
        Route::get('/{campaign}',      [EmailAutomationController::class, 'show']);
        Route::put('/{campaign}',      [EmailAutomationController::class, 'update']);
        Route::delete('/{campaign}',   [EmailAutomationController::class, 'destroy']);
        Route::post('/{campaign}/send',[EmailAutomationController::class, 'dispatch']);
    });

    // Dashboard — WhatsApp
    Route::prefix('dashboard/whatsapp')->group(function () {
        Route::get('/status', [WhatsappController::class, 'status']);
        Route::post('/send',  [WhatsappController::class, 'send']);
    });

    // Settings/general — exists under auth so unauthenticated callers receive 401
    Route::get('/settings/general', function () {
        return response()->json(['error' => 'Not Found'], 404);
    });

    // Dashboard — Settings
    Route::get('/dashboard/settings/ai',       [SeoController::class,     'getAiSettings']);
    Route::put('/dashboard/settings/ai',       [SeoController::class,     'updateAiSettings']);
    Route::get('/dashboard/settings/api-keys',              [SettingsController::class, 'getApiKeys']);
    Route::put('/dashboard/settings/api-keys',              [SettingsController::class, 'updateApiKeys']);
    Route::delete('/dashboard/settings/api-keys/{key}',     [SettingsController::class, 'deleteApiKey']);
    Route::get('/dashboard/settings/api-keys/allowed',      [SettingsController::class, 'listAllowedKeys']);

    // Dashboard — File Upload
    Route::post('/dashboard/upload', [UploadController::class, 'store']);

    // Dashboard — Autonomous Agents
    Route::prefix('dashboard/agents')->group(function () {
        Route::get('/',                                       [AgentController::class, 'index']);
        Route::get('/logs/all',                               [AgentController::class, 'allLogs']);
        // Social drafts (specific routes before /{key} wildcard)
        Route::get('/social-drafts',                          [AgentController::class, 'socialDrafts']);
        Route::post('/social-drafts/{blog}/approve',          [AgentController::class, 'approveSocialDraft']);
        Route::delete('/social-drafts/{blog}',                [AgentController::class, 'dismissSocialDraft']);
        // Per-agent CRUD
        Route::get('/{key}',                                  [AgentController::class, 'show']);
        Route::patch('/{key}/toggle',                         [AgentController::class, 'toggle']);
        Route::put('/{key}/config',                           [AgentController::class, 'updateConfig']);
        Route::post('/{key}/run',                             [AgentController::class, 'run']);
        Route::get('/{key}/logs',                             [AgentController::class, 'logs']);
        Route::delete('/{key}/logs',                          [AgentController::class, 'clearLogs']);
    });

    // Dashboard — Automation control panel (approvals, AI spend, fleet health)
    Route::prefix('dashboard/automation')->group(function () {
        Route::get('/',                                [\App\Http\Controllers\Api\AutomationController::class, 'overview']);
        Route::post('/drafts',                         [\App\Http\Controllers\Api\AutomationController::class, 'createDraft']);
        Route::patch('/drafts/{draft}',                [\App\Http\Controllers\Api\AutomationController::class, 'updateDraft']);
        Route::post('/drafts/{draft}/send',            [\App\Http\Controllers\Api\AutomationController::class, 'sendDraft']);
        Route::post('/drafts/{draft}/discard',         [\App\Http\Controllers\Api\AutomationController::class, 'discardDraft']);
        Route::delete('/drafts/{draft}',               [\App\Http\Controllers\Api\AutomationController::class, 'deleteDraft']);
        Route::post('/tasks/{task}/{action}',          [\App\Http\Controllers\Api\AutomationController::class, 'decideTask'])
            ->whereIn('action', ['approve', 'resolve', 'dismiss']);
    });

    // Dashboard — Proposals
    Route::prefix('dashboard/proposals')->group(function () {
        Route::get('/',               [\App\Http\Controllers\Api\ProposalController::class, 'index']);
        Route::post('/',              [\App\Http\Controllers\Api\ProposalController::class, 'store']);
        Route::get('/{proposal}',     [\App\Http\Controllers\Api\ProposalController::class, 'show']);
        Route::put('/{proposal}',     [\App\Http\Controllers\Api\ProposalController::class, 'update']);
        Route::delete('/{proposal}',  [\App\Http\Controllers\Api\ProposalController::class, 'destroy']);
    });

    // Dashboard — Tasks
    Route::prefix('dashboard/tasks')->group(function () {
        Route::get('/',           [\App\Http\Controllers\Api\TaskController::class, 'index']);
        Route::post('/',          [\App\Http\Controllers\Api\TaskController::class, 'store']);
        Route::get('/{task}',     [\App\Http\Controllers\Api\TaskController::class, 'show']);
        Route::put('/{task}',     [\App\Http\Controllers\Api\TaskController::class, 'update']);
        Route::delete('/{task}',  [\App\Http\Controllers\Api\TaskController::class, 'destroy']);
    });

    // Dashboard — Audit Logs (read-only)
    Route::get('/dashboard/audit-logs', function (\Illuminate\Http\Request $request) {
        $query = \App\Models\AuditLog::with('user:id,name,email')
            ->latest()
            ->when($request->module,  fn($q, $m)  => $q->where('module', $m))
            ->when($request->action,  fn($q, $a)  => $q->where('action', $a))
            ->when($request->user_id, fn($q, $uid) => $q->where('user_id', $uid));

        $limit = min((int) $request->get('limit', 50), 200);
        return response()->json($query->paginate($limit));
    });
});

// Catch-all — any undefined API route returns 404 JSON (prevents leaking route existence)
Route::fallback(function () {
    return response()->json(['error' => 'Not Found'], 404);
});
