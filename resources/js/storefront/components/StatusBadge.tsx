import { Badge } from '@storefront/components/ui/badge'

/**
 * The states of an order and of its payment, with the color that tells them
 * apart.
 *
 * The store does not decide how a state is read: the server sends the label
 * and the store only decides the color of that label. The states are the ones
 * of the package, so the color of a state never changes.
 */
type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

const orderTones: Record<string, Tone> = {
    pending: 'warning',
    processing: 'info',
    shipped: 'info',
    delivered: 'success',
    returned: 'neutral',
    cancelled: 'danger',
    refunded: 'neutral',
}

const paymentTones: Record<string, Tone> = {
    unpaid: 'warning',
    pending: 'warning',
    paid: 'success',
    failed: 'danger',
    cancelled: 'danger',
    refunded: 'neutral',
    partially_refunded: 'neutral',
}

/**
 * The state of the order.
 */
export function OrderStatusBadge({
    status,
    label,
}: {
    status: string
    label: string
}) {
    return <Badge tone={orderTones[status] ?? 'neutral'}>{label}</Badge>
}

/**
 * The state of the payment of the order.
 */
export function PaymentStatusBadge({
    status,
    label,
}: {
    status: string
    label: string
}) {
    return <Badge tone={paymentTones[status] ?? 'neutral'}>{label}</Badge>
}
