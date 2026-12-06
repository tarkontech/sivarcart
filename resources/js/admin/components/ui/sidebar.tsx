import { cva, type VariantProps } from 'class-variance-authority'
import { PanelLeft } from 'lucide-react'
import * as React from 'react'
import { useRender } from '@base-ui/react/use-render'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

/**
 * The sidebar of the panel.
 *
 * It is the sidebar of shadcn, con su proveedor, su riel y sus grupos,
 * translated to the primitives of the package: the tooltip and the drawer of
 * the panel are Base UI, not Radix.
 *
 * The sidebar has two lives: on a wide screen it is a column of the page that
 * can be folded into the icons; on a narrow screen it is a drawer that opens
 * over the content. The state of the fold lives in a cookie, so the panel
 * opens the way the staff left it.
 */

const SIDEBAR_COOKIE_NAME = 'sivarcart_sidebar_state'
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_KEYBOARD_SHORSCUT = 'b'

/** The state of the sidebar. */
type SidebarState = 'expanded' | 'collapsed'

/** What the sidebar tells to the pieces that live inside of it. */
interface SidebarContextValue {
    state: SidebarState
    open: boolean
    setOpen: (open: boolean) => void
    openMobile: boolean
    setOpenMobile: (open: boolean) => void
    isMobile: boolean
    toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

/**
 * The state of the sidebar of the panel.
 */
function useSidebar(): SidebarContextValue {
    const context = React.useContext(SidebarContext)

    if (!context) {
        throw new Error('The sidebar of the panel needs a SidebarProvider.')
    }

    return context
}

/**
 * Whether the staff folded the sidebar the last time it was open.
 */
function readSidebarCookie(): boolean | null {
    if (typeof document === 'undefined') {
        return null
    }

    const row = document.cookie
        .split('; ')
        .find((cookie) => cookie.startsWith(`${SIDEBAR_COOKIE_NAME}=`))

    if (!row) {
        return null
    }

    return row.split('=')[1] === 'true'
}

/**
 * The provider of the sidebar.
 *
 * It holds the state of the fold, the shortcut of the keyboard and the
 * tooltip that names the pieces of the sidebar when it is folded.
 */
function SidebarProvider({
    defaultOpen = true,
    open: openProp,
    onOpenChange: setOpenProp,
    className,
    style,
    children,
    ...props
}: React.ComponentProps<'div'> & {
    defaultOpen?: boolean
    open?: boolean
    onOpenChange?: (open: boolean) => void
}) {
    const isMobile = useIsMobile()
    const [openMobile, setOpenMobile] = React.useState(false)
    const [internalOpen, setInternalOpen] = React.useState<boolean>(
        () => readSidebarCookie() ?? defaultOpen,
    )

    const open = openProp ?? internalOpen

    const setOpen = React.useCallback(
        (value: boolean | ((value: boolean) => boolean)) => {
            const next = typeof value === 'function' ? value(open) : value

            if (setOpenProp) {
                setOpenProp(next)
            } else {
                setInternalOpen(next)
            }

            document.cookie = `${SIDEBAR_COOKIE_NAME}=${next}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}; samesite=lax`
        },
        [open, setOpenProp],
    )

    const toggleSidebar = React.useCallback(() => {
        if (isMobile) {
            setOpenMobile((value) => !value)

            return
        }

        setOpen((value) => !value)
    }, [isMobile, setOpen])

    React.useEffect(() => {
        const onKeyDown = (event: KeyboardEvent): void => {
            if (
                event.key === SIDEBAR_KEYBOARD_SHORSCUT &&
                (event.metaKey || event.ctrlKey)
            ) {
                event.preventDefault()

                toggleSidebar()
            }
        }

        window.addEventListener('keydown', onKeyDown)

        return () => window.removeEventListener('keydown', onKeyDown)
    }, [toggleSidebar])

    const value = React.useMemo<SidebarContextValue>(
        () => ({
            state: open ? 'expanded' : 'collapsed',
            open,
            setOpen,
            isMobile,
            openMobile,
            setOpenMobile,
            toggleSidebar,
        }),
        [open, setOpen, isMobile, openMobile, toggleSidebar],
    )

    return (
        <SidebarContext.Provider value={value}>
            <TooltipProvider delay={0}>
                <div
                    data-slot="sidebar-wrapper"
                    style={style}
                    className={cn(
                        'group/sidebar-wrapper flex min-h-svh w-full',
                        className,
                    )}
                    {...props}
                >
                    {children}
                </div>
            </TooltipProvider>
        </SidebarContext.Provider>
    )
}

/**
 * The sidebar of the panel.
 *
 * On a wide screen it is a column that the staff can fold into the icons; on
 * a narrow screen it is a drawer that opens over the content of the page.
 */
function Sidebar({
    side = 'left',
    variant = 'sidebar',
    collapsible = 'icon',
    mobileTitle = 'Menú',
    mobileCloseLabel = 'Cerrar el menú',
    className,
    children,
    ...props
}: React.ComponentProps<'div'> & {
    side?: 'left' | 'right'
    variant?: 'sidebar' | 'floating' | 'inset'
    collapsible?: 'offcanvas' | 'icon' | 'none'
    mobileTitle?: string
    mobileCloseLabel?: string
}) {
    const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

    if (collapsible === 'none') {
        return (
            <div
                data-slot="sidebar"
                className={cn(
                    'flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground',
                    className,
                )}
                {...props}
            >
                {children}
            </div>
        )
    }

    if (isMobile) {
        return (
            <Sheet open={openMobile} onOpenChange={setOpenMobile}>
                <SheetContent
                    data-sidebar="sidebar"
                    data-mobile="true"
                    side={side}
                    title={mobileTitle}
                    closeLabel={mobileCloseLabel}
                    className="w-(--sidebar-width-mobile) p-0"
                >
                    <div className="flex h-full w-full flex-col">{children}</div>
                </SheetContent>
            </Sheet>
        )
    }

    return (
        <div
            data-slot="sidebar"
            className="group peer hidden text-sidebar-foreground md:block"
            data-state={state}
            data-collapsible={state === 'collapsed' ? collapsible : ''}
            data-variant={variant}
            data-side={side}
        >
            <div
                className={cn(
                    'relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear',
                    'group-data-[collapsible=offcanvas]:w-0',
                    'group-data-[side=right]:rotate-180',
                    variant === 'floating' || variant === 'inset'
                        ? 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1rem)]'
                        : 'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
                )}
            />

