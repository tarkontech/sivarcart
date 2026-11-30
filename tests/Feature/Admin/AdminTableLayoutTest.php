<?php

declare(strict_types=1);

use Illuminate\Support\Facades\File;

/**
 * The screens of the panel that paint a table.
 *
 * @return list<string>
 */
function screensWithTables(): array
{
    $directory = dirname(__DIR__, 3).'/resources/js/admin/pages/Admin';

    $files = File::allFiles($directory);

    $screens = [];

    foreach ($files as $file) {
        if ($file->getExtension() === 'tsx' && str_contains((string) File::get($file), '<Table>')) {
            $screens[] = $file->getPathname();
        }
    }

    sort($screens);

    return $screens;
}

/**
 * The tables of a screen of the panel.
 *
 * @return list<int>
 */
function tablesOf(string $source): array
{
    $positions = [];

    $offset = 0;

    while (($position = strpos($source, '<Table>', $offset)) !== false) {
        $positions[] = $position;

        $offset = $position + 1;
    }

    return $positions;
}

/**
 * The card that opens right before a table of a screen.
 */
function cardBefore(string $source, int $position): ?string
{
    $before = substr($source, 0, $position);

    preg_match_all('/<Card(?![A-Za-z])[^>]*>/', $before, $matches);

    $cards = $matches[0];

    if ($cards === []) {
        return null;
    }

    return (string) end($cards);
}

/**
 * The table of a list is the body of its card.
 *
 * The table is painted without padding around it, and the card rounds its
 * corners, so the table and the card are one thing and not a box inside
 * another box. The card that holds the table has no padding of its own, and
 * the table is a child of the card and not of a wrapper with padding.
 */
it('pinta las tablas pegadas a la card que las sostiene', function () {
    $screens = screensWithTables();

    expect($screens)->not->toBeEmpty();

    foreach ($screens as $screen) {
        $source = (string) File::get($screen);

        foreach (tablesOf($source) as $position) {
            $card = cardBefore($source, $position);

            expect($card)->toBe(
                '<Card className="gap-0 overflow-hidden py-0">',
                "La tabla de {$screen} no está pegada a la card que la sostiene.",
            );

            $between = substr($source, strrpos($source, (string) $card), $position);

            expect($between)->not->toContain(
                '<CardContent',
                "La tabla de {$screen} está dentro de un wrapper con padding.",
            );
        }
    }
});

/**
 * The table does not bring a padding of its own.
 *
 * The padding around the table is the one of the card, and the card does not
 * have one, so the table fills the card from edge to edge. The cells keep
 * theirs: that is the space between the text and the line of the row.
 */
it('deja la tabla sin padding propio', function () {
    $table = (string) File::get(dirname(__DIR__, 3).'/resources/js/admin/components/ui/table.tsx');

    expect($table)->toMatch('/data-slot="table-container"[^>]*className="([^"]+)"/');

    preg_match('/data-slot="table-container"[^>]*className="([^"]+)"/', $table, $matches);

    expect($matches[1])->not->toMatch('/\bp[xy]-/');
});
