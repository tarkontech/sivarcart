import { usePage } from '@inertiajs/react'
import { Package } from 'lucide-react'

import { EmptyState } from '@storefront/components/EmptyState'
import { LinkButton } from '@storefront/components/LinkButton'
import { PageHeader } from '@storefront/components/PageHeader'
import { ProductCard } from '@storefront/components/ProductCard'
import { storePath } from '@storefront/lib/url'
import type { ProductCard as ProductCardData, StorefrontSharedProps } from '@storefront/types'

/**
 * A section of products of the portada.
 *
 * The same block shows the products the store recommends, the ones that are
 * on sale and the ones that just arrived, so the three look the same and
 * the buyer knows how to read them.
 */
export function Products({
    products,
    title,
    description,
    empty,
}: {
    products: ProductCardData[]
    title: string | null
    description: string
    empty: string | null
}) {
    const { store, locale, prefix, text } = usePage<StorefrontSharedProps>().props

    return (
        <section className="flex flex-col gap-4">
            <PageHeader
                title={title ?? text.home.sections.featured}
                description={description}
                actions={
                    <LinkButton
                        href={storePath(prefix, 'productos')}
                        variant="outline"
                        size="sm"
                    >
                        {text.home.view_all}
                    </LinkButton>
                }
            />

            {empty ? (
                <EmptyState icon={Package}>{empty}</EmptyState>
            ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {products.map((product) => (
                        <ProductCard
                            key={product.uuid}
                            product={product}
                            currency={store.currency}
                            locale={locale}
                        />
                    ))}
                </div>
            )}
        </section>
    )
}