            <div
                className={cn(
                    'fixed inset-y-0 z-30 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex',
                    side === 'left'
                        ? 'left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]'
                        : 'right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]',
                    variant === 'floating' || variant === 'inset'
                        ? 'p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1rem+2px)]'
                        : 'group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l',
                    className,
                )}
                {...props}
            >
                <div
                    data-sidebar="sidebar"
                    className="flex h-full w-full flex-col bg-sidebar group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:border-sidebar-border group-data-[variant=floating]:shadow"
                >
                    {children}
                </div>
            </div>
        </div>
    )
}

/**
 * The button that folds the sidebar.
 */
function SidebarTrigger({
    className,
    onClick,
    label = 'Mostrar u ocultar el menú',
    ...props
}: React.ComponentProps<typeof Button> & { label?: string }) {
    const { toggleSidebar } = useSidebar()

    return (
        <Button
            data-sidebar="trigger"
            variant="ghost"
            size="icon"
            className={cn('size-8', className)}
            onClick={(event) => {
                onClick?.(event)

                toggleSidebar()
            }}
            {...props}
        >
            <PanelLeft className="size-4" />
            <span className="sr-only">{label}</span>
        </Button>
    )
}

/**
 * The riel of the sidebar: the edge that folds it.
 */
function SidebarRail({
    className,
    label = 'Mostrar u ocultar el menú',
    ...props
}: React.ComponentProps<'button'> & { label?: string }) {
    const { toggleSidebar } = useSidebar()

    return (
        <button
            data-sidebar="rail"
            aria-label={label}
            tabIndex={-1}
            onClick={toggleSidebar}
            title={label}
            className={cn(
                'absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] hover:after:bg-sidebar-border group-data-[side=left]:-right-4 group-data-[side=right]:left-0 sm:flex',
                '[[data-side=left]_&]:cursor-w-resize [[data-side=right]_&]:cursor-e-resize',
                'group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full',
                className,
            )}
            {...props}
        />
    )
}

/**
 * The content of the page, next to the sidebar.
 */
function SidebarInset({
    className,
    ...props
}: React.ComponentProps<'main'>) {
    return (
        <main
            data-slot="sidebar-inset"
            className={cn(
                'relative flex w-full min-w-0 flex-1 flex-col bg-background',
                className,
            )}
            {...props}
        />
    )
}

/**
 * The search of the sidebar.
 */
