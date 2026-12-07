<?php

declare(strict_types=1);

use Inertia\Testing\AssertableInertia as Assert;
use Tarkontech\SivarCart\Enums\OrderHistoryAxis;
use Tarkontech\SivarCart\Enums\OrderStatus;
use Tarkontech\SivarCart\Enums\PaymentStatus;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\OrderItem;
use Tarkontech\SivarCart\Models\OrderStatusHistory;
use Tarkontech\SivarCart\Models\StoreRole;
use Workbench\App\Models\User;

/**
 * Sign a member of the staff of the store in.
 */
function staffOfTheOrder(): User
{
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    test()->actingAs($user);

    return $user;
}

it('tells the staff the tax rate the lines of an order pay', function () {
    staffOfTheOrder();

    $order = Order::factory()->create();

    OrderItem::factory()->create([
        'order_id' => $order->getKey(),
        'tax_rate' => 0.13,
    ]);

    $this->get('/sivarcart/admin/orders/'.$order->uuid)
        ->assertInertia(fn (Assert $page) => $page
            ->where('order.totals.tax_rate', 0.13),
        );
});

it('tells the staff the tax rate of an order without lines', function () {
    staffOfTheOrder();

    $order = Order::factory()->create();

    $this->get('/sivarcart/admin/orders/'.$order->uuid)
        ->assertInertia(fn (Assert $page) => $page
            ->where('order.totals.tax_rate', null),
        );
});

it('tells the staff the story of an order, the oldest change first', function () {
    staffOfTheOrder();

    $order = Order::factory()->create();

    OrderStatusHistory::factory()->create([
        'order_id' => $order->getKey(),
        'axis' => OrderHistoryAxis::STATUS,
        'status' => OrderStatus::SHIPPED,
        'created_at' => now()->subMinutes(5),
    ]);

    OrderStatusHistory::factory()->payment()->create([
        'order_id' => $order->getKey(),
        'payment_status' => PaymentStatus::PAID,
        'created_at' => now()->subMinutes(1),
    ]);

    $this->get('/sivarcart/admin/orders/'.$order->uuid)
        ->assertInertia(fn (Assert $page) => $page
            ->has('order.timeline', 3)
            ->where('order.timeline.0.axis', 'payment')
            ->where('order.timeline.0.value', 'paid')
            ->where('order.timeline.0.tone', 'success')
            ->where('order.timeline.1.axis', 'status')
            ->where('order.timeline.1.value', 'shipped')
            ->where('order.timeline.2.axis', 'created'),
        );
});

it('tells the staff the state of the payment at every moment of the order', function () {
    staffOfTheOrder();

    $order = Order::factory()->create();

    OrderStatusHistory::factory()->payment()->create([
        'order_id' => $order->getKey(),
        'payment_status' => PaymentStatus::PENDING,
        'created_at' => now()->subMinutes(6),
    ]);

    OrderStatusHistory::factory()->create([
        'order_id' => $order->getKey(),
        'axis' => OrderHistoryAxis::STATUS,
        'status' => OrderStatus::SHIPPED,
        'created_at' => now()->subMinutes(5),
    ]);

    OrderStatusHistory::factory()->payment()->create([
        'order_id' => $order->getKey(),
        'payment_status' => PaymentStatus::PAID,
        'created_at' => now()->subMinutes(1),
    ]);

    $this->get('/sivarcart/admin/orders/'.$order->uuid)
        ->assertInertia(fn (Assert $page) => $page
            ->where('order.timeline.0.payment', 'Pagada')
            ->where('order.timeline.0.payment_tone', 'success')
            ->where('order.timeline.1.payment', 'Pago pendiente')
            ->where('order.timeline.1.payment_tone', 'warning')
            ->where('order.timeline.2.payment', 'Pago pendiente')
            ->where('order.timeline.3.payment', null),
        );
});

it('tells the staff the moves an order can be taken through with the tone of the door', function () {
    staffOfTheOrder();

    $order = Order::factory()->create(['status' => OrderStatus::PENDING]);

    $this->get('/sivarcart/admin/orders/'.$order->uuid)
        ->assertInertia(fn (Assert $page) => $page
            ->has('transitions', 3)
            ->where('transitions.0.value', 'processing')
            ->where('transitions.0.tone', 'success')
            ->where('transitions.1.value', 'shipped')
            ->where('transitions.1.tone', 'warning')
            ->where('transitions.2.value', 'cancelled')
            ->where('transitions.2.tone', 'danger'),
        );
});
