import { Link } from '@inertiajs/react'
import type { LucideIcon } from 'lucide-react'
import type * as React from 'react'

import { cn } from '@storefront/lib/utils'

/**
 * One of the places of the panel of the buyer.
 */
export interface CustomerNavItem {
    label: string
    href: string
    icon: LucideIcon
    active?: boolean
    badge?: string | number
}

/**
 * The menu of the panel of the buyer.
 *
 * The menu is the way the buyer moves around the parts of the store that are
 * his: his data, his orders and his addresses. The place he is in is the one
 * that carries the color of the brand, so he always knows where he is.
 */
export function CustomerNav({
    items,
    footer,
    className,
}: {
    items: CustomerNavItem[]
    footer?: React.ReactNode
    className?: string
}) {
    return (
        <nav className={cn('flex flex-col gap-6', className)} aria-label="Mi cuenta">
            <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                {items.map((item) => {
                    const Icon = item.icon

                    return (
                        <li key={item.href} className="shrink-0 lg:shrink">
                            <Link
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                                    item.active
                                        ? 'bg-primary text-primary-foreground shadow-sm'
                                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                                )}
                            >
                                <Icon className="size-4 shrink-0" />

                                <span className="flex-1">{item.label}</span>

                                {item.badge !== undefined && item.badge !== null ? (
                                    <span
                                        className={cn(
                                            'rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
                                            item.active
                                                ? 'bg-primary-foreground/20 text-primary-foreground'
                                                : 'bg-muted text-muted-foreground',
                                        )}
                                    >
                                        {item.badge}
                                    </span>
                                ) : null}
                            </Link>
                        </li>
                    )
                })}
            </ul>

            {footer ? <div className="mt-auto">{footer}</div> : null}
        </nav>
    )
}
