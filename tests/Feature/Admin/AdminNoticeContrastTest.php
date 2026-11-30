<?php

declare(strict_types=1);

use Tarkontech\SivarCart\Tests\Support\NoticeContrast;

/**
 * The notices of the panel.
 *
 * The panel paints the notices with a tint of the color of their tone, so the
 * text of a notice has to be read over that tint: the test paints the notice
 * the way the browser paints it, and measures the contrast of the text with
 * the background in the light theme and in the dark one.
 */
it('writes the text of a notice in a color it can be read', function () {
    $contrasts = NoticeContrast::of(
        dirname(__DIR__, 3).'/resources/css/admin.css',
        dirname(__DIR__, 3).'/resources/js/admin/components/ui/alert.tsx',
    );

    expect($contrasts)->not->toBeEmpty();

    foreach ($contrasts as $tone => $themes) {
        foreach ($themes as $theme => $contrast) {
            expect($contrast)->toBeGreaterThanOrEqual(
                NoticeContrast::MINIMUM,
                "The text of the notice of the tone {$tone} cannot be read in the {$theme} theme.",
            );
        }
    }
});

/**
 * The notices of the panel keep the color of their tone.
 *
 * The icon is what tells the reader what happened, so it keeps the color of
 * the tone even when the text of the notice is the text of the panel.
 */
it('keeps the color of the tone in the icon of a notice', function () {
    $component = (string) file_get_contents(
        dirname(__DIR__, 3).'/resources/js/admin/components/ui/alert.tsx',
    );

    expect($component)
        ->toContain('[&>svg]:text-success')
        ->toContain('[&>svg]:text-warning')
        ->toContain('[&>svg]:text-destructive');
});
