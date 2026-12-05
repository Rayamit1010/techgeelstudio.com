<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('blog_indexnow_receipts', function (Blueprint $table) {
            $table->char('revision', 64)->primary();
            $table->unsignedBigInteger('blog_id');
            $table->string('url', 512);
            $table->string('state', 24);
            $table->unsignedSmallInteger('http_status')->nullable();
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->timestamp('retry_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('blog_indexnow_receipts');
    }
};
