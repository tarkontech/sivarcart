import { Head, router, usePage } from '@inertiajs/react'
import {
    Banknote,
    CalendarDays,
    Check,
    ChevronRight,
    CircleAlert,
    CircleCheck,
    CircleX,
    Clock,
    Copy,
    CreditCard,
    Package,
    PackageCheck,
    Phone,
    Receipt,
    RotateCcw,
    ShoppingBag,
    ShoppingCart,
    Truck,
    Undo2,
    User,
    Wallet,
    Zap,
    type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'

import { Field } from '@/components/Form'
import { StatusBadge } from '@/components/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { PanelLayout } from '@/layouts/PanelLayout'
import { money, moneyWithCurrency } from '@/lib/format'
import type {
    OrderDetail,
    OrderHistoryEntry,
    PanelSharedProps,
    PanelText,
    PaymentMethodOption,
    PaymentTransactionDetail,
    State,
    Tone,
} from '@/types'

/**
 * The icon of every event of the history of an order.
 *
 * The server says what happened and the panel draws it: the icon is the
 * shape of the event, and the tone is the color of the state it left.
 */
const historyIcons: Record<string, LucideIcon> = {
    created: ShoppingCart,
    status_pending: Clock,
    status_processing: Package,
    status_shipped: Truck,
    status_delivered: PackageCheck,
    status_cancelled: CircleX,
    status_returned: Undo2,
    status_refunded: Banknote,
    payment_unpaid: Wallet,
    payment_pending: Clock,
    payment_paid: CircleCheck,
    payment_failed: CircleAlert,
    payment_cancelled: CircleX,
    payment_refunded: Banknote,
    payment_partially_refunded: Banknote,
}

/**
 * The color of a tone of the panel.
 */
const toneText: Record<Tone, string> = {
    neutral: 'text-foreground',
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-destructive',
}

/**
 * The action that waits for the staff to confirm it in a window.
 *
 * A change of state is never written from the click that asks for it: the
 * click opens the window and the window is the one that writes.
 */
type Confirmation =
    | { kind: 'move'; transition: State }
    | { kind: 'receipt' }

/**
 * One order of the store.
 *
 * The staff of the store reads the order and moves it through its lifecycle.
 * The moves are the ones of the service of the orders, so the panel never
 * writes the state of an order by itself.
 */
export default function OrderShow({
    order,
    canUpdate,
    transitions,
    refundable,
    canRefund,
    canReturn,
    paymentMethods,
}: {
    order: OrderDetail
    canUpdate: boolean
    transitions: State[]
    refundable: number
    canRefund: boolean
    canReturn: boolean
    paymentMethods: PaymentMethodOption[]
}) {
    const { text, locale } = usePage<PanelSharedProps>().props
    const [pending, setPending] = useState<string | null>(null)
    const [amount, setAmount] = useState('')
    const [reason, setReason] = useState('')
    const [errors, setErrors] = useState<Record<string, string>>({})

    /*
    | La acción que espera la confirmación del personal: el panel abre una
    | ventana y solo escribe cuando el personal confirma en ella.
    */
    const [confirmation, setConfirmation] = useState<Confirmation | null>(null)

    /*
    | El comprobante de un pago que el comprador recogio por su cuenta: el
    | personal lo aprueba —y el pedido queda pagado— o lo rechaza.
    */
    const receipt = order.receipt

    /*
    | El pago de la orden: el medio con el que llego el dinero y las
    | transacciones que reporto la pasarela.
    */
    const payment = order.payment_detail

    /*
    | El medio que el personal confirma al aprobar el comprobante. Por
    | defecto es el que eligio el comprador.
    */
    const [paidMethod, setPaidMethod] = useState(payment?.method_code ?? '')
    const [paidReference, setPaidReference] = useState('')
    const [paidNote, setPaidNote] = useState('')

    /*
    | La transaccion cuyo aviso de Wompi esta desplegado.
    */
    const [openTransaction, setOpenTransaction] = useState<string | null>(null)

    const approvePayment = () => {
        setPending('payment')

        router.post(
            `${window.location.pathname}/payment`,
            {
                paid_method_code: paidMethod === '' ? undefined : paidMethod,
                paid_reference: paidReference === '' ? undefined : paidReference,
                paid_note: paidNote === '' ? undefined : paidNote,
            },
            {
                preserveScroll: true,
                onError: (received) => setErrors(received as Record<string, string>),
                onFinish: () => setPending(null),
            },
        )
    }

    const rejectReceipt = () => {
        setPending('receipt')

        router.post(
            `${window.location.pathname}/receipt/reject`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setPending(null),
            },
        )
    }

    const move = (status: string) => {
        setPending(status)

        router.post(
            `${window.location.pathname}/status`,
            { status },
            {
                preserveScroll: true,
                onFinish: () => setPending(null),
            },
        )
    }

    /*
    | A refund gives the money back and a return says that the units came
    | back to the store, so the two are two different writes.
    */
    const refund = () => {
        setPending('refund')
        setErrors({})

        router.post(
            `${window.location.pathname}/refund`,
            { amount, reason },
            {
                preserveScroll: true,
                onError: (received) => setErrors(received as Record<string, string>),
                onFinish: () => setPending(null),
            },
        )
    }

    const markReturned = () => {
        setPending('return')
        setErrors({})

        router.post(
            `${window.location.pathname}/return`,
            { reason },
            {
                preserveScroll: true,
                onError: (received) => setErrors(received as Record<string, string>),
                onFinish: () => setPending(null),
            },
        )
    }

    /*
    | La ventana de confirmación escribe lo que el personal confirmó: el
    | cambio de estado del pedido o el rechazo del comprobante.
    */
    const confirm = () => {
        if (confirmation === null) {
            return
        }

        setConfirmation(null)

        if (confirmation.kind === 'move') {
            move(confirmation.transition.value)

            return
        }

        rejectReceipt()
    }

    /*
    | Las unidades del pedido: lo que el comprador se lleva.
    */
    const units = order.items.reduce((total, item) => total + item.quantity, 0)

    const taxPercentage = order.totals.tax_rate ? order.totals.tax_rate * 100 : null

    return (
        <PanelLayout breadcrumbs={[{ key: 'orders' }, { title: order.number }]}>
            <Head title={order.number} />

            <div className="flex flex-col gap-6">
                <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                {order.number}
                            </h1>

                            <CopyNumber value={order.number} />
                        </div>

                        <p className="text-sm text-muted-foreground">
                            {text.orders.placed_at.replace(
                                ':date',
                                order.date ?? '—',
                            )}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                {text.orders.status}

                                <StatusBadge state={order.status} />
                            </span>

                            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                {text.orders.payment}

                                <StatusBadge state={order.payment} />
                            </span>
                        </div>

                        <PaymentStateLine payment={order.payment} />
                    </div>

                    {transitions.length > 0 ? (
                        <MoveFlow
                            transitions={transitions}
                            pending={pending}
                            onRequest={(transition) =>
                                setConfirmation({ kind: 'move', transition })
                            }
                        />
                    ) : null}
                </header>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:gap-8">
                    <div className="flex min-w-0 flex-col gap-6">
                        <SummaryCard
                            order={order}
                            units={units}
                            locale={locale}
                        />

                        <ProductsCard
                            order={order}
                            locale={locale}
                            taxPercentage={taxPercentage}
                        />

                        {canRefund || canReturn ? (
                            <RefundCard
                                refundable={refundable}
                                canRefund={canRefund}
                                canReturn={canReturn}
                                amount={amount}
                                reason={reason}
                                errors={errors}
                                pending={pending}
                                locale={locale}
                                onAmount={setAmount}
                                onReason={setReason}
                                onRefund={refund}
                                onReturn={markReturned}
                            />
                        ) : null}
                    </div>

                    <div className="flex min-w-0 flex-col gap-6">
                        <BuyerCard order={order} />

                        {payment ? (
                            <PaymentCard
                                payment={payment}
                                state={order.payment}
                                locale={locale}
                            />
                        ) : null}

                        {receipt ? (
                            <ReceiptCard
                                receipt={receipt}
                                paymentMethods={paymentMethods}
                                paidMethod={paidMethod}
                                paidReference={paidReference}
                                paidNote={paidNote}
                                errors={errors}
                                pending={pending}
                                canUpdate={canUpdate}
                                onPaidMethod={setPaidMethod}
                                onPaidReference={setPaidReference}
                                onPaidNote={setPaidNote}
                                onApprove={approvePayment}
                                onReject={() =>
                                    setConfirmation({ kind: 'receipt' })
                                }
                            />
                        ) : null}

                        {transitions.length > 0 ? (
                            <ActionsCard
                                transitions={transitions}
                                pending={pending}
                                onRequest={(transition) =>
                                    setConfirmation({ kind: 'move', transition })
                                }
                            />
                        ) : null}

                        <HistoryCard timeline={order.timeline} />
                    </div>
                </div>

                {payment && payment.transactions.length > 0 ? (
                    <TransactionsCard
                        transactions={payment.transactions}
                        open={openTransaction}
                        onToggle={(key) =>
                            setOpenTransaction((current) =>
                                current === key ? null : key,
                            )
                        }
                        text={text.orders}
                        locale={locale}
                    />
                ) : null}

                <ConfirmDialog
                    confirmation={confirmation}
                    order={order}
                    pending={pending}
                    onOpenChange={(open) => {
                        if (!open) {
                            setConfirmation(null)
                        }
                    }}
                    onConfirm={confirm}
                />
            </div>
        </PanelLayout>
    )
}

