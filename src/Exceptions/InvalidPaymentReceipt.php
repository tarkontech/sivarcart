<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Exceptions;

/**
 * The receipt of a payment could not be accepted.
 */
class InvalidPaymentReceipt extends SivarCartException
{
    /**
     * The payment method of the order does not ask for a receipt.
     */
    public static function notRequired(): self
    {
        return new self((string) __('sivarcart::messages.payment_receipt.not_required'));
    }

    /**
     * The payment is already settled, so it takes no receipt.
     */
    public static function alreadySettled(): self
    {
        return new self((string) __('sivarcart::messages.payment_receipt.already_settled'));
    }

    /**
     * The order has no payment to attach the receipt to.
     */
    public static function noPayment(): self
    {
        return new self((string) __('sivarcart::messages.payment_receipt.no_payment'));
    }

    /**
     * The receipt does not exist.
     */
    public static function notFound(): self
    {
        return new self((string) __('sivarcart::messages.payment_receipt.not_found'));
    }

    /**
     * The file is not of a kind the store accepts.
     */
    public static function invalidType(): self
    {
        return new self((string) __('sivarcart::messages.payment_receipt.invalid_type'));
    }

    /**
     * The file is bigger than the store accepts.
     */
    public static function tooBig(int $kilobytes): self
    {
        return new self((string) __('sivarcart::messages.payment_receipt.too_big', [
            'size' => $kilobytes,
        ]));
    }
}
