<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Admin;

use DateTimeInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Tarkontech\SivarCart\Enums\OrderStatus;
use Tarkontech\SivarCart\Models\Brand;
use Tarkontech\SivarCart\Models\Category;
use Tarkontech\SivarCart\Models\Customer;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\Payment;
use Tarkontech\SivarCart\Models\PaymentMethod;
use Tarkontech\SivarCart\Models\PaymentReceipt;
use Tarkontech\SivarCart\Models\PaymentTransaction;
use Tarkontech\SivarCart\Models\Product;
use Tarkontech\SivarCart\Models\ProductImage;
use Tarkontech\SivarCart\Models\ProductVariant;
use Tarkontech\SivarCart\Models\ShippingMethod;
use Tarkontech\SivarCart\Models\StoreRole;
use Tarkontech\SivarCart\Payments\WompiPayloadDetails;
use Tarkontech\SivarCart\Services\HomepageService;
use Tarkontech\SivarCart\Support\Media;
use Throwable;

/**
 * The shape the panel shows.
 *
 * The panel is an Inertia application and the props it receives are plain
 * data: a model is never handed to the browser as it is. This class is what
 * decides what leaves the server, so a field the panel does not show —the
 * notes of the order, the metadata of the store— never travels.
 */
final class AdminPresenter
{
    /**
     * The tone a state of the store is shown with.
     *
     * The tone says at a glance how the staff has to read the state. The
     * panel maps it to the colors of its own design system.
     */
    public static function tone(string $value): string
    {
        return match ($value) {
            'paid', 'delivered', 'published', 'active', 'completed' => 'success',
            'pending', 'processing', 'unpaid', 'reserved' => 'warning',
            'failed', 'cancelled', 'refunded', 'returned', 'draft', 'inactive' => 'danger',
            default => 'neutral',
        };
    }

    /**
     * One order of the list of the panel.
     *
     * @return array{uuid: string, number: string, customer: string, date: string|null, total: float, currency: string, status: array{value: string, label: string, tone: string}, payment: array{value: string, label: string, tone: string}}
     */
    public static function orderListItem(Order $order): array
    {
        return [
            'uuid' => (string) $order->uuid,
            'number' => (string) $order->order_number,
            'customer' => (string) $order->customer_name,
            'date' => self::date($order->placed_at),
            'total' => (float) $order->total,
            'currency' => (string) $order->currency,
            'status' => self::state($order->status->value, $order->status->label()),
            'payment' => self::state($order->payment_status->value, $order->payment_status->label()),
        ];
    }

    /**
     * One move the staff of the store can make to an order.
     *
     * A move is not a state: the staff reads it as the door it opens, so it
     * carries the tone of the door and not the tone of the state it leads to.
     *
     * @return array{value: string, label: string, tone: string}
     */
    public static function move(OrderStatus $status): array
    {
        return [
            'value' => $status->value,
            'label' => $status->label(),
            'tone' => match ($status->value) {
                'processing', 'delivered' => 'success',
                'shipped' => 'warning',
                'cancelled', 'refunded', 'returned' => 'danger',
                default => 'neutral',
            },
        ];
    }

