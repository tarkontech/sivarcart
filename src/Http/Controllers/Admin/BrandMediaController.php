<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Controllers\Admin;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Tarkontech\SivarCart\Exceptions\InvalidMediaFile;
use Tarkontech\SivarCart\Models\Brand;
use Tarkontech\SivarCart\Services\Admin\BrandService;
use Tarkontech\SivarCart\Services\MediaService;

/**
 * Writes the logo of a brand.
 *
 * The brand only has one logo: the new one replaces the old one. The service
 * of the media owns the file, so a file the store does not accept leaves
 * nothing behind.
 */
final class BrandMediaController
{
    /**
     * The logo of the brand.
     */
    public function store(Request $request, int $brand): RedirectResponse
    {
        $request->validate([
            'logo' => ['required', 'file'],
        ]);

        $model = app(BrandService::class)->find($brand);

        if (! $model instanceof Brand) {
            abort(404, __('sivarcart::admin.brands.not_found'));
        }

        $file = $request->file('logo');

        if ($file === null) {
            return back()
                ->withErrors(['logo' => __('sivarcart::messages.media.invalid_type')])
                ->setStatusCode(303);
        }

        try {
            app(MediaService::class)->storeBrandLogo($model, $file);
        } catch (InvalidMediaFile $exception) {
            return back()
                ->withErrors(['logo' => $exception->getMessage()])
                ->setStatusCode(303);
        }

        Inertia::flash('notice', __('sivarcart::admin.brands.logo_saved'));

        return back()->setStatusCode(303);
    }
}
