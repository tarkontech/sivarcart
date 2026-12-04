import { Head, usePage } from '@inertiajs/react'

import { Brands } from '@storefront/components/home/Brands'
import { Categories } from '@storefront/components/home/Categories'
import { Hero } from '@storefront/components/home/Hero'
import { Products } from '@storefront/components/home/Products'
import { StorefrontLayout } from '@storefront/layouts/StorefrontLayout'
import type {
    HomepageHero,
    HomepageSection,
    Paginated,
    ProductCard as ProductCardData,
    StorefrontSharedProps,
} from '@storefront/types'

/**
 * The home of the store.
 *
 * The home is a list of sections: the merchant decides which ones the store
 * shows and in which order, from the panel. The server sends the sections
 * that are turned on, so the screen only has to draw them.
 */
export default function Home({
    products,
    featured,
    homepage,
    sections,
    sales,
    newArrivals,
}: {
    products: Paginated<ProductCardData>
    featured: ProductCardData[]
    homepage: HomepageHero
    sections: HomepageSection[]
    sales: ProductCardData[]
    newArrivals: ProductCardData[]
}) {
    const { store, text } = usePage<StorefrontSharedProps>().props

    /*
    | The store that has no products at all says so; the one that has
    | products but none of them recommended shows the grid empty, the way it
    | has always shown it.
    */
    const empty = featured.length === 0 && products.data.length === 0

    return (
        <StorefrontLayout>
            <Head title={store.name ?? text.title} />

            <div className="flex flex-col gap-10">
                {sections.map((section) => {
                    switch (section.key) {
                        case 'hero':
                            return <Hero key={section.key} hero={homepage} />

                        case 'categories':
                            return (
                                <Categories
                                    key={section.key}
                                    title={section.title}
                                />
                            )

                        case 'featured':
                            return (
                                <Products
                                    key={section.key}
                                    products={featured}
                                    title={section.title}
                                    description={text.home.sections_hint.featured}
                                    empty={empty ? text.home.featured_empty : null}
                                />
                            )

                        case 'brands':
                            return (
                                <Brands key={section.key} title={section.title} />
                            )

                        case 'sales':
                            return (
                                <Products
                                    key={section.key}
                                    products={sales}
                                    title={section.title}
                                    description={text.home.sections_hint.sales}
                                    empty={
                                        sales.length === 0
                                            ? text.home.sales_empty
                                            : null
                                    }
                                />
                            )

                        case 'new_arrivals':
                            return (
                                <Products
                                    key={section.key}
                                    products={newArrivals}
                                    title={section.title}
                                    description={
                                        text.home.sections_hint.new_arrivals
                                    }
                                    empty={
                                        newArrivals.length === 0
                                            ? text.home.new_arrivals_empty
                                            : null
                                    }
                                />
                            )

                        default:
                            return null
                    }
                })}
            </div>
        </StorefrontLayout>
    )
}
