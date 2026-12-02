<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('website_audit_runs')) {
            return;
        }
        Schema::create('website_audit_runs', function (Blueprint $table) {
            $table->id();
            $table->string('host', 190)->index();
            $table->string('source', 20)->default('tool')->index();
            $table->unsignedSmallInteger('http_status')->default(0);
            $table->unsignedTinyInteger('score')->default(0);
            $table->string('grade', 2)->default('');
            $table->json('checks')->nullable();
            $table->json('metrics')->nullable();
            $table->timestamp('created_at')->nullable()->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('website_audit_runs');
    }
};