    /**
     * One order of the detail of the panel.
     *
     * @param  array<string, string>  $methodLabels
     * @return array{uuid: string, number: string, date: string|null, currency: string, status: array{value: string, label: string, tone: string}, payment: array{value: string, label: string, tone: string}, items: list<array{name: string, product_name: string|null, variant_label: string|null, sku: string|null, quantity: int, unit_price: float, line_total: float}>, totals: array{subtotal: float, discount: float, tax: float, shipping: float, total: float, tax_rate: float|null}, buyer: array{name: string, email: string, phone: string}, receipt: array<string, mixed>|null, payment_detail: array<string, mixed>|null, timeline: list<array{date: string|null, label: string|null, tone: string, axis: string, value: string, payment: string|null, payment_tone: string}>}
     */
    public static function orderDetail(Order $order, array $methodLabels = []): array
    {
        $items = [];

        foreach ($order->items as $item) {
            /*
            | The line keeps the name it was sold with, but the panel reads the
            | name of the product of the catalog: a line that was written with
            | something else —an identifier, the name of the variant— is shown
            | with the name of the product it belongs to. When the product is
            | not in the catalog anymore, the name of the line is the one left.
            */
            $product = $item->product;
            $variant = $item->variant;
            $variantName = $variant instanceof ProductVariant ? self::text($variant->name) : null;

            $items[] = [
                'name' => (string) $item->name,
                'product_name' => $product instanceof Product ? (string) $product->name : null,
                'variant_label' => $variantName,
                'sku' => self::text($item->sku),
                'quantity' => (int) $item->quantity,
                'unit_price' => (float) $item->unit_price,
                'line_total' => (float) $item->line_total,
            ];
        }

        return [
            'uuid' => (string) $order->uuid,
            'number' => (string) $order->order_number,
            'date' => self::date($order->placed_at),
            'currency' => (string) $order->currency,
            'status' => self::state($order->status->value, $order->status->label()),
            'payment' => self::state($order->payment_status->value, $order->payment_status->label()),
            'items' => $items,
            'totals' => [
                'subtotal' => (float) $order->subtotal,
                'discount' => (float) $order->discount_total,
                'tax' => (float) $order->tax_total,
                'shipping' => (float) $order->shipping_total,
                'total' => (float) $order->total,
                'tax_rate' => self::taxRateOf($order),
            ],
            'buyer' => [
                'name' => (string) $order->customer_name,
                'email' => (string) $order->customer_email,
                'phone' => (string) $order->customer_phone,
            ],
            'receipt' => self::receipt($order),
            'payment_detail' => self::paymentDetailOf($order, $methodLabels),
            'timeline' => self::timelineOf($order),
        ];
    }

    /**
     * The tax rate the lines of an order pay.
     *
     * The rate is frozen in the lines when the order is placed, so it is the
     * rate the store charged. When the lines do not pay the same rate, the
     * highest one is the one the panel shows.
     */
    private static function taxRateOf(Order $order): ?float
    {
        $rates = [];

        foreach ($order->items as $item) {
            $rates[] = (float) $item->tax_rate;
        }

        if ($rates === []) {
            return null;
        }

        return max($rates);
    }

    /**
     * The history of an order, as the panel reads it.
     *
     * Every change of the order is one entry: the date it happened, the title
     * of the event, the state it left behind and the state the payment was in
     * at that moment. The order itself is the first event of its history: the
     * moment the buyer placed it.
     *
     * @return list<array{date: string|null, label: string|null, tone: string, axis: string, value: string, payment: string|null, payment_tone: string}>
     */
    private static function timelineOf(Order $order): array
    {
        /*
        | The history is walked from the oldest change to the newest one, so
        | the payment of the order is known at every moment of it.
        */
        $payment = null;

        $entries = [
            [
                'date' => self::date($order->placed_at),
                'label' => null,
                'tone' => 'neutral',
                'axis' => 'created',
                'value' => 'created',
                'payment' => null,
                'payment_tone' => 'neutral',
            ],
        ];

        foreach ($order->statusHistories->sortBy('created_at') as $history) {
            $isPayment = $history->axis->value === 'payment';

            if ($isPayment) {
                $payment = $history->payment_status;
            }

            $state = $isPayment ? $history->payment_status : $history->status;

            if ($state === null) {
                continue;
            }

            $value = $state->value;

            $entries[] = [
                'date' => self::date($history->created_at),
                'label' => $state->label(),
                'tone' => self::tone($value),
                'axis' => $isPayment ? 'payment' : 'status',
                'value' => $value,
                'payment' => $payment?->label(),
                'payment_tone' => $payment === null ? 'neutral' : self::tone($payment->value),
            ];
        }

        return array_reverse($entries);
    }

    /**
     * The proof the buyer sent of a payment it collected on its own.
     *
     * The file is on a private disk, so it travels with the address of the
     * route of the panel and not with the address of the disk.
     *
     * @return array{url: string, name: string, mime_type: string, size: int, uploaded_at: string|null, is_image: bool}|null
     */
    private static function receipt(Order $order): ?array
    {
        $payment = $order->relationLoaded('payments') ? $order->payments->first() : null;

        if ($payment === null) {
            return null;
        }

        $receipt = $payment->relationLoaded('receipt')
            ? $payment->receipt
            : $payment->receipt()->first();

        if (! $receipt instanceof PaymentReceipt) {
            return null;
        }

        return [
            'url' => route('sivarcart.admin.orders.receipt.show', ['order' => (string) $order->uuid]),
            'name' => (string) $receipt->original_name,
            'mime_type' => (string) $receipt->mime_type,
            'size' => (int) $receipt->size,
            'uploaded_at' => self::date($receipt->uploaded_at),
            'is_image' => $receipt->isImage(),
        ];
    }

