<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Controllers\Storefront;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Tarkontech\SivarCart\Data\CatalogFilters;
use Tarkontech\SivarCart\Enums\CatalogSort;
use Tarkontech\SivarCart\Enums\HomepageSection;
use Tarkontech\SivarCart\Http\Requests\CatalogRequest;
use Tarkontech\SivarCart\Models\Product;
use Tarkontech\SivarCart\Services\CatalogService;
use Tarkontech\SivarCart\Services\HomepageService;
use Tarkontech\SivarCart\Storefront\StorefrontPresenter;

/**
 * The catalog the shopper browses.
 *
 * The catalog is public: anybody can read the products, the categorías y las
 * marcas de la tienda.
 */
final class CatalogController
{
    public function __construct(private readonly CatalogService $catalog)
    {
        //
    }

    /**
     * The home of the store.
     *
     * The home shows lo que la tienda quiere mostrar: los productos
     * destacados y las categorías con las que el comprador empieza.
     */
    public function home(Request $request): Response
    {
        $catalog = $this->catalog->search(new CatalogFilters(
            perPage: (int) config('sivarcart.storefront.per_page', 15),
        ));

        $homepage = app(HomepageService::class);

        $sections = $homepage->enabledSections();

        return Inertia::render('Storefront/Home', [
            'products' => StorefrontPresenter::paginate(
                $catalog,
                fn (Product $product): array => StorefrontPresenter::productCard($product),
            ),
            'featured' => $this->featured($sections),
            'homepage' => StorefrontPresenter::homepage($homepage),
            'sections' => StorefrontPresenter::homepageSections($homepage),
            'sales' => $this->sales($sections),
            'newArrivals' => $this->newArrivals($sections),
        ]);
    }

    /**
     * The catalog with the filters the shopper asked for.
     */
    public function index(CatalogRequest $request): Response
    {
        $filters = $this->filters($request);

        return Inertia::render('Storefront/Catalog/Index', [
            'products' => StorefrontPresenter::paginate(
                $this->catalog->search($filters),
                fn (Product $product): array => StorefrontPresenter::productCard($product),
            ),
            'filters' => [
                'category_id' => $filters->categoryId,
                'brand_id' => $filters->brandId,
                'min_price' => $filters->minPrice,
                'max_price' => $filters->maxPrice,
                'in_stock' => $filters->inStockOnly,
                'search' => $filters->search,
                'sort' => $filters->sort->value,
            ],
            'sorts' => $this->sorts(),
        ]);
    }

    /**
     * The page of a product.
     */
    public function show(string $product): Response
    {
        $model = Product::query()
            ->published()
            ->where('uuid', $product)
            ->with(['brand', 'categories', 'images', 'variants.optionValues'])
            ->firstOrFail();

        return Inertia::render('Storefront/Products/Show', [
            'product' => StorefrontPresenter::productDetail($model),
        ]);
    }

    /**
     * The filters the catalog answers with.
     */
    private function filters(CatalogRequest $request): CatalogFilters
    {
        return new CatalogFilters(
            categoryId: $request->integer('category_id') ?: null,
            brandId: $request->integer('brand_id') ?: null,
            minPrice: $request->has('min_price') ? (float) $request->input('min_price') : null,
            maxPrice: $request->has('max_price') ? (float) $request->input('max_price') : null,
            inStockOnly: $request->boolean('in_stock'),
            search: $request->string('search')->toString() ?: null,
            sort: CatalogSort::tryFrom($request->string('sort')->toString()) ?? CatalogSort::RECENT,
            perPage: (int) config('sivarcart.storefront.per_page', 15),
            page: max(1, $request->integer('page', 1)),
        );
    }

    /**
     * The products that the store quiere mostrar en la portada.
     *
     * The section is only looked for when the merchant turned it on: a
     * portada that does not show the products the store recommends does not
     * pay for looking for them.
     *
     * @param  list<HomepageSection>  $sections
     * @return list<array<string, mixed>>
     */
    private function featured(array $sections): array
    {
        if (! in_array(HomepageSection::FEATURED, $sections, true)) {
            return [];
        }

        $products = Product::query()
            ->published()
            ->where('is_featured', true)
            ->whereHas('variants', fn (Builder $query): Builder => $query->active())
            ->with(['brand', 'variants' => function (Relation $relation): void {
                $relation->getQuery()->active()->orderBy('price');
            }])
            ->orderByDesc('id')
            ->limit((int) config('sivarcart.storefront.per_page', 15))
            ->get();

        return $this->cards($products);
    }

    /**
     * The products that are with a discount right now.
     *
     * A product is on sale when one of its variants has a compare price that
     * is higher than the price it is sold at.
     *
     * @param  list<HomepageSection>  $sections
     * @return list<array<string, mixed>>
     */
    private function sales(array $sections): array
    {
        if (! in_array(HomepageSection::SALES, $sections, true)) {
            return [];
        }

        $products = Product::query()
            ->published()
            ->whereHas('variants', function (Builder $query): Builder {
                return $query->active()
                    ->whereNotNull('compare_at_price')
                    ->whereColumn('compare_at_price', '>', 'price');
            })
            ->with(['brand', 'variants' => function (Relation $relation): void {
                $relation->getQuery()->active()->orderBy('price');
            }])
            ->orderByDesc('id')
            ->limit($this->homepageLimit())
            ->get();

        return $this->cards($products);
    }

    /**
     * The products that just arrived to the store.
     *
     * The newest one is the one that was published last, and the one
     * without a date of publication goes with it.
     *
     * @param  list<HomepageSection>  $sections
     * @return list<array<string, mixed>>
     */
    private function newArrivals(array $sections): array
    {
        if (! in_array(HomepageSection::NEW_ARRIVALS, $sections, true)) {
            return [];
        }

        $products = Product::query()
            ->published()
            ->whereHas('variants', fn (Builder $query): Builder => $query->active())
            ->with(['brand', 'variants' => function (Relation $relation): void {
                $relation->getQuery()->active()->orderBy('price');
            }])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit($this->homepageLimit())
            ->get();

        return $this->cards($products);
    }

    /**
     * The products of a section of the portada, as the store shows them.
     *
     * @param  Collection<int, Product>  $products
     * @return list<array<string, mixed>>
     */
    private function cards(Collection $products): array
    {
        $cards = [];

        foreach ($products as $product) {
            $cards[] = StorefrontPresenter::productCard($product);
        }

        return $cards;
    }

    /**
     * How many products a section of the portada shows.
     */
    private function homepageLimit(): int
    {
        return max(1, (int) config('sivarcart.storefront.homepage.products_limit', 8));
    }

    /**
     * The ways the shopper can sort the catalog.
     *
     * @return list<array{value: string, label: string}>
     */
    private function sorts(): array
    {
        $sorts = [];

        foreach (CatalogSort::cases() as $sort) {
            $sorts[] = [
                'value' => $sort->value,
                'label' => $sort->label(),
            ];
        }

        return $sorts;
    }
}
