<?php

declare(strict_types=1);

use Inertia\Testing\AssertableInertia as Assert;
use Tarkontech\SivarCart\Actions\HandleWompiPayment;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\PaymentMethod;
use Tarkontech\SivarCart\Models\StoreRole;
use Tarkontech\SivarCart\Services\OrderService;
use Tarkontech\SivarCart\Tests\Support\CheckoutScenario;
use Tarkontech\SivarCart\Tests\Support\WompiPayload;
use Workbench\App\Models\User;

/**
 * Sign a member of the staff of the store in.
 *
 * @param  list<string>  $permissions
 */
function staffOfThePayments(array $permissions = ['*']): User
{
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => $permissions]));

    test()->actingAs($user);

    return $user;
}

/**
 * An order that was paid with Wompi, with the transaction the gateway
 * reported.
 */
function orderPaidByWompi(): Order
{
    $method = PaymentMethod::factory()->wompi()->create();
    $scenario = CheckoutScenario::buyer(paymentMethodCode: $method->code);

    $order = app(OrderService::class)->place($scenario->cart, $scenario->data);

    app(HandleWompiPayment::class)->execute(
        WompiPayload::approved($order->payments->first()->reference),
    );

    return $order;
}

it('shows the payment of the order to the staff of the store', function () {
    staffOfThePayments();

    $order = orderPaidByWompi();

    $this->get('/sivarcart/admin/orders/'.$order->uuid)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('order.payment_detail.reference', $order->payments->first()->reference)
            ->where('order.payment_detail.status.value', 'paid')
            ->where('order.payment_detail.method_label', 'Wompi')
            ->where('order.payment_detail.medium_code', 'PagoNormal')
            ->where('order.payment_detail.medium_label', 'Pago normal')
            ->where('order.payment_detail.transactions.0.gateway_transaction_id', 'txn-1')
            ->where('order.payment_detail.transactions.0.authorization_code', '123456')
            ->where('order.payment_detail.transactions.0.gateway_payment_link_id', 'enlace-1')
            ->where('order.payment_detail.transactions.0.payment_method_label', 'Pago normal')
            ->where('order.payment_detail.transactions.0.is_approved', true)
            ->where('order.payment_detail.transactions.0.is_production', true),
        );
});

it('shows the notice that Wompi sent with the transaction', function () {
    staffOfThePayments();

    $order = orderPaidByWompi();

    $this->get('/sivarcart/admin/orders/'.$order->uuid)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('order.payment_detail.transactions.0.payload_rows', function (mixed $rows): bool {
                $found = ['cliente.email' => false, 'IdTransaccion' => false];

                foreach (collect($rows) as $row) {
                    $key = $row['key'] ?? null;

                    if ($key === 'cliente.email' && $row['value'] === 'pagador@ejemplo.com') {
                        $found['cliente.email'] = true;
                    }

                    if ($key === 'IdTransaccion' && $row['label'] === 'ID. Transacción') {
                        $found['IdTransaccion'] = true;
                    }
                }

                return $found['cliente.email'] && $found['IdTransaccion'];
            }),
        );
});

it('shows the payment of an order the store collected on its own', function () {
    staffOfThePayments();

    $method = PaymentMethod::factory()->bankTransfer()->create();
    $scenario = CheckoutScenario::buyer(paymentMethodCode: $method->code);

    $order = app(OrderService::class)->place($scenario->cart, $scenario->data);

    $this->get('/sivarcart/admin/orders/'.$order->uuid)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('order.payment_detail.method_label', 'Transferencia bancaria')
            ->where('order.payment_detail.medium_code', 'bank_transfer')
            ->has('order.payment_detail.transactions', 0)
            ->has('paymentMethods', 1),
        );
});

it('lists the payments of the store', function () {
    staffOfThePayments();

    $order = orderPaidByWompi();

    $this->get('/sivarcart/admin/payments')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('payments.data', 1)
            ->where('payments.data.0.order_number', $order->order_number)
            ->where('payments.data.0.reference', $order->payments->first()->reference)
            ->where('payments.data.0.transaction_id', 'txn-1')
            ->where('payments.data.0.medium_label', 'Pago normal')
            ->where('payments.data.0.status.value', 'paid')
            ->where('filters.q', '')
            ->where('filters.status', '')
            ->where('filters.method', ''),
        );
});

it('finds a payment by the numbers the gateway wrote', function () {
    staffOfThePayments();

    orderPaidByWompi();

    foreach (['txn-1', '123456', 'enlace-1', 'PAY-'] as $search) {
        $this->get('/sivarcart/admin/payments?q='.$search)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('payments.data', 1));
    }
});

it('finds no payment when the numbers are not there', function () {
    staffOfThePayments();

    orderPaidByWompi();

    $this->get('/sivarcart/admin/payments?q=txn-que-no-existe')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('payments.data', 0));
});

it('filters the payments by the state of the payment', function () {
    staffOfThePayments();

    orderPaidByWompi();

    $this->get('/sivarcart/admin/payments?estado=paid')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('payments.data', 1));

    $this->get('/sivarcart/admin/payments?estado=failed')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('payments.data', 0));
});

it('does not show the payments to the staff that cannot see them', function () {
    staffOfThePayments(['orders.view']);

    $this->get('/sivarcart/admin/payments')->assertForbidden();
});

it('does not offer the page of the payments to the staff that cannot see them', function () {
    staffOfThePayments(['orders.view']);

    $this->get('/sivarcart/admin/orders')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('nav', function (mixed $nav): bool {
                foreach (collect($nav) as $item) {
                    if (($item['key'] ?? null) === 'payments') {
                        return false;
                    }
                }

                return true;
            }),
        );
});
