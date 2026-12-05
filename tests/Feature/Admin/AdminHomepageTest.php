<?php

declare(strict_types=1);

use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;
use Tarkontech\SivarCart\Models\Store;
use Tarkontech\SivarCart\Models\StoreRole;
use Workbench\App\Models\User;

/**
 * Sign a member of the staff of the store in.
 *
 * @param  list<string>  $permissions
 */
function staffOfTheHomepage(array $permissions = ['*']): User
{
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => $permissions]));

    test()->actingAs($user);

    return $user;
}

/**
 * A file of image that the store accepts.
 */
function imageOfTheHomepage(string $name = 'hero.png'): UploadedFile
{
    return UploadedFile::fake()->image($name, 200, 200);
}

it('shows the portada of the store', function () {
    staffOfTheHomepage();

    Store::factory()->create(['name' => 'Mi Tienda']);

    $this->get('/sivarcart/admin/homepage')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Homepage/Index')
            ->has('homepage')
            ->has('homepage.sections', 6)
            ->where('homepage.title', '')
            ->where('homepage.background', null)
            ->where('homepage.image', null)
            ->where('canUpdate', true),
        );
});

it('does not show the portada to the staff that cannot', function () {
    staffOfTheHomepage(['catalog.view']);

    Store::factory()->create();

    $this->get('/sivarcart/admin/homepage')->assertForbidden();
});

it('writes the hero of the portada', function () {
    staffOfTheHomepage(['settings.view', 'settings.update']);

    $store = Store::factory()->create();

    $this->put('/sivarcart/admin/homepage', [
        'hero_title' => 'Bienvenido a Mi Tienda',
        'hero_subtitle' => 'Todo lo que necesitas',
        'hero_body' => 'Encuentra lo que buscas',
        'hero_cta_label' => 'Explorar',
        'hero_cta_url' => '/tienda/productos',
        'hero_background_color' => '#112233',
        'hero_overlay' => 60,
        'sections' => [
            ['key' => 'hero', 'enabled' => 1, 'title' => ''],
            ['key' => 'featured', 'enabled' => 0, 'title' => 'Nuestros favoritos'],
        ],
    ])->assertStatus(303);

    $fresh = $store->fresh();

    expect($fresh->hero_title)->toBe('Bienvenido a Mi Tienda')
        ->and($fresh->hero_subtitle)->toBe('Todo lo que necesitas')
        ->and($fresh->hero_body)->toBe('Encuentra lo que buscas')
        ->and($fresh->hero_cta_label)->toBe('Explorar')
        ->and($fresh->hero_cta_url)->toBe('/tienda/productos')
        ->and($fresh->hero_background_color)->toBe('#112233')
        ->and($fresh->hero_overlay)->toBe(60)
        ->and($fresh->homepage_sections)->toEqual([
            ['key' => 'hero', 'enabled' => true, 'title' => null],
            ['key' => 'featured', 'enabled' => false, 'title' => 'Nuestros favoritos'],
        ]);
});

it('leaves out the sections that do not exist', function () {
    staffOfTheHomepage(['settings.update']);

    $store = Store::factory()->create();

    $this->put('/sivarcart/admin/homepage', [
        'hero_overlay' => 70,
        'sections' => [
            ['key' => 'hero', 'enabled' => 1, 'title' => ''],
            ['key' => 'inventada', 'enabled' => 1, 'title' => ''],
            ['key' => 'hero', 'enabled' => 0, 'title' => ''],
        ],
    ])->assertStatus(303);

    expect($store->fresh()->homepage_sections)->toEqual([
        ['key' => 'hero', 'enabled' => true, 'title' => null],
    ]);
});