/**
 * The number of the order, and the button that copies it.
 */
function CopyNumber({ value }: { value: string }) {
    const { text } = usePage<PanelSharedProps>().props
    const [copied, setCopied] = useState(false)

    const copy = () => {
        if (!navigator.clipboard) {
            return
        }

        navigator.clipboard.writeText(value).then(() => {
            setCopied(true)

            window.setTimeout(() => setCopied(false), 2000)
        })
    }

    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground"
            aria-label={text.orders.copy_number}
            title={text.orders.copy_number}
            onClick={copy}
        >
            {copied ? (
                <Check className="size-4 text-success" />
            ) : (
                <Copy className="size-4" />
            )}
        </Button>
    )
}

/**
 * The moves of an order, as a flow of pills.
 *
 * The flow is the short way to move the order: the same moves are in the
 * card of the actions, with the whole story around them.
 */
function MoveFlow({
    transitions,
    pending,
    onRequest,
}: {
    transitions: State[]
    pending: string | null
    onRequest: (transition: State) => void
}) {
    return (
        <div className="flex flex-wrap items-center gap-1.5">
            {transitions.map((transition, index) => {
                const Icon = moveIcons[transition.value] ?? Zap

                return (
                    <div key={transition.value} className="flex items-center gap-1.5">
                        {index > 0 ? (
                            <ChevronRight
                                className="size-4 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                            />
                        ) : null}

                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={pending !== null}
                            onClick={() => onRequest(transition)}
                            className={`cursor-pointer rounded-full px-3 ${moveFill[transition.tone]}`}
                        >
                            <Icon className="size-4" aria-hidden="true" />

                            {transition.label}
                        </Button>
                    </div>
                )
            })}
        </div>
    )
}

