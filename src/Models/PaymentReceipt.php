<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Tarkontech\SivarCart\Database\Factories\PaymentReceiptFactory;
use Tarkontech\SivarCart\Models\Concerns\HasUuidColumn;

/**
 * The proof of a payment the shopper sent to the store.
 *
 * A receipt is the file of a payment the buyer collected on its own, like the
 * screenshot of a bank transfer. It belongs to one payment, and a payment has
 * at most one receipt: when the shopper sends another one, it replaces this
 * one.
 *
 * The file lives on a private disk and is served by the routes of the store
 * and of the panel, because a bank receipt carries financial data of the
 * buyer.
 */
class PaymentReceipt extends Model
{
    use HasUuidColumn;

    /**
     * @var string
     */
    protected $table = 'sivarcart_payment_receipts';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'payment_id',
        'disk',
        'path',
        'original_name',
        'mime_type',
        'size',
        'uploaded_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'size' => 'integer',
            'uploaded_at' => 'datetime',
        ];
    }

    /**
     * The payment this receipt proves.
     *
     * @return BelongsTo<Payment, $this>
     */
    public function payment(): BelongsTo
    {
        return $this->belongsTo(Payment::class);
    }

    /**
     * Whether the receipt is a picture the store can show.
     *
     * A receipt can also be a document, and a document is opened and not
     * shown.
     */
    public function isImage(): bool
    {
        return str_starts_with((string) $this->mime_type, 'image/');
    }

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory(): PaymentReceiptFactory
    {
        return PaymentReceiptFactory::new();
    }
}
