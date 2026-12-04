<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Support;

use Illuminate\Support\Facades\Config;

/**
 * The settings of the media of the store.
 *
 * The media library of Spatie and the service of the package do not speak the
 * same language: one wants the name of a driver, the other wants the size of
 * a thumbnail in kilobytes. This class reads the configuration of the package
 * and answers what both of them need.
 */
final class Media
{
    /**
     * The kinds of file a receipt may be when the store says nothing about
     * them: the screenshot of the transfer and the document of the bank.
     */
    public const array RECEIPT_MIMES = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];

    /**
     * The disk where the files of the store live.
     */
    public static function disk(): string
    {
        $disk = Config::get('sivarcart.media.disk', 'public');

        if (! is_string($disk) || $disk === '') {
            return 'public';
        }

        return $disk;
    }

    /**
     * How big a file may be, in kilobytes.
     */
    public static function maxSize(): int
    {
        $size = Config::get('sivarcart.media.max_size', 10240);

        if (! is_int($size) || $size < 1) {
            return 10240;
        }

        return $size;
    }

    /**
     * The kinds of file the store accepts.
     *
     * @return list<string>
     */
    public static function allowedMimes(): array
    {
        $mimes = Config::get('sivarcart.media.mimes', []);

        if (! is_array($mimes)) {
            return [];
        }

        $allowed = [];

        foreach ($mimes as $mime) {
            if (is_string($mime) && $mime !== '') {
                $allowed[] = strtolower($mime);
            }
        }

        return $allowed;
    }

    /**
     * The disk where the receipts of the payments live.
     *
     * The disk is private by default: a receipt carries financial data of
     * the buyer, so it is served by the routes of the store and of the panel
     * and not by a public address.
     */
    public static function receiptDisk(): string
    {
        $disk = Config::get('sivarcart.media.receipt_disk', 'local');

        if (! is_string($disk) || $disk === '') {
            return 'local';
        }

        return $disk;
    }

    /**
     * How big a receipt may be, in kilobytes.
     */
    public static function receiptMaxSize(): int
    {
        $size = Config::get('sivarcart.media.receipt_max_size', 5120);

        if (! is_int($size) || $size < 1) {
            return 5120;
        }

        return $size;
    }

    /**
     * The kinds of file a receipt may be.
     *
     * The kinds of the package are the answer when the key is not in the
     * configuration: a merchant that published the configuration of an older
     * version of the package still accepts the receipts the package accepts.
     *
     * @return list<string>
     */
    public static function receiptMimes(): array
    {
        $mimes = Config::get('sivarcart.media.receipt_mimes', self::RECEIPT_MIMES);

        if (! is_array($mimes)) {
            return self::RECEIPT_MIMES;
        }

        $allowed = [];

        foreach ($mimes as $mime) {
            if (is_string($mime) && $mime !== '') {
                $allowed[] = strtolower($mime);
            }
        }

        return $allowed;
    }

    /**
     * The sizes of the thumbnails the store wants.
     *
     * @return array<string, array{width: int, height: int}>
     */
    public static function thumbnailSizes(): array
    {
        $thumbnails = Config::get('sivarcart.media.thumbnails', []);

        if (! is_array($thumbnails)) {
            return [];
        }

        $sizes = [];

        foreach ($thumbnails as $name => $size) {
            if (! is_string($name) || ! is_array($size)) {
                continue;
            }

            $width = $size['width'] ?? null;
            $height = $size['height'] ?? null;

            if (! is_int($width) || ! is_int($height)) {
                continue;
            }

            $sizes[$name] = ['width' => $width, 'height' => $height];
        }

        return $sizes;
    }

    /**
     * The name of the smallest thumbnail of the store.
     *
     * It is the one the catalog shows when it lists the products.
     */
    public static function firstThumbnailName(): ?string
    {
        $names = array_keys(self::thumbnailSizes());

        return $names[0] ?? null;
    }

    /**
     * Whether the thumbnails are built in the background.
     */
    public static function queuesConversions(): bool
    {
        return (bool) Config::get('sivarcart.media.queue_conversions', false);
    }
}
