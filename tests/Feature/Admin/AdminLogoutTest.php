<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use Tarkontech\SivarCart\Models\StoreRole;
use Workbench\App\Models\User;

it('signs the staff of the store out', function () {
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    $this->actingAs($user);

    $this->post('/sivarcart/admin/logout')
        ->assertRedirect(route('sivarcart.admin.login'));

    expect(auth()->guard('web')->check())->toBeFalse();
});

it('sends the staff that are not signed in to the sign in screen', function () {
    $this->post('/sivarcart/admin/logout')
        ->assertRedirect(route('sivarcart.admin.login'));
});

it('does not close the session of the panel with a GET', function () {
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    $this->actingAs($user);

    $this->get('/sivarcart/admin/logout')->assertNotFound();

    expect(auth()->guard('web')->check())->toBeTrue();
});

it('keeps the session of the application alive', function () {
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    $this->actingAs($user);

    $this->withSession(['comprador' => 'en la tienda']);

    $this->post('/sivarcart/admin/logout');

    expect(session('comprador'))->toBe('en la tienda');
});

it('sends the staff to the sign in screen of the application', function () {
    Route::get('mi-entrada', fn (): string => 'ok')->name('mi-entrada');

    config()->set('sivarcart.admin.login.route', 'mi-entrada');

    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    $this->actingAs($user);

    $this->post('/sivarcart/admin/logout')
        ->assertRedirect(route('mi-entrada'));

    expect(auth()->guard('web')->check())->toBeFalse();
});

it('gives the panel the address that closes the session', function () {
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => ['*']]));

    $this->actingAs($user);

    $this->get('/sivarcart/admin/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('logout', route('sivarcart.admin.logout')),
        );
});
