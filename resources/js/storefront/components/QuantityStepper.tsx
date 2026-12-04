import { Minus, Plus } from 'lucide-react'

import { Button } from '@storefront/components/ui/button'
import { cn } from '@storefront/lib/utils'

/**
 * The control of the units of a product.
 *
 * The control writes the number de unidades and never the texto: the buyer
 * counts with the buttons and types the number when lo necesita.
 */
export function QuantityStepper({
    value,
    onChange,
    min = 1,
    max = 9999,
    decrease,
    increase,
    className,
}: {
    value: number
    onChange: (value: number) => void
    min?: number
    max?: number
    decrease: string
    increase: string
    className?: string
}) {
    const clamp = (quantity: number) =>
        Math.min(max, Math.max(min, Number.isFinite(quantity) ? quantity : min))

    return (
        <div
            className={cn(
                'inline-flex h-9 items-center overflow-hidden rounded-lg border border-input bg-background',
                className,
            )}
        >
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 rounded-none border-r border-border hover:bg-accent"
                disabled={value <= min}
                onClick={() => onChange(clamp(value - 1))}
                aria-label={decrease}
            >
                <Minus />
            </Button>

            <input
                type="number"
                inputMode="numeric"
                min={min}
                max={max}
                value={value}
                onChange={(event) => onChange(clamp(Number(event.target.value)))}
                className="h-full w-12 border-0 bg-transparent text-center text-sm font-medium tabular-nums outline-none [appearance:textfield] focus-visible:ring-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />

            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 rounded-none border-l border-border hover:bg-accent"
                disabled={value >= max}
                onClick={() => onChange(clamp(value + 1))}
                aria-label={increase}
            >
                <Plus />
            </Button>
        </div>
    )
}
