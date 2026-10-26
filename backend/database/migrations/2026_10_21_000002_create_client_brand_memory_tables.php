<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        if (!Schema::hasTable('client_brand_profiles')) Schema::create('client_brand_profiles', function (Blueprint $table) {
            $table->id(); $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->string('name', 160)->default('Primary brand'); $table->string('status', 20)->default('draft');
            $table->unsignedInteger('version')->default(1); $table->json('identity')->nullable();
            $table->json('voice')->nullable(); $table->json('audience')->nullable(); $table->json('content_rules')->nullable();
            $table->timestamp('approved_at')->nullable(); $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps(); $table->index(['client_id', 'status']); $table->unique(['client_id', 'name', 'version']);
        });
        if (!Schema::hasTable('client_brand_decisions')) Schema::create('client_brand_decisions', function (Blueprint $table) {
            $table->id(); $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->foreignId('brand_profile_id')->nullable()->constrained('client_brand_profiles')->nullOnDelete();
            $table->string('decision_type', 40); $table->string('subject_type', 60); $table->string('subject_key', 160)->nullable();
            $table->text('summary'); $table->json('details')->nullable(); $table->string('source_type', 40)->nullable();
            $table->unsignedBigInteger('source_id')->nullable(); $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps(); $table->index(['client_id', 'decision_type', 'subject_type']); $table->index(['source_type', 'source_id']);
        });
    }
    public function down(): void { Schema::dropIfExists('client_brand_decisions'); Schema::dropIfExists('client_brand_profiles'); }
};
