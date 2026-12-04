<?php

declare(strict_types=1);

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tarkontech\SivarCart\Enums\PaymentRecordStatus;
use Tarkontech\SivarCart\Enums\PaymentStatus;
use Tarkontech\SivarCart\Models\Customer;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\PaymentMethod;
use Tarkontech\SivarCart\Models\PaymentReceipt;
use Tarkontech\SivarCart\Models\StoreRole;
use Tarkontech\SivarCart\Services\OrderService;
use Tarkontech\SivarCart\Services\PaymentReceiptService;
use Tarkontech\SivarCart\Tests\Support\CheckoutScenario;
use Workbench\App\Models\User;

/**
 * Sign a member of the staff of the store in.
 *
 * @param  list<string>  $permissions
 */
function staffOfTheReceipts(array $permissions = ['*']): User
{
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => $permissions]));

    test()->actingAs($user);

    return $user;
}

/**
 * An order that was paid with a bank transfer, with the receipt the buyer
 * sent.
 */
function orderWithTheReceipt(): Order
{
    $method = PaymentMethod::factory()->bankTransfer()->create(['is_active' => true]);

    $scenario = CheckoutScenario::forCustomer(
        Customer::factory()->create(),
        paymentMethodCode: $method->code,
    );

    $order = app(OrderService::class)->place($scenario->cart, $scenario->data);

    app(PaymentReceiptService::class)->store(
        $order->payments()->first(),
        UploadedFile::fake()->image('comprobante.jpg', 400, 300),
    );

    return $order;
}

beforeEach(function (): void {
    Storage::fake('local');
});

it('shows the receipt of the payment to the staff of the store', function () {
    staffOfTheReceipts();

    $order = orderWithTheReceipt();

    $this->get('/sivarcart/admin/orders/'.$order->uuid)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('order.receipt.name', 'comprobante.jpg')
            ->has('order.receipt.url'),
        );
});

it('marks the order as paid when the staff approves the receipt', function () {
    staffOfTheReceipts();

    $order = orderWithTheReceipt();

    $this->post('/sivarcart/admin/orders/'.$order->uuid.'/payment')->assertRedirect();

    expect($order->fresh()->payment_status)->toBe(PaymentStatus::PAID)
        ->and($order->payments()->first()->fresh()->status)->toBe(PaymentRecordStatus::PAID);
});

it('throws the receipt away when the staff rejects it', function () {
    staffOfTheReceipts();

    $order = orderWithTheReceipt();

    $receipt = PaymentReceipt::query()->firstOrFail();

    $this->post('/sivarcart/admin/orders/'.$order->uuid.'/receipt/reject', [
        'reason' => 'No se ve la transferencia',
    ])->assertRedirect();

    expect(PaymentReceipt::query()->count())->toBe(0);

    Storage::disk('local')->assertMissing($receipt->path);

    expect($order->fresh()->payment_status)->toBe(PaymentStatus::FAILED)
        ->and($order->payments()->first()->fresh()->status)->toBe(PaymentRecordStatus::FAILED);
});

it('does not approve the receipt to the staff that cannot move the order', function () {
    staffOfTheReceipts(['orders.view']);

    $order = orderWithTheReceipt();

    $this->post('/sivarcart/admin/orders/'.$order->uuid.'/payment')->assertForbidden();

    expect($order->fresh()->payment_status)->toBe(PaymentStatus::UNPAID)
        ->and($order->payments()->first()->fresh()->status)->toBe(PaymentRecordStatus::PENDING);
});

it('does not throw the receipt away to the staff that cannot move the order', function () {
    staffOfTheReceipts(['orders.view']);

    $order = orderWithTheReceipt();

    $this->post('/sivarcart/admin/orders/'.$order->uuid.'/receipt/reject')->assertForbidden();

    expect(PaymentReceipt::query()->count())->toBe(1)
        ->and($order->fresh()->payment_status)->toBe(PaymentStatus::UNPAID);
});

it('opens the receipt to the staff that can read the orders', function () {
    staffOfTheReceipts(['orders.view']);

    $order = orderWithTheReceipt();

    $this->get('/sivarcart/admin/orders/'.$order->uuid.'/receipt')
        ->assertOk()
        ->assertHeader('content-type', 'image/jpeg');
});

it('does not open the receipt to the staff that cannot read the orders', function () {
    staffOfTheReceipts(['catalog.view']);

    $order = orderWithTheReceipt();

    $this->get('/sivarcart/admin/orders/'.$order->uuid.'/receipt')->assertForbidden();
});

it('writes the rule of the receipt when the staff saves the payment method', function () {
    staffOfTheReceipts();

    $method = PaymentMethod::factory()->bankTransfer()->create(['is_active' => true]);

    $this->put('/sivarcart/admin/payment-methods/'.$method->uuid, [
        'name' => $method->name,
        'code' => $method->code,
        'type' => 'offline',
        'instructions' => $method->instructions,
        'requires_receipt' => true,
        'is_active' => true,
    ])->assertRedirect();

    expect($method->fresh()->requires_receipt)->toBeTrue();
});

it('does not ask a method in line for a receipt', function () {
    staffOfTheReceipts();

    $method = PaymentMethod::factory()->wompi()->create(['is_active' => true]);

    $this->put('/sivarcart/admin/payment-methods/'.$method->uuid, [
        'name' => $method->name,
        'code' => $method->code,
        'type' => 'online',
        'driver' => 'wompi',
        'requires_receipt' => true,
        'is_active' => true,
    ])->assertRedirect();

    expect($method->fresh()->requires_receipt)->toBeFalse();
});
