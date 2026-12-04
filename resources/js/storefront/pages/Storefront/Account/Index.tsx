import { Head, usePage } from '@inertiajs/react'
import { KeyRound, MapPin, Package, Save, User } from 'lucide-react'

import { EmptyState } from '@storefront/components/EmptyState'
import { LinkButton } from '@storefront/components/LinkButton'
import { PageHeader } from '@storefront/components/PageHeader'
import { Button } from '@storefront/components/ui/button'
import { Input } from '@storefront/components/ui/input'
import { Label } from '@storefront/components/ui/label'
import { csrfToken } from '@storefront/lib/csrf'
import { storePath } from '@storefront/lib/url'
import { CustomerLayout } from '@storefront/layouts/CustomerLayout'
import type { AddressItem, BuyerProfile, StorefrontSharedProps } from '@storefront/types'

/**
 * The page of the account of the buyer.
 *
 * The page shows el perfil del comprador, sus direcciones y el acceso a sus
 * órdenes. El perfil se escribe con formularios normales, así que funciona
 * aunque el script de la tienda no haya cargado.
 */
export default function AccountIndex({
    buyer,
    addresses,
}: {
    buyer: BuyerProfile
    addresses: AddressItem[]
}) {
    const { prefix, text } = usePage<StorefrontSharedProps>().props

    const errors = usePage<StorefrontSharedProps>().props.errors as
        | Record<string, string>
        | undefined

    return (
        <CustomerLayout>
            <Head title={text.account.title} />

            <div className="flex flex-col gap-6">
                <PageHeader
                    title={text.account.title}
                    description={text.account.title_hint}
                    actions={
                        <LinkButton
                            href={storePath(prefix, 'pedidos')}
                            variant="outline"
                            size="sm"
                        >
                            <Package />

                            {text.orders.title}
                        </LinkButton>
                    }
                />

                <div className="grid gap-6 xl:grid-cols-[1fr_20rem] xl:items-start">
                    <div className="flex flex-col gap-6">
                        <section className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <User className="size-4.5" aria-hidden="true" />
                                </span>

                                <h2 className="text-lg font-semibold tracking-tight">
                                    {text.account.profile}
                                </h2>
                            </div>

                            <form
                                method="POST"
                                action={storePath(prefix, 'cuenta')}
                                className="flex flex-col gap-5"
                            >
                                <input type="hidden" name="_token" value={csrfToken()} />
                                <input type="hidden" name="_method" value="PUT" />

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="flex flex-col gap-2">
                                        <Label htmlFor="first_name">
                                            {text.account.first_name}
                                        </Label>

                                        <Input
                                            id="first_name"
                                            name="first_name"
                                            defaultValue={buyer.first_name}
                                        />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <Label htmlFor="last_name">
                                            {text.account.last_name}
                                        </Label>

                                        <Input
                                            id="last_name"
                                            name="last_name"
                                            defaultValue={buyer.last_name}
                                        />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <Label htmlFor="email">
                                            {text.account.email}
                                        </Label>

                                        <Input id="email" value={buyer.email} disabled />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <Label htmlFor="phone">
                                            {text.account.phone}
                                        </Label>

                                        <Input
                                            id="phone"
                                            name="phone"
                                            type="tel"
                                            defaultValue={buyer.phone ?? ''}
                                        />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <Label htmlFor="document_type">
                                            {text.account.document_type}
                                        </Label>

                                        <select
                                            id="document_type"
                                            name="document_type"
                                            defaultValue={buyer.document_type ?? ''}
                                            className="h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                        >
                                            <option value="">
                                                {text.account.document_none}
                                            </option>

                                            {Object.entries({
                                                nit: 'NIT',
                                                ruc: 'RUC',
                                                dui: 'DUI',
                                                pasaporte: 'Pasaporte',
                                                otro: 'Otro',
                                            }).map(([value, label]) => (
                                                <option key={value} value={value}>
                                                    {label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <Label htmlFor="document_number">
                                            {text.account.document_number}
                                        </Label>

                                        <Input
                                            id="document_number"
                                            name="document_number"
                                            defaultValue={buyer.document_number ?? ''}
                                        />
                                    </div>
                                </div>

                                <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                                    <input
                                        type="checkbox"
                                        name="accepts_marketing"
                                        value="1"
                                        className="size-4 rounded accent-primary"
                                    />

                                    <span>{text.auth.accept_marketing}</span>
                                </label>

                                {errors?.profile ? (
                                    <p className="text-sm text-destructive">
                                        {errors.profile}
                                    </p>
                                ) : null}

                                <Button type="submit" className="w-fit">
                                    <Save />

                                    {text.account.save}
                                </Button>
                            </form>
                        </section>

                        <section className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <KeyRound className="size-4.5" aria-hidden="true" />
                                </span>

                                <h2 className="text-lg font-semibold tracking-tight">
                                    {text.account.change_password}
                                </h2>
                            </div>

                            <form
                                method="POST"
                                action={storePath(prefix, 'cuenta/clave')}
                                className="flex flex-col gap-5"
                            >
                                <input type="hidden" name="_token" value={csrfToken()} />
                                <input type="hidden" name="_method" value="PUT" />

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="current_password">
                                        {text.account.current_password}
                                    </Label>

                                    <Input
                                        id="current_password"
                                        name="current_password"
                                        type="password"
                                        autoComplete="current-password"
                                        required
                                    />

                                    {errors?.current_password ? (
                                        <p className="text-sm text-destructive">
                                            {errors.current_password}
                                        </p>
                                    ) : null}
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="flex flex-col gap-2">
                                        <Label htmlFor="password">
                                            {text.account.new_password}
                                        </Label>

                                        <Input
                                            id="password"
                                            name="password"
                                            type="password"
                                            autoComplete="new-password"
                                            required
                                        />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <Label htmlFor="password_confirmation">
                                            {text.auth.password_confirmation}
                                        </Label>

                                        <Input
                                            id="password_confirmation"
                                            name="password_confirmation"
                                            type="password"
                                            autoComplete="new-password"
                                            required
                                        />
                                    </div>
                                </div>

                                <Button type="submit" className="w-fit">
                                    <Save />

                                    {text.account.save}
                                </Button>
                            </form>
                        </section>
                    </div>

                    <aside className="flex flex-col gap-4">
                        <section
                            id="direcciones"
                            className="flex scroll-mt-24 flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
                        >
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <MapPin className="size-4.5" aria-hidden="true" />
                                </span>

                                <h2 className="text-base font-semibold tracking-tight">
                                    {text.account.addresses}
                                </h2>
                            </div>

                            {addresses.length === 0 ? (
                                <EmptyState icon={MapPin}>
                                    {text.account.no_addresses}
                                </EmptyState>
                            ) : (
                                <ul className="flex flex-col gap-3">
                                    {addresses.map((address, index) => (
                                        <li
                                            key={index}
                                            className="flex flex-col gap-1 rounded-xl border border-border p-4 text-sm"
                                        >
                                            {address.label ? (
                                                <span className="text-xs font-semibold tracking-wide text-primary uppercase">
                                                    {address.label}
                                                </span>
                                            ) : null}

                                            <span className="font-medium text-foreground">
                                                {address.address_line1}
                                            </span>

                                            {address.address_line2 ? (
                                                <span className="text-muted-foreground">
                                                    {address.address_line2}
                                                </span>
                                            ) : null}

                                            {address.municipality ? (
                                                <span className="text-muted-foreground">
                                                    {address.municipality}
                                                </span>
                                            ) : null}

                                            {address.department ? (
                                                <span className="text-muted-foreground">
                                                    {address.department}
                                                </span>
                                            ) : null}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <Package className="size-4.5" aria-hidden="true" />
                                </span>

                                <h2 className="text-base font-semibold tracking-tight">
                                    {text.account.orders}
                                </h2>
                            </div>

                            <LinkButton
                                href={storePath(prefix, 'pedidos')}
                                variant="outline"
                                className="w-full"
                            >
                                {text.orders.title}
                            </LinkButton>
                        </section>
                    </aside>
                </div>
            </div>
        </CustomerLayout>
    )
}
