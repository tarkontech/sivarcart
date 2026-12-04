import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { XIcon } from 'lucide-react'
import type * as React from 'react'

import { cn } from '@/lib/utils'

/**
 * The drawer of the panel.
 *
 * It is the Base UI dialog, which keeps the focus inside the drawer and
 * closes it with the escape key.
 */
function Sheet({
    onOpenChange,
    ...props
}: DialogPrimitive.Root.Props) {
    return (
        <DialogPrimitive.Root
            onOpenChange={(open, details) => onOpenChange?.(open, details)}
            {...props}
        />
    )
}

function SheetContent({
    className,
    children,
    side = 'left',
    title,
    description,
    closeLabel = 'Cerrar',
    ...props
}: React.ComponentProps<typeof DialogPrimitive.Popup> & {
    side?: 'left' | 'right'
    title: string
    description?: string
    closeLabel?: string
}) {
    return (
        <DialogPrimitive.Portal>
            <DialogPrimitive.Backdrop
                data-slot="sheet-overlay"
                className="fixed inset-0 z-50 bg-overlay transition-opacity data-[starting-style]:opacity-0 data-[ending-style]:opacity-0"
            />

            <DialogPrimitive.Popup
                data-slot="sheet-content"
                data-side={side}
                className={cn(
                    'fixed inset-y-0 z-50 flex h-full w-(--sidebar-width-mobile) max-w-[85vw] flex-col bg-sidebar text-sidebar-foreground shadow-lg',
                    'transition-transform data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
                    side === 'left'
                        ? 'left-0 border-r border-sidebar-border'
                        : 'right-0 border-l border-sidebar-border',
                    className,
                )}
                {...props}
            >
                <DialogPrimitive.Title className="sr-only">
                    {title}
                </DialogPrimitive.Title>

                {description ? (
                    <DialogPrimitive.Description className="sr-only">
                        {description}
                    </DialogPrimitive.Description>
                ) : null}

                {children}

                <DialogPrimitive.Close
                    data-slot="sheet-close"
                    className="absolute right-3 top-3 rounded-md p-1 text-sidebar-foreground opacity-70 transition-opacity outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                >
                    <XIcon className="size-4" />
                    <span className="sr-only">{closeLabel}</span>
                </DialogPrimitive.Close>
            </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
    )
}

export { Sheet, SheetContent }
