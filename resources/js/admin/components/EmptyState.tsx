import type * as React from 'react'

import { cn } from '@/lib/utils'

/**
 * The notice of a list that has nothing to show.
 *
 * The list lives in a card that the table fills, so the notice keeps its own
 * padding: the card has none.
 */
export function EmptyState({
    children,
    className,
}: {
    children: React.ReactNode
    className?: string
}) {
    return (
        <p className={cn('px-6 py-10 text-center text-sm text-muted-foreground', className)}>
            {children}
        </p>
    )
}
