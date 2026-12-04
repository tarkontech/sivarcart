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
use Tarkontech\SivarCart\Services\OrderService;
use Tarkontech\SivarCart\Tests\Support\CheckoutScenario;

/**
 * An order that was paid with a bank transfer, which asks for a receipt.
 */
function orderOfTransfer(Customer $customer, ?PaymentMethod $method = null): Order
{
    $method ??= PaymentMethod::factory()->bankTransfer()->create(['is_active' => true]);

    $scenario = CheckoutScenario::forCustomer($customer, paymentMethodCode: $method->code);

    return app(OrderService::class)->place($scenario->cart, $scenario->data);
}

/**
 * The file of a receipt that the store accepts.
 */
function receiptOfTheBuyer(string $name = 'comprobante.jpg'): UploadedFile
{
    return UploadedFile::fake()->image($name, 400, 300);
}

beforeEach(function (): void {
    Storage::fake('local');
});

it('shows the payment methods that ask for a receipt', function () {
    shopper();

    PaymentMethod::factory()->bankTransfer()->create(['is_active' => true]);

    $this->get('/tienda/checkout')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('payment_methods', 1)
            ->where('payment_methods.0.requires_receipt', true),
        );
});

it('keeps the rule of the receipt in the payment of the order', function () {
    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    expect($order->payments()->first()->requires_receipt)->toBeTrue();
});

it('lets the buyer send the receipt of the payment of the order', function () {
    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => receiptOfTheBuyer(),
    ])->assertRedirect();

    $receipt = PaymentReceipt::query()->firstOrFail();

    expect($receipt->payment_id)->toBe($order->payments()->first()->getKey())
        ->and($receipt->original_name)->toBe('comprobante.jpg')
        ->and($receipt->mime_type)->toBe('image/jpeg');

    Storage::disk('local')->assertExists($receipt->path);

    expect($order->fresh()->payment_status)->toBe(PaymentStatus::PENDING);
});

it('shows the receipt in the page of the order', function () {
    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => receiptOfTheBuyer(),
    ]);

    $this->get('/tienda/pedidos/'.$order->uuid)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('order.payment.requires_receipt', true)
            ->where('order.payment.receipt.name', 'comprobante.jpg')
            ->has('order.payment.receipt.url'),
        );
});

it('does not take a receipt of the order of another buyer', function () {
    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    $this->actingAs(Customer::factory()->create(), 'sivarcart');

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => receiptOfTheBuyer(),
    ])->assertNotFound();

    expect(PaymentReceipt::query()->count())->toBe(0);
});

it('does not take a receipt when the method asks for none', function () {
    $customer = Customer::factory()->create();

    $method = PaymentMethod::factory()->cashOnDelivery()->create(['is_active' => true]);

    $order = orderOfTransfer($customer, $method);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => receiptOfTheBuyer(),
    ])->assertSessionHasErrors('receipt');

    expect(PaymentReceipt::query()->count())->toBe(0);
});

it('does not take a receipt of a payment that is already paid', function () {
    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    $payment = $order->payments()->first();
    $payment->status = PaymentRecordStatus::PAID;
    $payment->save();

    $order->transitionPaymentTo(PaymentStatus::PAID);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => receiptOfTheBuyer(),
    ])->assertSessionHasErrors('receipt');

    expect(PaymentReceipt::query()->count())->toBe(0);
});

it('refuses a file that is not a receipt the store accepts', function () {
    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => UploadedFile::fake()->create('notas.txt', 10, 'text/plain'),
    ])->assertSessionHasErrors('receipt');

    expect(PaymentReceipt::query()->count())->toBe(0)
        ->and(Storage::disk('local')->allFiles())->toBe([]);
});

it('refuses a receipt that is too big', function () {
    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => UploadedFile::fake()->create('grande.jpg', 6000, 'image/jpeg'),
    ])->assertSessionHasErrors('receipt');

    expect(PaymentReceipt::query()->count())->toBe(0)
        ->and(Storage::disk('local')->allFiles())->toBe([]);
});

it('takes only the kinds of receipt the store asks for', function () {
    config(['sivarcart.media.receipt_mimes' => ['pdf']]);

    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => receiptOfTheBuyer(),
    ])->assertSessionHasErrors('receipt');

    expect(PaymentReceipt::query()->count())->toBe(0);
});

it('replaces the receipt when the buyer sends another one', function () {
    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => receiptOfTheBuyer('primero.jpg'),
    ]);

    $first = PaymentReceipt::query()->firstOrFail();

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => receiptOfTheBuyer('segundo.jpg'),
    ]);

    expect(PaymentReceipt::query()->count())->toBe(1);

    Storage::disk('local')->assertMissing($first->path);

    expect(PaymentReceipt::query()->firstOrFail()->original_name)->toBe('segundo.jpg');
});

it('opens the receipt of its own order', function () {
    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => receiptOfTheBuyer(),
    ]);

    $this->get('/tienda/pedidos/'.$order->uuid.'/comprobante')
        ->assertOk()
        ->assertHeader('content-type', 'image/jpeg');
});

it('does not open the receipt of the order of another buyer', function () {
    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/tienda/pedidos/'.$order->uuid.'/comprobante', [
        'receipt' => receiptOfTheBuyer(),
    ]);

    $this->actingAs(Customer::factory()->create(), 'sivarcart');

    $this->get('/tienda/pedidos/'.$order->uuid.'/comprobante')->assertNotFound();
});

it('sends the receipt through the store API', function () {
    $customer = Customer::factory()->create();

    $order = orderOfTransfer($customer);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/api/sivarcart/orders/'.$order->uuid.'/receipt', [
        'receipt' => receiptOfTheBuyer(),
    ], ['Accept' => 'application/json'])
        ->assertCreated()
        ->assertJsonPath('name', 'comprobante.jpg');

    expect(PaymentReceipt::query()->count())->toBe(1)
        ->and($order->fresh()->payment_status)->toBe(PaymentStatus::PENDING);
});

it('answers with a 422 when the store API takes a receipt that is not asked for', function () {
    $customer = Customer::factory()->create();

    $method = PaymentMethod::factory()->cashOnDelivery()->create(['is_active' => true]);

    $order = orderOfTransfer($customer, $method);

    $this->actingAs($customer, 'sivarcart');

    $this->post('/api/sivarcart/orders/'.$order->uuid.'/receipt', [
        'receipt' => receiptOfTheBuyer(),
    ], ['Accept' => 'application/json'])
        ->assertStatus(422)
        ->assertJsonPath('code', 'invalid_payment_receipt');

    expect(PaymentReceipt::query()->count())->toBe(0);
});
