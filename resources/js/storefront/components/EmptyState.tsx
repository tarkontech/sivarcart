import type { LucideIcon } from 'lucide-react'
import type * as React from 'react'

import { cn } from '@storefront/lib/utils'

/**
 * The notice of a list that has nothing to show.
 *
 * The notice is not a sentence en un caja: it is a place with an icon, a
 * title and the action that fills it. The buyer always sees what to do when
 * a list is empty.
 */
export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    children,
    className,
}: {
    icon?: LucideIcon
    title?: string
    description?: string
    action?: React.ReactNode
    children?: React.ReactNode
    className?: string
}) {
    return (
        <div
            className={cn(
                'flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center',
                className,
            )}
        >
            {Icon ? (
                <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Icon className="size-6" aria-hidden="true" />
                </span>
            ) : null}

            {title ? (
                <span className="text-base font-semibold text-foreground">{title}</span>
            ) : null}

            {description ? (
                <span className="max-w-sm text-sm text-muted-foreground">{description}</span>
            ) : null}

            {children ? (
                <span className="text-sm text-muted-foreground">{children}</span>
            ) : null}

            {action ? <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div> : null}
        </div>
    )
}
