<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth as AuthFacade;
use Tarkontech\SivarCart\Support\AdminLogin;
use Tarkontech\SivarCart\Support\Auth;

/**
 * Lets the staff of the store into the administration panel.
 *
 * The panel does not authenticate anybody: it uses the users, the guard and
 * the session of the host application. This middleware sends the staff that
 * are not signed in to the sign in screen of the panel, and sends the ones
 * whose model does not carry the trait of the roles of the store to the setup
 * screen, which explains what the application has to do.
 */
final class EnsureStoreAdmin
{
    /**
     * Handle the request.
     *
     * @param  Closure(Request): mixed  $next
     */
    public function handle(Request $request, Closure $next): mixed
    {
        $user = AuthFacade::guard(Auth::guard())->user();

        if ($user === null) {
            if ($request->expectsJson()) {
                abort(401, 'No has iniciado sesión.');
            }

            return redirect()->guest(AdminLogin::url());
        }

        if (! method_exists($user, 'hasStorePermission')) {
            if ($request->expectsJson()) {
                abort(403, 'El modelo del usuario no tiene los roles de la tienda.');
            }

            return redirect()->route('sivarcart.admin.setup');
        }

        return $next($request);
    }
}
