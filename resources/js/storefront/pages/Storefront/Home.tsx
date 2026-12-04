import { Head, Link, usePage } from '@inertiajs/react'
import { ArrowRight, LayoutGrid, Package, ShoppingBag } from 'lucide-react'

import { EmptyState } from '@storefront/components/EmptyState'
import { LinkButton } from '@storefront/components/LinkButton'
import { PageHeader } from '@storefront/components/PageHeader'
import { ProductCard } from '@storefront/components/ProductCard'
import { storePath } from '@storefront/lib/url'
import { StorefrontLayout } from '@storefront/layouts/StorefrontLayout'
import type { Paginated, ProductCard as ProductCardData, StorefrontSharedProps } from '@storefront/types'

/**
 * The home of the store.
 *
 * The home shows lo que la tienda quiere mostrar: los productos destacados y
 * las categorías con las que el comprador empieza.
 */
export default function Home({
    products,
    featured,
}: {
    products: Paginated<ProductCardData>
    featured: ProductCardData[]
}) {
    const { store, categories, buyer, prefix, locale, text } =
        usePage<StorefrontSharedProps>().props

    const menu = categories.filter((category) => category.parent_id === null)

    return (
        <StorefrontLayout>
            <Head title={store.name ?? text.title} />

            <div className="flex flex-col gap-10">
                {/*
                | The cover of the store: the name of the shop, what it
                | offers and the way into the catalog.
                */}
                <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/12 via-card to-card px-6 py-10 sm:px-10 sm:py-14">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary/10 blur-3xl"
                    />

                    <div className="relative grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center">
                        <div className="flex flex-col items-start gap-6">
                        <div className="flex items-center gap-4">
                            {store.logo ? (
                                <img
                                    src={store.logo}
                                    alt={store.name ?? ''}
                                    className="size-14 rounded-2xl border border-border bg-card object-contain p-1.5 shadow-sm"
                                />
                            ) : null}

                            <div className="flex flex-col gap-1">
                                <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                                    {store.name ?? text.title}
                                </h1>

                                <span className="text-sm font-medium tracking-wide text-primary uppercase">
                                    {text.home.subtitle}
                                </span>
                            </div>
                        </div>

                        <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
                            {text.home.body}
                        </p>

                        <div className="flex flex-wrap gap-3">
                            <LinkButton href={storePath(prefix, 'productos')} size="lg">
                                <ShoppingBag />

                                {text.home.view_all}
                            </LinkButton>

                            {buyer.email ? (
                                <LinkButton
                                    href={storePath(prefix, 'pedidos')}
                                    variant="outline"
                                    size="lg"
                                >
                                    <Package />

                                    {text.nav.orders}
                                </LinkButton>
                            ) : null}
                        </div>
                        </div>

                        {menu.length > 0 ? (
                            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background/70 p-5 backdrop-blur">
                                <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    {text.home.categories}
                                </span>

                                <div className="flex flex-wrap gap-2">
                                    {menu.map((category) => (
                                        <Link
                                            key={category.uuid}
                                            href={
                                                storePath(prefix, 'productos') +
                                                `?category_id=${category.id}`
                                            }
                                            title={category.name}
                                            className="max-w-48 truncate rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                                        >
                                            {category.name}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ) : null}
                    </div>
                </section>

                {menu.length > 0 ? (
                    <section className="flex flex-col gap-4">
                        <PageHeader
                            title={text.home.categories}
                            description={text.home.categories_hint}
                        />

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                            {menu.map((category) => (
                                <Link
                                    key={category.uuid}
                                    href={
                                        storePath(prefix, 'productos') +
                                        `?category_id=${category.id}`
                                    }
                                    className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                                >
                                    <div className="aspect-[4/3] overflow-hidden bg-muted">
                                        {category.image ? (
                                            <img
                                                src={category.image}
                                                alt={category.name}
                                                loading="lazy"
                                                className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex size-full items-center justify-center text-muted-foreground">
                                                <LayoutGrid className="size-6" aria-hidden="true" />
                                            </div>
                                        )}
                                    </div>

                                    <span className="flex items-center justify-between gap-2 p-4 text-sm font-semibold">
                                        {category.name}

                                        <ArrowRight
                                            className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </section>
                ) : null}

                <section className="flex flex-col gap-4">
                    <PageHeader
                        title={text.home.featured}
                        description={text.home.featured_hint}
                        actions={
                            <LinkButton
                                href={storePath(prefix, 'productos')}
                                variant="outline"
                                size="sm"
                            >
                                {text.home.view_all}
                            </LinkButton>
                        }
                    />

                    {featured.length === 0 && products.data.length === 0 ? (
                        <EmptyState icon={Package}>{text.home.featured_empty}</EmptyState>
                    ) : (
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                            {featured.map((product) => (
                                <ProductCard
                                    key={product.uuid}
                                    product={product}
                                    currency={store.currency}
                                    locale={locale}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </StorefrontLayout>
    )
}
