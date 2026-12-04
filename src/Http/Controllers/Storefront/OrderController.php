<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Controllers\Storefront;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Tarkontech\SivarCart\Actions\StartPayment;
use Tarkontech\SivarCart\Actions\SubmitPaymentReceipt;
use Tarkontech\SivarCart\Exceptions\PaymentGatewayFailed;
use Tarkontech\SivarCart\Exceptions\SivarCartException;
use Tarkontech\SivarCart\Http\Requests\SubmitPaymentReceiptRequest;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\PaymentReceipt;
use Tarkontech\SivarCart\Services\CustomerService;
use Tarkontech\SivarCart\Storefront\StorefrontPresenter;

/**
 * The orders of the shopper.
 *
 * An order belongs to the buyer that placed it, so the order of another
 * buyer is not found: the answer is a 404 and never the order itself.
 */
final class OrderController
{
    public function __construct(
        private readonly CustomerService $customers,
        private readonly StartPayment $startPayment,
        private readonly SubmitPaymentReceipt $submitPaymentReceipt,
    ) {
        //
    }

    /**
     * The orders of the shopper.
     */
    public function index(Request $request): Response
    {
        $buyer = $this->customers->user();

        $orders = Order::query()
            ->where('customer_id', $buyer->getKey())
            ->with(['items', 'items.variant', 'items.product', 'payments.method'])
            ->orderByDesc('placed_at')
            ->orderByDesc('id')
            ->paginate(max(1, min($request->integer('per_page', 15), 100)));

        return Inertia::render('Storefront/Orders/Index', [
            'orders' => StorefrontPresenter::paginate(
                $orders,
                fn (Order $order): array => StorefrontPresenter::order($order),
            ),
        ]);
    }

    /**
     * The page of an order.
     *
     * It is the screen de confirmación when the order was just placed.
     */
    public function show(string $order): Response
    {
        $model = $this->order($order)->load([
            'items',
            'items.variant',
            'items.product',
            'payments.method',
            'payments.receipt',
        ]);

        return Inertia::render('Storefront/Orders/Show', [
            'order' => StorefrontPresenter::order($model),
        ]);
    }

    /**
     * The proof of a payment the shopper collected on its own.
     *
     * The shopper pays on its own —a bank transfer, for example— and shows
     * what it paid. The receipt waits for the staff of the store, which
     * approves it or rejects it.
     */
    public function receiptStore(SubmitPaymentReceiptRequest $request, string $order): RedirectResponse
    {
        $model = $this->order($order);

        $file = $request->file('receipt');

        if ($file === null) {
            return back()->withErrors([
                'receipt' => (string) __('sivarcart::messages.payment_receipt.invalid_type'),
            ]);
        }

        try {
            $this->submitPaymentReceipt->execute($model, $file);
        } catch (SivarCartException $exception) {
            return back()->withErrors(['receipt' => $exception->getMessage()]);
        }

        Inertia::flash('type', 'success');
        Inertia::flash('receipt_sent', (string) __('sivarcart::storefront.orders.receipt_sent'));

        return back();
    }

    /**
     * The receipt of the payment of an order.
     *
     * The file lives on a private disk, so it is served here and not with an
     * address of the disk: only the buyer of the order reaches it.
     */
    public function receiptShow(string $order): StreamedResponse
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
     * The link the buyer pays the order with.
     */
    public function payment(string $order): RedirectResponse
    {
        $model = $this->order($order);

        try {
            $result = $this->startPayment->execute($model);
        } catch (PaymentGatewayFailed $exception) {
            return back()->withErrors(['payment' => $exception->getMessage()]);
        }

        Inertia::flash('payment_link', [
            'url' => $result->url,
            'reference' => $result->reference,
        ]);

        return redirect()
            ->route('sivarcart.storefront.orders.show', ['order' => $model->uuid]);
    }

    /**
     * An order of the shopper.
     */
    private function order(string $uuid): Order
    {
        $buyer = $this->customers->user();

        return Order::query()
            ->where('uuid', $uuid)
            ->where('customer_id', $buyer->getKey())
            ->firstOrFail();
    }
}
