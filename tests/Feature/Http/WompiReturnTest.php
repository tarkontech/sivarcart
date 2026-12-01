<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Tarkontech\SivarCart\Models\Customer;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\PaymentMethod;
use Tarkontech\SivarCart\Services\OrderService;
use Tarkontech\SivarCart\Tests\Support\CheckoutScenario;

beforeEach(function () {
    config([
        'wompi.client_id' => 'client-de-prueba',
        'wompi.client_secret' => 'secreto-de-prueba',
    ]);
});

/**
 * An order that is waiting for a payment of Wompi, with its buyer signed in.
 */
function wompiPaidOrder(): Order
{
    $method = PaymentMethod::factory()->wompi()->create();
    $scenario = CheckoutScenario::buyer(paymentMethodCode: $method->code);

    $order = app(OrderService::class)->place($scenario->cart, $scenario->data);

    test()->actingAs($scenario->customer, 'sivarcart');

    return $order;
}

/**
 * The parameters of the redirect of Wompi, with the signature it sends.
 *
 * @return array<string, string>
 */
function wompiRedirectParams(string $reference, string $hash = ''): array
{
    $params = [
        'identificadorEnlaceComercio' => $reference,
        'idTransaccion' => 'txn-1',
        'idEnlace' => 'enlace-1',
        'monto' => '25.50',
    ];

    $params['hash'] = $hash !== '' ? $hash : hash_hmac(
        'sha256',
        $params['identificadorEnlaceComercio']
            .$params['idTransaccion']
            .$params['idEnlace']
            .$params['monto'],
        'secreto-de-prueba',
    );

    return $params;
}

it('registers the route of the return', function () {
    expect(Route::has('sivarcart.wompi.return'))->toBeTrue();

    $route = Route::getRoutes()->getByName('sivarcart.wompi.return');

    expect($route)->not->toBeNull()
        ->and($route->uri())->toBe('payments/wompi/return')
        ->and($route->methods())->toContain('GET');
});

it('takes the shopper back to the order they paid', function () {
    $order = wompiPaidOrder();

    $this->get('/payments/wompi/return?'.http_build_query(wompiRedirectParams(
        $order->payments->first()->reference,
    )))->assertRedirect(route('sivarcart.storefront.orders.show', [
        'order' => $order->uuid,
    ]));
});

it('refuses a redirect that was tampered with', function () {
    $order = wompiPaidOrder();

    $this->get('/payments/wompi/return?'.http_build_query(wompiRedirectParams(
        $order->payments->first()->reference,
        'firma-invalida',
    )))->assertRedirect(route('sivarcart.storefront.orders.show', [
        'order' => $order->uuid,
    ]))->assertSessionHasErrors('payment');
});

it('takes the shopper to the orders when the payment is unknown', function () {
    wompiPaidOrder();

    $this->get('/payments/wompi/return?'.http_build_query(wompiRedirectParams(
        'PAGO-DESCONOCIDO',
    )))->assertRedirect(route('sivarcart.storefront.orders.index'))
        ->assertSessionHasErrors('payment');
});

it('takes the shopper to the orders when the redirect names no payment', function () {
    wompiPaidOrder();

    $this->get('/payments/wompi/return')->assertRedirect(route('sivarcart.storefront.orders.index'))
        ->assertSessionHasErrors('payment');
});

it('does not send the shopper to the order of another buyer', function () {
    $order = wompiPaidOrder();

    Customer::factory()->create();

    $this->actingAs(Customer::factory()->create(), 'sivarcart');

    $this->get('/payments/wompi/return?'.http_build_query(wompiRedirectParams(
        $order->payments->first()->reference,
    )))->assertRedirect(route('sivarcart.storefront.orders.show', [
        'order' => $order->uuid,
    ]));

    // The order is not shown to a buyer that did not place it.
    $this->get(route('sivarcart.storefront.orders.show', ['order' => $order->uuid]))
        ->assertNotFound();
});
