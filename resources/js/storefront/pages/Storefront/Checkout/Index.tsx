import { Head, router, usePage } from '@inertiajs/react'
import {
    CreditCard,
    MapPin,
    StickyNote,
    Tag,
    Truck,
    User,
} from 'lucide-react'
import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

import { CheckoutSteps } from '@storefront/components/CheckoutSteps'
import { EmptyState } from '@storefront/components/EmptyState'
import { OrderSummary } from '@storefront/components/OrderSummary'
import { PageHeader } from '@storefront/components/PageHeader'
import { Button } from '@storefront/components/ui/button'
import { Input } from '@storefront/components/ui/input'
import { Label } from '@storefront/components/ui/label'
import { Textarea } from '@storefront/components/ui/textarea'
import { csrfToken } from '@storefront/lib/csrf'
import { moneyWithCurrency } from '@storefront/lib/format'
import { storePath } from '@storefront/lib/url'
import { StorefrontLayout } from '@storefront/layouts/StorefrontLayout'
import type {
    AddressItem,
    BuyerProfile,
    CartData,
    DepartmentItem,
    PaymentMethodItem,
    ShippingMethodItem,
    StorefrontSharedProps,
} from '@storefront/types'

/**
 * The checkout of the shopper.
 *
 * The form sends lo que el servidor valida, con los mismos nombres que usa
 * la API de la tienda: las reglas de las dos son las mismas.
 */
