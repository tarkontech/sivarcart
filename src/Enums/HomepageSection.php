<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Enums;

/**
 * The sections of the home of the store.
 *
 * The home of the store is a list of sections: the merchant turns them on
 * and off, orders them and gives them the title he wants. The enum is the
 * vocabulary of that list: a section that is not here does not exist, and
 * one that is here can always be turned back on.
 */
enum HomepageSection: string
{
    case HERO = 'hero';
    case CATEGORIES = 'categories';
    case FEATURED = 'featured';
    case BRANDS = 'brands';
    case SALES = 'sales';
    case NEW_ARRIVALS = 'new_arrivals';

    /**
     * A human readable label.
     *
     * The label comes from the language file of the package and not from the
     * code, so it speaks the language of the application.
     */
    public function label(): string
    {
        return (string) __('sivarcart::messages.homepage_section.'.$this->value);
    }

    /**
     * The title the section carries when the merchant does not write one.
     *
     * The hero does not have a title of its own: it carries the name of the
     * store and the texts of its own block.
     */
    public function defaultTitle(): ?string
    {
        if ($this === self::HERO) {
            return null;
        }

        return (string) __('sivarcart::storefront.home.sections.'.$this->value);
    }
}