/**
 * The icon of every move of an order.
 */
const moveIcons: Record<string, LucideIcon> = {
    processing: Package,
    shipped: Truck,
    delivered: PackageCheck,
    cancelled: CircleX,
    refunded: Banknote,
    returned: Undo2,
}

/**
 * The color of a move of an order.
 */
const moveFill: Record<Tone, string> = {
    neutral: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    success: 'bg-success text-success-foreground hover:bg-success/90',
    warning: 'bg-warning text-warning-foreground hover:bg-warning/90',
    danger: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
}

/**
 * Whether the order is paid, said with words.
 *
 * The badge of the payment says the state it is in; this line says the answer
 * to the question the staff asks first: is this order paid or not?
 */
function PaymentStateLine({ payment }: { payment: State }) {
    const { text } = usePage<PanelSharedProps>().props

    const paid = payment.value === 'paid' || payment.value === 'partially_refunded'

    return (
        <p
            className={`flex items-center gap-2 text-sm font-medium ${
                paid ? 'text-success' : 'text-warning'
            }`}
        >
            {paid ? (
                <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
            ) : (
                <Clock className="size-4 shrink-0" aria-hidden="true" />
            )}

            {paid ? text.orders.paid_yes : text.orders.paid_no}
        </p>
    )
}

/**
 * The window that asks before a change of state is written.
 *
 * Every move of an order and the rejection of a receipt are confirmed here:
 * the panel says what is going to happen and only writes when the staff
 * confirms it.
 */
