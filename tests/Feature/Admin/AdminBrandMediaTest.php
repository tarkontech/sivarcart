<?php

declare(strict_types=1);

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tarkontech\SivarCart\Models\Brand;
use Tarkontech\SivarCart\Models\StoreRole;
use Workbench\App\Models\User;

/**
 * Sign a member of the staff of the store in.
 *
 * @param  list<string>  $permissions
 */
function staffOfTheBrand(array $permissions = ['*']): User
{
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => $permissions]));

    test()->actingAs($user);

    return $user;
}

beforeEach(function (): void {
    Storage::fake('public');
});

it('shows the logo of the brand in its form', function () {
    staffOfTheBrand();

    $brand = Brand::factory()->create(['name' => 'Acme']);

    $this->get('/sivarcart/admin/brands/'.$brand->getKey().'/edit')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Brands/Form')
            ->where('brand.name', 'Acme')
            ->has('brand.logo'),
        );
});

it('writes the logo of the brand', function () {
    staffOfTheBrand();

    $brand = Brand::factory()->create();

    $this->post('/sivarcart/admin/brands/'.$brand->getKey().'/logo', [
        'logo' => UploadedFile::fake()->image('logo.png', 200, 200),
    ])->assertRedirect();

    $brand->refresh();

    expect($brand->logo_path)->not->toBeNull();

    Storage::disk('public')->assertExists($brand->logo_path);
});

it('replaces the logo of the brand that already had one', function () {
    staffOfTheBrand();

    $brand = Brand::factory()->create();

    $this->post('/sivarcart/admin/brands/'.$brand->getKey().'/logo', [
        'logo' => UploadedFile::fake()->image('viejo.png', 200, 200),
    ])->assertRedirect();

    $old = $brand->fresh()->logo_path;

    $this->post('/sivarcart/admin/brands/'.$brand->getKey().'/logo', [
        'logo' => UploadedFile::fake()->image('nuevo.png', 200, 200),
    ])->assertRedirect();

    expect($brand->fresh()->logo_path)->not->toBe($old);

    Storage::disk('public')->assertMissing($old);
});

it('does not write a file that the store does not accept', function () {
    staffOfTheBrand();

    $brand = Brand::factory()->create();

    $this->post('/sivarcart/admin/brands/'.$brand->getKey().'/logo', [
        'logo' => UploadedFile::fake()->create('documento.pdf', 10, 'application/pdf'),
    ])->assertRedirect()->assertSessionHasErrors('logo');

    expect($brand->fresh()->logo_path)->toBeNull();
});

it('does not write the logo to the staff that can only read the catalog', function () {
    staffOfTheBrand(['catalog.view']);

    $brand = Brand::factory()->create();

    $this->post('/sivarcart/admin/brands/'.$brand->getKey().'/logo', [
        'logo' => UploadedFile::fake()->image('logo.png', 200, 200),
    ])->assertForbidden();

    expect($brand->fresh()->logo_path)->toBeNull();
});

it('answers 404 for a brand that does not exist', function () {
    staffOfTheBrand();

    $this->post('/sivarcart/admin/brands/999999/logo', [
        'logo' => UploadedFile::fake()->image('logo.png', 200, 200),
    ])->assertNotFound();
});
