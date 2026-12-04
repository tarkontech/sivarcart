<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Actions;

use Illuminate\Contracts\Auth\Authenticatable;
use Tarkontech\SivarCart\Enums\PaymentRecordStatus;
use Tarkontech\SivarCart\Enums\PaymentStatus;
use Tarkontech\SivarCart\Exceptions\InvalidPaymentReceipt;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\Payment;
use Tarkontech\SivarCart\Services\PaymentReceiptService;
use Tarkontech\SivarCart\Services\PaymentService;

/**
 * The staff of the store rejects the proof of a payment.
 *
 * The receipt is removed and the payment of the order is left failed: the
 * buyer can send another one, and the payment waits for the store again.
 */
final class RejectPaymentReceipt
{
    public function __construct(
        private readonly PaymentReceiptService $receipts,
        private readonly PaymentService $payments,
    ) {
        //
    }

    /**
     * Reject the receipt of the payment of an order.
     *
     * @throws InvalidPaymentReceipt
     */
    public function execute(Order $order, ?string $reason = null, ?Authenticatable $user = null): Order
    {
        $payment = $order->payments()->first();

        if (! $payment instanceof Payment) {
            throw InvalidPaymentReceipt::noPayment();
        }

        $receipt = $this->receipts->for($payment);

        if ($receipt === null) {
            throw InvalidPaymentReceipt::notFound();
        }

        if (in_array($payment->status, [
            PaymentRecordStatus::PAID,
            PaymentRecordStatus::REFUNDED,
            PaymentRecordStatus::PARTIALLY_REFUNDED,
        ], true)) {
            throw InvalidPaymentReceipt::alreadySettled();
        }

        $this->receipts->delete($receipt);

        if ($payment->status !== PaymentRecordStatus::FAILED) {
            $this->payments->markFailed(
                $payment,
                $reason ?? (string) __('sivarcart::messages.payment_receipt.rejected'),
            );
        }

        if ($order->payment_status->canTransitionTo(PaymentStatus::FAILED)) {
            $order->transitionPaymentTo(PaymentStatus::FAILED, $user, $reason);
        }

        return $order;
    }
}
