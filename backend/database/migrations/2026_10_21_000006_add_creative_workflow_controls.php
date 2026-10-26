<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        if (Schema::hasTable('creative_projects')) Schema::table('creative_projects', function(Blueprint $table){
            if (!Schema::hasColumn('creative_projects', 'campaign_id')) $table->foreignId('campaign_id')->nullable()->after('client_id')->constrained('creative_campaigns')->nullOnDelete();
            if (!Schema::hasColumn('creative_projects', 'approval_status')) $table->string('approval_status',24)->default('pending')->after('status');
            if (!Schema::hasColumn('creative_projects', 'campaign_id')) $table->index(['campaign_id','status']);
        });
        if (Schema::hasTable('creative_renders')) Schema::table('creative_renders', function(Blueprint $table){
            if (!Schema::hasColumn('creative_renders', 'idempotency_key')) $table->uuid('idempotency_key')->nullable()->unique()->after('id');
            if (!Schema::hasColumn('creative_renders', 'attempts')) $table->unsignedTinyInteger('attempts')->default(0);
            if (!Schema::hasColumn('creative_renders', 'cancelled_at')) $table->timestamp('cancelled_at')->nullable();
            if (!Schema::hasColumn('creative_renders', 'estimated_cost_microusd')) $table->unsignedInteger('estimated_cost_microusd')->default(0);
            if (!Schema::hasColumn('creative_renders', 'actual_cost_microusd')) $table->unsignedInteger('actual_cost_microusd')->nullable();
        });
        if (!Schema::hasTable('creative_approvals')) Schema::create('creative_approvals', function(Blueprint $table){
            $table->id(); $table->foreignId('creative_project_id')->constrained('creative_projects')->cascadeOnDelete();
            $table->unsignedInteger('project_version'); $table->string('status',24)->default('pending');
            $table->text('feedback')->nullable(); $table->string('reviewer_type',20)->nullable(); $table->unsignedBigInteger('reviewer_id')->nullable();
            $table->timestamp('decided_at')->nullable(); $table->timestamps();
            $table->unique(['creative_project_id','project_version']);
        });
    }
    public function down(): void {
        Schema::dropIfExists('creative_approvals');
        Schema::table('creative_renders',fn(Blueprint $t)=>$t->dropColumn(['idempotency_key','attempts','cancelled_at','estimated_cost_microusd','actual_cost_microusd']));
        Schema::table('creative_projects',function(Blueprint $t){$t->dropForeign(['campaign_id']);$t->dropIndex(['campaign_id','status']);$t->dropColumn(['campaign_id','approval_status']);});
    }
};
