import { Form, Head, Link, router, usePage } from '@inertiajs/react'
import {
    ArrowLeft,
    CircleCheck,
    CreditCard,
    MapPin,
    Package,
    Receipt,
    Upload,
} from 'lucide-react'
import { useState } from 'react'

import { OrderProgress } from '@storefront/components/OrderProgress'
import { OrderSummary } from '@storefront/components/OrderSummary'
import { OrderStatusBadge, PaymentStatusBadge } from '@storefront/components/StatusBadge'
import { ProductThumb } from '@storefront/components/ProductThumb'
import { Button } from '@storefront/components/ui/button'
import { Input } from '@storefront/components/ui/input'
import { Label } from '@storefront/components/ui/label'
import { moneyWithCurrency } from '@storefront/lib/format'
import { storePath } from '@storefront/lib/url'
import { CustomerLayout } from '@storefront/layouts/CustomerLayout'
import type { OrderItemData, StorefrontSharedProps } from '@storefront/types'

/**
 * The page of an order.
 *
 * It is the screen de confirmación cuando la orden se acaba de colocar, y la
 * pantalla de la orden cuando el comprador vuelve a buscarla.
 */
export default function OrdersShow({ order }: { order: OrderItemData }) {
    const { prefix, locale, text } = usePage<StorefrontSharedProps>().props

    const flash = usePage<StorefrontSharedProps>().flash as
        | {
              payment_link?: { url: string; reference: string } | null
              payment_link_error?: string | null
              receipt_sent?: string | null
          }
        | undefined

    const errors = usePage<StorefrontSharedProps>().props.errors as
        | Record<string, string>
        | undefined

    const link = flash?.payment_link ?? null
    const failure = flash?.payment_link_error ?? errors?.payment ?? null

    /*
    | El comprobante de un pago que el comprador recogio por su cuenta: la
    | tienda lo revisa y el comprador puede enviarlo otra vez mientras el pago
    | no este liquidado.
    */
    const receipt = order.payment?.receipt ?? null

    const canSendReceipt =
        order.payment?.requires_receipt === true &&
        ['unpaid', 'pending', 'failed'].includes(order.payment_status)

    /*
    | El comprobante que el comprador eligió: la tienda lo muestra para que
    | sepa qué archivo va a subir.
    */
    const [receiptFile, setReceiptFile] = useState<File | null>(null)

    /*
    | El comprador siempre tiene que poder pagar su pedido: cuando el enlace
    | no está en la pantalla —porque el comprador volvió a su pedido más
    | tarde— la tienda le pide el enlace otra vez.
    */
    const canPayAgain =
        !link &&
        !failure &&
        order.payment?.is_online === true &&
        order.payment_status !== 'paid'

    const labels = {
        subtotal: text.cart.subtotal,
        discount: text.cart.discount,
        tax: text.cart.tax,
        shipping: text.cart.shipping,
        grand_total: text.cart.grand_total,
    }

    return (
        <CustomerLayout>
            <Head title={text.orders.number + ' ' + order.number} />

            <div className="flex flex-col gap-6">
                <Link
                    href={storePath(prefix, 'pedidos')}
                    className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ArrowLeft className="size-4" aria-hidden="true" />

                    {text.orders.back}
                </Link>

                <section className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex flex-col gap-1.5">
                            <h1 className="text-2xl font-semibold tracking-tight">
                                {text.orders.thanks}
                            </h1>

                            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                                {text.orders.thanks_body}
                            </p>

                            <p className="pt-1 text-sm text-muted-foreground">
                                {text.orders.number}:{' '}
                                <span className="font-semibold text-foreground">
                                    {order.number}
                                </span>

                                {order.placed_at
                                    ? ` · ${text.orders.date}: ${order.placed_at}`
                                    : ''}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <OrderStatusBadge
                                status={order.status}
                                label={order.status_label}
                            />

                            <PaymentStatusBadge
                                status={order.payment_status}
                                label={order.payment_status_label}
                            />
                        </div>
                    </div>

                    <div className="border-t border-border pt-5">
                        <OrderProgress
                            status={order.status}
                            labels={{
                                pending: text.orders.stage_pending,
                                processing: text.orders.stage_processing,
                                shipped: text.orders.stage_shipped,
                                delivered: text.orders.stage_delivered,
                            }}
                        />
                    </div>
                </section>

                {link || failure || canPayAgain || order.payment?.requires_receipt ? (
                    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                        <div className="flex items-center gap-2.5">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <CreditCard className="size-4.5" aria-hidden="true" />
                            </span>

                            <h2 className="text-lg font-semibold tracking-tight">
                                {text.orders.payment_title}
                            </h2>
                        </div>

                        {link ? (
                            <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4">
                                <span className="text-sm font-medium">
                                    {text.orders.payment_link}
                                </span>

                                <a href={link.url} target="_blank" rel="noopener noreferrer">
                                    <Button>
                                        {text.orders.pay_now}

                                        <CreditCard />
                                    </Button>
                                </a>
                            </div>
                        ) : null}

                        {failure ? (
                            <div className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4">
                                <span className="text-sm text-destructive">{failure}</span>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        router.post(
                                            storePath(prefix, `pedidos/${order.uuid}/pagar`),
                                            {},
                                            { preserveScroll: true },
                                        )
                                    }
                                >
                                    {text.orders.pay_now}
                                </Button>
                            </div>
                        ) : null}

                        {canPayAgain ? (
                            <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4">
                                <span className="text-sm font-medium">
                                    {text.orders.payment_pending}
                                </span>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        router.post(
                                            storePath(prefix, `pedidos/${order.uuid}/pagar`),
                                            {},
                                            { preserveScroll: true },
                                        )
                                    }
                                >
                                    {text.orders.pay_now}
                                </Button>
                            </div>
                        ) : null}

                        {order.payment?.requires_receipt ? (
                            <div className="flex flex-col gap-4">
                                {order.payment.instructions ? (
                                    <p className="text-sm leading-relaxed text-muted-foreground">
                                        {order.payment.instructions}
                                    </p>
                                ) : null}

                                {flash?.receipt_sent ? (
                                    <p className="flex items-center gap-2 rounded-xl bg-success/10 px-4 py-3 text-sm text-foreground">
                                        <CircleCheck
                                            className="size-4 shrink-0 text-success"
                                            aria-hidden="true"
                                        />

                                        {flash.receipt_sent}
                                    </p>
                                ) : null}

                                {receipt ? (
                                    <div className="flex flex-col gap-3 rounded-xl border border-border p-4">
                                        <div className="flex flex-wrap items-center gap-3">
                                            {receipt.is_image ? (
                                                <img
                                                    src={receipt.url}
                                                    alt={text.orders.receipt}
                                                    className="size-20 rounded-lg border border-border object-contain"
                                                />
                                            ) : (
                                                <span className="flex size-20 items-center justify-center rounded-lg border border-border text-muted-foreground">
                                                    <Receipt className="size-6" aria-hidden="true" />
                                                </span>
                                            )}

                                            <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                                                <span className="truncate font-medium">
                                                    {receipt.name}
                                                </span>

                                                {receipt.uploaded_at ? (
                                                    <span className="text-muted-foreground">
                                                        {text.orders.receipt_sent_at}{' '}
                                                        {receipt.uploaded_at}
                                                    </span>
                                                ) : null}

                                                <span className="text-muted-foreground">
                                                    {order.payment_status === 'paid'
                                                        ? text.orders.receipt_approved
                                                        : order.payment_status === 'failed'
                                                          ? text.orders.receipt_rejected
                                                          : text.orders.receipt_waiting}
                                                </span>
                                            </div>

                                            <a
                                                href={receipt.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <Button type="button" variant="outline">
                                                    {text.orders.receipt_open}
                                                </Button>
                                            </a>
                                        </div>
                                    </div>
                                ) : null}

                                {canSendReceipt ? (
                                    <Form
                                        method="post"
                                        action={storePath(
                                            prefix,
                                            `pedidos/${order.uuid}/comprobante`,
                                        )}
                                        encType="multipart/form-data"
                                        options={{ preserveScroll: true }}
                                        onSuccess={() => setReceiptFile(null)}
                                        resetOnSuccess
                                        className="flex flex-col gap-3"
                                    >
                                        {({ errors, processing }) => (
                                            <>
                                                <div className="flex flex-col gap-2">
                                                    <Label htmlFor="receipt">
                                                        {text.orders.receipt_file}
                                                    </Label>

                                                    <label
                                                        htmlFor="receipt"
                                                        className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-6 py-8 text-center transition-colors hover:border-primary/50 hover:bg-muted/50"
                                                    >
                                                        <Upload
                                                            className="size-6 text-muted-foreground"
                                                            aria-hidden="true"
                                                        />

                                                        <span className="text-sm font-medium">
                                                            {text.orders.receipt_hint}
                                                        </span>

                                                        <Input
                                                            id="receipt"
                                                            name="receipt"
                                                            type="file"
                                                            className="sr-only"
                                                            accept="image/jpeg,image/png,image/webp,application/pdf"
                                                            required
                                                            onChange={(event) =>
                                                                setReceiptFile(
                                                                    event.target
                                                                        .files?.[0] ?? null,
                                                                )
                                                            }
                                                        />
                                                    </label>

                                                    {receiptFile ? (
                                                        <span className="text-xs text-muted-foreground">
                                                            {receiptFile.name}
                                                        </span>
                                                    ) : null}

                                                    {errors.receipt ? (
                                                        <p className="text-sm text-destructive">
                                                            {errors.receipt}
                                                        </p>
                                                    ) : null}
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    <Button
                                                        type="submit"
                                                        disabled={processing}
                                                    >
                                                        {receiptFile
                                                            ? text.orders.receipt_replace
                                                            : text.orders.receipt_send}
                                                    </Button>
                                                </div>
                                            </>
                                        )}
                                    </Form>
                                ) : null}
                            </div>
                        ) : null}
                    </section>
                ) : null}

                <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
                    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                        <div className="flex items-center gap-2.5">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Package className="size-4.5" aria-hidden="true" />
                            </span>

                            <h2 className="text-lg font-semibold tracking-tight">
                                {text.orders.items_title}
                            </h2>
                        </div>

                        <ul className="flex flex-col divide-y divide-border">
                            {order.items.map((item, index) => (
                                <li
                                    key={`${item.name}-${index}`}
                                    className="flex items-start gap-4 py-4 first:pt-0 last:pb-0"
                                >
                                    <ProductThumb
                                        src={item.image}
                                        alt={item.name}
                                        className="size-16 shrink-0 rounded-xl border border-border"
                                    />

                                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                                        <span className="font-medium leading-snug">
                                            {item.name}
                                        </span>

                                        {item.sku ? (
                                            <span className="text-xs text-muted-foreground">
                                                {text.cart.unit}: {item.sku}
                                            </span>
                                        ) : null}

                                        <span className="text-sm text-muted-foreground tabular-nums">
                                            {item.quantity} ×{' '}
                                            {moneyWithCurrency(
                                                item.unit_price,
                                                order.currency,
                                                locale,
                                            )}
                                        </span>
                                    </div>

                                    <span className="shrink-0 font-semibold tabular-nums">
                                        {moneyWithCurrency(
                                            item.line_total,
                                            order.currency,
                                            locale,
                                        )}
                                    </span>
                                </li>
                            ))}
                        </ul>

                        <div className="flex flex-col gap-1.5 border-t border-border pt-4 text-sm">
                            <span className="flex justify-between gap-4">
                                <span className="text-muted-foreground">
                                    {text.orders.status}:
                                </span>

                                <span className="font-medium">{order.status_label}</span>
                            </span>

                            <span className="flex justify-between gap-4">
                                <span className="text-muted-foreground">
                                    {text.orders.payment}:
                                </span>

                                <span className="font-medium">
                                    {order.payment_status_label}
                                </span>
                            </span>

                            {order.shipping_method ? (
                                <span className="flex justify-between gap-4">
                                    <span className="text-muted-foreground">
                                        {text.orders.shipping_method}:
                                    </span>

                                    <span className="font-medium">
                                        {order.shipping_method}
                                    </span>
                                </span>
                            ) : null}
                        </div>
                    </section>

                    <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
                        <OrderSummary
                            title={text.checkout.summary}
                            totals={order.totals}
                            currency={order.currency}
                            locale={locale}
                            labels={labels}
                        />

                        {order.shipping_address ? (
                            <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <MapPin className="size-4.5" aria-hidden="true" />
                                    </span>

                                    <h2 className="text-base font-semibold tracking-tight">
                                        {text.orders.address_title}
                                    </h2>
                                </div>

                                <div className="flex flex-col gap-0.5 text-sm text-muted-foreground">
                                    {Object.entries(order.shipping_address)
                                        .map(
                                            ([key, value]) =>
                                                typeof value === 'string' && value !== ''
                                                    ? { key, value }
                                                    : null,
                                        )
                                        .filter((line): line is { key: string; value: string } =>
                                            line !== null,
                                        )
                                        .filter(
                                            (line, index, lines) =>
                                                index === 0 ||
                                                lines[index - 1].value !== line.value,
                                        )
                                        .map((line) => (
                                            <span key={line.key}>{line.value}</span>
                                        ))}
                                </div>
                            </section>
                        ) : null}
                    </aside>
                </div>
            </div>
        </CustomerLayout>
    )
}
