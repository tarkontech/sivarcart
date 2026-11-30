<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Support;

use Closure;
use Illuminate\Support\Facades\Lang;

/**
 * The language of the panel and of the store.
 *
 * The package speaks Spanish: the panel and the store show their texts in
 * Spanish whatever the language of the application that installs it. The
 * texts travel from the server to the components, so the language is decided
 * here and nowhere else.
 *
 * The application keeps the language of its own for the rest of its pages:
 * this one only speaks during the requests of the panel and of the store. The
 * locale of the translator is the one that changes, and not the locale of
 * the application, so the emails the buyer receives keep the language the
 * application speaks.
 */
final class Language
{
    /**
     * The locale of the panel and of the store.
     *
     * It is the locale of the store, so the money of the panel leaves with
     * the format of the country: "1,234.56" and not "1.234,56".
     */
    public const string LOCALE = 'es_SV';

    /**
     * Speak Spanish during this request.
     *
     * The locale decides the texts of the enums, of the flash messages and of
     * the validations, so it changes before the controller answers.
     */
    public static function apply(): void
    {
        app('translator')->setLocale(self::LOCALE);

        self::applyValidationMessages();
    }

    /**
     * Speak the language of the application during this callback.
     *
     * The emails of the buyer are the backend and not the frontend, so they
     * keep the language of the application even when the request that sends
     * them is one of the panel or of the store.
     *
     * @template TReturn
     *
     * @param  Closure(): TReturn  $callback
     * @return TReturn
     */
    public static function inTheLanguageOfTheApplication(Closure $callback): mixed
    {
        $translator = app('translator');

        $locale = $translator->getLocale();

        $translator->setLocale((string) config('app.locale'));

        try {
            return $callback();
        } finally {
            $translator->setLocale($locale);
        }
    }

    /**
     * The texts of a group of the package, in Spanish.
     *
     * @return array<string, mixed>
     */
    public static function texts(string $group): array
    {
        $texts = Lang::get("sivarcart::{$group}", [], self::LOCALE);

        return is_array($texts) ? $texts : [];
    }

    /**
     * Say the errors of the forms in Spanish.
     *
     * Laravel reads the messages of the rules from the group "validation" of
     * the language of the application, and the framework only ships that group
     * in English. The package brings its own, so the error that the shopper
     * and the staff read under the forms leaves in the language of the panel.
     *
     * The messages of the application win: the package only fills the gaps
     * that the application leaves, so publishing its own group of validation
     * keeps working.
     */
    private static function applyValidationMessages(): void
    {
        $translator = app('translator');

        $messages = Lang::get('sivarcart::validation', [], self::LOCALE);

        if (! is_array($messages)) {
            return;
        }

        $own = $translator->get('validation', [], self::LOCALE, false);

        $lines = [];

        foreach ($messages as $key => $message) {
            if (is_array($own) && array_key_exists($key, $own)) {
                continue;
            }

            $lines["validation.{$key}"] = $message;
        }

        if ($lines === []) {
            return;
        }

        $translator->addLines($lines, self::LOCALE);
    }
}
