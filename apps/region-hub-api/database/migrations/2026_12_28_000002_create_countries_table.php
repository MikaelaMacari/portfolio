<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('countries', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('region_id')->index()->constrained()->restrictOnDelete();
            $table->char('iso2_code', 2)->unique();
            $table->char('iso3_code', 3)->unique();
            $table->string('slug')->unique();
            $table->string('name')->unique();
            $table->string('capital_city')->nullable();
            $table->string('income_level')->nullable();
            $table->unsignedBigInteger('population')->nullable();
            $table->decimal('gdp_per_capita', 12, 2)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('countries');
    }
};
