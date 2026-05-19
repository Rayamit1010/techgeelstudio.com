<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->index(['source_type', 'created_at'], 'leads_source_type_created_at_idx');
            $table->index('email', 'leads_email_idx');
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->index(['status', 'created_at'], 'invoices_status_created_at_idx');
            $table->index(['status', 'due_date'], 'invoices_status_due_date_idx');
            $table->index('client_email', 'invoices_client_email_idx');
            $table->index('lead_id', 'invoices_lead_id_idx');
        });

        Schema::table('blogs', function (Blueprint $table) {
            $table->index(['category_id', 'status', 'published_at'], 'blogs_category_status_published_at_idx');
            $table->index(['author_id', 'status', 'created_at'], 'blogs_author_status_created_at_idx');
        });

        Schema::table('portfolio_items', function (Blueprint $table) {
            $table->index(['status', 'sort_order'], 'portfolio_items_status_sort_order_idx');
            $table->index(['service_type', 'status'], 'portfolio_items_service_type_status_idx');
        });

        Schema::table('keywords', function (Blueprint $table) {
            $table->index(['user_id', 'status', 'created_at'], 'keywords_user_status_created_at_idx');
        });

        Schema::table('keyword_rankings', function (Blueprint $table) {
            $table->index(['keyword_id', 'checked_at'], 'keyword_rankings_keyword_checked_at_idx');
        });

        Schema::table('seo_strategy_plans', function (Blueprint $table) {
            $table->index(['user_id', 'status', 'created_at'], 'seo_strategy_plans_user_status_created_at_idx');
        });

        Schema::table('seo_alerts', function (Blueprint $table) {
            $table->index(['user_id', 'resolved', 'created_at'], 'seo_alerts_user_resolved_created_at_idx');
        });
    }

    public function down(): void
    {
        Schema::table('seo_alerts', function (Blueprint $table) {
            $table->dropIndex('seo_alerts_user_resolved_created_at_idx');
        });

        Schema::table('seo_strategy_plans', function (Blueprint $table) {
            $table->dropIndex('seo_strategy_plans_user_status_created_at_idx');
        });

        Schema::table('keyword_rankings', function (Blueprint $table) {
            $table->dropIndex('keyword_rankings_keyword_checked_at_idx');
        });

        Schema::table('keywords', function (Blueprint $table) {
            $table->dropIndex('keywords_user_status_created_at_idx');
        });

        Schema::table('portfolio_items', function (Blueprint $table) {
            $table->dropIndex('portfolio_items_status_sort_order_idx');
            $table->dropIndex('portfolio_items_service_type_status_idx');
        });

        Schema::table('blogs', function (Blueprint $table) {
            $table->dropIndex('blogs_category_status_published_at_idx');
            $table->dropIndex('blogs_author_status_created_at_idx');
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->dropIndex('invoices_status_created_at_idx');
            $table->dropIndex('invoices_status_due_date_idx');
            $table->dropIndex('invoices_client_email_idx');
            $table->dropIndex('invoices_lead_id_idx');
        });

        Schema::table('leads', function (Blueprint $table) {
            $table->dropIndex('leads_source_type_created_at_idx');
            $table->dropIndex('leads_email_idx');
        });
    }
};
