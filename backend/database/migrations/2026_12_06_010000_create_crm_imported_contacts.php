<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('crm_imported_contacts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('imported_by')->nullable()->constrained('users')->nullOnDelete();
            $table->char('email_key', 64)->unique();
            $table->text('contact');
            $table->text('source');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('crm_imported_contacts');
    }
};
