import { Link, usePage } from '@inertiajs/react'
import { Award } from 'lucide-react'

import { EmptyState } from '@storefront/components/EmptyState'
import { PageHeader } from '@storefront/components/PageHeader'
import { storePath } from '@storefront/lib/url'
import type { StorefrontSharedProps } from '@storefront/types'

/**
 * The brands of the portada.
 *
 * The brands come from the ones the store already shares with every screen,
 * so the section does not ask the server for anything new.
 */
export function Brands({ title }: { title: string | null }) {
    const { brands, prefix, text } = usePage<StorefrontSharedProps>().props

    return (
        <section className="flex flex-col gap-4">
            <PageHeader
                title={title ?? text.home.sections.brands}
                description={text.home.sections_hint.brands}
            />

            {brands.length === 0 ? (
                <EmptyState icon={Award}>{text.home.brands_empty}</EmptyState>
            ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {brands.map((brand) => (
                        <Link
                            key={brand.id}
                            href={
                                storePath(prefix, 'productos') +
                                '?brand_id=' +
                                brand.id
                            }
                            className="group flex items-center gap-3 overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                        >
                            {brand.logo ? (
                                <img
                                    src={brand.logo}
                                    alt={brand.name}
                                    loading="lazy"
                                    className="size-10 shrink-0 rounded-xl border border-border bg-background object-contain p-1"
                                />
                            ) : (
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                                    <Award
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </span>
                            )}

                            <span className="line-clamp-2 text-sm font-semibold">
                                {brand.name}
                            </span>
                        </Link>
                    ))}
                </div>
            )}
        </section>
    )
}
