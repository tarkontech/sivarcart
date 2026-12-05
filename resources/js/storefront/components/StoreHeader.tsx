import { Dialog } from '@base-ui/react/dialog'
import { Form, Link, usePage } from '@inertiajs/react'
import {
    LogOut,
    Mail,
    MapPin,
    Menu,
    Phone,
    Search,
    ShoppingCart,
    User,
    X,
} from 'lucide-react'
import { useState } from 'react'

import { CategoriesMenu } from '@storefront/components/CategoriesMenu'
import { Button } from '@storefront/components/ui/button'
import { Input } from '@storefront/components/ui/input'
import { Separator } from '@storefront/components/ui/separator'
import { currentQuery } from '@storefront/lib/query'
import { storePath } from '@storefront/lib/url'
import type { StorefrontSharedProps } from '@storefront/types'

/**
 * The header of the store.
 *
 * The header shows the store, el menú de las categorías, el carrito y la
 * cuenta del comprador. Todo lo que muestra viene del servidor, así que la
 * tienda nunca inventa un dato del catálogo ni de la cuenta.
 *
 * The header is the same in every screen of the store, so the buyer always
 * finds the cart, the account and the way back to the products.
 */
export function StoreHeader() {
    const { store, cart, buyer, categories, prefix, text } =
        usePage<StorefrontSharedProps>().props
    const [, setOpen] = useState(false)
    const [search, setSearch] = useState('')

    const menu = categories.filter((category) => category.parent_id === null)

    const catalog = storePath(prefix, 'productos')

    /*
    | The filters of the catalog travel in the address, so the search keeps
    | the ones that are already written and the shopper only writes the term.
    */
    const filtersInTheAddress = () => {
        const query = currentQuery()

        delete query.page
        delete query.search

        return query
    }

    return (
        <>
            {/*
            | The band of the contact of the store: the buyer finds the phone
            | and the address of the shop without leaving the screen he is in.
            */}
            <div className="hidden border-b border-border bg-muted/50 md:block">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <MapPin className="size-3.5" aria-hidden="true" />

                        {store.address ?? store.name ?? text.title}
                    </span>

                    <div className="flex items-center gap-5">
                        {store.phone ? (
                            <a
                                href={`tel:${store.phone.replace(/\s+/g, '')}`}
                                className="flex items-center gap-1.5 transition-colors hover:text-foreground"
                            >
                                <Phone className="size-3.5" aria-hidden="true" />

                                {store.phone}
                            </a>
                        ) : null}

                        {store.email ? (
                            <a
                                href={`mailto:${store.email}`}
                                className="flex items-center gap-1.5 transition-colors hover:text-foreground"
                            >
                                <Mail className="size-3.5" aria-hidden="true" />

                                {store.email}
                            </a>
                        ) : null}
                    </div>
                </div>
            </div>

            <Dialog.Root onOpenChange={setOpen}>
            <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
                    <Dialog.Trigger
                        render={
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="lg:hidden"
                                aria-label={text.nav.products}
                            />
                        }
                    >
                        <Menu />
                    </Dialog.Trigger>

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

                    {/*
                    | The categories do not live in the header: they live in a
                    | panel, so the header keeps its width no matter how many
                    | categories the store has or how long their names are.
                    */}
                    <nav className="hidden min-w-0 flex-1 items-center gap-1 lg:flex">
                        <Link
                            href={catalog}
                            className="rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                        >
                            {text.nav.products}
                        </Link>

                        <CategoriesMenu categories={categories} />
                    </nav>

                    <Form
                        method="get"
                        action={catalog}
                        options={{
                            preserveState: true,
                            preserveScroll: false,
                            only: ['products'],
                        }}
                        className="ml-auto hidden max-w-xs flex-1 xl:block"
                    >
                        {Object.entries(filtersInTheAddress()).map(
                            ([name, value]) => (
                                <input
                                    key={name}
                                    type="hidden"
                                    name={name}
                                    value={value}
                                />
                            ),
                        )}

                        <div className="relative">
                            <Search
                                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                                aria-hidden="true"
                            />

                            <Input
                                type="search"
                                name={search === '' ? undefined : 'search'}
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder={text.catalog.search_placeholder}
                                aria-label={text.catalog.search}
                                className="pl-9"
                            />
                        </div>
                    </Form>

                    <div className="ml-auto flex items-center gap-1 xl:ml-0">
                        <Link
                            href={storePath(prefix, 'carrito')}
                            className="relative flex size-9 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent"
                            aria-label={text.nav.cart}
                        >
                            <ShoppingCart className="size-5" />

                            {cart.count > 0 ? (
                                <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground tabular-nums">
                                    {cart.count}
                                </span>
                            ) : null}
                        </Link>

                        {buyer.email ? (
                            <div className="flex items-center gap-1">
                                <Link
                                    href={storePath(prefix, 'cuenta')}
                                    className="flex h-9 items-center gap-2 rounded-lg px-2 text-foreground transition-colors hover:bg-accent"
                                    aria-label={text.nav.account}
                                >
                                    <span className="flex size-7 items-center justify-center rounded-full bg-accent text-accent-foreground">
                                        <User className="size-4" />
                                    </span>

                                    <span className="hidden max-w-32 truncate text-sm font-medium lg:block">
                                        {buyer.name ?? buyer.email}
                                    </span>
                                </Link>

                                <Form
                                    method="post"
                                    action={storePath(prefix, 'cuenta/salir')}
                                >
                                    <Button
                                        type="submit"
                                        variant="ghost"
                                        size="icon"
                                        aria-label={text.nav.logout}
                                    >
                                        <LogOut />
                                    </Button>
                                </Form>
                            </div>
                        ) : (
                            <Link
                                href={storePath(prefix, 'cuenta/entrar')}
                                className="flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                            >
                                {text.nav.login}
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            {/*
            | The menu of the store in the screens that are too narrow for it.
            | It is a drawer, so the categories of la tienda are one tap away
            | without leaving the screen the buyer is in.
            */}
                <Dialog.Portal>
                    <Dialog.Backdrop
                        className="fixed inset-0 z-50 bg-overlay backdrop-blur-sm transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
                    />

                    <Dialog.Popup
                        className="fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col gap-6 border-r border-border bg-card p-6 shadow-2xl transition-transform duration-300 ease-out data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full"
                    >
                        <div className="flex items-center justify-between gap-4">
                            <Dialog.Title className="truncate text-base font-semibold tracking-tight">
                                {store.name ?? 'SivarCart'}
                            </Dialog.Title>

                            <Dialog.Close
                                render={
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label={text.common.close}
                                    />
                                }
                            >
                                <X />
                            </Dialog.Close>
                        </div>

                        <Form
                            method="get"
                            action={catalog}
                            options={{
                                preserveState: true,
                                preserveScroll: false,
                                only: ['products'],
                            }}
                            onSuccess={() => setOpen(false)}
                            className="flex flex-col gap-2"
                        >
                            {Object.entries(filtersInTheAddress()).map(
                                ([name, value]) => (
                                    <input
                                        key={name}
                                        type="hidden"
                                        name={name}
                                        value={value}
                                    />
                                ),
                            )}

                            <div className="relative">
                                <Search
                                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                                    aria-hidden="true"
                                />

                                <Input
                                    type="search"
                                    name={search === '' ? undefined : 'search'}
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder={text.catalog.search_placeholder}
                                    aria-label={text.catalog.search}
                                    className="pl-9"
                                />
                            </div>
                        </Form>

                        <nav className="flex flex-col gap-1">
                            <Link
                                href={catalog}
                                onClick={() => setOpen(false)}
                                className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                            >
                                {text.nav.products}
                            </Link>

                            {menu.map((category) => (
                                <Link
                                    key={category.uuid}
                                    href={catalog + `?category_id=${category.id}`}
                                    onClick={() => setOpen(false)}
                                    title={category.name}
                                    className="truncate rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                >
                                    {category.name}
                                </Link>
                            ))}
                        </nav>

                        <div className="mt-auto flex flex-col gap-3">
                            <Separator />

                            {buyer.email ? (
                                <>
                                    <Link
                                        href={storePath(prefix, 'cuenta')}
                                        onClick={() => setOpen(false)}
                                        className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                                    >
                                        {text.nav.account}
                                    </Link>

                                    <Form
                                        method="post"
                                        action={storePath(prefix, 'cuenta/salir')}
                                    >
                                        <Button type="submit" variant="outline" className="w-full">
                                            <LogOut />

                                            {text.nav.logout}
                                        </Button>
                                    </Form>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href={storePath(prefix, 'cuenta/entrar')}
                                        onClick={() => setOpen(false)}
                                        className="rounded-lg bg-primary px-3 py-2.5 text-center text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                                    >
                                        {text.nav.login}
                                    </Link>

                                    <Link
                                        href={storePath(prefix, 'cuenta/registro')}
                                        onClick={() => setOpen(false)}
                                        className="rounded-lg border border-border px-3 py-2.5 text-center text-sm font-medium transition-colors hover:bg-accent"
                                    >
                                        {text.nav.register}
                                    </Link>
                                </>
                            )}
                        </div>
                    </Dialog.Popup>
                </Dialog.Portal>
            </Dialog.Root>
        </>
    )
}
