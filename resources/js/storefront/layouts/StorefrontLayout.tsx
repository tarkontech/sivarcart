import { Link, usePage } from '@inertiajs/react'
import { Mail, MapPin, Phone } from 'lucide-react'
import type * as React from 'react'

import { Flash } from '@storefront/components/Flash'
import { StoreHeader } from '@storefront/components/StoreHeader'
import { storePath } from '@storefront/lib/url'
import type { StorefrontSharedProps } from '@storefront/types'

/**
 * The frame of the store.
 *
 * The header shows the store, el menú de las categorías, el carrito y la
 * cuenta del comprador. Todo lo que muestra viene del servidor, así que la
 * tienda nunca inventa un dato del catálogo ni de la cuenta.
 *
 * The frame is the same in every screen of the store, so the buyer always
 * finds the cart, the account and the way back to the products.
 */
export function StorefrontLayout({ children }: { children: React.ReactNode }) {
    const { store, categories, prefix, text } = usePage<StorefrontSharedProps>().props

    const menu = categories.filter((category) => category.parent_id === null)

    const catalog = storePath(prefix, 'productos')

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <StoreHeader />

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
                <Flash />

                <div className="flex flex-col gap-6">{children}</div>
            </main>

            <footer className="mt-auto border-t border-border bg-muted/30">
                <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex flex-col gap-3">
                        <Link
                            href={storePath(prefix, '')}
                            className="flex items-center gap-2.5"
                        >
                            {store.logo ? (
                                <img
                                    src={store.logo}
                                    alt={store.name ?? ''}
                                    className="size-9 rounded-lg border border-border bg-card object-contain p-1"
                                />
                            ) : null}

                            <span className="text-sm font-semibold tracking-tight">
                                {store.name ?? 'SivarCart'}
                            </span>
                        </Link>

                        {store.address ? (
                            <span className="flex items-start gap-2 text-sm text-muted-foreground">
                                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />

                                {store.address}
                            </span>
                        ) : null}
                    </div>

                    <div className="flex flex-col gap-3">
                        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            {text.nav.products}
                        </span>

                        <Link
                            href={catalog}
                            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {text.nav.products}
                        </Link>

                        {menu.slice(0, 4).map((category) => (
                            <Link
                                key={category.uuid}
                                href={catalog + `?category_id=${category.id}`}
                                title={category.name}
                                className="truncate text-sm text-muted-foreground transition-colors hover:text-foreground"
                            >
                                {category.name}
                            </Link>
                        ))}
                    </div>

                    <div className="flex flex-col gap-3">
                        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            {text.nav.account}
                        </span>

                        <Link
                            href={storePath(prefix, 'cuenta')}
                            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {text.nav.account}
                        </Link>

                        <Link
                            href={storePath(prefix, 'pedidos')}
                            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {text.nav.orders}
                        </Link>

                        <Link
                            href={storePath(prefix, 'carrito')}
                            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {text.nav.cart}
                        </Link>
                    </div>

                    <div className="flex flex-col gap-3">
                        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            {store.name ?? 'SivarCart'}
                        </span>

                        {store.phone ? (
                            <a
                                href={`tel:${store.phone.replace(/\s+/g, '')}`}
                                className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <Phone className="size-4" aria-hidden="true" />

                                {store.phone}
                            </a>
                        ) : null}

                        {store.email ? (
                            <a
                                href={`mailto:${store.email}`}
                                className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <Mail className="size-4" aria-hidden="true" />

                                {store.email}
                            </a>
                        ) : null}
                    </div>
                </div>

                <div className="border-t border-border">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row">
                        <span>
                            © {new Date().getFullYear()} {store.name ?? 'SivarCart'}
                        </span>

                        <span>Hecho con SivarCart</span>
                    </div>
                </div>
            </footer>
        </div>
    )
}
