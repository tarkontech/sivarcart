import type * as React from 'react'

import { cn } from '@storefront/lib/utils'

/**
 * The header of a screen of the store.
 *
 * The header carries the name of the screen, a sentence that explains what it
 * is and the actions that the screen offers. Every screen of the store opens
 * with one, so the buyer always knows where he is.
 */
export function PageHeader({
    title,
    description,
    actions,
    className,
}: {
    title: string
    description?: string
    actions?: React.ReactNode
    className?: string
}) {
    return (
        <header
            className={cn(
                'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
                className,
            )}
        >
            <div className="flex flex-col gap-1.5">
                <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                    {title}
                </h1>

                {description ? (
                    <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                        {description}
                    </p>
                ) : null}
            </div>

            {actions ? (
                <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
            ) : null}
        </header>
    )
}
