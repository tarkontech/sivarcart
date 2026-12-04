import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import type * as React from 'react'

import { cn } from '@/lib/utils'

/**
 * The dropdown menu of the panel.
 *
 * It is a Base UI menu, so it opens with the keyboard, it closes with the
 * escape and it works with the screen readers. Every color is a semantic
 * token.
 */
function DropdownMenu(props: MenuPrimitive.Root.Props) {
    return <MenuPrimitive.Root {...props} />
}

function DropdownMenuTrigger({
    className,
    ...props
}: React.ComponentProps<typeof MenuPrimitive.Trigger>) {
    return (
        <MenuPrimitive.Trigger
            data-slot="dropdown-menu-trigger"
            className={cn(className)}
            {...props}
        />
    )
}

function DropdownMenuContent({
    className,
    children,
    side = 'bottom',
    align = 'start',
    sideOffset = 4,
    ...props
}: React.ComponentProps<typeof MenuPrimitive.Popup> & {
    side?: React.ComponentProps<typeof MenuPrimitive.Positioner>['side']
    align?: React.ComponentProps<typeof MenuPrimitive.Positioner>['align']
    sideOffset?: number
}) {
    return (
        <MenuPrimitive.Portal>
            <MenuPrimitive.Positioner
                data-slot="dropdown-menu-positioner"
                side={side}
                align={align}
                sideOffset={sideOffset}
                className="z-50"
            >
                <MenuPrimitive.Popup
                    data-slot="dropdown-menu-content"
                    className={cn(
                        'min-w-40 overflow-hidden rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md',
                        'transition-[transform,scale,opacity] data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
                        className,
                    )}
                    {...props}
                >
                    {children}
                </MenuPrimitive.Popup>
            </MenuPrimitive.Positioner>
        </MenuPrimitive.Portal>
    )
}

function DropdownMenuItem({
    className,
    ...props
}: React.ComponentProps<typeof MenuPrimitive.Item>) {
    return (
        <MenuPrimitive.Item
            data-slot="dropdown-menu-item"
            className={cn(
                'relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none',
                'data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground',
                'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
                className,
            )}
            {...props}
        />
    )
}

function DropdownMenuSeparator({
    className,
    ...props
}: React.ComponentProps<typeof MenuPrimitive.Separator>) {
    return (
        <MenuPrimitive.Separator
            data-slot="dropdown-menu-separator"
            className={cn('-mx-1 my-1 h-px bg-border', className)}
            {...props}
        />
    )
}

export {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
}
