<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Actions;

use Illuminate\Http\UploadedFile;
use Tarkontech\SivarCart\Enums\PaymentRecordStatus;
use Tarkontech\SivarCart\Enums\PaymentStatus;
use Tarkontech\SivarCart\Exceptions\InvalidPaymentReceipt;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\Payment;
use Tarkontech\SivarCart\Models\PaymentReceipt;
use Tarkontech\SivarCart\Services\PaymentReceiptService;

/**
 * The buyer sends the proof of a payment it collected on its own.
 *
 * The receipt is the screenshot of a bank transfer: the buyer pays on its own
 * and shows what it paid. The payment of the order waits for the staff of the
 * store, which approves or rejects the receipt.
 *
 * The buyer is not a member of the staff, so the change of the payment axis
 * is recorded without a user.
 */
final class SubmitPaymentReceipt
{
    public function __construct(private readonly PaymentReceiptService $receipts)
    {
        //
    }

    /**
     * Send the receipt of the payment of an order.
     *
     * @throws InvalidPaymentReceipt
     */
    public function execute(Order $order, UploadedFile $file): PaymentReceipt
    {
        $payment = $order->payments()->first();

        if (! $payment instanceof Payment) {
            throw InvalidPaymentReceipt::noPayment();
        }

        if (! $payment->requires_receipt) {
            throw InvalidPaymentReceipt::notRequired();
        }

        $this->assertIsOpen($order, $payment);

        $receipt = $this->receipts->store($payment, $file);

        /*
        | The record of the payment stays pending while the staff reviews the
        | receipt: that is the state the action that approves the receipt
        | looks for. A receipt that arrives after a rejection puts it back
        | in that state.
        */
        if ($payment->status !== PaymentRecordStatus::PENDING) {
            $payment->status = PaymentRecordStatus::PENDING;
            $payment->failed_at = null;
            $payment->failure_reason = null;
            $payment->save();
        }

        if ($order->payment_status !== PaymentStatus::PENDING) {
            $order->transitionPaymentTo(PaymentStatus::PENDING);
        }

        return $receipt;
    }

    /**
     * Whether the payment of the order still takes a receipt.
     *
     * @throws InvalidPaymentReceipt
     */
    private function assertIsOpen(Order $order, Payment $payment): void
    {
        if (in_array($payment->status, [
            PaymentRecordStatus::PAID,
            PaymentRecordStatus::REFUNDED,
            PaymentRecordStatus::PARTIALLY_REFUNDED,
            PaymentRecordStatus::CANCELLED,
        ], true)) {
            throw InvalidPaymentReceipt::alreadySettled();
        }

        if ($order->payment_status === PaymentStatus::PENDING) {
            return;
        }

        if (! $order->payment_status->canTransitionTo(PaymentStatus::PENDING)) {
            throw InvalidPaymentReceipt::alreadySettled();
        }
    }
}
