<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Controllers\Admin;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Tarkontech\SivarCart\Exceptions\InvalidMediaFile;
use Tarkontech\SivarCart\Models\Product;
use Tarkontech\SivarCart\Models\ProductImage;
use Tarkontech\SivarCart\Models\ProductVariant;
use Tarkontech\SivarCart\Services\Admin\ProductService;
use Tarkontech\SivarCart\Services\MediaService;

/**
 * Writes the images of the products of the catalog.
 *
 * The panel never writes the media by itself: the files, the thumbnails and
 * the main image of a product are the business of the service of the media,
 * the same one the storefront reads.
 *
 * A batch of files is checked whole before the first one is written: a batch
 * that holds a file the store does not accept is refused whole and it leaves
 * nothing behind.
 */
final class ProductMediaController
{
    /**
     * Store the images of a product.
     *
     * The images belong to the gallery of the product, and the first one of
     * the batch is the main one when the staff asks for it.
     */
    public function store(Request $request, string $product): RedirectResponse
    {
        $request->validate($this->rules());

        $model = app(ProductService::class)->find($product);

        if (! $model instanceof Product) {
            abort(404, __('sivarcart::admin.products.not_found'));
        }

        $files = $this->files($request);

        $refusal = $this->refusal($files);

        if ($refusal !== null) {
            return $this->refuse($refusal);
        }

        $alt = $this->alt($request);
        $isPrimary = $request->boolean('is_primary');

        foreach ($files as $position => $file) {
            app(MediaService::class)->storeProductImage(
                $model,
                $file,
                $alt,
                $isPrimary && $position === 0,
            );
        }

        Inertia::flash('notice', __('sivarcart::admin.products.image_saved'));

        return back()->setStatusCode(303);
    }

    /**
     * Store the images of a variant of a product.
     *
     * The images of a variant are also of the product: the gallery of the
     * product holds them.
     */
    public function storeVariant(Request $request, string $product, string $variant): RedirectResponse
    {
        $request->validate($this->rules());

        $model = app(ProductService::class)->find($product);

        if (! $model instanceof Product) {
            abort(404, __('sivarcart::admin.products.not_found'));
        }

        $target = $this->variantOf($model, $variant);

        if (! $target instanceof ProductVariant) {
            abort(404, __('sivarcart::admin.products.variant_not_found'));
        }

        $files = $this->files($request);

        $refusal = $this->refusal($files);

        if ($refusal !== null) {
            return $this->refuse($refusal);
        }

        $alt = $this->alt($request);

        foreach ($files as $file) {
            app(MediaService::class)->storeVariantImage($target, $file, $alt);
        }

        Inertia::flash('notice', __('sivarcart::admin.products.image_saved'));

        return back()->setStatusCode(303);
    }

    /**
     * Make an image the main one of its product.
     */
    public function primary(string $product, string $image): RedirectResponse
    {
        $model = app(ProductService::class)->find($product);

        if (! $model instanceof Product) {
            abort(404, __('sivarcart::admin.products.not_found'));
        }

        $media = $this->imageOf($model, $image);

        if (! $media instanceof ProductImage) {
            abort(404, __('sivarcart::admin.products.image_not_found'));
        }

        app(MediaService::class)->makePrimary($media);

        Inertia::flash('notice', __('sivarcart::admin.products.image_is_primary'));

        return back()->setStatusCode(303);
    }

    /**
     * Take an image out of the gallery of its product.
     */
    public function destroy(string $product, string $image): RedirectResponse
    {
        $model = app(ProductService::class)->find($product);

        if (! $model instanceof Product) {
            abort(404, __('sivarcart::admin.products.not_found'));
        }

        $media = $this->imageOf($model, $image);

        if (! $media instanceof ProductImage) {
            abort(404, __('sivarcart::admin.products.image_not_found'));
        }

        app(MediaService::class)->delete($media);

        Inertia::flash('notice', __('sivarcart::admin.products.image_removed'));

        return back()->setStatusCode(303);
    }

    /**
     * The rules of the upload of the images.
     *
     * The rules say nothing about the kind of the file nor about its size:
     * that is the business of the domain, which knows what the store
     * accepts.
     *
     * @return array<string, mixed>
     */
    private function rules(): array
    {
        return [
            'images' => ['required', 'array', 'min:1'],
            'images.*' => ['required', 'file'],
            'alt' => ['nullable', 'string', 'max:255'],
            'is_primary' => ['nullable', 'boolean'],
        ];
    }

    /**
     * The files of the request.
     *
     * @return list<UploadedFile>
     */
    private function files(Request $request): array
    {
        $files = $request->file('images');

        if (! is_array($files)) {
            return [];
        }

        $list = [];

        foreach ($files as $file) {
            $list[] = $file;
        }

        return $list;
    }

    /**
     * The reason why the batch of files is refused, when it is refused.
     *
     * The files are checked before any of them is written, so a batch that
     * holds a file the store does not accept leaves nothing behind.
     *
     * @param  list<UploadedFile>  $files
     */
    private function refusal(array $files): ?string
    {
        foreach ($files as $file) {
            try {
                app(MediaService::class)->validate($file);
            } catch (InvalidMediaFile $exception) {
                return $exception->getMessage();
            }
        }

        return null;
    }

    /**
     * The answer of a batch that the store does not accept.
     */
    private function refuse(string $reason): RedirectResponse
    {
        return back()
            ->withErrors(['images' => $reason])
            ->setStatusCode(303);
    }

    /**
     * The text that describes the image.
     */
    private function alt(Request $request): ?string
    {
        $alt = $request->input('alt');

        if (! is_string($alt)) {
            return null;
        }

        $trimmed = trim($alt);

        return $trimmed === '' ? null : $trimmed;
    }

    /**
     * The variant of the product, by its uuid.
     *
     * A variant of another product is not the one the staff is looking at, so
     * it does not exist here.
     */
    private function variantOf(Product $product, string $uuid): ?ProductVariant
    {
        $variant = ProductVariant::query()
            ->where('uuid', $uuid)
            ->first();

        if (! $variant instanceof ProductVariant) {
            return null;
        }

        if ((int) $variant->product_id !== (int) $product->getKey()) {
            return null;
        }

        return $variant;
    }

    /**
     * The image of the product, by its uuid.
     *
     * An image of another product is not the one the staff is looking at, so
     * it does not exist here.
     */
    private function imageOf(Product $product, string $uuid): ?ProductImage
    {
        $image = app(MediaService::class)->find($uuid);

        if (! $image instanceof ProductImage) {
            return null;
        }

        if ((int) $image->product_id !== (int) $product->getKey()) {
            return null;
        }

        return $image;
    }
}
