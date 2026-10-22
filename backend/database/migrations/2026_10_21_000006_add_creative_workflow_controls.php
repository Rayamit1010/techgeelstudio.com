<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::table('creative_projects', function(Blueprint $table){
            $table->foreignId('campaign_id')->nullable()->after('client_id')->constrained('creative_campaigns')->nullOnDelete();
            $table->string('approval_status',24)->default('pending')->after('status');
            $table->index(['campaign_id','status']);
        });
        Schema::table('creative_renders', function(Blueprint $table){
            $table->uuid('idempotency_key')->nullable()->unique()->after('id');
            $table->unsignedTinyInteger('attempts')->default(0); $table->timestamp('cancelled_at')->nullable();
            $table->unsignedInteger('estimated_cost_microusd')->default(0); $table->unsignedInteger('actual_cost_microusd')->nullable();
        });
        Schema::create('creative_approvals', function(Blueprint $table){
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
