import { Check } from 'lucide-react'

import { cn } from '@storefront/lib/utils'

/**
 * The journey of an order, drawn as a path.
 *
 * The buyer sees where his pedido is: the steps that are behind it are done,
 * the one of the color of the brand is where it is, and the ones that are
 * ahead are the ones that come. An order that stopped —cancelled, returned or
 * refunded— does not walk the path, so the store says it in a single line.
 */
const stages = ['pending', 'processing', 'shipped', 'delivered'] as const

const stopped = ['cancelled', 'returned', 'refunded']

export function OrderProgress({
    status,
    labels,
    className,
}: {
    status: string
    labels: Record<string, string>
    className?: string
}) {
    if (stopped.includes(status)) {
        return null
    }

    const current = Math.max(0, stages.indexOf(status as (typeof stages)[number]))

    return (
        <ol
            className={cn(
                'flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-0',
                className,
            )}
        >
            {stages.map((stage, index) => {
                const done = index < current
                const active = index === current

                return (
                    <li
                        key={stage}
                        className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
                    >
                        <div className="flex items-center gap-3 sm:flex-col sm:items-start">
                            <span
                                className={cn(
                                    'flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors',
                                    done && 'border-primary bg-primary text-primary-foreground',
                                    active &&
                                        'border-primary bg-primary/10 text-primary ring-4 ring-primary/10',
                                    !done &&
                                        !active &&
                                        'border-border bg-background text-muted-foreground',
                                )}
                            >
                                {done ? <Check className="size-4" /> : index + 1}
                            </span>

                            <span
                                className={cn(
                                    'text-sm',
                                    active
                                        ? 'font-semibold text-foreground'
                                        : done
                                          ? 'text-foreground'
                                          : 'text-muted-foreground',
                                )}
                            >
                                {labels[stage] ?? stage}
                            </span>
                        </div>

                        {index < stages.length - 1 ? (
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'hidden h-px flex-1 sm:block',
                                    index < current ? 'bg-primary' : 'bg-border',
                                )}
                            />
                        ) : null}
                    </li>
                )
            })}
        </ol>
    )
}
