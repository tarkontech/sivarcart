<?php

declare(strict_types=1);

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tarkontech\SivarCart\Models\Product;
use Tarkontech\SivarCart\Models\ProductImage;
use Tarkontech\SivarCart\Models\ProductVariant;
use Tarkontech\SivarCart\Models\StoreRole;
use Tarkontech\SivarCart\Services\MediaService;
use Workbench\App\Models\User;

/**
 * Sign a member of the staff of the store in.
 *
 * @param  list<string>  $permissions
 */
function staffOfTheMedia(array $permissions = ['*']): User
{
    $user = User::factory()->create();

    $user->assignStoreRole(StoreRole::factory()->create(['permissions' => $permissions]));

    test()->actingAs($user);

    return $user;
}

/**
 * A file of image that the store accepts.
 */
function photoOfTheStore(string $name = 'foto.jpg'): UploadedFile
{
    return UploadedFile::fake()->image($name, 400, 300);
}

beforeEach(function (): void {
    Storage::fake('public');
});

it('shows the gallery of a product in its form', function () {
    staffOfTheMedia();

    $product = Product::factory()->variable()->create(['name' => 'Camiseta azul']);

    $variant = ProductVariant::factory()->for($product)->create(['name' => 'Roja']);

    $image = app(MediaService::class)->storeProductImage(
        $product,
        photoOfTheStore(),
        'Una foto del producto',
        true,
    );

    app(MediaService::class)->storeVariantImage(
        $variant,
        photoOfTheStore('variante.jpg'),
    );

    $this->get('/sivarcart/admin/products/'.$product->uuid.'/edit')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Products/Form')
            ->has('product.images', 2)
            ->where('product.images.0.uuid', $image->uuid)
            ->where('product.images.0.is_primary', true)
            ->where('product.images.0.alt', 'Una foto del producto')
            ->where('product.images.0.variant_uuid', null)
            ->where('product.images.0.variant_name', null)
            ->where('product.images.0.url', $image->getUrl())
            ->where('product.images.0.thumb', $image->getUrl('thumb'))
            ->where('product.images.1.variant_uuid', $variant->uuid)
            ->where('product.images.1.variant_name', 'Roja')
            ->has('product.variants.0.images', 1),
        );
});

it('stores the image of a product', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images', [
        'images' => [photoOfTheStore()],
    ])->assertRedirect();

    $image = ProductImage::query()->firstOrFail();

    expect($image->product_id)->toBe($product->getKey())
        ->and($image->product_variant_id)->toBeNull()
        ->and($image->model_type)->toBe(Product::class)
        ->and($image->model_id)->toBe($product->getKey())
        ->and($image->collection_name)->toBe('images')
        ->and($image->disk)->toBe('public')
        ->and($image->position)->toBe(1)
        ->and($image->path)->not->toBeEmpty();

    Storage::disk('public')->assertExists($image->path);
});

it('stores many images at once', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images', [
        'images' => [photoOfTheStore('uno.jpg'), photoOfTheStore('dos.jpg')],
    ])->assertRedirect();

    expect(ProductImage::query()->count())->toBe(2);

    $positions = ProductImage::query()->orderBy('position')->pluck('position')->all();

    expect($positions)->toBe([1, 2]);
});

it('makes the first image the main one when several are uploaded', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images', [
        'images' => [photoOfTheStore('uno.jpg'), photoOfTheStore('dos.jpg')],
        'is_primary' => true,
    ])->assertRedirect();

    $images = ProductImage::query()->orderBy('position')->get();

    expect($images[0]->is_primary)->toBeTrue()
        ->and($images[1]->is_primary)->toBeFalse();
});

it('writes the thumbnail of the product when the image is the main one', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images', [
        'images' => [photoOfTheStore()],
        'is_primary' => true,
    ])->assertRedirect();

    $image = ProductImage::query()->firstOrFail();

    expect($product->fresh()->thumbnail_path)->toBe($image->getPathRelativeToRoot('thumb'));
});

it('writes the text that describes the image', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images', [
        'images' => [photoOfTheStore()],
        'alt' => 'Una foto del producto',
    ])->assertRedirect();

    expect(ProductImage::query()->firstOrFail()->alt)->toBe('Una foto del producto');
});

it('refuses a file that is not an image and stores nothing', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images', [
        'images' => [UploadedFile::fake()->create('documento.pdf', 10, 'application/pdf')],
    ])->assertRedirect()->assertSessionHasErrors('images');

    expect(ProductImage::query()->count())->toBe(0)
        ->and(Storage::disk('public')->allFiles())->toBe([]);
});

it('refuses a file that is too big and stores nothing', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images', [
        'images' => [UploadedFile::fake()->create('grande.jpg', 20000, 'image/jpeg')],
    ])->assertRedirect()->assertSessionHasErrors('images');

    expect(ProductImage::query()->count())->toBe(0)
        ->and(Storage::disk('public')->allFiles())->toBe([]);
});

