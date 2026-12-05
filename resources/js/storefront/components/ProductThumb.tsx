import { ImageOff } from 'lucide-react'

import { cn } from '@storefront/lib/utils'

/**
 * The picture of a product.
 *
 * Not every product has a picture, so the space of the picture is always the
 * same: the grid of la tienda keeps its rhythm and the buyer sees a box
 * where the picture is going to be, instead of a hole.
 *
 * The picture wears the name of the transition only when it is the picture
 * that travels to another page, so the picture of a line of the cart or of an
 * order never joins a transition.
 */
export function ProductThumb({
    src,
    alt,
    className,
    transitionName,
}: {
    src: string | null | undefined
    alt: string
    className?: string
    transitionName?: string
}) {
    return (
        <div
            className={cn(
                'flex items-center justify-center overflow-hidden bg-muted',
                className,
            )}
            style={
                transitionName
                    ? { viewTransitionName: transitionName }
                    : undefined
            }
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