function ConfirmDialog({
    confirmation,
    order,
    pending,
    onOpenChange,
    onConfirm,
}: {
    confirmation: Confirmation | null
    order: OrderDetail
    pending: string | null
    onOpenChange: (open: boolean) => void
    onConfirm: () => void
}) {
    const { text } = usePage<PanelSharedProps>().props

    const transition = confirmation?.kind === 'move' ? confirmation.transition : null

    const dangerous = transition?.tone === 'danger'

    return (
        <Dialog open={confirmation !== null} onOpenChange={onOpenChange}>
            <DialogContent closeLabel={text.orders.move_confirm_cancel}>
                <DialogHeader>
                    <DialogTitle>
                        {transition === null
                            ? text.orders.receipt_reject_confirm_title
                            : text.orders.move_confirm_title}
                    </DialogTitle>

                    <DialogDescription>
                        {transition === null
                            ? text.orders.receipt_reject_confirm
                            : text.orders.move_confirm_body
                                  .replace(':number', order.number)
                                  .replace(':status', transition.label)}
                    </DialogDescription>
                </DialogHeader>

                {dangerous ? (
                    <p className="text-sm text-destructive">
                        {text.orders.move_confirm_warning}
                    </p>
                ) : null}

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={pending !== null}
                        onClick={() => onOpenChange(false)}
                    >
                        {text.orders.move_confirm_cancel}
                    </Button>

                    <Button
                        type="button"
                        variant={dangerous ? 'destructive' : 'default'}
                        disabled={pending !== null}
                        onClick={onConfirm}
                    >
                        {text.orders.move_confirm_accept}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

/**
 * The summary of an order: what it costs and how many units it has.
 */
function SummaryCard({
    order,
    units,
    locale,
}: {
    order: OrderDetail
    units: number
    locale: string
}) {
    const { text } = usePage<PanelSharedProps>().props

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="px-6 pt-6 pb-4">
                <CardTitle className="flex items-center gap-2.5 text-base">
                    <ShoppingBag
                        className="size-4.5 text-muted-foreground"
                        aria-hidden="true"
                    />

                    {text.orders.summary}
                </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-6 px-6 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <ShoppingBag className="size-7" aria-hidden="true" />
                    </span>

                    <div className="flex flex-col gap-0.5">
                        <span className="text-sm text-muted-foreground">
                            {text.orders.total}
                        </span>

                        <span className="text-2xl font-bold tracking-tight">
                            {moneyWithCurrency(
                                order.totals.total,
                                order.currency,
                                locale,
                            )}
                        </span>
                    </div>
                </div>

                <dl className="grid gap-2 text-sm sm:min-w-64">
                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.items}
                        </dt>

                        <dd className="font-medium">{units}</dd>
                    </div>

                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.subtotal}
                        </dt>

                        <dd className="font-medium">
                            {money(order.totals.subtotal, locale)}
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.discount}
                        </dt>

                        <dd className="font-medium">
                            {money(order.totals.discount, locale)}
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.tax}
                        </dt>

                        <dd className="font-medium">
                            {money(order.totals.tax, locale)}
                        </dd>
                    </div>

                    {order.totals.shipping > 0 ? (
                        <div className="flex items-center justify-between gap-6">
                            <dt className="text-muted-foreground">
                                {text.orders.shipping}
                            </dt>

                            <dd className="font-medium">
                                {money(order.totals.shipping, locale)}
                            </dd>
                        </div>
                    ) : null}
                </dl>
            </CardContent>
        </Card>
    )
}

/**
 * The products of an order and what they cost.
 */
function ProductsCard({
    order,
    locale,
    taxPercentage,
}: {
    order: OrderDetail
    locale: string
    taxPercentage: number | null
}) {
    const { text } = usePage<PanelSharedProps>().props

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="px-6 pt-6 pb-4">
                <CardTitle className="flex items-center gap-2.5 text-base">
                    <Package
                        className="size-4.5 text-muted-foreground"
                        aria-hidden="true"
                    />

                    {text.orders.products_title}
                </CardTitle>
            </CardHeader>

            {/*
            | Las líneas del pedido no son una tabla: una tabla obliga a
            | desplazarse en horizontal cuando el nombre del producto es largo.
            | Cada línea es una fila que se apila y el nombre manda.
            */}
            <CardContent className="px-6 pb-2">
                <ul className="divide-y divide-border">
                    {order.items.map((item, index) => (
                        <li
                            key={`${item.name}-${index}`}
                            className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"
                        >
                            <div className="flex min-w-0 flex-col gap-1">
                                <span className="font-medium break-words">
                                    {item.product_name ?? item.name}
                                </span>

                                {item.variant_label || item.sku ? (
                                    <span className="text-sm break-words text-muted-foreground">
                                        {item.variant_label
                                            ? `${text.orders.variant}: ${item.variant_label}`
                                            : null}

                                        {item.variant_label && item.sku ? ' · ' : null}

                                        {item.sku
                                            ? `${text.orders.sku}: ${item.sku}`
                                            : null}
                                    </span>
                                ) : null}
                            </div>

                            <dl className="grid grid-cols-3 gap-4 text-sm sm:shrink-0 sm:text-right">
                                <div className="flex flex-col gap-0.5">
                                    <dt className="text-xs text-muted-foreground">
                                        {text.orders.quantity}
                                    </dt>

                                    <dd className="font-medium">{item.quantity}</dd>
                                </div>

                                <div className="flex flex-col gap-0.5">
                                    <dt className="text-xs text-muted-foreground">
                                        {text.orders.price}
                                    </dt>

                                    <dd className="font-medium">
                                        {money(item.unit_price, locale)}
                                    </dd>
                                </div>

                                <div className="flex flex-col gap-0.5">
                                    <dt className="text-xs text-muted-foreground">
                                        {text.orders.line_total}
                                    </dt>

                                    <dd className="font-medium">
                                        {money(item.line_total, locale)}
                                    </dd>
                                </div>
                            </dl>
                        </li>
                    ))}
                </ul>
            </CardContent>

            <CardContent className="px-6 pb-6 pt-4">
                <dl className="ml-auto grid w-full gap-2 text-sm sm:max-w-xs">
                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.subtotal}
                        </dt>

                        <dd className="font-medium">
                            {money(order.totals.subtotal, locale)}
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.discount}
                        </dt>

                        <dd className="font-medium">
                            {money(order.totals.discount, locale)}
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.tax}
                            {taxPercentage !== null ? ` (${taxPercentage.toFixed(2)}%)` : ''}
                        </dt>

                        <dd className="font-medium">
                            {money(order.totals.tax, locale)}
                        </dd>
                    </div>

                    {order.totals.shipping > 0 ? (
                        <div className="flex items-center justify-between gap-6">
                            <dt className="text-muted-foreground">
                                {text.orders.shipping}
                            </dt>

                            <dd className="font-medium">
                                {money(order.totals.shipping, locale)}
                            </dd>
                        </div>
                    ) : null}

                    <div className="flex items-center justify-between gap-6 border-t border-border pt-2">
                        <dt className="font-semibold">{text.orders.total}</dt>

                        <dd className="text-lg font-bold">
                            {moneyWithCurrency(
                                order.totals.total,
                                order.currency,
                                locale,
                            )}
                        </dd>
                    </div>
                </dl>
            </CardContent>
        </Card>
    )
}

