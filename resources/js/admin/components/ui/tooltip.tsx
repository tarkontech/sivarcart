import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import type * as React from 'react'

import { cn } from '@/lib/utils'

/**
 * The tooltip of the panel.
 *
 * It is a Base UI tooltip, so it opens with the keyboard and it works with
 * the screen readers. Every color is a semantic token.
 */
function TooltipProvider({
    delay = 0,
    children,
}: {
    delay?: number
    children: React.ReactNode
}) {
    return (
        <TooltipPrimitive.Provider delay={delay}>{children}</TooltipPrimitive.Provider>
    )
}

function Tooltip(props: TooltipPrimitive.Root.Props) {
    return <TooltipPrimitive.Root {...props} />
}

function TooltipTrigger({
    className,
    ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
    return (
        <TooltipPrimitive.Trigger
            data-slot="tooltip-trigger"
            className={cn(className)}
            {...props}
        />
    )
}

function TooltipContent({
    className,
    side = 'top',
    align = 'center',
    children,
    ...props
}: React.ComponentProps<typeof TooltipPrimitive.Popup> & {
    side?: React.ComponentProps<typeof TooltipPrimitive.Positioner>['side']
    align?: React.ComponentProps<typeof TooltipPrimitive.Positioner>['align']
}) {
    return (
        <TooltipPrimitive.Portal>
            <TooltipPrimitive.Positioner
                data-slot="tooltip-positioner"
                side={side}
                align={align}
                sideOffset={4}
                className="z-50"
            >
                <TooltipPrimitive.Popup
                    data-slot="tooltip-content"
                    className={cn(
                        'max-w-64 rounded-md bg-foreground px-3 py-1.5 text-xs text-background shadow-md',
                        'transition-[transform,scale,opacity] data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
                        className,
                    )}
                    {...props}
                >
                    {children}
                </TooltipPrimitive.Popup>
            </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
    )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
