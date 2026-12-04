import { Head, Link, router, usePage } from '@inertiajs/react'
import { ShoppingCart, Tag, Trash2 } from 'lucide-react'

import { EmptyState } from '@storefront/components/EmptyState'
import { LinkButton } from '@storefront/components/LinkButton'
import { OrderSummary } from '@storefront/components/OrderSummary'
import { PageHeader } from '@storefront/components/PageHeader'
import { ProductThumb } from '@storefront/components/ProductThumb'
import { QuantityStepper } from '@storefront/components/QuantityStepper'
import { Button } from '@storefront/components/ui/button'
import { Input } from '@storefront/components/ui/input'
import { Label } from '@storefront/components/ui/label'
import { moneyWithCurrency } from '@storefront/lib/format'
import { storePath } from '@storefront/lib/url'
import { StorefrontLayout } from '@storefront/layouts/StorefrontLayout'
import type { CartData, StorefrontSharedProps } from '@storefront/types'

/**
 * The cart of the shopper.
 *
 * The lines del carrito y sus totales los escribió el servidor: el cliente
 * solo los muestra y los manda a cambiar.
 */
export default function CartIndex({ cart }: { cart: CartData }) {
    const { store, prefix, locale, text } = usePage<StorefrontSharedProps>().props

    const errors = usePage<StorefrontSharedProps>().props.errors as
        | Record<string, string>
        | undefined

    const changeQuantity = (id: number, quantity: number) => {
        router.patch(
            storePath(prefix, `carrito/items/${id}`),
            { quantity: String(quantity) },
            { preserveScroll: true },
        )
    }

    const remove = (id: number) => {
        router.delete(storePath(prefix, `carrito/items/${id}`), {
            preserveScroll: true,
        })
    }

    const labels = {
        subtotal: text.cart.subtotal,
        discount: text.cart.discount,
        tax: text.cart.tax,
        shipping: text.cart.shipping,
        grand_total: text.cart.grand_total,
    }

    return (
        <StorefrontLayout>
            <Head title={text.cart.title} />

            <div className="flex flex-col gap-6">
                <PageHeader
                    title={text.cart.title}
                    description={text.cart.title_hint}
                    actions={
                        cart.items.length > 0 ? (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                    router.delete(storePath(prefix, 'carrito'), {
                                        preserveScroll: true,
                                    })
                                }
                            >
                                <Trash2 />

                                {text.cart.clear}
                            </Button>
                        ) : null
                    }
                />

                {cart.items.length === 0 ? (
                    <EmptyState
                        icon={ShoppingCart}
                        title={text.cart.empty}
                        description={text.cart.empty_hint}
                        action={
                            <LinkButton href={storePath(prefix, 'productos')}>
                                {text.cart.continue}
                            </LinkButton>
                        }
                    />
                ) : (
                    <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
                                {cart.items.map((line) => (
                                    <div
                                        key={line.id}
                                        className="flex items-start gap-4 border-b border-border pb-4 last:border-0 last:pb-0"
                                    >
                                        <ProductThumb
                                            src={line.image}
                                            alt={line.name}
                                            className="size-20 shrink-0 rounded-xl border border-border"
                                        />

                                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                                            <span className="font-medium leading-snug">
                                                {line.name}
                                            </span>

                                            {line.sku ? (
                                                <span className="text-xs text-muted-foreground">
                                                    {text.cart.unit}: {line.sku}
                                                </span>
                                            ) : null}

                                            <span className="text-sm text-muted-foreground tabular-nums">
                                                {moneyWithCurrency(
                                                    line.unit_price,
                                                    store.currency,
                                                    locale,
                                                )}{' '}
                                                × {line.quantity}
                                            </span>
                                        </div>

                                        <div className="flex shrink-0 flex-col items-end gap-2">
                                            <span className="font-semibold tabular-nums">
                                                {moneyWithCurrency(
                                                    line.line_total,
                                                    store.currency,
                                                    locale,
                                                )}
                                            </span>

                                            <div className="flex items-center gap-2">
                                                <QuantityStepper
                                                    value={line.quantity}
                                                    onChange={(quantity) =>
                                                        changeQuantity(line.id, quantity)
                                                    }
                                                    decrease={text.common.decrease}
                                                    increase={text.common.increase}
                                                />

                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-9 text-muted-foreground hover:text-destructive"
                                                    onClick={() => remove(line.id)}
                                                    aria-label={text.cart.remove}
                                                >
                                                    <Trash2 />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
                                <div className="flex items-center gap-2">
                                    <Tag className="size-4 text-muted-foreground" aria-hidden="true" />

                                    <Label htmlFor="code">{text.cart.coupon}</Label>
                                </div>

                                <form
                                    className="flex flex-col gap-2 sm:flex-row"
                                    onSubmit={(event) => {
                                        event.preventDefault()

                                        const input = document.getElementById(
                                            'code',
                                        ) as HTMLInputElement | null

                                        if (!input || input.value === '') {
                                            return
                                        }

                                        router.post(
                                            storePath(prefix, 'carrito/cupon'),
                                            { code: input.value },
                                            { preserveScroll: true },
                                        )
                                    }}
                                >
                                    <Input
                                        id="code"
                                        placeholder={text.cart.coupon_placeholder}
                                        className="flex-1"
                                    />

                                    <Button type="submit" variant="outline">
                                        {text.cart.apply}
                                    </Button>
                                </form>

                                {errors?.code ? (
                                    <p className="text-sm text-destructive">{errors.code}</p>
                                ) : null}

                                {cart.coupon ? (
                                    <div className="flex items-center justify-between gap-2 rounded-xl bg-success/10 px-4 py-3 text-sm">
                                        <span>
                                            {text.cart.coupon}:{' '}
                                            <span className="font-semibold">
                                                {cart.coupon}
                                            </span>
                                        </span>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                router.delete(
                                                    storePath(prefix, 'carrito/cupon'),
                                                    { preserveScroll: true },
                                                )
                                            }
                                        >
                                            {text.cart.remove_coupon}
                                        </Button>
                                    </div>
                                ) : null}
                            </div>

                            <div>
                                <LinkButton
                                    href={storePath(prefix, 'productos')}
                                    variant="outline"
                                >
                                    {text.cart.continue}
                                </LinkButton>
                            </div>
                        </div>

                        <aside className="lg:sticky lg:top-24">
                            <OrderSummary
                                title={text.cart.total}
                                totals={{
                                    subtotal: cart.subtotal,
                                    discount: cart.discount_total,
                                    tax: cart.tax_total,
                                    shipping: cart.shipping_total,
                                    total: cart.total,
                                }}
                                currency={store.currency}
                                locale={locale}
                                labels={labels}
                                footer={
                                    <>
                                        <LinkButton
                                            href={storePath(prefix, 'checkout')}
                                            size="lg"
                                            className="w-full"
                                        >
                                            {text.cart.checkout}
                                        </LinkButton>

                                        <Link
                                            href={storePath(prefix, 'productos')}
                                            className="text-center text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline"
                                        >
                                            {text.cart.continue}
                                        </Link>
                                    </>
                                }
                            />
                        </aside>
                    </div>
                )}
            </div>
        </StorefrontLayout>
    )
}
