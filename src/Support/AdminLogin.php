<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Support;

use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Route;

/**
 * Where the staff of the store signs in.
 *
 * The panel can draw its own sign in screen or leave it to the application:
 * the "admin.login" section of the configuration says which one it is. The
 * middleware that lets the staff into the panel and the one that signs them
 * out ask the same question, so the answer lives here and not in two places.
 */
final class AdminLogin
{
    /**
     * The address where the staff of the store signs in.
     */
    public static function url(): string
    {
        $route = Config::get('sivarcart.admin.login.route');

        if (is_string($route) && $route !== '') {
            return route($route);
        }

        if (! (bool) Config::get('sivarcart.admin.login.enabled', true)) {
            return url('/');
        }

        if (Route::has('sivarcart.admin.login')) {
            return route('sivarcart.admin.login');
        }

        return url('/');
    }
}
