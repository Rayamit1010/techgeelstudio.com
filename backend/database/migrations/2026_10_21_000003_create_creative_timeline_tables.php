<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        if (!Schema::hasTable('creative_projects')) Schema::create('creative_projects', function (Blueprint $table) {
            $table->id(); $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->string('title', 200); $table->string('format', 30)->default('reel'); $table->string('status', 24)->default('draft');
            $table->unsignedInteger('version')->default(1); $table->json('settings')->nullable(); $table->timestamps();
            $table->index(['client_id', 'status']);
        });
        if (!Schema::hasTable('creative_scenes')) Schema::create('creative_scenes', function (Blueprint $table) {
            $table->id(); $table->foreignId('creative_project_id')->constrained('creative_projects')->cascadeOnDelete();
            $table->unsignedInteger('position'); $table->string('scene_type', 30)->default('content');
            $table->unsignedInteger('duration_ms')->default(3000); $table->json('content')->nullable(); $table->json('layers')->nullable();
            $table->json('audio')->nullable(); $table->string('asset_key', 255)->nullable(); $table->unsignedInteger('version')->default(1);
            $table->timestamps(); $table->unique(['creative_project_id', 'position']); $table->index(['creative_project_id', 'scene_type']);
        });
        if (!Schema::hasTable('creative_renders')) Schema::create('creative_renders', function (Blueprint $table) {
            $table->id(); $table->foreignId('creative_project_id')->constrained('creative_projects')->cascadeOnDelete();
            $table->unsignedInteger('project_version'); $table->string('status', 24)->default('queued'); $table->string('renderer', 60)->default('ffmpeg');
            $table->string('output_url', 500)->nullable(); $table->string('output_hash', 128)->nullable(); $table->unsignedInteger('duration_ms')->nullable();
            $table->text('error')->nullable(); $table->timestamp('started_at')->nullable(); $table->timestamp('completed_at')->nullable(); $table->timestamps();
            $table->index(['creative_project_id', 'project_version']); $table->index(['status', 'created_at']);
        });
    }
    public function down(): void { Schema::dropIfExists('creative_renders'); Schema::dropIfExists('creative_scenes'); Schema::dropIfExists('creative_projects'); }
};
