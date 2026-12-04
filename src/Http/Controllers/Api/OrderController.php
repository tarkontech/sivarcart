<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Tarkontech\SivarCart\Actions\StartPayment;
use Tarkontech\SivarCart\Actions\SubmitPaymentReceipt;
use Tarkontech\SivarCart\Exceptions\InvalidPaymentReceipt;
use Tarkontech\SivarCart\Exceptions\SivarCartException;
use Tarkontech\SivarCart\Http\Requests\SubmitPaymentReceiptRequest;
use Tarkontech\SivarCart\Http\Resources\OrderResource;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\PaymentReceipt;

/**
 * The orders of a shopper.
 *
 * An order belongs to the buyer that placed it, so the order of another buyer
 * is not found: the answer is a 404 and never the order itself.
 */
final class OrderController extends ApiController
{
    public function __construct(
        private readonly StartPayment $startPayment,
        private readonly SubmitPaymentReceipt $submitPaymentReceipt,
    ) {
        //
    }

    /**
     * The orders of the buyer.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $buyer = $this->buyer();

        $orders = Order::query()
            ->where('customer_id', $buyer->getKey())
            ->with(['items', 'payments'])
            ->orderByDesc('placed_at')
            ->orderByDesc('id')
            ->paginate(max(1, min($request->integer('per_page', 15), 100)));

        return OrderResource::collection($orders);
    }

    /**
     * An order of the buyer.
     */
    public function show(string $order): OrderResource
    {
        return OrderResource::make($this->order($order)->load(['items', 'payments']));
    }

    /**
     * The proof of a payment the buyer collected on its own.
     *
     * The buyer pays on its own —a bank transfer, for example— and shows what
     * it paid. The receipt waits for the staff of the store.
     */
    public function receiptStore(SubmitPaymentReceiptRequest $request, string $order): JsonResponse
    {
        $model = $this->order($order);

        $file = $request->file('receipt');

        if ($file === null) {
            throw InvalidPaymentReceipt::invalidType();
        }

        try {
            $receipt = $this->submitPaymentReceipt->execute($model, $file);
        } catch (SivarCartException $exception) {
            throw $exception;
        }

        return response()->json([
            'id' => (string) $receipt->uuid,
            'name' => (string) $receipt->original_name,
            'mime_type' => (string) $receipt->mime_type,
            'size' => (int) $receipt->size,
            'uploaded_at' => $receipt->uploaded_at?->toIso8601String(),
        ], 201);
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
    public function payment(string $order): JsonResponse
    {
        $result = $this->startPayment->execute($this->order($order));

        return response()->json([
            'url' => $result->url,
            'reference' => $result->reference,
        ]);
    }

    /**
     * An order of the buyer.
     */
    private function order(string $uuid): Order
    {
        $buyer = $this->buyer();

        return Order::query()
            ->where('uuid', $uuid)
            ->where('customer_id', $buyer->getKey())
            ->firstOrFail();
    }
}
