import { Link, usePage } from '@inertiajs/react'
import { LogOut, MapPin, Package, User } from 'lucide-react'
import type * as React from 'react'

import { CustomerNav } from '@storefront/components/CustomerNav'
import { Flash } from '@storefront/components/Flash'
import { StoreHeader } from '@storefront/components/StoreHeader'
import { Button } from '@storefront/components/ui/button'
import { csrfToken } from '@storefront/lib/csrf'
import { storePath } from '@storefront/lib/url'
import type { StorefrontSharedProps } from '@storefront/types'

/**
 * The frame of the panel of the buyer.
 *
 * The panel is the part of the store that is his: his data, his orders and
 * his addresses. The frame is the same in every screen of the panel, so the
 * buyer always knows where he is and how to go back.
 */
export function CustomerLayout({ children }: { children: React.ReactNode }) {
    const { store, buyer, prefix, current, text } =
        usePage<StorefrontSharedProps>().props

    const inOrders = current === 'orders.index' || current === 'orders.show'

    const items = [
        {
            label: text.account.title,
            href: storePath(prefix, 'cuenta'),
            icon: User,
            active: current === 'account.show',
        },
        {
            label: text.orders.title,
            href: storePath(prefix, 'pedidos'),
            icon: Package,
            active: inOrders,
        },
        {
            label: text.account.addresses,
            href: storePath(prefix, 'cuenta') + '#direcciones',
            icon: MapPin,
            active: false,
        },
    ]

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <StoreHeader />

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
                <Flash />

                <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[16rem_1fr] lg:items-start lg:gap-8">
                    <aside className="lg:sticky lg:top-24">
                        <CustomerNav
                            items={items}
                            footer={
                                <form
                                    method="POST"
                                    action={storePath(prefix, 'cuenta/salir')}
                                >
                                    <input
                                        type="hidden"
                                        name="_token"
                                        value={csrfToken()}
                                    />

                                    <Button
                                        type="submit"
                                        variant="outline"
                                        className="w-full justify-start"
                                    >
                                        <LogOut />

                                        {text.nav.logout}
                                    </Button>
                                </form>
                            }
                        />

                        <div className="mt-6 hidden rounded-2xl border border-border bg-card p-4 lg:block">
                            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                {text.account.title}
                            </span>

                            <span className="mt-1 block truncate text-sm font-medium">
                                {buyer.name ?? buyer.email}
                            </span>

                            <span className="block truncate text-xs text-muted-foreground">
                                {buyer.email}
                            </span>
                        </div>
                    </aside>

                    <div className="flex min-w-0 flex-col gap-6">{children}</div>
                </div>
            </main>

            <footer className="border-t border-border bg-muted/30">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row">
                    <span>
                        © {new Date().getFullYear()} {store.name ?? 'SivarCart'}
                    </span>

                    <Link
                        href={storePath(prefix, '')}
                        className="transition-colors hover:text-foreground hover:underline"
                    >
                        {text.nav.products}
                    </Link>
                </div>
            </footer>
        </div>
    )
}
