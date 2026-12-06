<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Data;

/**
 * How a payment the store collected on its own was settled.
 *
 * A payment that a gateway collects carries the detail of the gateway. A
 * payment that the store collects on its own —the cash of a delivery order,
 * a bank transfer— is settled by the staff of the store, and they say how the
 * money arrived: the medium, the reference of the payment and a note.
 *
 * The detail is optional on purpose: a payment that is only marked as paid
 * keeps the medium the buyer chose, and nothing else is invented.
 */
final class SettledPayment
{
    /**
     * @param  string|null  $methodCode  The medium the money arrived with.
     * @param  string|null  $reference  The reference of the payment.
     * @param  string|null  $note  A note of the staff of the store.
     */
    public function __construct(
        public readonly ?string $methodCode = null,
        public readonly ?string $reference = null,
        public readonly ?string $note = null,
    ) {
        //
    }
}
