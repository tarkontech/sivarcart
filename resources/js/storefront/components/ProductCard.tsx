import { Link, usePage } from '@inertiajs/react'

import { cn } from '@storefront/lib/utils'
import { moneyRange } from '@storefront/lib/format'
import { storePath } from '@storefront/lib/url'
import type { ProductCard as ProductCardData, StorefrontSharedProps } from '@storefront/types'

/**
 * One product of the grid of the store.
 *
 * The card shows el nombre, la imagen y el precio. El precio de un producto
 * es el de sus variantes, así que la tarjeta muestra el rango cuando el
 * producto tiene más de un precio.
 *
 * The card is the door of the ficha: the whole card is the link, the picture
 * grows when the pointer is on it and the name keeps its two lines so the
 * grid never moves.
 */
export function ProductCard({
    product,
    currency,
    locale,
    className,
}: {
    product: ProductCardData
    currency: string
    locale: string
    className?: string
}) {
    const { prefix, text } = usePage<StorefrontSharedProps>().props

    const price = moneyRange(product.price_min, product.price_max, locale)

    return (
        <Link
            href={storePath(prefix, `productos/${product.uuid}`)}
            className={cn(
                'group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md',
                className,
            )}
        >
            <div className="relative aspect-square overflow-hidden bg-muted">
                {product.image ? (
                    <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
                        —
                    </div>
                )}

                {!product.in_stock ? (
                    <span className="absolute left-3 top-3 rounded-full bg-foreground/85 px-2.5 py-1 text-xs font-medium text-background backdrop-blur">
                        {text.product.out_of_stock}
                    </span>
                ) : null}
            </div>

            <div className="flex flex-1 flex-col gap-1.5 p-4">
                {product.brand ? (
                    <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        {product.brand}
                    </span>
                ) : null}

                <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-snug text-foreground">
                    {product.name}
                </h3>

                {product.short_description ? (
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {product.short_description}
                    </p>
                ) : null}

                <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                    <span className="text-base font-semibold text-primary tabular-nums">
                        {price} {currency}
                    </span>
                </div>
            </div>
        </Link>
    )
}
