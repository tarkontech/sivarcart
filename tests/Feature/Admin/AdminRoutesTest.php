<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use Tarkontech\SivarCart\Admin\AdminBundle;
use Tarkontech\SivarCart\Admin\AdminPanel;
use Tarkontech\SivarCart\Models\StoreRole;
use Tarkontech\SivarCart\Tests\Fixtures\PlainUser;
use Workbench\App\Models\User;

it('registers the routes of the panel', function () {
    expect(Route::has('sivarcart.admin.index'))->toBeTrue()
        ->and(Route::has('sivarcart.admin.page'))->toBeTrue()
        ->and(Route::has('sivarcart.admin.orders.show'))->toBeTrue()
        ->and(Route::has('sivarcart.admin.orders.status'))->toBeTrue()
        ->and(Route::has('sivarcart.admin.settings.update'))->toBeTrue()
        ->and(Route::has('sivarcart.admin.login'))->toBeTrue()
        ->and(Route::has('sivarcart.admin.logout'))->toBeTrue()
        ->and(Route::has('sivarcart.admin.setup'))->toBeTrue()
        ->and(Route::has('sivarcart.admin.assets.css'))->toBeTrue()
        ->and(Route::has('sivarcart.admin.assets.js'))->toBeTrue()
        ->and(Route::has('sivarcart.admin.assets.chunk'))->toBeTrue();
});

it('mounts the panel under the configured prefix', function () {
    $route = Route::getRoutes()->getByName('sivarcart.admin.page');

    expect($route)->not->toBeNull()
        ->and($route->uri())->toBe('sivarcart/admin/{page}')
        ->and($route->methods())->toContain('GET');
});

it('gives the panel the middleware of the package', function () {
    $middleware = Route::getRoutes()
        ->getByName('sivarcart.admin.page')
        ->gatherMiddleware();

    expect($middleware)->toContain('sivarcart.admin')
        ->and($middleware)->toContain('web');
});

it('protects the orders of the panel with the permission of the store', function () {
    $middleware = Route::getRoutes()
        ->getByName('sivarcart.admin.orders.show')
        ->gatherMiddleware();

    expect($middleware)->toContain('store.permission:orders.view');
});

it('protects the writing of the panel with the permission of the store', function () {
    $status = Route::getRoutes()
        ->getByName('sivarcart.admin.orders.status')
        ->gatherMiddleware();

    $settings = Route::getRoutes()
        ->getByName('sivarcart.admin.settings.update')
        ->gatherMiddleware();

    expect($status)->toContain('store.permission:orders.update')
        ->and($settings)->toContain('store.permission:settings.update');
});

it('sends the staff that are not signed in to the sign in screen', function () {
    $this->get('/sivarcart/admin/dashboard')
        ->assertRedirect(route('sivarcart.admin.login'));
});

it('shows the sign in screen of the panel', function () {
    $this->get('/sivarcart/admin/login')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/Login')->has('email'));
});

it('signs the staff of the store in with the guard of the application', function () {
    $user = User::factory()->create(['password' => 'una-clave-larga']);

    $this->post('/sivarcart/admin/login', [
        'email' => $user->email,
        'password' => 'una-clave-larga',
    ])->assertRedirect(route('sivarcart.admin.index'));

    expect(auth()->guard('web')->check())->toBeTrue();
});

it('does not sign the staff in with the wrong password', function () {
    $user = User::factory()->create(['password' => 'una-clave-larga']);

    $this->post('/sivarcart/admin/login', [
        'email' => $user->email,
        'password' => 'otra-clave',
    ])->assertSessionHasErrors('email');

    expect(auth()->guard('web')->check())->toBeFalse();
});

it('sends a user whose model does not carry the trait of the roles to the setup screen', function () {
    $this->actingAs(new PlainUser);

    $this->get('/sivarcart/admin/dashboard')
        ->assertRedirect(route('sivarcart.admin.setup'));
});

it('shows the setup screen of the panel', function () {
    $this->get('/sivarcart/admin/setup')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Setup')
            ->where('model', User::class)
            ->has('signedIn'),
        );
});

it('refuses a page the staff of the store is not allowed to see', function () {
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['orders.view']]));

    $this->actingAs($user);

    $this->get('/sivarcart/admin/products')->assertForbidden();
});

it('answers 404 for a page that does not exist', function () {
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    $this->actingAs($user);

    $this->get('/sivarcart/admin/una-pagina-que-no-existe')->assertNotFound();
});

it('shows the navigation of the panel in Spanish', function () {
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    $this->actingAs($user);

    $this->get('/sivarcart/admin/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Dashboard')
            ->has('nav', 13)
            ->where('nav.1.label', 'Pedidos')
            ->where('nav.2.label', 'Pagos'),
        );
});

it('shows the groups of the navigation in Spanish', function () {
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    $this->actingAs($user);

    $this->get('/sivarcart/admin/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Dashboard')
            ->where('nav.0.group', null)
            ->where('nav.1.group', 'Tienda')
            ->where('nav.2.group', 'Tienda')
            ->where('nav.3.group', 'Tienda')
            ->where('nav.4.group', 'Catálogo')
            ->where('nav.9.group', 'Configuración'),
        );
});

it('keeps the group of a page the application registers', function () {
    app(AdminPanel::class)->page(
        key: 'quick-view',
        label: 'Vista rápida',
        group: 'Mi tienda',
        component: 'Admin/QuickView',
    );

    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    $this->actingAs($user);

    $this->get('/sivarcart/admin/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('nav', 14)
            ->where('nav.13.label', 'Vista rápida')
            ->where('nav.13.group', 'Mi tienda'),
        );
});

it('mounts the panel in its own element', function () {
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    $this->actingAs($user);

    $response = $this->get('/sivarcart/admin/dashboard');

    expect($response->getContent())
        ->toContain('id="sivarcart-admin"')
        ->toContain('/sivarcart/admin/assets/'.AdminBundle::version().'/admin.css')
        ->toContain('/sivarcart/admin/assets/'.AdminBundle::version().'/admin.js');
});
