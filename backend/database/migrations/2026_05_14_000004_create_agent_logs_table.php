<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_logs', function (Blueprint $table) {
            $table->id();
            $table->string('agent_key', 60)->index();
            $table->string('run_id', 36)->index();           // UUID grouping all logs from one execution
            $table->string('level', 10)->default('info');    // 'info','success','warning','error'
            $table->text('message');
            $table->json('context')->nullable();             // structured data (lead_id, count, etc.)
            $table->timestamp('created_at')->useCurrent();

            $table->index(['agent_key', 'run_id']);
            $table->index(['agent_key', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_logs');
    }
};
