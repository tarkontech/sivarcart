import { usePage } from '@inertiajs/react'
import type * as React from 'react'

import { Flash } from '@/components/Flash'
import { PanelSidebar } from '@/components/PanelSidebar'
import { ThemeToggle } from '@/components/ThemeToggle'
import {
    Breadcrumb,
    BreadcrumbItem as BreadcrumbEntry,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import type { BreadcrumbItem, PanelSharedProps } from '@/types'

/**
 * The frame of the panel of the store staff.
 *
 * The navigation comes from the server, so the panel only shows the pages the
 * staff is allowed to see.
 *
 * The header carries the breadcrumb of the page: the layout draws it and
 * every page says which are its items, así que el personal siempre sabe
 * dónde está.
 */
export function PanelLayout({
    children,
    breadcrumbs = [],
}: {
    children: React.ReactNode
    breadcrumbs?: BreadcrumbItem[]
}) {
    const { nav, text } = usePage<PanelSharedProps>().props

    /*
    | Los items que no dicen nada no se dibujan: una página que no configura
    | su breadcrumb deja la cabecera en paz.
    */
    const items = breadcrumbs
        .map((item) => {
            const page = item.key
                ? nav.find((entry) => entry.key === item.key)
                : undefined

            return {
                title: item.title ?? page?.label ?? '',
                href: item.href ?? page?.url ?? null,
                disabled: item.disabled === true,
            }
        })
        .filter((item) => item.title !== '')

    return (
        <SidebarProvider>
            <PanelSidebar />

            <SidebarInset>
                <header className="flex h-14 shrink-0 items-center gap-2 bg-background px-4">
                    <SidebarTrigger label={text.sidebar.toggle} />

                    {items.length > 0 ? (
                        <Breadcrumb aria-label={text.breadcrumb.label}>
                            <BreadcrumbList>
                                {items.map((item, index) => {
                                    const last = index === items.length - 1

                                    return (
                                        <BreadcrumbEntry
                                            key={`${item.title}-${index}`}
                                        >
                                            {last || item.disabled ? (
                                                <BreadcrumbPage>
                                                    {item.title}
                                                </BreadcrumbPage>
                                            ) : (
                                                <BreadcrumbLink
                                                    href={item.href ?? '#'}
                                                >
                                                    {item.title}
                                                </BreadcrumbLink>
                                            )}

                                            {last ? null : (
                                                <BreadcrumbSeparator />
                                            )}
                                        </BreadcrumbEntry>
                                    )
                                })}
                            </BreadcrumbList>
                        </Breadcrumb>
                    ) : null}

                    <div className="ml-auto flex items-center gap-2">
                        <ThemeToggle
                            light={text.theme.light}
                            dark={text.theme.dark}
                        />
                    </div>
                </header>

                <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
                    <Flash />

                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
