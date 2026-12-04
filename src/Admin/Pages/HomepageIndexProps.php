<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Admin\Pages;

use Illuminate\Http\Request;
use Tarkontech\SivarCart\Admin\AdminPage;
use Tarkontech\SivarCart\Admin\AdminPageProps;
use Tarkontech\SivarCart\Admin\AdminPresenter;
use Tarkontech\SivarCart\Services\HomepageService;
use Tarkontech\SivarCart\Support\Auth;

/**
 * The data of the portada of the store.
 *
 * The portada is written by the service of the homepage, the same one the
 * storefront reads, so the panel shows what the store is showing and not a
 * copy of it.
 */
final readonly class HomepageIndexProps implements AdminPageProps
{
    /**
     * @return array<string, mixed>
     */
    public function props(Request $request, AdminPage $page): array
    {
        return [
            'homepage' => AdminPresenter::homepage(app(HomepageService::class)),
            'canUpdate' => Auth::hasStorePermission(Auth::user(), 'settings.update'),
        ];
    }
}
