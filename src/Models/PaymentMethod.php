<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Tarkontech\SivarCart\Database\Factories\PaymentMethodFactory;
use Tarkontech\SivarCart\Enums\PaymentMethodType;
use Tarkontech\SivarCart\Models\Concerns\HasUuidColumn;

/**
 * A way of paying for an order.
 *
 * Online methods ("wompi") and offline methods ("cash_on_delivery",
 * "bank_transfer") share the same table: only the online ones carry a driver
 * and credentials.
 */
class PaymentMethod extends Model
{
    use HasUuidColumn;
    use SoftDeletes;

    /**
     * @var string
     */
    protected $table = 'sivarcart_payment_methods';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'code',
        'name',
        'type',
        'requires_receipt',
        'driver',
        'credentials',
        'instructions',
        'icon',
        'is_active',
        'position',
        'meta',
    ];

    /**
     * @var list<string>
     */
    protected $hidden = [
        'credentials',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => PaymentMethodType::class,
            'requires_receipt' => 'boolean',
            'credentials' => 'encrypted:array',
            'is_active' => 'boolean',
            'position' => 'integer',
            'meta' => 'array',
        ];
    }

    /**
     * The payments collected with this method.
     *
     * @return HasMany<Payment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * Whether this method is collected through a gateway.
     */
    public function isOnline(): bool
    {
        return $this->type === PaymentMethodType::ONLINE;
    }

    /**
     * Whether the buyer sends a proof of the payment.
     *
     * A method that is paid on its own —a bank transfer, for example— asks
     * the buyer for the receipt of what it paid. A method that is collected
     * through a gateway does not: the gateway is the proof.
     */
    public function requiresReceipt(): bool
    {
        return (bool) $this->requires_receipt;
    }

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory(): PaymentMethodFactory
    {
        return PaymentMethodFactory::new();
    }
}
