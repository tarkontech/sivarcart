<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Controllers\Admin;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Tarkontech\SivarCart\Models\Store;
use Tarkontech\SivarCart\Services\HomepageService;
use Tarkontech\SivarCart\Services\MediaService;
use Tarkontech\SivarCart\Services\StoreService;
use Throwable;

/**
 * Writes the portada of the store.
 *
 * The portada is the screen where the buyer lands, so it is the screen the
 * merchant writes the most: the texts of the hero, its fondo and the list
 * of the sections that the store shows.
 */
final class HomepageController
{
    /**
     * The addresses the button of the hero may point to.
     *
     * A route of the store starts with a slash and is never a protocol
     * relative one —"//evil.com" is one— and an address of the internet
     * starts with http. Anything else, a "javascript:" for example, is not a
     * place a button of the store can go to.
     *
     * The sections are checked one by one and not with the enum: a section
     * that the package does not know is left out instead of refusing the
     * whole portada.
     */
    private const string CTA_URL = '/^(\/(?!\/)|https?:\/\/)[^\s]*$/';

    /**
     * Save the portada of the store.
     */
    public function update(Request $request): RedirectResponse
    {
        $attributes = $request->validate([
            'hero_title' => ['nullable', 'string', 'max:120'],
            'hero_subtitle' => ['nullable', 'string', 'max:180'],
            'hero_body' => ['nullable', 'string', 'max:500'],
            'hero_cta_label' => ['nullable', 'string', 'max:60'],
            'hero_cta_url' => ['nullable', 'string', 'max:2048', 'regex:'.self::CTA_URL],
            'hero_background_color' => ['nullable', 'string', 'max:32', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'hero_overlay' => ['required', 'integer', 'min:0', 'max:100'],
            'sections' => ['array'],
            'sections.*.key' => ['required', 'string', 'max:32'],
            'sections.*.enabled' => ['boolean'],
            'sections.*.title' => ['nullable', 'string', 'max:120'],
        ]);

        app(HomepageService::class)->update($attributes);

        Inertia::flash('notice', __('sivarcart::admin.homepage.saved'));

        return back()->setStatusCode(303);
    }

    /**
     * The fondo of the hero.
     */
    public function background(Request $request): RedirectResponse
    {
        $request->validate([
            'background' => ['required', 'file'],
        ]);

        $store = app(StoreService::class)->current();

        if (! $store instanceof Store) {
            abort(404, __('sivarcart::admin.homepage.not_found'));
        }

        $file = $request->file('background');

        if ($file === null) {
            return back()
                ->withErrors(['background' => __('sivarcart::admin.homepage.invalid_image')])
                ->setStatusCode(303);
        }

        try {
            app(MediaService::class)->storeStoreHeroBackground($store, $file);
        } catch (Throwable $exception) {
            return back()
                ->withErrors(['background' => $exception->getMessage()])
                ->setStatusCode(303);
        }

        Inertia::flash('notice', __('sivarcart::admin.homepage.background_saved'));

        return back()->setStatusCode(303);
    }

    /**
     * Take the fondo of the hero off the portada.
     *
     * The file goes with it, and the store forgets its address: a hero
     * without a fondo is a hero with the color del fondo.
     */
    public function destroyBackground(): RedirectResponse
    {
        $store = app(StoreService::class)->current();

        if (! $store instanceof Store) {
            abort(404, __('sivarcart::admin.homepage.not_found'));
        }

        app(MediaService::class)->deleteStoreHeroBackground($store);

        Inertia::flash('notice', __('sivarcart::admin.homepage.background_removed'));

        return back()->setStatusCode(303);
    }

    /**
     * Take the image that goes next to the text of the hero off the portada.
     */
    public function destroyImage(): RedirectResponse
    {
        $store = app(StoreService::class)->current();

        if (! $store instanceof Store) {
            abort(404, __('sivarcart::admin.homepage.not_found'));
        }

        app(MediaService::class)->deleteStoreHeroImage($store);

        Inertia::flash('notice', __('sivarcart::admin.homepage.image_removed'));

        return back()->setStatusCode(303);
    }

    /**
     * The image that goes next to the text of the hero.
     */
    public function image(Request $request): RedirectResponse
    {
        $request->validate([
            'image' => ['required', 'file'],
        ]);

        $store = app(StoreService::class)->current();

        if (! $store instanceof Store) {
            abort(404, __('sivarcart::admin.homepage.not_found'));
        }

        $file = $request->file('image');

        if ($file === null) {
            return back()
                ->withErrors(['image' => __('sivarcart::admin.homepage.invalid_image')])
                ->setStatusCode(303);
        }

        try {
            app(MediaService::class)->storeStoreHeroImage($store, $file);
        } catch (Throwable $exception) {
            return back()
                ->withErrors(['image' => $exception->getMessage()])
                ->setStatusCode(303);
        }

        Inertia::flash('notice', __('sivarcart::admin.homepage.image_saved'));

        return back()->setStatusCode(303);
    }
}
