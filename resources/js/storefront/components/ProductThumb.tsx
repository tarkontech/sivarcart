import { ImageOff } from 'lucide-react'

import { cn } from '@storefront/lib/utils'

/**
 * The picture of a product.
 *
 * Not every product has a picture, so the space of the picture is always the
 * same: the grid of la tienda keeps its rhythm and the buyer sees a box
 * where the picture is going to be, instead of a hole.
 */
export function ProductThumb({
    src,
    alt,
    className,
}: {
    src: string | null | undefined
    alt: string
    className?: string
}) {
    return (
        <div
            className={cn(
                'flex items-center justify-center overflow-hidden bg-muted',
                className,
            )}
        >
            {src ? (
                <img
                    src={src}
                    alt={alt}
                    loading="lazy"
                    className="size-full object-cover"
                />
            ) : (
                <ImageOff
                    className="size-1/3 max-size-8 text-muted-foreground/60"
                    aria-hidden="true"
                />
            )}
        </div>
    )
}
