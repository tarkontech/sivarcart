import { Link, usePage } from '@inertiajs/react'
import { Package, ShoppingBag } from 'lucide-react'

import { LinkButton } from '@storefront/components/LinkButton'
import { buttonVariants } from '@storefront/components/ui/button'
import { cn } from '@storefront/lib/utils'
import { storePath } from '@storefront/lib/url'
import type { HomepageHero, StorefrontSharedProps } from '@storefront/types'

/**
 * The hero of the portada.
 *
 * The hero is the first thing the buyer sees, so everything in it comes from
 * the store: the texts, the button and the fondo. When the merchant does not
 * write anything, the block shows the texts the package brings and the
 * gradient it has always had.
 */
export function Hero({ hero }: { hero: HomepageHero }) {
    const { store, buyer, categories, prefix, text } =
        usePage<StorefrontSharedProps>().props

    const menu = categories.filter((category) => category.parent_id === null)

    const title = hero.title ?? store.name ?? text.title
    const subtitle = hero.subtitle ?? text.home.subtitle
    const body = hero.body ?? text.home.body
    const ctaLabel = hero.cta_label ?? text.home.view_all
    const ctaHref = hero.cta_url ?? storePath(prefix, 'productos')

    /*
    | A button that points to another site leaves the store, so it is a
    | plain link and not a visit of Inertia.
    */
    const cta = hero.cta_external ? (
        <a href={ctaHref} className={buttonVariants({ size: 'lg' })}>
            <ShoppingBag />

            {ctaLabel}
        </a>
    ) : (
        <LinkButton href={ctaHref} size="lg">
            <ShoppingBag />

            {ctaLabel}
        </LinkButton>
    )

    return (
        <section
            className={cn(
                'relative overflow-hidden rounded-3xl border border-border px-6 py-10 sm:px-10 sm:py-14',
                hero.background
                    ? 'bg-card'
                    : 'bg-gradient-to-br from-primary/12 via-card to-card',
            )}
            style={
                hero.background_color && !hero.background
                    ? { backgroundColor: hero.background_color }
                    : undefined
            }
        >
            {hero.background ? (
                <>
                    <img
                        src={hero.background}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 size-full object-cover"
                    />

                    {/*
                    | The velo: without it the text of the hero is unreadable
                    | over a photo. The merchant decides how much of it there
                    | is.
                    */}
                    <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                            backgroundColor:
                                hero.background_color ?? 'var(--background)',
                            opacity: hero.overlay / 100,
                        }}
                    />
                </>
            ) : (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary/10 blur-3xl"
                />
            )}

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
                                {title}
                            </h1>

                            <span className="text-sm font-medium tracking-wide text-primary uppercase">
                                {subtitle}
                            </span>
                        </div>
                    </div>

                    <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
                        {body}
                    </p>

                    <div className="flex flex-wrap gap-3">
                        {cta}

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

                {hero.image ? (
                    <div className="overflow-hidden rounded-2xl border border-border">
                        <img
                            src={hero.image}
                            alt=""
                            className="aspect-[4/3] w-full object-cover"
                        />
                    </div>
                ) : menu.length > 0 ? (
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
                                        '?category_id=' +
                                        category.id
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
    )
}
