<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * First-party traffic counts.
 *
 * GA4 has been installed the whole time, but its data is only reachable behind
 * a Google login — which is exactly why a TWO MONTH collapse in visitors went
 * unnoticed (chatbot conversations: 13 in May, 1 in June, zero after). Nothing
 * in our own system could answer "did anyone visit last week", so nothing could
 * alert on it.
 *
 * Deliberately aggregate-only: a row is one path on one day with a counter.
 * No IP address, no user agent, no cookie, no identifier of any kind is stored,
 * so this counts traffic without collecting personal data.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('page_views', function (Blueprint $table) {
            $table->id();
            $table->date('day')->index();
            $table->string('path', 255);
            // Referrer HOST only (e.g. "google.com") — never the full URL, which
            // can carry search terms and other personal data.
            $table->string('referrer_host', 120)->nullable()->index();
            $table->unsignedInteger('views')->default(0);
            $table->timestamps();

            // One counter per path per referrer per day; the endpoint upserts.
            $table->unique(['day', 'path', 'referrer_host'], 'page_views_day_path_ref_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('page_views');
    }
};
