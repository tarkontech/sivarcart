<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Services;

use Rmirandasv\Wompi\Webhooks\WompiWebhook;
use Tarkontech\SivarCart\Data\SettledPayment;
use Tarkontech\SivarCart\Enums\DocumentSequenceType;
use Tarkontech\SivarCart\Enums\PaymentRecordStatus;
use Tarkontech\SivarCart\Enums\PaymentTransactionStatus;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\Payment;
use Tarkontech\SivarCart\Models\PaymentMethod;
use Tarkontech\SivarCart\Models\PaymentTransaction;

/**
 * Keeps the payments of the orders.
 */
final class PaymentService
{
    public function __construct(
        private readonly SequenceService $sequences,
        private readonly StoreService $stores,
    ) {
        //
    }

    /**
     * Create the payment an order is waiting for.
     */
    public function createPending(Order $order, PaymentMethod $method): Payment
    {
        return Payment::query()->create([
            'order_id' => $order->getKey(),
            'payment_method_id' => $method->getKey(),
            'method_code' => $method->code,
            'requires_receipt' => $method->requiresReceipt(),
            'gateway' => $method->driver,
            'reference' => $this->sequences->next(
                DocumentSequenceType::PAYMENT,
                $this->stores->paymentNumberPrefix(),
            ),
            'status' => PaymentRecordStatus::PENDING,
            'amount' => (float) $order->total,
            'currency' => $order->currency,
        ]);
    }

    /**
     * Register the transaction a gateway reported.
     */
    public function recordTransaction(Payment $payment, WompiWebhook $webhook): PaymentTransaction
    {
        $amount = $webhook->amount();

        return PaymentTransaction::query()->create([
            'payment_id' => $payment->getKey(),
            'gateway' => 'wompi',
            'gateway_transaction_id' => $webhook->idTransaccion(),
            'gateway_payment_attempt_id' => $webhook->paymentAttemptId(),
            'gateway_payment_link_id' => $this->linkId($webhook),
            'idempotency_key' => $webhook->idempotencyKey(),
            'amount' => is_numeric($amount) ? (float) $amount : (float) $payment->amount,
            'currency' => $payment->currency,
            'status' => $webhook->isSuccessful()
                ? PaymentTransactionStatus::APPROVED
                : PaymentTransactionStatus::REJECTED,
            'is_approved' => $webhook->isApproved(),
            'is_production' => $webhook->isProduction(),
            'result_code' => $webhook->resultEnum(),
            'payment_method' => $webhook->paymentMethodEnum(),
            'authorization_code' => $webhook->authorizationCode(),
            'merchant_reference' => $webhook->reference(),
            'occurred_at' => $webhook->occurredAt(),
            'raw_payload' => $webhook->raw(),
        ]);
    }

    /**
     * Mark a payment as settled.
     *
     * A payment the store collected on its own carries the detail of how the
     * money arrived: the medium, the reference of the payment and a note. The
     * detail is optional, and a payment that arrives without it keeps the
     * medium the buyer chose.
     */
    public function markPaid(
        Payment $payment,
        ?string $gatewayReference = null,
        ?SettledPayment $settled = null,
    ): Payment {
        $payment->status = PaymentRecordStatus::PAID;
        $payment->paid_at = now();

        if ($gatewayReference !== null && $gatewayReference !== '') {
            $payment->gateway_reference = $gatewayReference;
        }

        if ($settled !== null) {
            /*
            | The medium is only written down when it is not the one the buyer
            | chose: a payment that is only marked as paid keeps the choice of
            | the buyer, and nothing is invented.
            */
            $payment->paid_method_code = $settled->methodCode !== null
                && $settled->methodCode !== $payment->method_code
                    ? $settled->methodCode
                    : null;

            $payment->paid_reference = $settled->reference;
            $payment->paid_note = $settled->note;
        }

        $payment->save();

        return $payment;
    }

    /**
     * The identifier of the payment link the gateway charged.
     *
     * The link of a payment can be asked for again, so the transaction keeps
     * the link that was charged even when the payment points to a new one.
     */
    private function linkId(WompiWebhook $webhook): ?string
    {
        $link = $webhook->paymentLinkId();

        if ($link === null) {
            return null;
        }

        return (string) $link;
    }

    /**
     * Mark a payment as failed.
     */
    public function markFailed(Payment $payment, string $reason): Payment
    {
        $payment->status = PaymentRecordStatus::FAILED;
        $payment->failed_at = now();
        $payment->failure_reason = $reason;
        $payment->save();

        return $payment;
    }

    /**
     * Cancel a payment that was never settled.
     */
    public function cancel(Payment $payment): Payment
    {
        $payment->status = PaymentRecordStatus::CANCELLED;
        $payment->save();

        return $payment;
    }

    /**
     * Register a refund over a payment.
     */
    public function refund(Payment $payment, float $amount): Payment
    {
        $refunded = round((float) $payment->refunded_amount + $amount, 2);

        $payment->refunded_amount = $refunded;
        $payment->status = $refunded >= (float) $payment->amount
            ? PaymentRecordStatus::REFUNDED
            : PaymentRecordStatus::PARTIALLY_REFUNDED;
        $payment->save();

        return $payment;
    }
}