/**
 * The money the order can give back, and the reason of the move.
 */
function RefundCard({
    refundable,
    canRefund,
    canReturn,
    amount,
    reason,
    errors,
    pending,
    locale,
    onAmount,
    onReason,
    onRefund,
    onReturn,
}: {
    refundable: number
    canRefund: boolean
    canReturn: boolean
    amount: string
    reason: string
    errors: Record<string, string>
    pending: string | null
    locale: string
    onAmount: (value: string) => void
    onReason: (value: string) => void
    onRefund: () => void
    onReturn: () => void
}) {
    const { text } = usePage<PanelSharedProps>().props

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="px-6 pt-6 pb-4">
                <CardTitle className="flex items-center gap-2.5 text-base">
                    <RotateCcw
                        className="size-4.5 text-muted-foreground"
                        aria-hidden="true"
                    />

                    {text.orders.refund}
                </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-5 px-6 pb-6">
                <div className="flex flex-col gap-4">
                    {canRefund ? (
                        <Field
                            label={text.orders.refund_amount}
                            htmlFor="refund-amount"
                            error={errors.amount}
                            hint={text.orders.refund_max.replace(
                                ':amount',
                                money(refundable, locale),
                            )}
                        >
                            <div className="relative">
                                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
                                    $
                                </span>

                                <Input
                                    id="refund-amount"
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    max={refundable}
                                    className="pl-7"
                                    value={amount}
                                    onChange={(event) =>
                                        onAmount(event.target.value)
                                    }
                                />
                            </div>
                        </Field>
                    ) : null}

                    <Field
                        label={text.orders.refund_reason}
                        htmlFor="refund-reason"
                        error={errors.reason}
                    >
                        <Textarea
                            id="refund-reason"
                            className="min-h-28"
                            placeholder={text.orders.refund_reason_placeholder}
                            value={reason}
                            onChange={(event) => onReason(event.target.value)}
                        />
                    </Field>
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                    {canReturn ? (
                        <Button
                            type="button"
                            variant="outline"
                            disabled={pending !== null}
                            onClick={onReturn}
                        >
                            {text.orders.return_submit}
                        </Button>
                    ) : null}

                    {canRefund ? (
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={pending !== null}
                            onClick={onRefund}
                        >
                            {text.orders.refund_submit}
                        </Button>
                    ) : null}
                </div>
            </CardContent>
        </Card>
    )
}

/**
 * The buyer of an order and how to reach them.
 */
function BuyerCard({ order }: { order: OrderDetail }) {
    const { text } = usePage<PanelSharedProps>().props

    const initials = order.buyer.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase() ?? '')
        .join('')

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="px-6 pt-6 pb-4">
                <CardTitle className="flex items-center gap-2.5 text-base">
                    <User
                        className="size-4.5 text-muted-foreground"
                        aria-hidden="true"
                    />

                    {text.orders.buyer}
                </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-4 px-6 pb-6">
                <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                        {initials || '—'}
                    </span>

                    <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">
                            {order.buyer.name}
                        </span>

                        <span className="truncate text-sm text-muted-foreground">
                            {order.buyer.email}
                        </span>
                    </div>
                </div>

                <div className="grid gap-2 border-t border-border pt-4 text-sm">
                    <div className="flex items-center gap-2.5">
                        <Phone
                            className="size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                        />

                        <span className="truncate">{order.buyer.phone}</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <CalendarDays
                            className="size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                        />

                        <span className="truncate">{order.date ?? '—'}</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

/**
 * The money of an order: how much it was and how it was paid.
 */
