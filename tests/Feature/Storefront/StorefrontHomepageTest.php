<?php

declare(strict_types=1);

use Inertia\Testing\AssertableInertia as Assert;
use Tarkontech\SivarCart\Models\Product;
use Tarkontech\SivarCart\Models\Store;

it('shows the hero of the portada as the store configured it', function () {
    Store::factory()->create([
        'hero_title' => 'Bienvenido a Mi Tienda',
        'hero_subtitle' => 'Todo lo que necesitas',
        'hero_body' => 'Encuentra lo que buscas',
        'hero_cta_label' => 'Explorar',
        'hero_cta_url' => '/tienda/productos',
        'hero_background_color' => '#112233',
        'hero_overlay' => 60,
    ]);

    $this->get('/tienda')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Storefront/Home')
            ->where('homepage.title', 'Bienvenido a Mi Tienda')
            ->where('homepage.subtitle', 'Todo lo que necesitas')
            ->where('homepage.body', 'Encuentra lo que buscas')
            ->where('homepage.cta_label', 'Explorar')
            ->where('homepage.cta_url', '/tienda/productos')
            ->where('homepage.cta_external', false)
            ->where('homepage.background_color', '#112233')
            ->where('homepage.overlay', 60)
            ->where('homepage.background', null)
            ->where('homepage.image', null),
        );
});

it('shows a button that leaves the store as a link and not as a visit', function () {
    Store::factory()->create(['hero_cta_url' => 'https://example.com/ofertas']);

    $this->get('/tienda')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('homepage.cta_external', true)
            ->where('homepage.cta_url', 'https://example.com/ofertas'),
        );
});

it('shows the sections of the portada that the store turned on', function () {
    Store::factory()->create([
        'homepage_sections' => [
            ['key' => 'hero', 'enabled' => true, 'title' => null],
            ['key' => 'categories', 'enabled' => false, 'title' => null],
            ['key' => 'featured', 'enabled' => false, 'title' => null],
            ['key' => 'brands', 'enabled' => false, 'title' => null],
            ['key' => 'sales', 'enabled' => true, 'title' => 'Ofertas de la casa'],
            ['key' => 'new_arrivals', 'enabled' => false, 'title' => null],
        ],
    ]);

    $this->get('/tienda')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('sections', 2)
            ->where('sections.0.key', 'hero')
            ->where('sections.1.key', 'sales')
            ->where('sections.1.title', 'Ofertas de la casa'),
        );
});

it('shows the three sections of always when the store says nothing', function () {
    Store::factory()->create();

    $this->get('/tienda')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('sections', 3)
            ->where('sections.0.key', 'hero')
            ->where('sections.1.key', 'categories')
            ->where('sections.2.key', 'featured')
            ->where('sections.2.title', 'Productos destacados'),
        );
});

it('shows the products that are on sale when the section is turned on', function () {
    Store::factory()->create([
        'homepage_sections' => [
            ['key' => 'hero', 'enabled' => false, 'title' => null],
            ['key' => 'featured', 'enabled' => false, 'title' => null],
            ['key' => 'sales', 'enabled' => true, 'title' => null],
        ],
    ]);

    $sale = Product::factory()->create(['name' => 'En oferta']);
    $sale->variants()->update(['compare_at_price' => 40, 'price' => 25.50]);

    Product::factory()->create(['name' => 'Sin oferta']);

    $this->get('/tienda')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('sales', 1)
            ->where('sales.0.name', 'En oferta'),
        );
});

it('shows the products that just arrived when the section is turned on', function () {
    Store::factory()->create([
        'homepage_sections' => [
            ['key' => 'hero', 'enabled' => false, 'title' => null],
            ['key' => 'featured', 'enabled' => false, 'title' => null],
            ['key' => 'new_arrivals', 'enabled' => true, 'title' => null],
        ],
    ]);

    Product::factory()->create(['name' => 'Viejo', 'published_at' => now()->subWeek()]);
    Product::factory()->create(['name' => 'Nuevo', 'published_at' => now()]);

    $this->get('/tienda')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('newArrivals', 2)
            ->where('newArrivals.0.name', 'Nuevo')
            ->where('newArrivals.1.name', 'Viejo'),
        );
});

it('does not look for the products of the sections that are turned off', function () {
    Store::factory()->create([
        'homepage_sections' => [
            ['key' => 'hero', 'enabled' => true, 'title' => null],
            ['key' => 'featured', 'enabled' => false, 'title' => null],
            ['key' => 'sales', 'enabled' => false, 'title' => null],
            ['key' => 'new_arrivals', 'enabled' => false, 'title' => null],
        ],
    ]);

    $sale = Product::factory()->create(['name' => 'En oferta']);
    $sale->variants()->update(['compare_at_price' => 40, 'price' => 25.50]);

    $this->get('/tienda')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('sales', 0)
            ->has('newArrivals', 0)
            ->has('featured', 0),
        );
});

it('drops the sections that the package does not know', function () {
    Store::factory()->create([
        'homepage_sections' => [
            ['key' => 'inventada', 'enabled' => true, 'title' => null],
            ['key' => 'hero', 'enabled' => true, 'title' => null],
        ],
    ]);

    $this->get('/tienda')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('sections', 3)
            ->where('sections.0.key', 'hero')
            ->where('sections.1.key', 'categories')
            ->where('sections.2.key', 'featured'),
        );
});
