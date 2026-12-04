import { Popover } from '@base-ui/react/popover'
import { Link, usePage } from '@inertiajs/react'
import { ChevronDown, LayoutGrid, Tag } from 'lucide-react'
import { useState } from 'react'

import { storePath } from '@storefront/lib/url'
import type { CategoryItem, StorefrontSharedProps } from '@storefront/types'

/**
 * The categories of the store, in a panel.
 *
 * The categories do not live in the header: a store with muchas categorías —o
 * con nombres largos— haría la cabecera tan ancha que el resto de ella no
 * cabría, y los nombres se partían en dos líneas. Aquí viven en un panel que
 * se abre bajo la cabecera, y el nombre de cada una se corta con puntos
 * suspensivos, así que un nombre largo nunca parte la línea.
 *
 * Las categorías de primer nivel están con las suyas debajo, para que el
 * comerciante organice la tienda como quiera sin que la cabecera lo pague.
 */
export function CategoriesMenu({ categories }: { categories: CategoryItem[] }) {
    const { prefix, text } = usePage<StorefrontSharedProps>().props
    const [open, setOpen] = useState(false)

    const parents = categories.filter((category) => category.parent_id === null)

    if (parents.length === 0) {
        return null
    }

    const childrenOf = (parent: CategoryItem) =>
        categories.filter((category) => category.parent_id === parent.id)

    const link = (category: CategoryItem) =>
        storePath(prefix, 'productos') + `?category_id=${category.id}`

    return (
        <Popover.Root open={open} onOpenChange={setOpen}>
            <Popover.Trigger
                render={
                    <button
                        type="button"
                        className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                    />
                }
            >
                {text.home.categories}

                <ChevronDown className="size-4 opacity-60" />
            </Popover.Trigger>

            <Popover.Portal>
                <Popover.Positioner
                    sideOffset={8}
                    align="start"
                    className="z-50"
                >
                    <Popover.Popup
                        className="w-[min(38rem,calc(100vw-2rem))] origin-top rounded-2xl border border-border bg-popover p-3 shadow-xl outline-none transition-transform duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0"
                    >
                        <div className="grid max-h-[70vh] gap-1 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                            {parents.map((parent) => (
                                <div
                                    key={parent.uuid}
                                    className="rounded-xl p-2 transition-colors hover:bg-accent/60"
                                >
                                    <Link
                                        href={link(parent)}
                                        onClick={() => setOpen(false)}
                                        title={parent.name}
                                        className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                                    >
                                        {parent.image ? (
                                            <img
                                                src={parent.image}
                                                alt=""
                                                loading="lazy"
                                                className="size-9 shrink-0 rounded-lg object-cover"
                                            />
                                        ) : (
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                                <LayoutGrid
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                        )}

                                        <span className="truncate text-sm font-medium">
                                            {parent.name}
                                        </span>
                                    </Link>

                                    {childrenOf(parent).length > 0 ? (
                                        <ul className="mt-1 space-y-0.5 pl-11">
                                            {childrenOf(parent).map((child) => (
                                                <li key={child.uuid}>
                                                    <Link
                                                        href={link(child)}
                                                        onClick={() => setOpen(false)}
                                                        title={child.name}
                                                        className="block truncate rounded text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                                                    >
                                                        {child.name}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : null}
                                </div>
                            ))}
                        </div>

                        <div className="mt-3 border-t border-border pt-3">
                            <Link
                                href={storePath(prefix, 'productos')}
                                onClick={() => setOpen(false)}
                                className="flex items-center gap-2 rounded-lg text-sm font-medium text-primary transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-ring/60"
                            >
                                <Tag className="size-4" aria-hidden="true" />

                                {text.nav.products}
                            </Link>
                        </div>
                    </Popover.Popup>
                </Popover.Positioner>
            </Popover.Portal>
        </Popover.Root>
    )
}
