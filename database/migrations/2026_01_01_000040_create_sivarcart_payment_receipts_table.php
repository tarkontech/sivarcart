<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sivarcart_payment_receipts', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();

            /*
            | A payment has at most one receipt: the shopper sends it again
            | when the file was wrong, and the new one replaces the old one.
            | The unique index is what makes that an invariant of the data.
            */
            $table->foreignId('payment_id')->unique()
                ->constrained('sivarcart_payments')
                ->cascadeOnDelete()
                ->cascadeOnUpdate();

            $table->string('disk', 64)->default('local');
            $table->string('path', 255);
            $table->string('original_name', 255);
            $table->string('mime_type', 128);
            $table->unsignedBigInteger('size')->default(0);
            $table->timestamp('uploaded_at')->nullable();
            $table->timestamps();

            $table->index('uploaded_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sivarcart_payment_receipts');
    }
};
