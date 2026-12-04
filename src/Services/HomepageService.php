<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Services;

use Tarkontech\SivarCart\Enums\HomepageSection;
use Tarkontech\SivarCart\Models\Store;

/**
 * The portada the shopper sees.
 *
 * The portada is part of the store: the texts of the hero, its fondo and the
 * list of the sections live in the same row of the store, because there is
 * only one store per installation.
 *
 * The service owns the defaults and the normalization: the panel writes what
 * it wants and the storefront reads what the store ended up with, and
 * neither of them decides what a valid portada is. A configuration that names
 * a section that does not exist, or that names the same one twice, never
 * breaks the portada: the unknown ones are dropped and the missing ones come
 * back with their default.
 */
final class HomepageService
{
    /**
     * The sections the portada shows when the store says nothing.
     *
     * The home of the store shows the same three sections it has always
     * shown: the hero, the categories and the products the store
     * recommends. The other ones wait for the merchant to ask for them.
     */
    private const array DEFAULT_ENABLED = ['hero', 'categories', 'featured'];

    /**
     * The opacity of the velo over the fondo of the hero when the store says
     * nothing.
     */
    private const int DEFAULT_OVERLAY = 70;

    public function __construct(private readonly StoreService $stores)
    {
        //
    }

    /**
     * The hero of the portada, as the store configured it.
     *
     * The texts come back empty when the store did not write them: the
     * storefront knows the texts to use when they are missing.
     *
     * @return array{title: string|null, subtitle: string|null, body: string|null, cta_label: string|null, cta_url: string|null, background_color: string|null, overlay: int, background_path: string|null, image_path: string|null}
     */
    public function hero(): array
    {
        $store = $this->stores->current();

        return [
            'title' => $this->text($store?->hero_title),
            'subtitle' => $this->text($store?->hero_subtitle),
            'body' => $this->text($store?->hero_body),
            'cta_label' => $this->text($store?->hero_cta_label),
            'cta_url' => $this->text($store?->hero_cta_url),
            'background_color' => $this->text($store?->hero_background_color),
            'overlay' => $this->overlay($store),
            'background_path' => $this->text($store?->hero_background_path),
            'image_path' => $this->text($store?->hero_image_path),
        ];
    }

    /**
     * The sections of the portada, as the store configured them.
     *
     * The list always holds every section of the enum: one that the merchant
     * never wrote comes back with its default, and one that was written
     * twice comes back once. The order is the one the merchant left.
     *
     * @return list<array{key: string, label: string, enabled: bool, title: string|null, default_title: string|null}>
     */
    public function sections(): array
    {
        $sections = [];
        $seen = [];

        foreach ($this->saved() as $entry) {
            $section = HomepageSection::tryFrom($entry['key']);

            if ($section === null || isset($seen[$section->value])) {
                continue;
            }

            $seen[$section->value] = true;

            $sections[] = [
                'key' => $section->value,
                'label' => $section->label(),
                'enabled' => $entry['enabled'],
                'title' => $entry['title'],
                'default_title' => $section->defaultTitle(),
            ];
        }

        /*
        | The sections the merchant did not write are added at the end, so a
        | section that a new version of the package brings shows up without
        | breaking the portada that is already published.
        */
        foreach (HomepageSection::cases() as $section) {
            if (isset($seen[$section->value])) {
                continue;
            }

            $sections[] = [
                'key' => $section->value,
                'label' => $section->label(),
                'enabled' => in_array($section->value, self::DEFAULT_ENABLED, true),
                'title' => null,
                'default_title' => $section->defaultTitle(),
            ];
        }

        return $sections;
    }

    /**
     * The sections the portada shows, in the order the merchant left them.
     *
     * @return list<HomepageSection>
     */
    public function enabledSections(): array
    {
        $enabled = [];

        foreach ($this->sections() as $section) {
            if (! $section['enabled']) {
                continue;
            }

            $case = HomepageSection::tryFrom($section['key']);

            if ($case instanceof HomepageSection) {
                $enabled[] = $case;
            }
        }

        return $enabled;
    }

    /**
     * Whether the portada shows a section.
     */
    public function shows(HomepageSection $section): bool
    {
        return in_array($section, $this->enabledSections(), true);
    }

    /**
     * Save the portada of the store.
     *
     * The sections are written in the order the merchant sent them, and the
     * ones that do not exist are left out: the store never holds a section
     * that the package does not know.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function update(array $attributes): Store
    {
        $sections = $this->normalize($attributes['sections'] ?? []);

        unset($attributes['sections']);

        return $this->stores->update([
            ...$attributes,
            'homepage_sections' => $sections,
        ]);
    }

    /**
     * The sections the store saved.
     *
     * @return list<array{key: string, enabled: bool, title: string|null}>
     */
    private function saved(): array
    {
        $saved = $this->stores->current()?->homepage_sections;

        if (! is_array($saved)) {
            return [];
        }

        $entries = [];

        foreach ($saved as $entry) {
            if (! is_array($entry)) {
                continue;
            }

            $key = $entry['key'] ?? null;

            if (! is_string($key) || $key === '') {
                continue;
            }

            $entries[] = [
                'key' => $key,
                'enabled' => (bool) ($entry['enabled'] ?? false),
                'title' => $this->text($entry['title'] ?? null),
            ];
        }

        return $entries;
    }

    /**
     * The sections the merchant wrote, without the ones that do not exist.
     *
     * @return list<array{key: string, enabled: bool, title: string|null}>
     */
    private function normalize(mixed $sections): array
    {
        if (! is_array($sections)) {
            return [];
        }

        $normalized = [];
        $seen = [];

        foreach ($sections as $entry) {
            if (! is_array($entry)) {
                continue;
            }

            $key = $entry['key'] ?? null;

            if (! is_string($key)) {
                continue;
            }

            $section = HomepageSection::tryFrom($key);

            if (! $section instanceof HomepageSection || isset($seen[$section->value])) {
                continue;
            }

            $seen[$section->value] = true;

            $normalized[] = [
                'key' => $section->value,
                'enabled' => (bool) ($entry['enabled'] ?? false),
                'title' => $this->text($entry['title'] ?? null),
            ];
        }

        return $normalized;
    }

    /**
     * A text of the portada, empty when there is none.
     */
    private function text(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $text = trim($value);

        return $text === '' ? null : $text;
    }

    /**
     * The opacity of the velo over the fondo of the hero.
     *
     * The velo is what makes the text readable over a photo, so it never
     * goes below zero and never goes above a hundred.
     */
    private function overlay(?Store $store): int
    {
        $overlay = $store?->hero_overlay;

        if (! is_int($overlay)) {
            return self::DEFAULT_OVERLAY;
        }

        return max(0, min(100, $overlay));
    }
}