function SidebarInput({
    className,
    ...props
}: React.ComponentProps<typeof Input>) {
    return (
        <Input
            data-sidebar="input"
            className={cn(
                'h-8 w-full bg-background shadow-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
                className,
            )}
            {...props}
        />
    )
}

/**
 * The head of the sidebar: the brand of the store.
 */
function SidebarHeader({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            data-sidebar="header"
            className={cn('flex flex-col gap-2 p-2', className)}
            {...props}
        />
    )
}

/**
 * The foot of the sidebar: the staff and the actions of the session.
 */
function SidebarFooter({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            data-sidebar="footer"
            className={cn('flex flex-col gap-2 p-2', className)}
            {...props}
        />
    )
}

/**
 * The rule that separates two pieces of the sidebar.
 */
function SidebarSeparator({
    className,
    ...props
}: React.ComponentProps<typeof Separator>) {
    return (
        <Separator
            data-sidebar="separator"
            className={cn('mx-2 w-auto bg-sidebar-border', className)}
            {...props}
        />
    )
}

/**
 * The scrollable middle of the sidebar, where the navigation lives.
 */
function SidebarContent({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            data-sidebar="content"
            className={cn(
                'flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden',
                className,
            )}
            {...props}
        />
    )
}

/**
 * A group of the navigation of the sidebar.
 */
function SidebarGroup({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            data-sidebar="group"
            className={cn('relative flex w-full min-w-0 flex-col p-2', className)}
            {...props}
        />
    )
}

/**
 * The name of a group of the navigation.
 */
function SidebarGroupLabel({
    className,
    render,
    ...props
}: React.ComponentProps<'div'> & { render?: React.ReactElement }) {
    const element = useRender({
        render,
        props: {
            'data-sidebar': 'group-label',
            className: cn(
                'flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium text-sidebar-foreground/70 outline-none ring-sidebar-ring transition-[margin,opacity] duration-200 ease-linear focus-visible:ring-2',
                'group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0',
                className,
            ),
            ...props,
        },
        defaultTagName: 'div',
    })

    return element
}

/**
 * The action of a group of the navigation.
 */
function SidebarGroupAction({
    className,
    render,
    ...props
}: React.ComponentProps<'button'> & { render?: React.ReactElement }) {
    const element = useRender({
        render,
        props: {
            'data-sidebar': 'group-action',
            className: cn(
                'absolute right-3 top-3.5 flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground outline-none ring-sidebar-ring transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2',
                'group-data-[collapsible=icon]:hidden',
                className,
            ),
            ...props,
        },
        defaultTagName: 'button',
    })

    return element
}

/**
 * The content of a group of the navigation.
 */
function SidebarGroupContent({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            data-sidebar="group-content"
            className={cn('w-full text-sm', className)}
            {...props}
        />
    )
}

/**
 * The list of the pieces of a group of the navigation.
 */
function SidebarMenu({
    className,
    ...props
}: React.ComponentProps<'ul'>) {
    return (
        <ul
            data-sidebar="menu"
            className={cn('flex w-full min-w-0 flex-col gap-1', className)}
            {...props}
        />
    )
}

/**
 * One piece of the navigation.
 */
function SidebarMenuItem({
    className,
    ...props
}: React.ComponentProps<'li'>) {
    return (
        <li
            data-sidebar="menu-item"
            className={cn('group/menu-item relative', className)}
            {...props}
        />
    )
}

