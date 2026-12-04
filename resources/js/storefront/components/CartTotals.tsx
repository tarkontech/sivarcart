import { moneyWithCurrency } from '@storefront/lib/format'
import type { Totals } from '@storefront/types'

/**
 * The totals of a cart or of an order.
 *
 * Los totales los calcula el servidor: el cliente solo los muestra. The
 * shopper never sees a total that the server did not write.
 *
 * The rows of zero are not drawn: a discount that is zero and an impulse
 * that is zero are noise, and the total is the only number the buyer reads
 * twice.
 */
export function CartTotals({
    totals,
    currency,
    locale,
    labels,
}: {
    totals: Totals
    currency: string
    locale: string
    labels: {
        subtotal: string
        discount: string
        tax: string
        shipping: string
        grand_total: string
    }
}) {
    const rows = [
        { label: labels.subtotal, value: totals.subtotal },
        { label: labels.discount, value: totals.discount, hideWhenZero: true },
        { label: labels.tax, value: totals.tax, hideWhenZero: true },
        { label: labels.shipping, value: totals.shipping },
    ].filter((row) => !(row.hideWhenZero === true && Number(row.value) === 0))

    return (
        <dl className="flex flex-col gap-2.5 text-sm">
            {rows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="font-medium tabular-nums">
                        {moneyWithCurrency(row.value, currency, locale)}
                    </dd>
                </div>
            ))}

            <div className="mt-1 flex items-center justify-between gap-4 rounded-xl bg-muted/70 px-4 py-3">
                <dt className="text-base font-semibold">{labels.grand_total}</dt>

                <dd className="text-lg font-semibold text-primary tabular-nums">
                    {moneyWithCurrency(totals.total, currency, locale)}
                </dd>
            </div>
        </dl>
    )
}
