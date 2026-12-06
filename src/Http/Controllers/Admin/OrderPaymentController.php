<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Controllers\Admin;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Tarkontech\SivarCart\Actions\MarkOrderAsPaid;
use Tarkontech\SivarCart\Actions\RejectPaymentReceipt;
use Tarkontech\SivarCart\Data\SettledPayment;
use Tarkontech\SivarCart\Exceptions\SivarCartException;
use Tarkontech\SivarCart\Http\Requests\ApprovePaymentRequest;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\PaymentReceipt;
use Tarkontech\SivarCart\Services\Admin\OrderService as AdminOrderService;
use Tarkontech\SivarCart\Support\Auth;
use Throwable;

/**
 * The payment of an order the store collected on its own.
 *
 * A buyer that pays with a bank transfer sends the proof of what it paid, and
 * the staff of the store decides: the order is marked as paid when the proof
 * is good, and the receipt is thrown away when it is not.
 *
 * The panel never writes the state of a payment by itself: approving the
 * receipt uses the action that marks an order as paid, and rejecting it uses
 * the action that leaves the payment failed.
 */
final class OrderPaymentController
{
    /**
     * Approve the receipt of the payment and mark the order as paid.
     *
     * The staff says how the money arrived: the medium, the reference of the
     * payment and a note. The detail is optional, and a payment that is only
     * marked as paid keeps the medium the buyer chose.
     */
    public function approve(ApprovePaymentRequest $request, string $order): RedirectResponse
    {
        $model = $this->order($order);

        $this->assertCanUpdate();

        $settled = new SettledPayment(
            methodCode: $request->paidMethodCode(),
            reference: $request->paidReference(),
            note: $request->paidNote(),
        );

        try {
            app(MarkOrderAsPaid::class)->execute($model, null, Auth::user(), $settled);
        } catch (Throwable $exception) {
            return back()
                ->withErrors(['payment' => $exception->getMessage()])
                ->setStatusCode(303);
        }

        Inertia::flash('notice', __('sivarcart::admin.orders.payment_approved', [
            'number' => (string) $model->order_number,
        ]));

        return back()->setStatusCode(303);
    }

    /**
     * Reject the receipt of the payment.
     *
     * The receipt is removed and the payment is left failed, so the buyer can
     * send another one.
     */
    public function reject(Request $request, string $order): RedirectResponse
    {
        $model = $this->order($order);

        $this->assertCanUpdate();

        $attributes = $request->validate([
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            app(RejectPaymentReceipt::class)->execute(
                $model,
                $attributes['reason'] ?? null,
                Auth::user(),
            );
        } catch (SivarCartException $exception) {
            return back()
                ->withErrors(['payment' => $exception->getMessage()])
                ->setStatusCode(303);
        }

        Inertia::flash('notice', __('sivarcart::admin.orders.receipt_rejected', [
            'number' => (string) $model->order_number,
        ]));

        return back()->setStatusCode(303);
    }

    /**
     * The receipt of the payment of an order.
     *
     * The file lives on a private disk, so it is served here and not with an
     * address of the disk: only the staff of the store reaches it.
     */
    public function receipt(string $order): StreamedResponse
    {
        $model = $this->order($order);

        $receipt = $model->payments()->first()?->receipt;

        if (! $receipt instanceof PaymentReceipt) {
            abort(404, __('sivarcart::messages.payment_receipt.not_found'));
        }

        return Storage::disk($receipt->disk)->response(
            $receipt->path,
            $receipt->original_name,
            ['Content-Type' => (string) $receipt->mime_type],
        );
    }

    /**
     * An order of the store.
     */
    private function order(string $uuid): Order
    {
        $model = app(AdminOrderService::class)->find($uuid);

        if (! $model instanceof Order) {
            abort(404, __('sivarcart::admin.orders.not_found'));
        }

        return $model;
    }

    /**
     * Make sure the staff of the store can move the payment of an order.
     */
    private function assertCanUpdate(): void
    {
        if (! Auth::hasStorePermission(Auth::user(), 'orders.update')) {
            abort(403, 'No tienes permiso para cambiar los pedidos.');
        }
    }
}