    /**
     * The payment of an order, as the panel shows it.
     *
     * The payment carries the money and the transactions are the attempts the
     * gateway made. The medium is the way the money arrived: the one the
     * staff confirmed, the one the gateway reported, or the one the buyer
     * chose.
     *
     * @param  array<string, string>  $methodLabels
     * @return array{reference: string, status: array{value: string, label: string, tone: string}, method_code: string, method_label: string, medium_code: string|null, medium_label: string|null, paid_method_code: string|null, paid_method_label: string|null, paid_reference: string|null, paid_note: string|null, amount: float, currency: string, gateway: string|null, gateway_reference: string|null, paid_at: string|null, failed_at: string|null, failure_reason: string|null, refunded_amount: float, attempt_count: int, transactions: list<array{status: array{value: string, label: string, tone: string}, is_approved: bool, is_production: bool, payment_method: string|null, payment_method_label: string|null, authorization_code: string|null, gateway_transaction_id: string|null, gateway_payment_attempt_id: string|null, gateway_payment_link_id: string|null, merchant_reference: string|null, amount: float, currency: string, occurred_at: string|null, payload_rows: list<array{key: string, label: string, value: string}>}>}
     */
    public static function paymentDetail(Payment $payment, array $methodLabels = []): array
    {
        $medium = self::medium($payment, $methodLabels);

        $transactions = [];

        foreach (self::transactions($payment) as $transaction) {
            $transactions[] = self::paymentTransaction($transaction);
        }

        return [
            'reference' => (string) $payment->reference,
            'status' => self::state($payment->status->value, $payment->status->label()),
            'method_code' => (string) $payment->method_code,
            'method_label' => self::methodLabel((string) $payment->method_code, $methodLabels),
            'medium_code' => $medium['code'],
            'medium_label' => $medium['label'],
            'paid_method_code' => self::text($payment->paid_method_code),
            'paid_method_label' => self::text($payment->paid_method_code) === null
                ? null
                : self::methodLabel((string) $payment->paid_method_code, $methodLabels),
            'paid_reference' => self::text($payment->paid_reference),
            'paid_note' => self::text($payment->paid_note),
            'amount' => (float) $payment->amount,
            'currency' => (string) $payment->currency,
            'gateway' => self::text($payment->gateway),
            'gateway_reference' => self::text($payment->gateway_reference),
            'paid_at' => self::date($payment->paid_at),
            'failed_at' => self::date($payment->failed_at),
            'failure_reason' => self::text($payment->failure_reason),
            'refunded_amount' => (float) $payment->refunded_amount,
            'attempt_count' => (int) $payment->attempt_count,
            'transactions' => $transactions,
        ];
    }

    /**
     * One transaction of a payment, as the panel shows it.
     *
     * The rows of the notice are the ones Wompi sent, with a name a person
     * reads. The notice is never modified: it is shown as it came.
     *
     * @return array{status: array{value: string, label: string, tone: string}, is_approved: bool, is_production: bool, payment_method: string|null, payment_method_label: string|null, authorization_code: string|null, gateway_transaction_id: string|null, gateway_payment_attempt_id: string|null, gateway_payment_link_id: string|null, merchant_reference: string|null, amount: float, currency: string, occurred_at: string|null, payload_rows: list<array{key: string, label: string, value: string}>}
     */
    public static function paymentTransaction(PaymentTransaction $transaction): array
    {
        $medium = self::mediumOfTransaction($transaction);

        return [
            'status' => self::state($transaction->status->value, $transaction->status->label()),
            'is_approved' => (bool) $transaction->is_approved,
            'is_production' => (bool) $transaction->is_production,
            'payment_method' => $medium,
            'payment_method_label' => $medium === null ? null : self::wompiMediumLabel($medium),
            'authorization_code' => self::text($transaction->authorization_code),
            'gateway_transaction_id' => self::text($transaction->gateway_transaction_id),
            'gateway_payment_attempt_id' => self::text($transaction->gateway_payment_attempt_id),
            'gateway_payment_link_id' => self::text($transaction->gateway_payment_link_id),
            'merchant_reference' => self::text($transaction->merchant_reference),
            'amount' => (float) $transaction->amount,
            'currency' => (string) $transaction->currency,
            'occurred_at' => self::date($transaction->occurred_at),
            'payload_rows' => WompiPayloadDetails::rows($transaction->raw_payload),
        ];
    }

