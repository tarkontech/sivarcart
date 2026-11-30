<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Tests\Support;

use RuntimeException;

/**
 * The notices of the panel and of the shop, measured.
 *
 * The notices are painted with the tokens of the stylesheet of the package, so
 * the only way to know whether a notice can be read is to paint it: the helper
 * reads the color of every token, mixes the background of the notice the way
 * the browser mixes a tint over the page, and returns the contrast of the text
 * of the notice with the background it lands on.
 */
final class NoticeContrast
{
    /**
     * The least contrast a text needs to be read, according to the WCAG AA.
     */
    public const MINIMUM = 4.5;

    /**
     * The contrast of the text of every tone of a notice, in both themes.
     *
     * @param  string  $stylesheet  The stylesheet that holds the tokens.
     * @param  string  $component  The component that holds the tones.
     * @return array<string, array<string, float>>
     */
    public static function of(string $stylesheet, string $component): array
    {
        $styles = (string) file_get_contents($stylesheet);
        $tones = self::tonesOf((string) file_get_contents($component));

        $themes = [
            'light' => self::tokensOf($styles, ':root'),
            'dark' => self::tokensOf($styles, '.dark'),
        ];

        $contrasts = [];

        foreach ($tones as $tone => $classes) {
            foreach ($themes as $theme => $tokens) {
                $contrasts[$tone][$theme] = self::contrastOf($classes, $tokens);
            }
        }

        return $contrasts;
    }

    /**
     * The classes of every tone of a notice.
     *
     * @return array<string, array{background: string, opacity: float, text: string}>
     */
    private static function tonesOf(string $component): array
    {
        preg_match_all("/(\\w+):\\s*'([^']+)'/", $component, $matches, PREG_SET_ORDER);

        $tones = [];

        foreach ($matches as $match) {
            /*
            | The color of the icon is not the color of the text: the icon says
            | what happened, and the text has to be read.
            */
            $classes = (string) preg_replace('/\[&>svg\]:text-[a-z-]+/', '', $match[2]);

            if (preg_match('/\bbg-([a-z-]+)(?:\/(\d+))?\b/', $classes, $background) !== 1) {
                continue;
            }

            if (preg_match('/\btext-([a-z-]+)\b/', $classes, $text) !== 1) {
                continue;
            }

            $tones[$match[1]] = [
                'background' => $background[1],
                'opacity' => isset($background[2]) ? ((int) $background[2]) / 100 : 1.0,
                'text' => $text[1],
            ];
        }

        return $tones;
    }

    /**
     * The tokens of a theme of a stylesheet.
     *
     * @return array<string, string>
     */
    private static function tokensOf(string $styles, string $selector): array
    {
        if (preg_match('/'.preg_quote($selector, '/').'\s*\{(.*?)\}/s', $styles, $block) !== 1) {
            throw new RuntimeException("The stylesheet has no theme for {$selector}.");
        }

        preg_match_all('/--([a-z-]+):\s*([^;]+);/', $block[1], $tokens, PREG_SET_ORDER);

        $values = [];

        foreach ($tokens as $token) {
            $values[$token[1]] = trim($token[2]);
        }

        return $values;
    }

    /**
     * The contrast of the text of a notice with the background it lands on.
     *
     * @param  array<string, string>  $tokens
     * @param  array{background: string, opacity: float, text: string}  $classes
     */
    private static function contrastOf(array $classes, array $tokens): float
    {
        $page = self::colorOf($tokens['background']);
        $tint = self::colorOf($tokens[$classes['background']]);
        $painted = self::over($tint, $page, $classes['opacity']);

        return self::contrast($painted, self::colorOf($tokens[$classes['text']]));
    }

    /**
     * A color of a token, in red, green and blue.
     *
     * @return array{0: float, 1: float, 2: float}
     */
    private static function colorOf(string $value): array
    {
        if (preg_match('/^oklch\((.+)\)$/', trim($value), $matches) !== 1) {
            throw new RuntimeException("The color {$value} is not a color of oklch.");
        }

        $channels = preg_split('/\s*\/\s*/', $matches[1])[0];
        $numbers = array_map('floatval', preg_split('/\s+/', trim($channels)));

        $lightness = $numbers[0];
        $chroma = $numbers[1] ?? 0.0;
        $hue = ($numbers[2] ?? 0.0) * M_PI / 180;

        $a = $chroma * cos($hue);
        $b = $chroma * sin($hue);

        $l = ($lightness + 0.3963377774 * $a + 0.2158037573 * $b) ** 3;
        $m = ($lightness - 0.1055613458 * $a - 0.0638541728 * $b) ** 3;
        $s = ($lightness - 0.0894841775 * $a - 1.2914855480 * $b) ** 3;

        return [
            self::channel(4.0767416621 * $l - 3.3077115913 * $m + 0.2309699292 * $s),
            self::channel(-1.2684380046 * $l + 2.6097574011 * $m - 0.3413193965 * $s),
            self::channel(-0.0041960863 * $l - 0.7034186147 * $m + 1.7076147010 * $s),
        ];
    }

    /**
     * A channel of a color of oklch, in red, green and blue.
     */
    private static function channel(float $value): float
    {
        $value = max(0.0, min(1.0, $value));

        $encoded = $value <= 0.0031308
            ? 12.92 * $value
            : 1.055 * ($value ** (1 / 2.4)) - 0.055;

        return $encoded * 255;
    }

    /**
     * A color painted over another one, the way the browser paints it.
     *
     * @param  array{0: float, 1: float, 2: float}  $top
     * @param  array{0: float, 1: float, 2: float}  $bottom
     * @return array{0: float, 1: float, 2: float}
     */
    private static function over(array $top, array $bottom, float $opacity): array
    {
        return [
            $top[0] * $opacity + $bottom[0] * (1 - $opacity),
            $top[1] * $opacity + $bottom[1] * (1 - $opacity),
            $top[2] * $opacity + $bottom[2] * (1 - $opacity),
        ];
    }

    /**
     * The contrast of two colors, the ratio the WCAG measures.
     *
     * @param  array{0: float, 1: float, 2: float}  $one
     * @param  array{0: float, 1: float, 2: float}  $other
     */
    private static function contrast(array $one, array $other): float
    {
        $first = self::luminanceOf($one);
        $second = self::luminanceOf($other);

        $lightest = max($first, $second);
        $darkest = min($first, $second);

        return ($lightest + 0.05) / ($darkest + 0.05);
    }

    /**
     * The light a color gives off, the way the WCAG measures it.
     *
     * @param  array{0: float, 1: float, 2: float}  $color
     */
    private static function luminanceOf(array $color): float
    {
        $channels = array_map(
            static function (float $channel): float {
                $channel = $channel / 255;

                return $channel <= 0.04045
                    ? $channel / 12.92
                    : (($channel + 0.055) / 1.055) ** 2.4;
            },
            $color,
        );

        return 0.2126 * $channels[0] + 0.7152 * $channels[1] + 0.0722 * $channels[2];
    }
}
