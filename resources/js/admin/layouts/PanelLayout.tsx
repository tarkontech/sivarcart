import { usePage } from '@inertiajs/react'
import type * as React from 'react'

import { Flash } from '@/components/Flash'
import { PanelSidebar } from '@/components/PanelSidebar'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Separator } from '@/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import type { PanelSharedProps } from '@/types'

/**
 * The frame of the panel of the store staff.
 *
 * The navigation comes from the server, so the panel only shows the pages the
 * staff is allowed to see.
 */
export function PanelLayout({ children }: { children: React.ReactNode }) {
    const { store, text } = usePage<PanelSharedProps>().props

    return (
        <SidebarProvider>
            <PanelSidebar />

            <SidebarInset>
                <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
                    <SidebarTrigger label={text.sidebar.toggle} />

                    <Separator orientation="vertical" className="h-4" />

                    <span className="truncate text-sm font-medium text-muted-foreground">
                        {store.name ?? 'SivarCart'}
                    </span>

                    <div className="ml-auto flex items-center gap-2">
                        <ThemeToggle light={text.theme.light} dark={text.theme.dark} />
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