    /**
     * One payment of the list of the panel.
     *
     * @param  array<string, string>  $methodLabels
     * @return array{uuid: string, order_uuid: string, order_number: string, customer: string, method_label: string, medium_label: string|null, reference: string, amount: float, currency: string, status: array{value: string, label: string, tone: string}, date: string|null, transaction_id: string|null}
     */
    public static function paymentListItem(Payment $payment, array $methodLabels = []): array
    {
        $medium = self::medium($payment, $methodLabels);

        $order = $payment->order;

        $transactions = self::transactions($payment);

        $transaction = $transactions->first(
            fn (PaymentTransaction $transaction): bool => $transaction->is_approved,
        ) ?? $transactions->first();

        return [
            'uuid' => (string) $payment->uuid,
            'order_uuid' => $order instanceof Order ? (string) $order->uuid : '',
            'order_number' => $order instanceof Order ? (string) $order->order_number : '',
            'customer' => $order instanceof Order ? (string) $order->customer_name : '',
            'method_label' => self::methodLabel((string) $payment->method_code, $methodLabels),
            'medium_label' => $medium['label'],
            'reference' => (string) $payment->reference,
            'amount' => (float) $payment->amount,
            'currency' => (string) $payment->currency,
            'status' => self::state($payment->status->value, $payment->status->label()),
            'date' => self::date($payment->paid_at ?? $payment->created_at),
            'transaction_id' => $transaction instanceof PaymentTransaction
                ? self::text($transaction->gateway_transaction_id)
                : null,
        ];
    }

    /**
     * The payment of an order, when the order has one.
     *
     * @param  array<string, string>  $methodLabels
     * @return array<string, mixed>|null
     */
    private static function paymentDetailOf(Order $order, array $methodLabels): ?array
    {
        $payment = $order->relationLoaded('payments') ? $order->payments->first() : null;

        if (! $payment instanceof Payment) {
            return null;
        }

        return self::paymentDetail($payment, $methodLabels);
    }

    /**
     * The medium the money arrived with.
     *
     * The staff knows it when the store collected the payment on its own, the
     * gateway reports it when it charged, and the buyer chose it when nobody
     * knows anything else.
     *
     * @param  array<string, string>  $methodLabels
     * @return array{code: string|null, label: string|null}
     */
    private static function medium(Payment $payment, array $methodLabels): array
    {
        $confirmed = self::text($payment->paid_method_code);

        if ($confirmed !== null) {
            return [
                'code' => $confirmed,
                'label' => self::methodLabel($confirmed, $methodLabels),
            ];
        }

        $transactions = self::transactions($payment);

        $transaction = $transactions->first(
            fn (PaymentTransaction $transaction): bool => $transaction->is_approved,
        ) ?? $transactions->first();

        $reported = $transaction instanceof PaymentTransaction
            ? self::mediumOfTransaction($transaction)
            : null;

        if ($reported !== null) {
            return [
                'code' => $reported,
                'label' => self::wompiMediumLabel($reported),
            ];
        }

        return [
            'code' => (string) $payment->method_code,
            'label' => self::methodLabel((string) $payment->method_code, $methodLabels),
        ];
    }

    /**
     * The transactions of a payment, the newest one first.
     *
     * @return Collection<int, PaymentTransaction>
     */
    private static function transactions(Payment $payment): Collection
    {
        return $payment->transactions
            ->sort(function (PaymentTransaction $left, PaymentTransaction $right): int {
                $leftDate = $left->occurred_at?->getTimestamp() ?? 0;
                $rightDate = $right->occurred_at?->getTimestamp() ?? 0;

                if ($leftDate !== $rightDate) {
                    return $rightDate <=> $leftDate;
                }

                return (int) $right->getKey() <=> (int) $left->getKey();
            })
            ->values();
    }

