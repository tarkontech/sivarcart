<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Payments;

/**
 * The notice of Wompi, in a form a person can read.
 *
 * The notice is stored whole, exactly as Wompi sent it, and this class only
 * reads it: it turns the payload into rows of name and value so the staff of
 * the store sees what the gateway reported without reading a JSON.
 *
 * Nothing is discarded and nothing is invented: a field the package does not
 * know about is shown with the name Wompi gave it, and the notice is never
 * modified.
 */
final class WompiPayloadDetails
{
    /**
     * The notice of Wompi, as rows a person can read.
     *
     * The notice of a transaction is optional: a payment the store collected
     * on its own has no notice of Wompi, and a payment without one has no
     * rows to show.
     *
     * @return list<array{key: string, label: string, value: string}>
     */
    public static function rows(mixed $payload): array
    {
        if (! is_array($payload)) {
            return [];
        }

        $rows = [];

        foreach ($payload as $key => $value) {
            $path = (string) $key;

            if (is_array($value)) {
                $rows = [...$rows, ...self::group($path, $value)];

                continue;
            }

            $rows[] = [
                'key' => $path,
                'label' => self::label($path),
                'value' => self::value($value),
            ];
        }

        return $rows;
    }

    /**
     * The rows of a group of the notice.
     *
     * The group opens the rows with its own name, and every field of the
     * group travels with the path that reaches it, so the staff knows where
     * the value came from.
     *
     * @param  array<array-key, mixed>  $values
     * @return list<array{key: string, label: string, value: string}>
     */
    private static function group(string $path, array $values): array
    {
        $rows = [[
            'key' => $path,
            'label' => self::label($path),
            'value' => '',
        ]];

        foreach ($values as $key => $value) {
            $child = $path.'.'.$key;

            if (is_array($value)) {
                $rows = [...$rows, ...self::group($child, $value)];

                continue;
            }

            $rows[] = [
                'key' => $child,
                'label' => self::label((string) $key),
                'value' => self::value($value),
            ];
        }

        return $rows;
    }

    /**
     * The name a person reads for a field of the notice.
     *
     * The name comes from the language file of the package and not from the
     * code, so it speaks the language of the application. A field without a
     * name shows the name Wompi gave it.
     */
    private static function label(string $key): string
    {
        $translation = trans("sivarcart::messages.wompi_payload.{$key}");

        if (! is_string($translation) || $translation === "sivarcart::messages.wompi_payload.{$key}") {
            return $key;
        }

        return $translation;
    }

    /**
     * The value of a field of the notice, as a person reads it.
     */
    private static function value(mixed $value): string
    {
        if ($value === null) {
            return '—';
        }

        if (is_bool($value)) {
            return (string) trans($value
                ? 'sivarcart::messages.boolean.yes'
                : 'sivarcart::messages.boolean.no');
        }

        if (is_scalar($value)) {
            return (string) $value;
        }

        $encoded = json_encode(
            $value,
            JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
        );

        return is_string($encoded) ? $encoded : '';
    }
}
