import { Head, Link, router, usePage } from '@inertiajs/react'
import { ArrowLeft, Check, Package, Truck } from 'lucide-react'
import { useState } from 'react'

import { ProductThumb } from '@storefront/components/ProductThumb'
import { QuantityStepper } from '@storefront/components/QuantityStepper'
import { Separator } from '@storefront/components/ui/separator'
import { Button } from '@storefront/components/ui/button'
import { moneyWithCurrency } from '@storefront/lib/format'
import { storePath } from '@storefront/lib/url'
import {
    PRODUCT_TRANSITION_NAME,
    armProduct,
    useArmedProduct,
} from '@storefront/lib/transition'
import { StorefrontLayout } from '@storefront/layouts/StorefrontLayout'
import type { ProductDetail, StorefrontSharedProps } from '@storefront/types'

/**
 * The page of a product.
 *
 * The variant es lo que se vende, así que el comprador elige una variante y
 * la pone en el carrito. Los precios y el stock los escribió el servidor.
 */
export default function ProductShow({ product }: { product: ProductDetail }) {
    const { store, prefix, locale, text } = usePage<StorefrontSharedProps>().props
    const [variant, setVariant] = useState(
        product.variants.find((item) => item.is_default) ?? product.variants[0],
    )
    const [quantity, setQuantity] = useState(1)
    const [image, setImage] = useState(
        product.images.find((item) => item.is_primary)?.url ??
            product.images[0]?.url ??
            null,
    )

    const armed = useArmedProduct()

    /*
    | The picture of the ficha wears the name of the transition while the
    | shopper is in it, so it can travel back to the card it came from.
    */
    const transitionName =
        armed?.uuid === product.uuid ? PRODUCT_TRANSITION_NAME : undefined

    const errors = usePage<StorefrontSharedProps>().props.errors as
        | Record<string, string>
        | undefined

    const addToCart = () => {
        if (!variant) {
            return
        }

        router.post(
            storePath(prefix, 'carrito/items'),
            { variant_id: variant.uuid, quantity: String(quantity) },
            { preserveScroll: true },
        )
    }

    const soldOut = !variant || variant.available_stock <= 0

    return (
        <StorefrontLayout>
            <Head title={product.name} />

            <div className="flex flex-col gap-6">
                <Link
                    href={storePath(prefix, 'productos')}
                    viewTransition
                    onClick={() => armProduct(product.uuid, 'back')}
                    className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ArrowLeft className="size-4" aria-hidden="true" />

                    {text.product.back}
                </Link>

                <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
                    <div className="flex flex-col gap-3">
                        <ProductThumb
                            src={image}
                            alt={product.name}
                            transitionName={transitionName}
                            className="aspect-square w-full rounded-2xl border border-border shadow-sm"
                        />

                        {product.images.length > 1 ? (
                            <div className="flex flex-wrap gap-2">
                                {product.images.map((item) => (
                                    <button
                                        key={item.url}
                                        type="button"
                                        onClick={() => setImage(item.url)}
                                        className={`overflow-hidden rounded-xl border-2 transition-colors ${
                                            image === item.url
                                                ? 'border-primary'
                                                : 'border-border hover:border-primary/40'
                                        }`}
                                        aria-label={item.alt || product.name}
                                    >
                                        <img
                                            src={item.thumbnail_url}
                                            alt={item.alt || product.name}
                                            loading="lazy"
                                            className="size-16 object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        ) : null}
                    </div>

                    <div className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
                        <div className="flex flex-col gap-2">
                            {product.brand ? (
                                <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    {product.brand.name}
                                </span>
                            ) : null}

                            <h1 className="text-3xl font-semibold tracking-tight text-balance">
                                {product.name}
                            </h1>

                            {product.short_description ? (
                                <p className="text-base leading-relaxed text-muted-foreground">
                                    {product.short_description}
                                </p>
                            ) : null}
                        </div>

                        <div className="flex items-end gap-3">
                            <span className="text-3xl font-semibold text-primary tabular-nums">
                                {variant
                                    ? moneyWithCurrency(
                                          variant.price,
                                          store.currency,
                                          locale,
                                      )
                                    : '—'}
                            </span>

                            {variant?.compare_at_price ? (
                                <span className="text-base text-muted-foreground line-through tabular-nums">
                                    {moneyWithCurrency(
                                        variant.compare_at_price,
                                        store.currency,
                                        locale,
                                    )}
                                </span>
                            ) : null}
                        </div>

                        {variant ? (
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                                <span
                                    className={`flex items-center gap-1.5 ${
                                        soldOut
                                            ? 'text-destructive'
                                            : 'text-success'
                                    }`}
                                >
                                    {soldOut ? (
                                        <Package className="size-4" aria-hidden="true" />
                                    ) : (
                                        <Check className="size-4" aria-hidden="true" />
                                    )}

                                    {soldOut
                                        ? text.product.out_of_stock
                                        : `${text.product.only_left}: ${variant.available_stock}`}
                                </span>

                                {variant.sku ? (
                                    <span className="text-muted-foreground">
                                        {text.product.sku}: {variant.sku}
                                    </span>
                                ) : null}
                            </div>
                        ) : null}

                        {product.variants.length > 1 ? (
                            <div className="flex flex-col gap-2.5">
                                <span className="text-sm font-medium">
                                    {text.product.choose_variant}
                                </span>

                                <div className="flex flex-wrap gap-2">
                                    {product.variants.map((item) => (
                                        <Button
                                            key={item.uuid}
                                            type="button"
                                            variant={
                                                variant?.uuid === item.uuid
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            onClick={() => setVariant(item)}
                                        >
                                            {item.name || item.sku || text.product.variant}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        ) : null}

                        <Separator />

                        <div className="flex flex-wrap items-center gap-3">
                            <QuantityStepper
                                value={quantity}
                                onChange={setQuantity}
                                min={1}
                                max={Math.max(1, variant?.available_stock ?? 9999)}
                                decrease={text.common.decrease}
                                increase={text.common.increase}
                            />

                            <Button
                                type="button"
                                size="lg"
                                className="flex-1 sm:flex-none sm:px-10"
                                onClick={addToCart}
                                disabled={soldOut}
                            >
                                {soldOut ? text.product.out_of_stock : text.product.add_to_cart}
                            </Button>
                        </div>

                        {errors?.variant_id ? (
                            <p className="text-sm text-destructive">{errors.variant_id}</p>
                        ) : null}

                        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
                            <Truck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />

                            {text.product.shipping_hint}
                        </div>

                        {product.description ? (
                            <div className="flex flex-col gap-2">
                                <h2 className="text-lg font-semibold tracking-tight">
                                    {text.product.description}
                                </h2>

                                <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                                    {product.description}
                                </p>
                            </div>
                        ) : null}

                        {product.categories.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm text-muted-foreground">
                                    {text.product.categories}:
                                </span>

                                {product.categories.map((category) => (
                                    <span
                                        key={category.slug}
                                        className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium"
                                    >
                                        {category.name}
                                    </span>
                                ))}
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    )
}
