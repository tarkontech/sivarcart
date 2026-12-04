import { Check } from 'lucide-react'

import { cn } from '@storefront/lib/utils'

/**
 * The steps of the checkout.
 *
 * The buyer sees how far he is: the steps that are done are done, the one of
 * the color of the brand is the one he is in, and the ones that come are the
 * ones that are left.
 */
export function CheckoutSteps({
    steps,
    current,
    className,
}: {
    steps: string[]
    current: number
    className?: string
}) {
    return (
        <nav className={cn('w-full', className)} aria-label="Checkout">
            <ol className="flex items-center gap-2 sm:gap-3">
                {steps.map((step, index) => {
                    const done = index < current
                    const active = index === current

                    return (
                        <li key={step} className="flex flex-1 items-center gap-2 sm:gap-3">
                            <div className="flex items-center gap-2">
                                <span
                                    className={cn(
                                        'flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors',
                                        done &&
                                            'border-primary bg-primary text-primary-foreground',
                                        active &&
                                            'border-primary bg-primary text-primary-foreground ring-4 ring-primary/15',
                                        !done &&
                                            !active &&
                                            'border-border bg-background text-muted-foreground',
                                    )}
                                >
                                    {done ? <Check className="size-3.5" /> : index + 1}
                                </span>

                                <span
                                    className={cn(
                                        'hidden text-sm sm:inline',
                                        active
                                            ? 'font-semibold text-foreground'
                                            : done
                                              ? 'text-foreground'
                                              : 'text-muted-foreground',
                                    )}
                                >
                                    {step}
                                </span>
                            </div>

                            {index < steps.length - 1 ? (
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'h-px flex-1',
                                        index < current ? 'bg-primary' : 'bg-border',
                                    )}
                                />
                            ) : null}
                        </li>
                    )
                })}
            </ol>

            <p className="text-sm text-muted-foreground sm:hidden">
                {steps[current]} · {current + 1}/{steps.length}
            </p>
        </nav>
    )
}