it('does not write a portada that the store cannot accept', function () {
    staffOfTheHomepage(['settings.update']);

    $store = Store::factory()->create();

    $this->put('/sivarcart/admin/homepage', [
        'hero_background_color' => 'rojo',
        'hero_overlay' => 60,
    ])->assertSessionHasErrors('hero_background_color');

    $this->put('/sivarcart/admin/homepage', [
        'hero_overlay' => 200,
    ])->assertSessionHasErrors('hero_overlay');

    $this->put('/sivarcart/admin/homepage', [
        'hero_overlay' => 70,
        'hero_cta_url' => 'javascript:alert(1)',
    ])->assertSessionHasErrors('hero_cta_url');

    $this->put('/sivarcart/admin/homepage', [
        'hero_overlay' => 70,
        'hero_cta_url' => '//evil.com',
    ])->assertSessionHasErrors('hero_cta_url');

    expect($store->fresh()->hero_title)->toBeNull()
        ->and($store->fresh()->hero_cta_url)->toBeNull();
});

it('does not write the portada to the staff that cannot', function () {
    staffOfTheHomepage(['settings.view']);

    $store = Store::factory()->create();

    $this->put('/sivarcart/admin/homepage', [
        'hero_title' => 'No me puedes escribir',
        'hero_overlay' => 70,
    ])->assertForbidden();

    expect($store->fresh()->hero_title)->toBeNull();
});

it('writes the fondo of the hero', function () {
    staffOfTheHomepage(['settings.update']);

    $store = Store::factory()->create();

    $this->post('/sivarcart/admin/homepage/background', [
        'background' => imageOfTheHomepage('fondo.png'),
    ])->assertRedirect();

    expect($store->fresh()->hero_background_path)->not->toBeNull();
});

it('writes the image of the hero', function () {
    staffOfTheHomepage(['settings.update']);

    $store = Store::factory()->create();

    $this->post('/sivarcart/admin/homepage/image', [
        'image' => imageOfTheHomepage('imagen.png'),
    ])->assertRedirect();

    expect($store->fresh()->hero_image_path)->not->toBeNull();
});

it('takes the fondo of the hero off the portada', function () {
    staffOfTheHomepage(['settings.update']);

    $store = Store::factory()->create();

    $this->post('/sivarcart/admin/homepage/background', [
        'background' => imageOfTheHomepage('fondo.png'),
    ])->assertRedirect();

    expect($store->fresh()->hero_background_path)->not->toBeNull();

    $this->delete('/sivarcart/admin/homepage/background')->assertRedirect();

    expect($store->fresh()->hero_background_path)->toBeNull()
        ->and($store->fresh()->getMedia('hero_background'))->toHaveCount(0);
});

it('takes the image of the hero off the portada', function () {
    staffOfTheHomepage(['settings.update']);

    $store = Store::factory()->create();

    $this->post('/sivarcart/admin/homepage/image', [
        'image' => imageOfTheHomepage('imagen.png'),
    ])->assertRedirect();

    expect($store->fresh()->hero_image_path)->not->toBeNull();

    $this->delete('/sivarcart/admin/homepage/image')->assertRedirect();

    expect($store->fresh()->hero_image_path)->toBeNull()
        ->and($store->fresh()->getMedia('hero'))->toHaveCount(0);
});

it('does not take the images of the portada off to the staff that cannot', function () {
    staffOfTheHomepage(['settings.view']);

    $store = Store::factory()->create();

    $this->delete('/sivarcart/admin/homepage/background')->assertForbidden();

    $this->delete('/sivarcart/admin/homepage/image')->assertForbidden();

    expect($store->fresh()->hero_background_path)->toBeNull()
        ->and($store->fresh()->hero_image_path)->toBeNull();
});

it('does not write a file that the store does not accept', function () {
    staffOfTheHomepage(['settings.update']);

    $store = Store::factory()->create();

    $this->post('/sivarcart/admin/homepage/background', [
        'background' => UploadedFile::fake()->create('documento.pdf', 10, 'application/pdf'),
    ])->assertRedirect();

    expect($store->fresh()->hero_background_path)->toBeNull();
});
