import type * as React from 'react'

import { CartTotals } from '@storefront/components/CartTotals'
import { cn } from '@storefront/lib/utils'
import type { Totals } from '@storefront/types'

/**
 * The summary of a cart or of an order.
 *
 * The summary is the money of la compra: the lines that make it, the totals
 * the server wrote and the action that finishes it. It is the same box in the
 * cart, in the checkout and in the order, so the buyer always reads the same
 * thing in the same place.
 */
export function OrderSummary({
    title,
    subtitle,
    lines,
    totals,
    currency,
    locale,
    labels,
    footer,
    className,
}: {
    title: string
    subtitle?: string
    lines?: { key: string; name: string; quantity: number; amount: string }[]
    totals: Totals
    currency: string
    locale: string
    labels: {
        subtotal: string
        discount: string
        tax: string
        shipping: string
        grand_total: string
    }
    footer?: React.ReactNode
    className?: string
}) {
    return (
        <section
            className={cn(
                'flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6',
                className,
            )}
        >
            <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold tracking-tight">{title}</h2>

                {subtitle ? (
                    <p className="text-sm text-muted-foreground">{subtitle}</p>
                ) : null}
            </div>

            {lines && lines.length > 0 ? (
                <ul className="flex flex-col gap-3">
                    {lines.map((line) => (
                        <li
                            key={line.key}
                            className="flex items-start justify-between gap-4 text-sm"
                        >
                            <span className="min-w-0 text-muted-foreground">
                                <span className="font-medium text-foreground">
                                    {line.quantity} ×
                                </span>{' '}
                                {line.name}
                            </span>

                            <span className="shrink-0 font-medium tabular-nums">
                                {line.amount}
                            </span>
                        </li>
                    ))}
                </ul>
            ) : null}

            <div className="border-t border-border pt-4">
                <CartTotals
                    totals={totals}
                    currency={currency}
                    locale={locale}
                    labels={labels}
                />
            </div>

            {footer ? <div className="flex flex-col gap-2">{footer}</div> : null}
        </section>
    )
}
