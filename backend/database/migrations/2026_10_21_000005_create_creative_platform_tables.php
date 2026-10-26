<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        $create = static function (string $name, Closure $definition): void {
            if (!Schema::hasTable($name)) Schema::create($name, $definition);
        };
        $create('ai_providers', function (Blueprint $table) {
            $table->id(); $table->string('provider_key',60)->unique(); $table->string('name',120);
            $table->json('capabilities'); $table->json('models')->nullable(); $table->json('pricing')->nullable();
            $table->json('limits')->nullable(); $table->json('privacy')->nullable(); $table->json('license')->nullable();
            $table->unsignedInteger('priority')->default(100); $table->boolean('enabled')->default(false);
            $table->boolean('configured')->default(false); $table->string('health_status',24)->default('unknown');
            $table->unsignedInteger('average_latency_ms')->nullable(); $table->timestamp('checked_at')->nullable(); $table->timestamps();
            $table->index(['enabled','priority']);
        });
        $create('creative_campaigns', function (Blueprint $table) {
            $table->id(); $table->uuid('campaign_uid')->unique(); $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->foreignId('brand_profile_id')->nullable()->constrained('client_brand_profiles')->nullOnDelete();
            $table->string('name',200); $table->string('industry',120)->nullable(); $table->json('audience');
            $table->string('geography',160)->nullable(); $table->string('language',20)->default('en');
            $table->string('objective',40); $table->text('offer')->nullable(); $table->text('message')->nullable();
            $table->string('cta',255)->nullable(); $table->string('destination_url',500)->nullable(); $table->json('utm')->nullable();
            $table->decimal('budget',12,2)->nullable(); $table->string('currency',10)->default('INR'); $table->json('platforms');
            $table->string('status',24)->default('draft'); $table->timestamps(); $table->index(['client_id','status']);
        });
        $create('creative_assets', function (Blueprint $table) {
            $table->id(); $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('creative_campaigns')->nullOnDelete();
            $table->string('asset_type',40); $table->string('name',200); $table->string('storage_path',500);
            $table->string('mime_type',100)->nullable(); $table->string('sha256',64)->nullable()->index(); $table->json('metadata')->nullable();
            $table->string('license_type',80)->nullable(); $table->string('source_url',1000)->nullable(); $table->text('attribution')->nullable();
            $table->timestamp('license_expires_at')->nullable(); $table->boolean('approved')->default(false); $table->timestamps();
            $table->index(['client_id','asset_type']);
        });
        $create('creative_quality_reports', function (Blueprint $table) {
            $table->id(); $table->foreignId('creative_project_id')->constrained('creative_projects')->cascadeOnDelete();
            $table->unsignedInteger('project_version'); $table->decimal('score',5,2); $table->json('subscores');
            $table->json('mandatory_checks'); $table->json('warnings')->nullable(); $table->boolean('passed')->default(false);
            $table->string('rubric_version',30); $table->timestamps(); $table->unique(['creative_project_id','project_version']);
        });
        $create('creative_experiments', function (Blueprint $table) {
            $table->id(); $table->foreignId('campaign_id')->constrained('creative_campaigns')->cascadeOnDelete();
            $table->string('hypothesis',500); $table->string('status',24)->default('draft'); $table->string('primary_metric',60);
            $table->unsignedInteger('minimum_sample_size')->default(100); $table->json('variants'); $table->json('results')->nullable();
            $table->timestamp('started_at')->nullable(); $table->timestamp('completed_at')->nullable(); $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('creative_experiments'); Schema::dropIfExists('creative_quality_reports'); Schema::dropIfExists('creative_assets'); Schema::dropIfExists('creative_campaigns'); Schema::dropIfExists('ai_providers'); }
};
