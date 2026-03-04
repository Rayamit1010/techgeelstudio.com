<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BlogController;
use App\Http\Controllers\Api\ChatbotController;
use App\Http\Controllers\Api\EmailAutomationController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\PageContentController;
use App\Http\Controllers\Api\PortfolioController;
use App\Http\Controllers\Api\SeoController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\UploadController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\WhatsappController;
use Illuminate\Support\Facades\Route;

// =============================================
// PUBLIC ROUTES (no auth required)
// =============================================

// Health check
Route::get('/ping', fn() => response()->json(['status' => 'ok', 'timestamp' => now()->toISOString()]));

// Auth
Route::post('/auth/login', [AuthController::class, 'login']);

// Public content
Route::get('/pages/{slug}',       [PageContentController::class, 'show']);
Route::get('/blogs',              [BlogController::class, 'index']);
Route::get('/blogs/featured',     [BlogController::class, 'featured']);
Route::get('/blogs/categories',   [BlogController::class, 'categories']);
Route::get('/blogs/{slug}',       [BlogController::class, 'show']);
Route::get('/portfolio',          [PortfolioController::class, 'index']);
Route::get('/portfolio/{slug}',   [PortfolioController::class, 'show']);

// Contact form lead submission
Route::post('/leads', [LeadController::class, 'store']);

// Chatbot
Route::post('/chatbot/message', [ChatbotController::class, 'message']);

// WhatsApp webhook (public — verified by token)
Route::get('/whatsapp/webhook',  [WhatsappController::class, 'verify']);
Route::post('/whatsapp/webhook', [WhatsappController::class, 'webhook']);

// =============================================
// PROTECTED ROUTES (Sanctum token required)
// =============================================

Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me',      [AuthController::class, 'me']);
    Route::put('/auth/me',      [AuthController::class, 'updateProfile']);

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
        Route::get('/export',    [LeadController::class, 'export']);
        Route::get('/',          [LeadController::class, 'index']);
        Route::put('/{lead}',    [LeadController::class, 'update']);
        Route::delete('/{lead}', [LeadController::class, 'destroy']);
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
        Route::get('/strategy',           [SeoController::class, 'getStrategy']);
        Route::post('/strategy/generate', [SeoController::class, 'generateStrategy']);
        Route::post('/content-plan',      [SeoController::class, 'generateContentPlan']);
        Route::post('/auto-publish',      [SeoController::class, 'autoPublish']);
        Route::get('/on-page',            [SeoController::class, 'getOnPageAnalysis']);
        Route::get('/audit',              [SeoController::class, 'getAudit']);
        Route::get('/alerts',             [SeoController::class, 'getAlerts']);
    });

    // Dashboard — Analytics
    Route::prefix('dashboard/analytics')->group(function () {
        Route::get('/overview', [AnalyticsController::class, 'overview']);
        Route::get('/leads',    [AnalyticsController::class, 'leadAnalytics']);
        Route::get('/content',  [AnalyticsController::class, 'contentAnalytics']);
        Route::get('/chatbot',  [AnalyticsController::class, 'chatbotAnalytics']);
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
    });

    // Dashboard — Email Automation
    Route::prefix('dashboard/email')->group(function () {
        Route::get('/stats',           [EmailAutomationController::class, 'stats']);
        Route::post('/welcome',        [EmailAutomationController::class, 'sendWelcome']);
        Route::get('/',                [EmailAutomationController::class, 'index']);
        Route::post('/',               [EmailAutomationController::class, 'store']);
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

    // Dashboard — Settings
    Route::get('/dashboard/settings/ai',       [SeoController::class,     'getAiSettings']);
    Route::put('/dashboard/settings/ai',       [SeoController::class,     'updateAiSettings']);
    Route::get('/dashboard/settings/api-keys', [SettingsController::class, 'getApiKeys']);
    Route::put('/dashboard/settings/api-keys', [SettingsController::class, 'updateApiKeys']);

    // Dashboard — File Upload
    Route::post('/dashboard/upload', [UploadController::class, 'store']);
});
