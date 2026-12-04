<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Controllers\Admin;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth as AuthFacade;
use Tarkontech\SivarCart\Support\AdminLogin;
use Tarkontech\SivarCart\Support\Auth;

/**
 * Signs the staff of the store out of the administration panel.
 *
 * The panel does not own the users: it signs them out of the guard of the
 * host application, which is the guard it let them in with.
 */
final class LogoutController
{
    /**
     * Sign the staff of the store out.
     */
    public function store(Request $request): RedirectResponse
    {
        AuthFacade::guard(Auth::guard())->logout();

        /*
        | The session changes its id, so the one that signed in is not the one
        | that stays, and the token of the CSRF is renewed with it. The data
        | of the session is not thrown away: the buyers of the store share it
        | with the staff, so closing the panel does not close the store.
        */
        $request->session()->regenerate();

        $request->session()->regenerateToken();

        return redirect()->to(AdminLogin::url());
    }
}
