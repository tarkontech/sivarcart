<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;
use Tarkontech\SivarCart\Models\PaymentReceipt;

/**
 * @extends Factory<PaymentReceipt>
 */
class PaymentReceiptFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var class-string<PaymentReceipt>
     */
    protected $model = PaymentReceipt::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'payment_id' => null,
            'disk' => 'local',
            'path' => 'receipts/'.Str::lower(Str::random(8)).'/'.Str::uuid().'.png',
            'original_name' => 'comprobante.png',
            'mime_type' => 'image/png',
            'size' => 2048,
            'uploaded_at' => now(),
        ];
    }
}