export default function CheckoutIndex({
    cart,
    payment_methods,
    shipping_methods,
    departments,
    buyer,
    address,
}: {
    cart: CartData
    payment_methods: PaymentMethodItem[]
    shipping_methods: ShippingMethodItem[]
    departments: DepartmentItem[]
    buyer: BuyerProfile
    address: AddressItem | null
}) {
    const { store, prefix, locale, text } = usePage<StorefrontSharedProps>().props

    const errors = usePage<StorefrontSharedProps>().props.errors as
        | Record<string, string>
        | undefined

    const [quote, setQuote] = useState<number | null>(null)
    const [quoting, setQuoting] = useState(false)

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const form = new FormData(event.currentTarget)

        router.post(storePath(prefix, 'checkout'), form, { preserveScroll: true })
    }

    const askForTheQuote = async (form: HTMLFormElement) => {
        const data = new FormData(form)

        const method = String(data.get('shipping_method_code') ?? '')

        if (method === '') {
            return
        }

        setQuoting(true)

        try {
            const response = await fetch(storePath(prefix, 'checkout/envio'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken(),
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: JSON.stringify({
                    shipping_method_code: method,
                    address: {
                        address_line1: data.get('shipping_address[address_line1]'),
                        municipality: data.get('shipping_address[municipality]'),
                        department: data.get('shipping_address[department]'),
                    },
                }),
            })

            if (!response.ok) {
                return
            }

            const payload = (await response.json()) as { amount: number }

            setQuote(Number(payload.amount))
        } finally {
            setQuoting(false)
        }
    }

    if (cart.items.length === 0) {
        return (
            <StorefrontLayout>
                <Head title={text.checkout.title} />

                <EmptyState
                    icon={Tag}
                    title={text.cart.empty}
                    description={text.cart.empty_hint}
                />
            </StorefrontLayout>
        )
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
            <Head title={text.checkout.title} />

            <div className="flex flex-col gap-6">
                <PageHeader
                    title={text.checkout.title}
                    description={text.checkout.title_hint}
                />

                <CheckoutSteps
                    steps={[
                        text.checkout.step_cart,
                        text.checkout.step_data,
                        text.checkout.step_confirm,
                    ]}
                    current={1}
                />

                <form
                    onSubmit={submit}
                    className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start"
                >
                    <div className="flex flex-col gap-4">
                        <CheckoutSection
                            step={1}
                            icon={User}
                            title={text.checkout.buyer}
                        >
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="customer_name">
                                        {text.checkout.name}
                                    </Label>

                                    <Input
                                        id="customer_name"
                                        name="customer_name"
                                        defaultValue={buyer.name}
                                        required
                                    />

                                    {errors?.customer_name ? (
                                        <p className="text-sm text-destructive">
                                            {errors.customer_name}
                                        </p>
                                    ) : null}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="customer_email">
                                        {text.checkout.email}
                                    </Label>

                                    <Input
                                        id="customer_email"
                                        name="customer_email"
                                        type="email"
                                        defaultValue={buyer.email}
                                    />

                                    {errors?.customer_email ? (
                                        <p className="text-sm text-destructive">
                                            {errors.customer_email}
                                        </p>
                                    ) : null}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="customer_phone">
                                        {text.checkout.phone}
                                    </Label>

                                    <Input
                                        id="customer_phone"
                                        name="customer_phone"
                                        type="tel"
                                        defaultValue={buyer.phone ?? ''}
                                    />

                                    {errors?.customer_phone ? (
                                        <p className="text-sm text-destructive">
                                            {errors.customer_phone}
                                        </p>
                                    ) : null}
                                </div>
                            </div>
                        </CheckoutSection>

                        <CheckoutSection
                            step={2}
                            icon={MapPin}
                            title={text.checkout.address}
                        >
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="first_name">
                                        {text.account.first_name}
                                    </Label>

                                    <Input
                                        id="first_name"
                                        name="shipping_address[first_name]"
                                        defaultValue={
                                            address?.first_name ?? buyer.first_name
                                        }
                                    />
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="last_name">
                                        {text.account.last_name}
                                    </Label>

                                    <Input
                                        id="last_name"
                                        name="shipping_address[last_name]"
                                        defaultValue={
                                            address?.last_name ?? buyer.last_name
                                        }
                                    />
                                </div>

                                <div className="flex flex-col gap-2 sm:col-span-2">
                                    <Label htmlFor="address_line1">
                                        {text.checkout.address_line1}
                                    </Label>

                                    <Input
                                        id="address_line1"
                                        name="shipping_address[address_line1]"
                                        defaultValue={address?.address_line1 ?? ''}
                                        required
                                    />

                                    {errors?.['shipping_address.address_line1'] ? (
                                        <p className="text-sm text-destructive">
                                            {
                                                errors[
                                                    'shipping_address.address_line1'
                                                ]
                                            }
                                        </p>
                                    ) : null}
                                </div>

                                <div className="flex flex-col gap-2 sm:col-span-2">
                                    <Label htmlFor="address_line2">
                                        {text.checkout.address_line2}
                                    </Label>

                                    <Input
                                        id="address_line2"
                                        name="shipping_address[address_line2]"
                                        defaultValue={address?.address_line2 ?? ''}
                                    />
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="department">
                                        {text.checkout.department}
                                    </Label>

                                    <select
                                        id="department"
                                        name="shipping_address[department]"
                                        defaultValue={address?.department ?? ''}
                                        className="h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    >
                                        <option value="">
                                            {text.checkout.department}
                                        </option>

                                        {departments.map((department) => (
                                            <option
                                                key={department.code}
                                                value={department.code}
                                            >
                                                {department.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="municipality">
                                        {text.checkout.municipality}
                                    </Label>

                                    <Input
                                        id="municipality"
                                        name="shipping_address[municipality]"
                                        defaultValue={address?.municipality ?? ''}
                                        required
                                    />

                                    {errors?.['shipping_address.municipality'] ? (
                                        <p className="text-sm text-destructive">
                                            {
                                                errors['shipping_address.municipality']
                                            }
                                        </p>
                                    ) : null}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="city">
                                        {text.checkout.city}
                                    </Label>

                                    <Input
                                        id="city"
                                        name="shipping_address[city]"
                                        defaultValue={address?.city ?? ''}
                                    />
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="reference">
                                        {text.checkout.reference}
                                    </Label>

                                    <Input
                                        id="reference"
                                        name="shipping_address[reference]"
                                        defaultValue={address?.reference ?? ''}
                                    />
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="postal_code">
                                        {text.checkout.postal_code}
                                    </Label>

                                    <Input
                                        id="postal_code"
                                        name="shipping_address[postal_code]"
                                        defaultValue={address?.postal_code ?? ''}
                                    />
                                </div>
                            </div>
                        </CheckoutSection>

                        <CheckoutSection
                            step={3}
                            icon={Truck}
                            title={text.checkout.shipping_method}
                        >
                            <div className="flex flex-col gap-3">
                                <div className="flex flex-col gap-2">
                                    {shipping_methods.map((method) => (
                                        <label
                                            key={method.code}
                                            className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/40 has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                                        >
                                            <input
                                                type="radio"
                                                name="shipping_method_code"
                                                value={method.code}
                                                defaultChecked={
                                                    shipping_methods[0]?.code ===
                                                    method.code
                                                }
                                                className="mt-1 size-4 shrink-0 accent-primary"
                                            />

                                            <span className="flex min-w-0 flex-1 flex-col gap-1">
                                                <span className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="font-medium">
                                                        {method.name}
                                                    </span>

                                                    <span className="font-semibold text-primary tabular-nums">
                                                        {moneyWithCurrency(
                                                            method.price,
                                                            store.currency,
                                                            locale,
                                                        )}
                                                    </span>
                                                </span>

                                                <span className="text-xs text-muted-foreground">
                                                    {method.type_label}

                                                    {method.estimated_days
                                                        ? ` · ${text.checkout.estimated_days} ${method.estimated_days}`
                                                        : ''}
                                                </span>

                                                {method.instructions ? (
                                                    <span className="text-xs text-muted-foreground">
                                                        {method.instructions}
                                                    </span>
                                                ) : null}
                                            </span>
                                        </label>
                                    ))}
                                </div>

                                {errors?.shipping_method_code ? (
                                    <p className="text-sm text-destructive">
                                        {errors.shipping_method_code}
                                    </p>
                                ) : null}

                                <div className="flex flex-wrap items-center gap-3">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={quoting}
                                        onClick={(event) => {
                                            const form = event.currentTarget.form

                                            if (form) {
                                                void askForTheQuote(form)
                                            }
                                        }}
                                    >
                                        {text.checkout.shipping_quote}
                                    </Button>

                                    {quote !== null ? (
                                        <span className="text-sm text-muted-foreground">
                                            {text.checkout.shipping}:{' '}
                                            <span className="font-semibold text-foreground tabular-nums">
                                                {moneyWithCurrency(
                                                    quote,
                                                    store.currency,
                                                    locale,
                                                )}
                                            </span>
                                        </span>
                                    ) : null}
                                </div>
                            </div>
                        </CheckoutSection>

                        <CheckoutSection
                            step={4}
                            icon={CreditCard}
                            title={text.checkout.payment_method}
                        >
                            <div className="flex flex-col gap-3">
                                {payment_methods.map((method) => (
                                    <label
                                        key={method.code}
                                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/40 has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                                    >
                                        <input
                                            type="radio"
                                            name="payment_method_code"
                                            value={method.code}
                                            defaultChecked={
                                                payment_methods[0]?.code === method.code
                                            }
                                            className="mt-1 size-4 shrink-0 accent-primary"
                                        />

                                        <span className="flex min-w-0 flex-1 flex-col gap-1">
                                            <span className="font-medium">{method.name}</span>

                                            <span className="text-xs text-muted-foreground">
                                                {method.type_label}
                                            </span>

                                            {method.instructions ? (
                                                <span className="text-xs leading-relaxed text-muted-foreground">
                                                    {method.instructions}
                                                </span>
                                            ) : null}
                                        </span>
                                    </label>
                                ))}

                                {errors?.payment_method_code ? (
                                    <p className="text-sm text-destructive">
                                        {errors.payment_method_code}
                                    </p>
                                ) : null}
                            </div>
                        </CheckoutSection>

                        <CheckoutSection
                            step={5}
                            icon={StickyNote}
                            title={text.checkout.note_section}
                        >
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="customer_note">
                                    {text.checkout.note}
                                </Label>

                                <Textarea
                                    id="customer_note"
                                    name="customer_note"
                                    rows={3}
                                    placeholder={text.checkout.note_placeholder}
                                />
                            </div>
                        </CheckoutSection>
                    </div>

                    <aside className="lg:sticky lg:top-24">
                        <OrderSummary
                            title={text.checkout.summary}
                            lines={cart.items.map((line) => ({
                                key: String(line.id),
                                name: line.name,
                                quantity: line.quantity,
                                amount: moneyWithCurrency(
                                    line.line_total,
                                    store.currency,
                                    locale,
                                ),
                            }))}
                            totals={{
                                subtotal: cart.subtotal,
                                discount: cart.discount_total,
                                tax: cart.tax_total,
                                shipping: quote ?? cart.shipping_total,
                                total: cart.total + (quote ?? 0),
                            }}
                            currency={store.currency}
                            locale={locale}
                            labels={labels}
                            footer={
                                <>
                                    <div className="flex flex-col gap-2">
                                        <Label htmlFor="coupon_code">
                                            {text.checkout.coupon}
                                        </Label>

                                        <Input
                                            id="coupon_code"
                                            name="coupon_code"
                                            defaultValue={cart.coupon ?? ''}
                                            placeholder={
                                                text.cart.coupon_placeholder
                                            }
                                        />
                                    </div>

                                    <Button type="submit" size="lg" className="w-full">
                                        {text.checkout.place_order}
                                    </Button>
                                </>
                            }
                        />
                    </aside>
                </form>
            </div>
        </StorefrontLayout>
    )
}

/**
 * One of the steps of the checkout.
 *
 * The step carries a number, an icon and a title, so the buyer sees the order
 * of the things he has to fill before he places the order.
 */
function CheckoutSection({
    step,
    icon: Icon,
    title,
    children,
}: {
    step: number
    icon: LucideIcon
    title: string
    children: ReactNode
}) {
    return (
        <section className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-4.5" aria-hidden="true" />
                </span>

                <h2 className="flex flex-1 items-center gap-2 text-lg font-semibold tracking-tight">
                    <span className="text-sm font-medium text-muted-foreground tabular-nums">
                        {step}.
                    </span>

                    {title}
                </h2>
            </div>

            {children}
        </section>
    )
}