const sidebarMenuButtonVariants = cva(
    'peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-none ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground',
    {
        variants: {
            variant: {
                default: 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                outline:
                    'bg-background shadow-[0_0_0_1px_var(--sidebar-border)] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            },
            size: {
                default: 'h-8 text-sm',
                sm: 'h-7 text-xs',
                lg: 'h-12 text-sm group-data-[collapsible=icon]:p-0',
            },
        },
        defaultVariants: {
            variant: 'default',
            size: 'default',
        },
    },
)

/**
 * The button of a piece of the navigation.
 *
 * When the sidebar is folded the button names the piece in a tooltip, so the
 * staff always knows what the icon does.
 */
function SidebarMenuButton({
    render,
    isActive = false,
    variant = 'default',
    size = 'default',
    tooltip,
    className,
    ...props
}: React.ComponentProps<'button'> & {
    render?: React.ReactElement
    isActive?: boolean
    tooltip?: string
} & VariantProps<typeof sidebarMenuButtonVariants>) {
    const { isMobile, state } = useSidebar()

    const button = useRender({
        render,
        props: {
            'data-sidebar': 'menu-button',
            'data-size': size,
            'data-active': isActive,
            className: cn(
                sidebarMenuButtonVariants({ variant, size }),
                'group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:justify-center',
                className,
            ),
            ...props,
        },
        defaultTagName: 'button',
    })

    if (!tooltip) {
        return button
    }

    if (state === 'expanded' || isMobile) {
        return button
    }

    return (
        <Tooltip>
            <TooltipTrigger render={button} />
            <TooltipContent side="right" align="center">
                {tooltip}
            </TooltipContent>
        </Tooltip>
    )
}

/**
 * The action of a piece of the navigation.
 */
function SidebarMenuAction({
    className,
    render,
    showOnHover = false,
    ...props
}: React.ComponentProps<'button'> & {
    render?: React.ReactElement
    showOnHover?: boolean
}) {
    const element = useRender({
        render,
        props: {
            'data-sidebar': 'menu-action',
            className: cn(
                'absolute right-1 top-1.5 flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground outline-none ring-sidebar-ring transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2',
                'peer-data-[size=default]/menu-button:top-1.5',
                'group-data-[collapsible=icon]:hidden',
                showOnHover &&
                    'group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-[state=open]:opacity-100 peer-data-[active=true]/menu-button:text-sidebar-accent-foreground md:opacity-0',
                className,
            ),
            ...props,
        },
        defaultTagName: 'button',
    })

    return element
}

/**
 * The counter of a piece of the navigation.
 */
function SidebarMenuBadge({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            data-sidebar="menu-badge"
            className={cn(
                'pointer-events-none absolute right-1 flex h-5 min-w-5 select-none items-center justify-center rounded-md px-1 text-xs font-medium tabular-nums text-sidebar-foreground',
                'peer-data-[size=default]/menu-button:top-1.5',
                'peer-data-[active=true]/menu-button:text-sidebar-accent-foreground',
                'group-data-[collapsible=icon]:hidden',
                className,
            )}
            {...props}
        />
    )
}

/**
 * The placeholder of a piece of the navigation that is still loading.
 */
function SidebarMenuSkeleton({
    className,
    showIcon = false,
    ...props
}: React.ComponentProps<'div'> & { showIcon?: boolean }) {
    const width = React.useMemo(
        () => `${Math.floor(Math.random() * 40) + 50}%`,
        [],
    )

    return (
        <div
            data-sidebar="menu-skeleton"
            className={cn('flex h-8 items-center gap-2 rounded-md px-2', className)}
            {...props}
        >
            {showIcon ? (
                <Skeleton className="size-4 rounded-md" />
            ) : null}

            <Skeleton
                className="h-4 flex-1"
                style={{ '--skeleton-width': width } as React.CSSProperties}
            />
        </div>
    )
}

/**
 * The list of the pieces under a piece of the navigation.
 */
function SidebarMenuSub({
    className,
    ...props
}: React.ComponentProps<'ul'>) {
    return (
        <ul
            data-sidebar="menu-sub"
            className={cn(
                'mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l border-sidebar-border px-2.5 py-0.5',
                'group-data-[collapsible=icon]:hidden',
                className,
            )}
            {...props}
        />
    )
}

/**
 * One piece under a piece of the navigation.
 */
function SidebarMenuSubItem({
    ...props
}: React.ComponentProps<'li'>) {
    return <li {...props} />
}

/**
 * The button of a piece under a piece of the navigation.
 */
function SidebarMenuSubButton({
    render,
    size = 'md',
    isActive = false,
    className,
    ...props
}: React.ComponentProps<'a'> & {
    render?: React.ReactElement
    size?: 'sm' | 'md'
    isActive?: boolean
}) {
    const element = useRender({
        render,
        props: {
            'data-sidebar': 'menu-sub-button',
            'data-size': size,
            'data-active': isActive,
            className: cn(
                'flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 text-sidebar-foreground outline-none ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50',
                'data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground',
                size === 'sm' && 'text-xs',
                size === 'md' && 'text-sm',
                'group-data-[collapsible=icon]:hidden',
                className,
            ),
            ...props,
        },
        defaultTagName: 'a',
    })

    return element
}

export {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupAction,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInput,
    SidebarInset,
    SidebarMenu,
    SidebarMenuAction,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSkeleton,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarProvider,
    SidebarRail,
    SidebarSeparator,
    SidebarTrigger,
    useSidebar,
}