    /**
     * The medium of a transaction, as the gateway named it.
     *
     * The cast of the package only knows the forms of payment of today, so a
     * medium Wompi adds later is read from the attribute itself: the audit
     * has to show what the gateway reported.
     */
    private static function mediumOfTransaction(PaymentTransaction $transaction): ?string
    {
        $medium = $transaction->payment_method?->value;

        if (is_string($medium)) {
            return $medium;
        }

        $raw = $transaction->getAttributes()['payment_method'] ?? null;

        return is_string($raw) && $raw !== '' ? $raw : null;
    }

    /**
     * The name of a payment method of the store.
     *
     * @param  array<string, string>  $methodLabels
     */
    private static function methodLabel(string $code, array $methodLabels): string
    {
        $label = $methodLabels[$code] ?? null;

        return is_string($label) && $label !== '' ? $label : $code;
    }

    /**
     * The name a person reads for a medium of payment of Wompi.
     */
    private static function wompiMediumLabel(string $code): string
    {
        $translation = trans("sivarcart::messages.wompi_payment_method.{$code}");

        if (! is_string($translation) || $translation === "sivarcart::messages.wompi_payment_method.{$code}") {
            return $code;
        }

        return $translation;
    }

    /**
     * A text of the store, when it is there.
     */
    private static function text(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }

    /**
     * One product of the catalog of the panel.
     *
     * @return array{uuid: string, name: string, sku: string|null, price_min: float|null, price_max: float|null, stock: int, status: array{value: string, label: string, tone: string}, thumbnail: string|null}
     */
    public static function productListItem(Product $product): array
    {
        $range = $product->priceRange();
        $variant = $product->defaultVariant();

        return [
            'uuid' => (string) $product->uuid,
            'name' => (string) $product->name,
            'sku' => $product->sku(),
            'price_min' => $range === null ? null : (float) $range['min'],
            'price_max' => $range === null ? null : (float) $range['max'],
            'stock' => $variant === null ? 0 : (int) $variant->stock_quantity,
            'status' => self::state($product->status->value, $product->status->label()),
            'thumbnail' => self::fileUrl($product->thumbnail_path),
        ];
    }

    /**
     * The product the form of the panel writes.
     *
     * A product that does not exist yet is an empty form, so the screen of
     * "new product" and the screen of "edit product" are the same one.
     *
     * @return array{uuid: string|null, name: string, slug: string, short_description: string, description: string, status: string, type: string, is_featured: bool, is_virtual: bool, brand_id: int|null, weight: float|null, categories: list<int>, variants: list<array{uuid: string|null, name: string, sku: string, barcode: string, price: string, compare_at_price: string, cost_price: string, stock_quantity: int, low_stock_threshold: int|null, is_default: bool, is_active: bool, images: list<array{uuid: string, url: string, thumb: string, alt: string|null, is_primary: bool, position: int, variant_uuid: string|null, variant_name: string|null}>}>, images: list<array{uuid: string, url: string, thumb: string, alt: string|null, is_primary: bool, position: int, variant_uuid: string|null, variant_name: string|null}>}
     */
    public static function productForm(?Product $product): array
    {
        if (! $product instanceof Product) {
            return [
                'uuid' => null,
                'name' => '',
                'slug' => '',
                'short_description' => '',
                'description' => '',
                'status' => 'draft',
                'type' => 'simple',
                'is_featured' => false,
                'is_virtual' => false,
                'brand_id' => null,
                'weight' => null,
                'categories' => [],
                'variants' => [self::emptyVariant()],
                'images' => [],
            ];
        }

        $categories = [];

        foreach ($product->categories as $category) {
            $categories[] = (int) $category->getKey();
        }

        $variants = [];

        foreach ($product->variants->sortBy('position') as $variant) {
            $variants[] = self::variant($variant);
        }

        return [
            'uuid' => (string) $product->uuid,
            'name' => (string) $product->name,
            'slug' => (string) $product->slug,
            'short_description' => (string) ($product->short_description ?? ''),
            'description' => (string) ($product->description ?? ''),
            'status' => $product->status->value,
            'type' => $product->type->value,
            'is_featured' => (bool) $product->is_featured,
            'is_virtual' => (bool) $product->is_virtual,
            'brand_id' => $product->brand_id === null ? null : (int) $product->brand_id,
            'weight' => $product->weight === null ? null : (float) $product->weight,
            'categories' => $categories,
            'variants' => $variants,
            'images' => self::images($product->images),
        ];
    }