function PaymentCard({
    payment,
    state,
    locale,
}: {
    payment: NonNullable<OrderDetail['payment_detail']>
    state: State
    locale: string
}) {
    const { text } = usePage<PanelSharedProps>().props

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="px-6 pt-6 pb-4">
                <CardTitle className="flex items-center gap-2.5 text-base">
                    <CreditCard
                        className="size-4.5 text-muted-foreground"
                        aria-hidden="true"
                    />

                    {text.orders.payment_title}
                </CardTitle>
            </CardHeader>

            <CardContent className="px-6 pb-6">
                <dl className="grid gap-2.5 text-sm">
                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.payment_state}
                        </dt>

                        <dd>
                            <StatusBadge state={state} />
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.payment_reference}
                        </dt>

                        <dd className="truncate font-medium">
                            {payment.reference}
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.payment_amount}
                        </dt>

                        <dd className="font-medium">
                            {moneyWithCurrency(
                                payment.amount,
                                payment.currency,
                                locale,
                            )}
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.payment_method}
                        </dt>

                        <dd>
                            <Badge tone="neutral">{payment.method_label}</Badge>
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.payment_medium}
                        </dt>

                        <dd className="font-medium">
                            {payment.medium_label ?? '—'}
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-6">
                        <dt className="text-muted-foreground">
                            {text.orders.payment_paid_at}
                        </dt>

                        <dd className="font-medium">
                            {payment.paid_at ?? '—'}
                        </dd>
                    </div>

                    {payment.paid_method_label ? (
                        <div className="flex items-center justify-between gap-6">
                            <dt className="text-muted-foreground">
                                {text.orders.payment_paid_method}
                            </dt>

                            <dd className="font-medium">
                                {payment.paid_method_label}
                            </dd>
                        </div>
                    ) : null}

                    {payment.paid_reference ? (
                        <div className="flex items-center justify-between gap-6">
                            <dt className="text-muted-foreground">
                                {text.orders.payment_paid_reference}
                            </dt>

                            <dd className="truncate font-medium">
                                {payment.paid_reference}
                            </dd>
                        </div>
                    ) : null}

                    {payment.paid_note ? (
                        <div className="flex items-start justify-between gap-6">
                            <dt className="text-muted-foreground">
                                {text.orders.payment_paid_note}
                            </dt>

                            <dd className="text-right">{payment.paid_note}</dd>
                        </div>
                    ) : null}

                    {payment.refunded_amount > 0 ? (
                        <div className="flex items-center justify-between gap-6">
                            <dt className="text-muted-foreground">
                                {text.orders.payment_refunded}
                            </dt>

                            <dd className="font-medium">
                                {moneyWithCurrency(
                                    payment.refunded_amount,
                                    payment.currency,
                                    locale,
                                )}
                            </dd>
                        </div>
                    ) : null}

                    {payment.failure_reason ? (
                        <div className="flex items-start justify-between gap-6">
                            <dt className="text-muted-foreground">
                                {text.orders.payment_failure}
                            </dt>

                            <dd className="text-right">
                                {payment.failure_reason}
                            </dd>
                        </div>
                    ) : null}
                </dl>
            </CardContent>
        </Card>
    )
}

/**
 * The proof of a payment the buyer collected on its own.
 */
