<?php

declare(strict_types=1);

use Illuminate\Notifications\Events\NotificationSending;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\File;
use Inertia\Testing\AssertableInertia as Assert;
use Tarkontech\SivarCart\Models\Product;
use Tarkontech\SivarCart\Models\Store;
use Tarkontech\SivarCart\Models\StoreRole;
use Tarkontech\SivarCart\Support\Language;
use Workbench\App\Models\User;

/**
 * Sign a member of the staff of the store in.
 */
function staffOfThePanel(): User
{
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    test()->actingAs($user);

    return $user;
}

it('shows the panel in Spanish when the application speaks English', function () {
    app()->setLocale('en');

    staffOfThePanel();

    $this->get('/sivarcart/admin/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('text.dashboard.title', 'Panel')
            ->where('text.orders.title', 'Pedidos')
            ->where('nav.1.label', 'Pedidos'),
        );
});

it('shows the store in Spanish when the application speaks English', function () {
    app()->setLocale('en');

    Store::factory()->create();

    $this->get('/tienda')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('text.cart.title', 'Carrito')
            ->where('text.checkout.title', 'Checkout'),
        );
});

it('gives the frontend the locale of the store', function () {
    staffOfThePanel();

    $this->get('/sivarcart/admin/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('locale', Language::LOCALE));
});

it('says the errors of the forms of the panel in Spanish', function () {
    staffOfThePanel();

    $this->post('/sivarcart/admin/products', [])
        ->assertSessionHasErrors('name', 'El campo nombre es obligatorio.');
});

it('gives the language of the application back when the panel answers', function () {
    app()->setLocale('en');

    staffOfThePanel();

    $this->get('/sivarcart/admin/dashboard')->assertOk();

    expect(app('translator')->getLocale())->toBe('en')
        ->and(app()->getLocale())->toBe('en');
});

it('writes the emails of the buyer in the language of the application', function () {
    app()->setLocale('en');

    $locale = null;

    Event::listen(NotificationSending::class, function (NotificationSending $event) use (&$locale): void {
        $locale = app()->getLocale();
    });

    shopper();

    $variant = Product::factory()->create()->defaultVariant();

    $this->post('/tienda/carrito/items', ['variant_id' => $variant->uuid]);

    $this->post('/tienda/checkout', [
        'customer_name' => 'Ana Guzmán',
        'customer_email' => 'ana@example.test',
        'shipping_address' => [
            'address_line1' => 'Calle 1',
            'municipality' => 'San Salvador',
        ],
    ])->assertRedirect();

    expect($locale)->toBe('en');
});

it('keeps the messages of the application when it has its own', function () {
    app()->setLocale('en');

    $path = lang_path('es_SV/validation.php');

    File::ensureDirectoryExists(dirname($path));

    File::put($path, '<?php return ["required" => "El nombre no puede faltar."];');

    try {
        staffOfThePanel();

        $this->post('/sivarcart/admin/products', [])
            ->assertSessionHasErrors('name', 'El nombre no puede faltar.');
    } finally {
        File::deleteDirectory(dirname($path));
    }
});
