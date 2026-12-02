<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void { if (!Schema::hasColumn('ai_usage', 'client_id')) Schema::table('ai_usage', function (Blueprint $table) { $table->foreignId('client_id')->nullable()->after('agent_key')->constrained('clients')->nullOnDelete(); $table->index(['client_id', 'created_at']); }); }
    public function down(): void { if (Schema::hasColumn('ai_usage', 'client_id')) Schema::table('ai_usage', function (Blueprint $table) { $table->dropForeign(['client_id']); $table->dropIndex(['client_id', 'created_at']); $table->dropColumn('client_id'); }); }
};
