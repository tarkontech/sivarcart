import { Link, usePage } from '@inertiajs/react'
import { ArrowLeft } from 'lucide-react'
import type * as React from 'react'

import { Flash } from '@storefront/components/Flash'
import { storePath } from '@storefront/lib/url'
import type { StorefrontSharedProps } from '@storefront/types'

/**
 * The frame of the screens of the account: the sign in screen, the signup
 * screen and the ones of the password.
 *
 * The frame es corto: el comprador entra, crea su cuenta o cambia su clave,
 * y sigue comprando.
 */
export function AccountLayout({ children }: { children: React.ReactNode }) {
    const { store, prefix, text } = usePage<StorefrontSharedProps>().props

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <header className="border-b border-border bg-background/85 backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
                    <Link
                        href={storePath(prefix, '')}
                        className="flex min-w-0 items-center gap-2.5"
                    >
                        {store.logo ? (
                            <img
                                src={store.logo}
                                alt={store.name ?? ''}
                                className="size-10 shrink-0 rounded-xl border border-border bg-card object-contain p-1"
                            />
                        ) : (
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-semibold text-primary-foreground">
                                {(store.name ?? 'SivarCart').slice(0, 1).toUpperCase()}
                            </span>
                        )}

                        <span className="truncate text-base font-semibold tracking-tight">
                            {store.name ?? 'SivarCart'}
                        </span>
                    </Link>

                    <Link
                        href={storePath(prefix, '')}
                        className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />

                        {text.common.back}
                    </Link>
                </div>
            </header>

            <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-16">
                <div className="flex w-full max-w-md flex-col gap-6">
                    <Flash />

                    {children}
                </div>
            </main>
        </div>
    )
}