    /**
     * One variant of the form of the panel.
     *
     * @return array{uuid: string|null, name: string, sku: string, barcode: string, price: string, compare_at_price: string, cost_price: string, stock_quantity: int, low_stock_threshold: int|null, is_default: bool, is_active: bool, images: list<array{uuid: string, url: string, thumb: string, alt: string|null, is_primary: bool, position: int, variant_uuid: string|null, variant_name: string|null}>}
     */
    public static function variant(ProductVariant $variant): array
    {
        return [
            'uuid' => (string) $variant->uuid,
            'name' => (string) ($variant->name ?? ''),
            'sku' => (string) ($variant->sku ?? ''),
            'barcode' => (string) ($variant->barcode ?? ''),
            'price' => (string) $variant->price,
            'compare_at_price' => (string) ($variant->compare_at_price ?? ''),
            'cost_price' => (string) ($variant->cost_price ?? ''),
            'stock_quantity' => (int) $variant->stock_quantity,
            'low_stock_threshold' => $variant->low_stock_threshold === null ? null : (int) $variant->low_stock_threshold,
            'is_default' => (bool) $variant->is_default,
            'is_active' => (bool) $variant->is_active,
            'images' => self::images($variant->images),
        ];
    }

    /**
     * The variant of a product that does not exist yet.
     *
     * A product always owns a sellable unit, so the form of a new product
     * starts with one.
     *
     * @return array{uuid: string|null, name: string, sku: string, barcode: string, price: string, compare_at_price: string, cost_price: string, stock_quantity: int, low_stock_threshold: int|null, is_default: bool, is_active: bool, images: list<array{uuid: string, url: string, thumb: string, alt: string|null, is_primary: bool, position: int, variant_uuid: string|null, variant_name: string|null}>}
     */
    public static function emptyVariant(): array
    {
        return [
            'uuid' => null,
            'name' => '',
            'sku' => '',
            'barcode' => '',
            'price' => '0',
            'compare_at_price' => '',
            'cost_price' => '',
            'stock_quantity' => 0,
            'low_stock_threshold' => null,
            'is_default' => true,
            'is_active' => true,
            'images' => [],
        ];
    }

    /**
     * The images of a gallery of the panel.
     *
     * @param  iterable<ProductImage>  $images
     * @return list<array{uuid: string, url: string, thumb: string, alt: string|null, is_primary: bool, position: int, variant_uuid: string|null, variant_name: string|null}>
     */
    public static function images(iterable $images): array
    {
        $list = [];

        foreach ($images as $image) {
            $list[] = self::productImage($image);
        }

        return $list;
    }

    /**
     * One image of a gallery of the panel.
     *
     * The gallery of a product holds the images of the product and the ones
     * of its variants, so the image says which variant it is of.
     *
     * @return array{uuid: string, url: string, thumb: string, alt: string|null, is_primary: bool, position: int, variant_uuid: string|null, variant_name: string|null}
     */
    public static function productImage(ProductImage $image): array
    {
        $thumbnail = Media::firstThumbnailName();

        $variant = $image->product_variant_id === null ? null : $image->variant;

        return [
            'uuid' => (string) $image->uuid,
            'url' => $image->getUrl(),
            'thumb' => $thumbnail === null || ! $image->hasGeneratedConversion($thumbnail)
                ? $image->getUrl()
                : $image->getUrl($thumbnail),
            'alt' => $image->alt === null ? null : (string) $image->alt,
            'is_primary' => (bool) $image->is_primary,
            'position' => (int) $image->position,
            'variant_uuid' => $variant instanceof ProductVariant ? (string) $variant->uuid : null,
            'variant_name' => $variant instanceof ProductVariant ? ($variant->name === null ? null : (string) $variant->name) : null,
        ];
    }

