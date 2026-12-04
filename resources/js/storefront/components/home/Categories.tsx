import { Link, usePage } from '@inertiajs/react'
import { ArrowRight, LayoutGrid } from 'lucide-react'

import { PageHeader } from '@storefront/components/PageHeader'
import { storePath } from '@storefront/lib/url'
import type { StorefrontSharedProps } from '@storefront/types'

/**
 * The categories of the portada.
 *
 * The section shows the categories the shopper browses the catalog with.
 * A store that has no categories shows nothing at all: an empty grid is
 * noise, not information.
 */
export function Categories({ title }: { title: string | null }) {
    const { categories, prefix, text } = usePage<StorefrontSharedProps>().props

    const menu = categories.filter((category) => category.parent_id === null)

    if (menu.length === 0) {
        return null
    }

    return (
        <section className="flex flex-col gap-4">
            <PageHeader
                title={title ?? text.home.sections.categories}
                description={text.home.sections_hint.categories}
            />

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {menu.map((category) => (
                    <Link
                        key={category.uuid}
                        href={
                            storePath(prefix, 'productos') +
                            '?category_id=' +
                            category.id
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
                                    <LayoutGrid
                                        className="size-6"
                                        aria-hidden="true"
                                    />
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
    )
}
