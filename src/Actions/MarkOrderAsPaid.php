<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Actions;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\DB;
use Tarkontech\SivarCart\Data\SettledPayment;
use Tarkontech\SivarCart\Enums\PaymentRecordStatus;
use Tarkontech\SivarCart\Events\OrderPaid;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\Payment;
use Tarkontech\SivarCart\Services\OrderService;
use Tarkontech\SivarCart\Services\PaymentService;

/**
 * Marks an order as paid without a gateway.
 *
 * This is the way the store confirms a payment it collected on its own, like
 * the cash of a delivery order. The units reserved for the order become a
 * sale and the order moves to the paid status.
 */
final class MarkOrderAsPaid
{
    public function __construct(
        private readonly OrderService $orders,
        private readonly PaymentService $payments,
    ) {
        //
    }

    /**
     * Mark an order as paid.
     *
     * The detail says how the money arrived: the medium, the reference of the
     * payment and a note. It is optional, and a payment that is settled
     * without it keeps the medium the buyer chose.
     */
    public function execute(
        Order $order,
        ?Payment $payment = null,
        ?Authenticatable $user = null,
        ?SettledPayment $settled = null,
    ): Order {
        return DB::transaction(function () use ($order, $payment, $user, $settled): Order {
            $target = $payment ?? $order->payments()
                ->where('status', PaymentRecordStatus::PENDING)
                ->first();

            if ($target !== null) {
                $this->payments->markPaid($target, null, $settled);
            }

            $this->orders->convertReservationToSale($order);
            $this->orders->markPaid($order, $user);

            DB::afterCommit(fn () => event(new OrderPaid($order, $target)));

            return $order;
        });
    }
}
