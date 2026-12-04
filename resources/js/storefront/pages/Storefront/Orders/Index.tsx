import { Head, usePage } from '@inertiajs/react'
import { ArrowRight, Package } from 'lucide-react'

import { EmptyState } from '@storefront/components/EmptyState'
import { LinkButton } from '@storefront/components/LinkButton'
import { OrderStatusBadge, PaymentStatusBadge } from '@storefront/components/StatusBadge'
import { PageHeader } from '@storefront/components/PageHeader'
import { Pagination } from '@storefront/components/Pagination'
import { ProductThumb } from '@storefront/components/ProductThumb'
import { moneyWithCurrency } from '@storefront/lib/format'
import { storePath } from '@storefront/lib/url'
import { CustomerLayout } from '@storefront/layouts/CustomerLayout'
import type {
    OrderItemData,
    Paginated,
    StorefrontSharedProps,
} from '@storefront/types'

/**
 * The orders of the shopper.
 */
export default function OrdersIndex({
    orders,
}: {
    orders: Paginated<OrderItemData>
}) {
    const { prefix, locale, text } = usePage<StorefrontSharedProps>().props

    return (
        <CustomerLayout>
            <Head title={text.orders.title} />

            <div className="flex flex-col gap-6">
                <PageHeader
                    title={text.orders.title}
                    description={text.orders.title_hint}
                />

                {orders.data.length === 0 ? (
                    <EmptyState
                        icon={Package}
                        title={text.orders.empty}
                        description={text.orders.empty_hint}
                        action={
                            <LinkButton href={storePath(prefix, 'productos')}>
                                {text.home.view_all}
                            </LinkButton>
                        }
                    />
                ) : (
                    <>
                        <div className="flex flex-col gap-3">
                            {orders.data.map((order) => (
                                <article
                                    key={order.uuid}
                                    className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/40 sm:p-5"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="flex flex-col gap-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-base font-semibold tracking-tight">
                                                    {text.orders.number} {order.number}
                                                </span>

                                                <OrderStatusBadge
                                                    status={order.status}
                                                    label={order.status_label}
                                                />

                                                <PaymentStatusBadge
                                                    status={order.payment_status}
                                                    label={order.payment_status_label}
                                                />
                                            </div>

                                            <span className="text-sm text-muted-foreground">
                                                {order.placed_at
                                                    ? `${text.orders.date}: ${order.placed_at}`
                                                    : null}

                                                {order.placed_at ? ' · ' : null}

                                                {order.items.length}{' '}
                                                {order.items.length === 1
                                                    ? text.orders.item
                                                    : text.orders.items}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <span className="text-lg font-semibold text-primary tabular-nums">
                                                {moneyWithCurrency(
                                                    order.totals.total,
                                                    order.currency,
                                                    locale,
                                                )}
                                            </span>

                                            <LinkButton
                                                href={storePath(prefix, `pedidos/${order.uuid}`)}
                                                variant="outline"
                                                size="sm"
                                            >
                                                {text.orders.view}

                                                <ArrowRight />
                                            </LinkButton>
                                        </div>
                                    </div>

                                    {order.items.length > 0 ? (
                                        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                                            {order.items.slice(0, 4).map((item, index) => (
                                                <ProductThumb
                                                    key={`${item.name}-${index}`}
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="size-12 rounded-lg border border-border"
                                                />
                                            ))}

                                            {order.items.length > 4 ? (
                                                <span className="text-xs text-muted-foreground">
                                                    +{order.items.length - 4}
                                                </span>
                                            ) : null}
                                        </div>
                                    ) : null}
                                </article>
                            ))}
                        </div>

                        <Pagination
                            meta={orders.meta}
                            only={['orders']}
                            previous={text.catalog.previous}
                            next={text.catalog.next}
                        />
                    </>
                )}
            </div>
        </CustomerLayout>
    )
}
