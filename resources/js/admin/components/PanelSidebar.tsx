import { Link, usePage } from '@inertiajs/react'
import { LogOut, Store } from 'lucide-react'
import * as React from 'react'

import { Icon } from '@/components/Icon'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    SidebarSeparator,
} from '@/components/ui/sidebar'
import type { NavItem, PanelSharedProps } from '@/types'

/**
 * The navigation of the panel.
 *
 * The pages come from the server, so the panel only shows the ones the staff
 * is allowed to see, and the groups of the navigation come with them.
 */
export function PanelSidebar() {
    const { nav, store, user, text, logout } = usePage<PanelSharedProps>().props

    const groups = React.useMemo(() => groupNav(nav), [nav])

    const name = store.name ?? 'SivarCart'
    const person = user.name ?? user.email ?? ''

    return (
        <Sidebar
            collapsible="icon"
            mobileTitle={text.sidebar.menu}
            mobileCloseLabel={text.sidebar.close}
        >
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" tooltip={name}>
                            {store.logo ? (
                                <img
                                    src={store.logo}
                                    alt=""
                                    className="size-8 shrink-0 rounded-md border border-border bg-background object-contain p-0.5"
                                />
                            ) : (
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                                    <Store className="size-4" />
                                </span>
                            )}

                            <span className="truncate group-data-[collapsible=icon]:hidden">
                                {name}
                            </span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarSeparator />

            <SidebarContent>
                {groups.map((group) => (
                    <SidebarGroup key={group.key}>
                        {group.label ? (
                            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                        ) : null}

                        <SidebarGroupContent>
                            <SidebarMenu>
                                {group.items.map((item) => (
                                    <SidebarMenuItem key={item.key}>
                                        <SidebarMenuButton
                                            render={
                                                <Link
                                                    href={item.url}
                                                    aria-current={
                                                        item.active
                                                            ? 'page'
                                                            : undefined
                                                    }
                                                />
                                            }
                                            isActive={item.active}
                                            tooltip={item.label}
                                        >
                                            <Icon name={item.icon} />

                                            <span className="truncate group-data-[collapsible=icon]:hidden">
                                                {item.label}
                                            </span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter>
                <SidebarSeparator />

                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <SidebarMenuButton tooltip={person}>
                                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-medium text-sidebar-accent-foreground">
                                            {person.charAt(0).toUpperCase()}
                                        </span>

                                        <span className="truncate group-data-[collapsible=icon]:hidden">
                                            {person}
                                        </span>
                                    </SidebarMenuButton>
                                }
                            />

                            <DropdownMenuContent
                                side="top"
                                align="start"
                                sideOffset={8}
                                className="w-56"
                            >
                                <div className="px-2 py-1.5">
                                    <p className="truncate text-sm font-medium">
                                        {person}
                                    </p>

                                    {user.roles.length > 0 ? (
                                        <p className="truncate text-xs text-muted-foreground">
                                            {user.roles.join(', ')}
                                        </p>
                                    ) : null}
                                </div>

                                <DropdownMenuSeparator />

                                <form method="POST" action={logout}>
                                    <input
                                        type="hidden"
                                        name="_token"
                                        value={csrfToken()}
                                    />

                                    <DropdownMenuItem
                                        render={
                                            <button type="submit" className="w-full" />
                                        }
                                    >
                                        <LogOut className="size-4" />

                                        {text.session.logout}
                                    </DropdownMenuItem>
                                </form>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    )
}

/**
 * The token of the CSRF of the page.
 *
 * The panel closes the session with a form, because the route that signs the
 * staff out is a POST: a link that a third party sends cannot sign them out.
 */
function csrfToken(): string {
    return (
        document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? ''
    )
}

/**
 * A group of the navigation of the panel.
 */
interface NavGroup {
    key: string
    label: string | null
    items: NavItem[]
}

/**
 * The pages of the navigation, in the groups they belong to.
 *
 * The groups keep the order in which the server sends them, and the pages of
 * a group keep the order of the server too.
 */
function groupNav(nav: NavItem[]): NavGroup[] {
    const groups: NavGroup[] = []

    nav.forEach((item) => {
        const key = item.group ?? ''

        let group = groups.find((candidate) => candidate.key === key)

        if (!group) {
            group = { key, label: item.group, items: [] }

            groups.push(group)
        }

        group.items.push(item)
    })

    return groups
}