    /**
     * One category of the catalog of the panel.
     *
     * @return array{uuid: string, id: int, name: string, slug: string, description: string, parent_id: int|null, position: int, is_active: bool, is_featured: bool, products: int}
     */
    public static function category(Category $category): array
    {
        return [
            'uuid' => (string) $category->uuid,
            'id' => (int) $category->getKey(),
            'name' => (string) $category->name,
            'slug' => (string) $category->slug,
            'description' => (string) ($category->description ?? ''),
            'parent_id' => $category->parent_id === null ? null : (int) $category->parent_id,
            'position' => (int) $category->position,
            'is_active' => (bool) $category->is_active,
            'is_featured' => (bool) $category->is_featured,
            'products' => (int) ($category->products_count ?? 0),
        ];
    }

    /**
     * One brand of the catalog of the panel.
     *
     * @return array{id: int, name: string, slug: string, description: string, position: int, is_active: bool, products: int, logo: string|null}
     */
    public static function brand(Brand $brand): array
    {
        return [
            'id' => (int) $brand->getKey(),
            'name' => (string) $brand->name,
            'slug' => (string) $brand->slug,
            'description' => (string) ($brand->description ?? ''),
            'position' => (int) $brand->position,
            'is_active' => (bool) $brand->is_active,
            'products' => (int) ($brand->products_count ?? 0),
            'logo' => self::fileUrl($brand->logo_path),
        ];
    }

    /**
     * One shipping method of the panel.
     *
     * @return array{uuid: string, code: string, name: string, type: string, type_label: string, price: float, min_order_amount: float|null, max_order_amount: float|null, estimated_days: int|null, instructions: string, position: int, is_active: bool}
     */
    public static function shippingMethod(ShippingMethod $method): array
    {
        return [
            'uuid' => (string) $method->uuid,
            'code' => (string) $method->code,
            'name' => (string) $method->name,
            'type' => $method->type->value,
            'type_label' => $method->type->label(),
            'price' => (float) $method->price,
            'min_order_amount' => $method->min_order_amount === null ? null : (float) $method->min_order_amount,
            'max_order_amount' => $method->max_order_amount === null ? null : (float) $method->max_order_amount,
            'estimated_days' => $method->estimated_days === null ? null : (int) $method->estimated_days,
            'instructions' => (string) ($method->instructions ?? ''),
            'position' => (int) $method->position,
            'is_active' => (bool) $method->is_active,
        ];
    }

    /**
     * One payment method of the panel.
     *
     * The credentials never travel: the panel is told whether they are there
     * and not what they are.
     *
     * @return array{uuid: string, code: string, name: string, type: string, type_label: string, requires_receipt: bool, driver: string|null, instructions: string, icon: string|null, position: int, is_active: bool, has_credentials: bool}
     */
    public static function paymentMethod(PaymentMethod $method): array
    {
        $credentials = $method->credentials;

        return [
            'uuid' => (string) $method->uuid,
            'code' => (string) $method->code,
            'name' => (string) $method->name,
            'type' => $method->type->value,
            'type_label' => $method->type->label(),
            'requires_receipt' => $method->requiresReceipt(),
            'driver' => $method->driver === null ? null : (string) $method->driver,
            'instructions' => (string) ($method->instructions ?? ''),
            'icon' => $method->icon === null ? null : (string) $method->icon,
            'position' => (int) $method->position,
            'is_active' => (bool) $method->is_active,
            'has_credentials' => is_array($credentials) && $credentials !== [],
        ];
    }

    /**
     * The credentials of a payment method, as the form carries them.
     *
     * The values are not sent: the staff only sees the keys, and writes the
     * values again when they want to change them.
     *
     * @return list<array{key: string, value: string}>
     */
    public static function paymentCredentials(PaymentMethod $method): array
    {
        $credentials = $method->credentials;

        if (! is_array($credentials)) {
            return [];
        }

        $pairs = [];

        foreach ($credentials as $key => $value) {
            if (! is_string($key)) {
                continue;
            }

            $pairs[] = ['key' => $key, 'value' => ''];
        }

        return $pairs;
    }

    /**
     * One member of the staff of the store.
     *
     * @param  list<string>  $roles
     * @return array{id: int, name: string|null, email: string|null, roles: list<string>}
     */
    public static function staffMember(Model $user, array $roles): array
    {
        $name = $user->getAttribute('name');
        $email = $user->getAttribute('email');

        return [
            'id' => (int) $user->getKey(),
            'name' => is_string($name) ? $name : null,
            'email' => is_string($email) ? $email : null,
            'roles' => $roles,
        ];
    }

