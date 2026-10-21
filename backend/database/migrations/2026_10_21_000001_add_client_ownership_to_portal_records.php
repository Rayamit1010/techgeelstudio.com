<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        foreach (['invoices', 'tasks', 'social_posts'] as $name) {
            if (!Schema::hasTable($name) || Schema::hasColumn($name, 'client_id')) continue;
            Schema::table($name, function (Blueprint $table) {
                $table->foreignId('client_id')->nullable()->after('id')->constrained('clients')->nullOnDelete();
                $table->index(['client_id', 'created_at']);
            });
        }
    }
    public function down(): void {
        foreach (['invoices', 'tasks', 'social_posts'] as $name) {
            if (!Schema::hasTable($name) || !Schema::hasColumn($name, 'client_id')) continue;
            Schema::table($name, function (Blueprint $table) {
                $table->dropForeign(['client_id']);
                $table->dropIndex(['client_id', 'created_at']);
                $table->dropColumn('client_id');
            });
        }
    }
};