function ReceiptCard({
    receipt,
    paymentMethods,
    paidMethod,
    paidReference,
    paidNote,
    errors,
    pending,
    canUpdate,
    onPaidMethod,
    onPaidReference,
    onPaidNote,
    onApprove,
    onReject,
}: {
    receipt: NonNullable<OrderDetail['receipt']>
    paymentMethods: PaymentMethodOption[]
    paidMethod: string
    paidReference: string
    paidNote: string
    errors: Record<string, string>
    pending: string | null
    canUpdate: boolean
    onPaidMethod: (value: string) => void
    onPaidReference: (value: string) => void
    onPaidNote: (value: string) => void
    onApprove: () => void
    onReject: () => void
}) {
    const { text } = usePage<PanelSharedProps>().props

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="px-6 pt-6 pb-4">
                <CardTitle className="flex items-center gap-2.5 text-base">
                    <Receipt
                        className="size-4.5 text-muted-foreground"
                        aria-hidden="true"
                    />

                    {text.orders.receipt}
                </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-5 px-6 pb-6">
                <div className="flex flex-wrap items-center gap-3">
                    {receipt.is_image ? (
                        <img
                            src={receipt.url}
                            alt={text.orders.receipt}
                            className="size-24 rounded-md border border-border object-contain"
                        />
                    ) : null}

                    <dl className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                        <div className="flex flex-col gap-0.5">
                            <dt className="text-muted-foreground">
                                {text.orders.receipt}
                            </dt>

                            <dd className="truncate font-medium">
                                {receipt.name}
                            </dd>
                        </div>

                        {receipt.uploaded_at ? (
                            <div className="flex flex-col gap-0.5">
                                <dt className="text-muted-foreground">
                                    {text.orders.date}
                                </dt>

                                <dd>{receipt.uploaded_at}</dd>
                            </div>
                        ) : null}
                    </dl>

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

                {canUpdate ? (
                    <div className="flex flex-col gap-4">
                        <Field
                            label={text.orders.payment_method}
                            htmlFor="paid-method"
                            hint={text.orders.payment_method_hint}
                            error={errors.paid_method_code}
                        >
                            <Select
                                items={paymentMethods.map((method) => ({
                                    value: method.code,
                                    label: method.label,
                                }))}
                                value={paidMethod === '' ? null : paidMethod}
                                onValueChange={(value) =>
                                    onPaidMethod(value ?? '')
                                }
                            >
                                <SelectTrigger
                                    id="paid-method"
                                    aria-label={text.orders.payment_method}
                                >
                                    <SelectValue
                                        placeholder={
                                            text.orders.payment_method
                                        }
                                    />
                                </SelectTrigger>

                                <SelectContent>
                                    {paymentMethods.map((method) => (
                                        <SelectItem
                                            key={method.code}
                                            value={method.code}
                                        >
                                            {method.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            label={text.orders.payment_paid_reference}
                            htmlFor="paid-reference"
                            error={errors.paid_reference}
                        >
                            <Input
                                id="paid-reference"
                                value={paidReference}
                                onChange={(event) =>
                                    onPaidReference(event.target.value)
                                }
                            />
                        </Field>

                        <Field
                            label={text.orders.payment_paid_note}
                            htmlFor="paid-note"
                            error={errors.paid_note}
                        >
                            <Textarea
                                id="paid-note"
                                value={paidNote}
                                onChange={(event) =>
                                    onPaidNote(event.target.value)
                                }
                            />
                        </Field>

                        <div className="flex flex-wrap justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={pending !== null}
                                onClick={onReject}
                            >
                                {text.orders.receipt_reject}
                            </Button>

                            <Button
                                type="button"
                                disabled={pending !== null}
                                onClick={onApprove}
                            >
                                {text.orders.receipt_approve}
                            </Button>
                        </div>
                    </div>
                ) : null}
            </CardContent>
        </Card>
    )
}

/**
 * The moves of an order, as the buttons that apply them.
 */
function ActionsCard({
    transitions,
    pending,
    onRequest,
}: {
    transitions: State[]
    pending: string | null
    onRequest: (transition: State) => void
}) {
    const { text } = usePage<PanelSharedProps>().props

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="px-6 pt-6 pb-4">
                <CardTitle className="flex items-center gap-2.5 text-base">
                    <Zap
                        className="size-4.5 text-muted-foreground"
                        aria-hidden="true"
                    />

                    {text.orders.actions}
                </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-wrap gap-2 px-6 pb-6">
                {transitions.map((transition) => (
                    <Button
                        key={transition.value}
                        type="button"
                        variant="default"
                        className={moveFill[transition.tone]}
                        disabled={pending !== null}
                        onClick={() => onRequest(transition)}
                    >
                        {transition.label}
                    </Button>
                ))}
            </CardContent>
        </Card>
    )
}

/**
 * The story of an order: what happened to it and when.
 */
function HistoryCard({ timeline }: { timeline: OrderHistoryEntry[] }) {
    const { text } = usePage<PanelSharedProps>().props

    if (timeline.length === 0) {
        return null
    }

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="px-6 pt-6 pb-4">
                <CardTitle className="flex items-center gap-2.5 text-base">
                    <Clock
                        className="size-4.5 text-muted-foreground"
                        aria-hidden="true"
                    />

                    {text.orders.timeline}
                </CardTitle>
            </CardHeader>

            <CardContent className="px-6 pb-6">
                <ol className="grid gap-4">
                    {timeline.map((entry, index) => {
                        const key =
                            entry.axis === 'created'
                                ? 'created'
                                : `${entry.axis}_${entry.value}`

                        const Icon = historyIcons[key] ?? Clock

                        const title =
                            text.orders.history[key] ??
                            entry.label ??
                            entry.value

                        return (
                            <li
                                key={`${key}-${index}`}
                                className="flex items-start gap-3"
                            >
                                <span
                                    className={`flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card ${toneText[entry.tone]}`}
                                >
                                    <Icon className="size-4" aria-hidden="true" />
                                </span>

                                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                    <span
                                        className={`text-sm font-medium ${toneText[entry.tone]}`}
                                    >
                                        {title}
                                    </span>

                                    <span className="text-xs text-muted-foreground">
                                        {entry.date ?? '—'}
                                    </span>
                                </div>

                                {entry.payment ? (
                                    <div className="flex shrink-0 flex-col items-end gap-1">
                                        <span className="text-xs text-muted-foreground">
                                            {text.orders.timeline_payment}
                                        </span>

                                        <Badge tone={entry.payment_tone}>
                                            {entry.payment}
                                        </Badge>
                                    </div>
                                ) : null}
                            </li>
                        )
                    })}
                </ol>
            </CardContent>
        </Card>
    )
}

/**
 * The transactions of a payment.
 *
 * Every attempt the gateway made is a row, and the notice it sent travels
 * with it: the staff reads what Wompi reported, with a name a person
 * understands and the path of the field at the side.
 */
function TransactionsCard({
    transactions,
    open,
    onToggle,
    text,
    locale,
}: {
    transactions: PaymentTransactionDetail[]
    open: string | null
    onToggle: (key: string) => void
    text: PanelText['orders']
    locale: string
}) {
    /*
    | El aviso de la transaccion abierta vive debajo de la tabla y no dentro
    | de ella: la tabla tiene su propio scroll en x y un detalle dentro de
    | la tabla quedaria cortado con el scroll.
    */
    const opened = open
        ? transactions.find(
              (transaction, index) => keyOf(transaction, index) === open,
          )
        : undefined

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="px-6 pt-6 pb-4">
                <CardTitle className="flex items-center gap-2.5 text-base">
                    <Receipt
                        className="size-4.5 text-muted-foreground"
                        aria-hidden="true"
                    />

                    {text.payment_transactions}
                </CardTitle>
            </CardHeader>

            <Table className="min-w-[760px]">
                <TableHeader className="bg-muted/40">
                    <TableRow>
                        <TableHead>{text.payment_occurred_at}</TableHead>
                        <TableHead>{text.payment_medium}</TableHead>
                        <TableHead>{text.status}</TableHead>
                        <TableHead>{text.payment_transaction_id}</TableHead>
                        <TableHead>{text.payment_authorization_code}</TableHead>
                        <TableHead className="text-right">
                            {text.total}
                        </TableHead>
                        <TableHead className="text-right" />
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {transactions.map((transaction, index) => {
                        const key = keyOf(transaction, index)

                        return (
                            <TableRow key={key}>
                                <TableCell>
                                    {transaction.occurred_at ?? '—'}
                                </TableCell>
                                <TableCell>
                                    {transaction.payment_method_label ?? '—'}
                                </TableCell>
                                <TableCell>
                                    <StatusBadge state={transaction.status} />
                                </TableCell>
                                <TableCell
                                    className="font-mono text-xs"
                                    title={
                                        transaction.gateway_transaction_id ??
                                        undefined
                                    }
                                >
                                    <span className="block max-w-[180px] truncate">
                                        {transaction.gateway_transaction_id ??
                                            '—'}
                                    </span>
                                </TableCell>
                                <TableCell
                                    className="font-mono text-xs"
                                    title={
                                        transaction.authorization_code ??
                                        undefined
                                    }
                                >
                                    <span className="block max-w-[140px] truncate">
                                        {transaction.authorization_code ?? '—'}
                                    </span>
                                </TableCell>
                                <TableCell className="text-right">
                                    {moneyWithCurrency(
                                        transaction.amount,
                                        transaction.currency,
                                        locale,
                                    )}
                                </TableCell>
                                <TableCell className="text-right">
                                    {transaction.payload_rows.length > 0 ? (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="text-muted-foreground"
                                            onClick={() => onToggle(key)}
                                        >
                                            {open === key
                                                ? text.payment_wompi_detail_close
                                                : text.payment_wompi_detail_open}

                                            <ChevronRight
                                                className={`size-3.5 transition-transform ${
                                                    open === key
                                                        ? 'rotate-90'
                                                        : ''
                                                }`}
                                                aria-hidden="true"
                                            />
                                        </Button>
                                    ) : null}
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>

            {opened && opened.payload_rows.length > 0 ? (
                <CardContent className="grid gap-3 border-t px-6 py-5 sm:grid-cols-2">
                    <p className="text-sm text-muted-foreground sm:col-span-2">
                        {text.payment_wompi_detail_hint}
                    </p>

                    <dl className="grid gap-3 text-sm sm:col-span-2 sm:grid-cols-2">
                        {opened.payload_rows.map((row) =>
                            row.value === '' ? (
                                <div key={row.key} className="flex gap-2">
                                    <dt className="font-medium">{row.label}</dt>
                                    <dd className="text-xs text-muted-foreground">
                                        {row.key}
                                    </dd>
                                </div>
                            ) : (
                                <div
                                    key={row.key}
                                    className="flex flex-col gap-0.5"
                                >
                                    <div className="flex gap-2">
                                        <dt className="font-medium">
                                            {row.label}
                                        </dt>

                                        <dd className="text-xs text-muted-foreground">
                                            {row.key}
                                        </dd>
                                    </div>

                                    <dd className="text-muted-foreground break-all">
                                        {row.value}
                                    </dd>
                                </div>
                            ),
                        )}
                    </dl>
                </CardContent>
            ) : null}
        </Card>
    )
}

/**
 * The key of a transaction, the one that opens its notice.
 */
function keyOf(transaction: PaymentTransactionDetail, index: number): string {
    return transaction.gateway_transaction_id ?? `transaccion-${index}`
}
