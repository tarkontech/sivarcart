<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Event;
use Tarkontech\SivarCart\Actions\MarkOrderAsPaid;
use Tarkontech\SivarCart\Data\SettledPayment;
use Tarkontech\SivarCart\Enums\OrderStatus;
use Tarkontech\SivarCart\Enums\PaymentRecordStatus;
use Tarkontech\SivarCart\Events\OrderPaid;
use Tarkontech\SivarCart\Models\PaymentMethod;
use Tarkontech\SivarCart\Services\OrderService;
use Tarkontech\SivarCart\Tests\Support\CheckoutScenario;

it('marks the order as paid', function () {
    Event::fake([OrderPaid::class]);

    $method = PaymentMethod::factory()->cashOnDelivery()->create();
    $scenario = CheckoutScenario::buyer(paymentMethodCode: $method->code);

    $order = app(OrderService::class)->place($scenario->cart, $scenario->data);

    app(MarkOrderAsPaid::class)->execute($order);

    expect($order->fresh()->status)->toBe(OrderStatus::PENDING)
        ->and($order->fresh()->payment_status->value)->toBe('paid')
        ->and($order->fresh()->paid_at)->not->toBeNull();

    Event::assertDispatched(OrderPaid::class);
});

it('marks the pending payment of the order as paid', function () {
    $method = PaymentMethod::factory()->cashOnDelivery()->create();
    $scenario = CheckoutScenario::buyer(paymentMethodCode: $method->code);

    $order = app(OrderService::class)->place($scenario->cart, $scenario->data);

    app(MarkOrderAsPaid::class)->execute($order);

    expect($order->payments->first()->fresh()->status)->toBe(PaymentRecordStatus::PAID)
        ->and($order->payments->first()->fresh()->paid_at)->not->toBeNull();
});

it('turns the reserved units into a sale', function () {
    $method = PaymentMethod::factory()->cashOnDelivery()->create();
    $scenario = CheckoutScenario::buyer(paymentMethodCode: $method->code);

    $order = app(OrderService::class)->place($scenario->cart, $scenario->data);

    app(MarkOrderAsPaid::class)->execute($order);

    expect($scenario->variant->fresh()->stock_quantity)->toBe(24)
        ->and($scenario->variant->fresh()->reserved_quantity)->toBe(0);
});

it('marks a payment the store collected on its own as paid', function () {
    $method = PaymentMethod::factory()->cashOnDelivery()->create();
    $scenario = CheckoutScenario::buyer(paymentMethodCode: $method->code);

    $order = app(OrderService::class)->place($scenario->cart, $scenario->data);
    $payment = $order->payments->first();

    app(MarkOrderAsPaid::class)->execute($order, $payment);

    expect($payment->fresh()->status)->toBe(PaymentRecordStatus::PAID)
        ->and($order->fresh()->status)->toBe(OrderStatus::PENDING);
});

it('writes down how the money arrived when the store collected the payment', function () {
    $method = PaymentMethod::factory()->bankTransfer()->create();
    $scenario = CheckoutScenario::buyer(paymentMethodCode: $method->code);

    $order = app(OrderService::class)->place($scenario->cart, $scenario->data);
    $payment = $order->payments->first();

    app(MarkOrderAsPaid::class)->execute(
        $order,
        $payment,
        null,
        new SettledPayment(
            methodCode: 'cash_on_delivery',
            reference: 'TRANSFERENCIA-1234',
            note: 'La pago un familiar en la sucursal.',
        ),
    );

    expect($payment->fresh()->paid_method_code)->toBe('cash_on_delivery')
        ->and($payment->fresh()->paid_reference)->toBe('TRANSFERENCIA-1234')
        ->and($payment->fresh()->paid_note)->toBe('La pago un familiar en la sucursal.')
        ->and($payment->fresh()->settledMethodCode())->toBe('cash_on_delivery');
});

it('keeps the medium the buyer chose when the staff confirms nothing', function () {
    $method = PaymentMethod::factory()->bankTransfer()->create();
    $scenario = CheckoutScenario::buyer(paymentMethodCode: $method->code);

    $order = app(OrderService::class)->place($scenario->cart, $scenario->data);
    $payment = $order->payments->first();

    app(MarkOrderAsPaid::class)->execute(
        $order,
        $payment,
        null,
        new SettledPayment(methodCode: 'bank_transfer'),
    );

    expect($payment->fresh()->paid_method_code)->toBeNull()
        ->and($payment->fresh()->settledMethodCode())->toBe('bank_transfer');
});

it('marks an order without a payment as paid', function () {
    $scenario = CheckoutScenario::buyer();

    $order = app(OrderService::class)->place($scenario->cart, $scenario->data);

    app(MarkOrderAsPaid::class)->execute($order);

    expect($order->fresh()->status)->toBe(OrderStatus::PENDING)
        ->and($order->fresh()->payments)->toHaveCount(0);
});