it('refuses the whole batch when one of the files is not accepted', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images', [
        'images' => [
            photoOfTheStore('buena.jpg'),
            UploadedFile::fake()->create('documento.pdf', 10, 'application/pdf'),
        ],
    ])->assertRedirect()->assertSessionHasErrors('images');

    expect(ProductImage::query()->count())->toBe(0)
        ->and(Storage::disk('public')->allFiles())->toBe([]);
});

it('stores the image of a variant in the gallery of the product', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();
    $variant = ProductVariant::factory()->for($product)->create();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/variants/'.$variant->uuid.'/images', [
        'images' => [photoOfTheStore()],
    ])->assertRedirect();

    $image = ProductImage::query()->firstOrFail();

    expect($image->product_id)->toBe($product->getKey())
        ->and($image->product_variant_id)->toBe($variant->getKey())
        ->and($image->model_type)->toBe(ProductVariant::class)
        ->and($product->images()->count())->toBe(1);
});

it('does not store the image of a variant that is of another product', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();
    $other = Product::factory()->create();
    $variant = ProductVariant::factory()->for($other)->create();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/variants/'.$variant->uuid.'/images', [
        'images' => [photoOfTheStore()],
    ])->assertNotFound();

    expect(ProductImage::query()->count())->toBe(0);
});

it('makes an image the main one', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();

    $service = app(MediaService::class);

    $first = $service->storeProductImage($product, photoOfTheStore('uno.jpg'), null, true);
    $second = $service->storeProductImage($product, photoOfTheStore('dos.jpg'));

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images/'.$second->uuid.'/primary')
        ->assertRedirect();

    expect($second->fresh()->is_primary)->toBeTrue()
        ->and($first->fresh()->is_primary)->toBeFalse()
        ->and($product->fresh()->thumbnail_path)->toBe($second->getPathRelativeToRoot('thumb'));
});

it('does not touch the image of another product', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();
    $other = Product::factory()->create();

    $service = app(MediaService::class);

    $image = $service->storeProductImage($other, photoOfTheStore());

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images/'.$image->uuid.'/primary')
        ->assertNotFound();

    $this->delete('/sivarcart/admin/products/'.$product->uuid.'/images/'.$image->uuid)
        ->assertNotFound();

    expect(ProductImage::query()->count())->toBe(1)
        ->and($image->fresh())->not->toBeNull();
});

it('removes the image and its file', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();

    $service = app(MediaService::class);

    $image = $service->storeProductImage($product, photoOfTheStore());

    $path = $image->path;

    $this->delete('/sivarcart/admin/products/'.$product->uuid.'/images/'.$image->uuid)
        ->assertRedirect();

    expect(ProductImage::query()->count())->toBe(0);

    Storage::disk('public')->assertMissing($path);
});

it('leaves the product without a thumbnail when the main image is removed', function () {
    staffOfTheMedia();

    $product = Product::factory()->create();

    $service = app(MediaService::class);

    $first = $service->storeProductImage($product, photoOfTheStore('uno.jpg'), null, true);
    $second = $service->storeProductImage($product, photoOfTheStore('dos.jpg'));

    expect($product->fresh()->thumbnail_path)->toBe($first->getPathRelativeToRoot('thumb'));

    $this->delete('/sivarcart/admin/products/'.$product->uuid.'/images/'.$first->uuid)
        ->assertRedirect();

    // The thumbnail of the product follows its main image. The gallery has no
    // main image left, so the product has no thumbnail.
    expect($product->fresh()->thumbnail_path)->toBeNull();

    $this->delete('/sivarcart/admin/products/'.$product->uuid.'/images/'.$second->uuid)
        ->assertRedirect();

    expect($product->fresh()->thumbnail_path)->toBeNull();
});

it('does not write the images to the staff that can only read the catalog', function () {
    staffOfTheMedia(['catalog.view']);

    $product = Product::factory()->create();
    $variant = ProductVariant::factory()->for($product)->create();

    $image = app(MediaService::class)->storeProductImage(
        $product,
        photoOfTheStore(),
    );

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images', [
        'images' => [photoOfTheStore()],
    ])->assertForbidden();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/variants/'.$variant->uuid.'/images', [
        'images' => [photoOfTheStore()],
    ])->assertForbidden();

    $this->post('/sivarcart/admin/products/'.$product->uuid.'/images/'.$image->uuid.'/primary')
        ->assertForbidden();

    $this->delete('/sivarcart/admin/products/'.$product->uuid.'/images/'.$image->uuid)
        ->assertForbidden();

    expect(ProductImage::query()->count())->toBe(1);
});

it('answers 404 for a product that does not exist', function () {
    staffOfTheMedia();

    $this->post('/sivarcart/admin/products/un-producto-que-no-existe/images', [
        'images' => [photoOfTheStore()],
    ])->assertNotFound();

    expect(ProductImage::query()->count())->toBe(0);
});
