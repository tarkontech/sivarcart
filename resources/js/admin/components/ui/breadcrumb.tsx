import { Link } from '@inertiajs/react'
import { ChevronRight, MoreHorizontal } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/lib/utils'

/**
 * The breadcrumb of the panel.
 *
 * The breadcrumb says where the staff is: the panel draws it in the header
 * and every page says which are its items.
 *
 * The links are links of Inertia, so the panel does not reload when the
 * staff walks the breadcrumb.
 */
function Breadcrumb({
    'aria-label': ariaLabel = 'breadcrumb',
    ...props
}: React.ComponentProps<'nav'>) {
    return (
        <nav aria-label={ariaLabel} data-slot="breadcrumb" {...props} />
    )
}

/**
 * The list of the items of the breadcrumb.
 */
function BreadcrumbList({ className, ...props }: React.ComponentProps<'ol'>) {
    return (
        <ol
            data-slot="breadcrumb-list"
            className={cn(
                'flex flex-wrap items-center gap-1.5 text-sm break-words text-muted-foreground sm:gap-2.5',
                className,
            )}
            {...props}
        />
    )
}

/**
 * One item of the breadcrumb.
 */
function BreadcrumbItem({ className, ...props }: React.ComponentProps<'li'>) {
    return (
        <li
            data-slot="breadcrumb-item"
            className={cn('inline-flex items-center gap-1.5', className)}
            {...props}
        />
    )
}

/**
 * A link of the breadcrumb.
 *
 * The link is un link de Inertia, así que el panel no se recarga cuando el
 * personal recorre las migas. Una dirección de otro sitio se deja al
 * navegador, que es lo que tiene que hacer con ella.
 */
function BreadcrumbLink({
    asChild = false,
    className,
    href,
    children,
    title,
}: {
    asChild?: boolean
    className?: string
    href?: string
    children?: React.ReactNode
    title?: string
}) {
    const classes = cn('transition-colors hover:text-foreground', className)

    if (asChild) {
        return (
            <Slot className={classes} title={title}>
                {children}
            </Slot>
        )
    }

    if (href !== undefined && /^https?:\/\//i.test(href)) {
        return (
            <a
                href={href}
                title={title}
                data-slot="breadcrumb-link"
                className={classes}
            >
                {children}
            </a>
        )
    }

    return (
        <Link
            href={href ?? '#'}
            title={title}
            data-slot="breadcrumb-link"
            className={classes}
        >
            {children}
        </Link>
    )
}

/**
 * The page the staff is in: the last item of the breadcrumb.
 */
function BreadcrumbPage({ className, ...props }: React.ComponentProps<'span'>) {
    return (
        <span
            data-slot="breadcrumb-page"
            role="link"
            aria-disabled="true"
            aria-current="page"
            className={cn('font-normal text-foreground', className)}
            {...props}
        />
    )
}

/**
 * The line that separates two items of the breadcrumb.
 */
function BreadcrumbSeparator({
    children,
    className,
    ...props
}: React.ComponentProps<'li'>) {
    return (
        <li
            data-slot="breadcrumb-separator"
            role="presentation"
            aria-hidden="true"
            className={cn('[&>svg]:size-3.5', className)}
            {...props}
        >
            {children ?? <ChevronRight />}
        </li>
    )
}

/**
 * Los items que el breadcrumb no muestra.
 */
function BreadcrumbEllipsis({ className, ...props }: React.ComponentProps<'span'>) {
    return (
        <span
            data-slot="breadcrumb-ellipsis"
            role="presentation"
            aria-hidden="true"
            className={cn('flex size-9 items-center justify-center', className)}
            {...props}
        >
            <MoreHorizontal className="size-4" />

            <span className="sr-only">Más</span>
        </span>
    )
}

/**
 * The child of a link, with the props of the link encima.
 *
 * Es el patron de shadcn: un componente puede ser un link o el hijo que el
 * panel le da. Asi el link puede ser un link de Inertia sin que el
 * componente tenga que saber de Inertia.
 */
function Slot({
    children,
    className,
    style,
    title,
}: {
    children?: React.ReactNode
    className?: string
    style?: React.CSSProperties
    title?: string
}) {
    const child = React.Children.only(children)

    if (!React.isValidElement<Record<string, unknown>>(child)) {
        return null
    }

    return React.cloneElement(child, {
        'data-slot': 'breadcrumb-link',
        title,
        className: cn(className, child.props.className as string | undefined),
        style: {
            ...style,
            ...(child.props.style as React.CSSProperties | undefined),
        },
    })
}

export {
    Breadcrumb,
    BreadcrumbEllipsis,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
}