    /**
     * The address of a file of the store.
     */
    public static function fileUrl(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        try {
            return Storage::disk(Media::disk())->url($path);
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * One buyer of the panel.
     *
     * @return array{email: string, name: string, phone: string, orders: int}
     */
    public static function customerListItem(Customer $customer): array
    {
        $name = trim($customer->first_name.' '.$customer->last_name);

        return [
            'email' => (string) $customer->email,
            'name' => $name,
            'phone' => (string) ($customer->phone ?? ''),
            'orders' => (int) ($customer->orders_count ?? 0),
        ];
    }

    /**
     * One role of the staff of the store.
     *
     * The permissions of the vocabulary that the role grants are sent apart
     * from the ones it holds: a role that holds "*" grants everything, and
     * the panel has to show that without pretending the role lists them one
     * by one.
     *
     * @return array{name: string, slug: string, description: string, permissions: list<string>, granted: list<string>, staff: int}
     */
    public static function role(StoreRole $role): array
    {
        $permissions = [];

        foreach ($role->permissions ?? [] as $permission) {
            if (is_string($permission)) {
                $permissions[] = $permission;
            }
        }

        $granted = [];

        foreach (AdminPermissions::all() as $permission) {
            if ($role->hasPermission($permission)) {
                $granted[] = $permission;
            }
        }

        return [
            'name' => (string) $role->name,
            'slug' => (string) $role->slug,
            'description' => (string) ($role->description ?? ''),
            'permissions' => $permissions,
            'granted' => $granted,
            'staff' => (int) ($role->users_count ?? 0),
        ];
    }

    /**
     * The portada the staff of the store configures.
     *
     * The texts come back empty when they are empty, so the form shows an
     * empty field and not the word "null". The sections travel with the
     * title the merchant wrote and with the one the store uses when he does
     * not, so the screen can show the default as a hint.
     *
     * @return array{title: string, subtitle: string, body: string, cta_label: string, cta_url: string, background_color: string, overlay: int, background: string|null, image: string|null, sections: list<array{key: string, label: string, enabled: bool, title: string, default_title: string|null}>}
     */
    public static function homepage(HomepageService $homepage): array
    {
        $hero = $homepage->hero();

        $sections = [];

        foreach ($homepage->sections() as $section) {
            $sections[] = [
                'key' => $section['key'],
                'label' => $section['label'],
                'enabled' => $section['enabled'],
                'title' => $section['title'] ?? '',
                'default_title' => $section['default_title'],
            ];
        }

        return [
            'title' => $hero['title'] ?? '',
            'subtitle' => $hero['subtitle'] ?? '',
            'body' => $hero['body'] ?? '',
            'cta_label' => $hero['cta_label'] ?? '',
            'cta_url' => $hero['cta_url'] ?? '',
            'background_color' => $hero['background_color'] ?? '',
            'overlay' => $hero['overlay'],
            'background' => self::fileUrl($hero['background_path']),
            'image' => self::fileUrl($hero['image_path']),
            'sections' => $sections,
        ];
    }

    /**
     * A page of a list, with the data the panel shows.
     *
     * The items are presented one by one, so the panel never receives a model
     * as it is. The shape is the one the panel needs: the rows and the numbers
     * of the pagination.
     *
     * @template T of \Illuminate\Database\Eloquent\Model
     *
     * @param  LengthAwarePaginator<int, T>  $paginator
     * @param  callable(T): array<string, mixed>  $present
     * @return array{data: list<array<string, mixed>>, meta: array{current_page: int, last_page: int, per_page: int, total: int, from: int|null, to: int|null}}
     */
    public static function paginate(LengthAwarePaginator $paginator, callable $present): array
    {
        $items = [];

        foreach ($paginator->items() as $item) {
            $items[] = $present($item);
        }

        return [
            'data' => $items,
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
        ];
    }

    /**
     * A state of the store, with its label and the tone it is shown with.
     *
     * @return array{value: string, label: string, tone: string}
     */
    public static function state(string $value, string $label): array
    {
        return [
            'value' => $value,
            'label' => $label,
            'tone' => self::tone($value),
        ];
    }

    /**
     * A date of the panel, in the format the panel has always used.
     */
    public static function date(?DateTimeInterface $date): ?string
    {
        return $date?->format('d/m/Y H:i');
    }
}
