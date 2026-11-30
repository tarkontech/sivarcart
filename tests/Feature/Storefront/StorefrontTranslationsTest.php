<?php

declare(strict_types=1);

use Tarkontech\SivarCart\Support\Language;

it('serves the same texts for es_SV and for es', function () {
    $spanish = require __DIR__.'/../../../lang/es/storefront.php';
    $salvadoran = require __DIR__.'/../../../lang/es_SV/storefront.php';

    expect($salvadoran)->toEqual($spanish);
});

it('speaks Spanish whatever the language of the application', function () {
    app()->setLocale('en');

    expect(trans('sivarcart::storefront.cart.title', [], Language::LOCALE))->toBe('Carrito');
});

it('speaks the language of the store when the application uses es_SV', function () {
    app()->setLocale('es_SV');

    expect(trans('sivarcart::storefront.cart.title', [], Language::LOCALE))->toBe('Carrito');
});

it('has the texts that the pages of the store ask for', function () {
    $text = trans('sivarcart::storefront', [], Language::LOCALE);

    expect($text)->toBeArray();

    foreach ([
        'title', 'nav', 'home', 'catalog', 'product', 'cart', 'checkout',
        'orders', 'account', 'auth', 'common',
    ] as $section) {
        expect($text)->toHaveKey($section);
    }
});
