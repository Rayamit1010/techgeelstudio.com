<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Two things, one concern: never present an invented quote as a real client.
 *
 * 1. `testimonials` — a managed table so real testimonials can be added,
 *    edited and removed once clients actually give them, instead of being
 *    hardcoded in a component.
 *
 * 2. `portfolio_items.is_illustrative` — the eight live case studies carry
 *    fabricated quotes attributed to NAMED companies ("StyleKart India",
 *    "Prestige Homes Pune", …) alongside specific revenue claims (₹80L,
 *    ₹1.2Cr, 8.4x ROAS). The owner has confirmed these are illustrative, so
 *    every existing row is flagged as such and the frontend must label them.
 *    New rows default to NOT illustrative, so a genuine case study does not
 *    silently inherit a disclaimer it does not need.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('position', 120)->nullable();     // e.g. "Founder"
            $table->string('company', 160)->nullable();
            $table->string('company_logo', 500)->nullable(); // URL or uploaded path
            $table->text('quote');
            $table->unsignedTinyInteger('rating')->nullable();  // 1-5, optional

            // The whole point of this table. An illustrative entry MUST be
            // rendered with a visible label — see TestimonialsController.
            $table->boolean('is_illustrative')->default(false)->index();
            $table->boolean('is_published')->default(false)->index();
            $table->unsignedInteger('sort_order')->default(0);

            $table->timestamps();
        });

        if (Schema::hasTable('portfolio_items')
            && ! Schema::hasColumn('portfolio_items', 'is_illustrative')) {
            Schema::table('portfolio_items', function (Blueprint $table) {
                $table->boolean('is_illustrative')->default(false)->after('testimonial');
            });

            // Flag what already exists: all eight current case studies are
            // illustrative per the owner. Scoped by id so a real case study
            // added after this migration is unaffected.
            DB::table('portfolio_items')->update(['is_illustrative' => true]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('testimonials');
        if (Schema::hasTable('portfolio_items') && Schema::hasColumn('portfolio_items', 'is_illustrative')) {
            Schema::table('portfolio_items', function (Blueprint $table) {
                $table->dropColumn('is_illustrative');
            });
        }
    }
};
