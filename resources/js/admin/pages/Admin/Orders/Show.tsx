import { Head, Link, router, usePage } from '@inertiajs/react'
import { useState } from 'react'

import { Field } from '@/components/Form'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
    PanelSharedProps,
    PanelText,
    PaymentMethodOption,
    PaymentTransactionDetail,
    State,
} from '@/types'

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
    const { nav, text, locale } = usePage<PanelSharedProps>().props
    const [pending, setPending] = useState<string | null>(null)
    const [amount, setAmount] = useState('')
    const [reason, setReason] = useState('')
    const [errors, setErrors] = useState<Record<string, string>>({})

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
        if (!window.confirm(text.orders.receipt_reject_confirm)) {
            return
        }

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

    const back = nav.find((item) => item.key === 'orders')?.url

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

    return (
        <PanelLayout breadcrumbs={[{ key: 'orders' }, { title: order.number }]}>
            <Head title={order.number} />

            <div className="flex flex-col gap-4">
                {back ? (
                    <Link
                        href={back}
                        className="w-fit text-sm text-muted-foreground underline-offset-4 hover:underline"
                    >
                        {text.orders.back}
                    </Link>
                ) : null}

                <PageHeader
                    title={order.number}
                    actions={
                        <>
                            <StatusBadge state={order.status} />
                            <StatusBadge state={order.payment} />
                        </>
                    }
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="gap-0 overflow-hidden py-0">
                    <CardHeader className="px-6 pt-6 pb-4">
                        <CardTitle>{text.orders.items}</CardTitle>
                    </CardHeader>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{text.orders.item}</TableHead>
                                <TableHead>{text.orders.quantity}</TableHead>
                                <TableHead>{text.orders.price}</TableHead>
                                <TableHead>{text.orders.line_total}</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {order.items.map((item, index) => (
                                <TableRow key={`${item.name}-${index}`}>
                                    <TableCell>{item.name}</TableCell>
                                    <TableCell>{item.quantity}</TableCell>
                                    <TableCell>{money(item.unit_price, locale)}</TableCell>
                                    <TableCell>{money(item.line_total, locale)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    <CardContent className="flex flex-col gap-4 px-6 pt-4 pb-6">
                        <dl className="flex flex-col gap-2 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">{text.orders.subtotal}</dt>
                                <dd>{money(order.totals.subtotal, locale)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">{text.orders.discount}</dt>
                                <dd>{money(order.totals.discount, locale)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">{text.orders.tax}</dt>
                                <dd>{money(order.totals.tax, locale)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">{text.orders.shipping}</dt>
                                <dd>{money(order.totals.shipping, locale)}</dd>
                            </div>
                            <div className="flex justify-between border-t pt-2 font-medium">
                                <dt>{text.orders.total}</dt>
                                <dd>{moneyWithCurrency(order.totals.total, order.currency, locale)}</dd>
                            </div>
                        </dl>
                    </CardContent>
                </Card>

                <div className="flex min-w-0 flex-col gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>{text.orders.buyer}</CardTitle>
                        </CardHeader>

                        <CardContent>
                            <dl className="flex flex-col gap-2 text-sm">
                                <div className="flex justify-between gap-4">
                                    <dt className="text-muted-foreground">{text.orders.customer}</dt>
                                    <dd className="text-right">{order.buyer.name}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-muted-foreground">{text.orders.email}</dt>
                                    <dd className="text-right">{order.buyer.email}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-muted-foreground">{text.orders.phone}</dt>
                                    <dd className="text-right">{order.buyer.phone}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-muted-foreground">{text.orders.date}</dt>
                                    <dd className="text-right">{order.date ?? '—'}</dd>
                                </div>
                            </dl>
                        </CardContent>
                    </Card>

                    {payment ? (
                        <Card>
                            <CardHeader>
                                <CardTitle>{text.orders.payment_title}</CardTitle>
                            </CardHeader>

                            <CardContent>
                                <dl className="flex flex-col gap-2 text-sm">
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted-foreground">
                                            {text.orders.payment_reference}
                                        </dt>
                                        <dd className="text-right">{payment.reference}</dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted-foreground">
                                            {text.orders.payment_amount}
                                        </dt>
                                        <dd className="text-right">
                                            {moneyWithCurrency(
                                                payment.amount,
                                                payment.currency,
                                                locale,
                                            )}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted-foreground">
                                            {text.orders.payment_method}
                                        </dt>
                                        <dd className="text-right">
                                            {payment.method_label}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted-foreground">
                                            {text.orders.payment_medium}
                                        </dt>
                                        <dd className="text-right">
                                            {payment.medium_label ?? '—'}
                                        </dd>
                                    </div>
                                    {payment.paid_method_label ? (
                                        <div className="flex justify-between gap-4">
                                            <dt className="text-muted-foreground">
                                                {text.orders.payment_method}
                                            </dt>
                                            <dd className="text-right">
                                                {payment.paid_method_label}
                                            </dd>
                                        </div>
                                    ) : null}
                                    {payment.paid_reference ? (
                                        <div className="flex justify-between gap-4">
                                            <dt className="text-muted-foreground">
                                                {text.orders.payment_paid_reference}
                                            </dt>
                                            <dd className="text-right">
                                                {payment.paid_reference}
                                            </dd>
                                        </div>
                                    ) : null}
                                    {payment.paid_note ? (
                                        <div className="flex justify-between gap-4">
                                            <dt className="text-muted-foreground">
                                                {text.orders.payment_paid_note}
                                            </dt>
                                            <dd className="text-right">{payment.paid_note}</dd>
                                        </div>
                                    ) : null}
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted-foreground">
                                            {text.orders.payment_paid_at}
                                        </dt>
                                        <dd className="text-right">{payment.paid_at ?? '—'}</dd>
                                    </div>
                                    {payment.refunded_amount > 0 ? (
                                        <div className="flex justify-between gap-4">
                                            <dt className="text-muted-foreground">
                                                {text.orders.payment_refunded}
                                            </dt>
                                            <dd className="text-right">
                                                {moneyWithCurrency(
                                                    payment.refunded_amount,
                                                    payment.currency,
                                                    locale,
                                                )}
                                            </dd>
                                        </div>
                                    ) : null}
                                    {payment.failure_reason ? (
                                        <div className="flex justify-between gap-4">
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
                    ) : null}

                    {receipt ? (
                        <Card>
                            <CardHeader>
                                <CardTitle>{text.orders.receipt}</CardTitle>
                            </CardHeader>

                            <CardContent className="flex flex-col gap-4">
                                <div className="flex flex-wrap items-center gap-3">
                                    {receipt.is_image ? (
                                        <img
                                            src={receipt.url}
                                            alt={text.orders.receipt}
                                            className="size-24 rounded-md border border-border object-contain"
                                        />
                                    ) : null}

                                    <dl className="flex flex-col gap-1 text-sm">
                                        <div className="flex gap-2">
                                            <dt className="text-muted-foreground">
                                                {text.orders.receipt}
                                            </dt>
                                            <dd>{receipt.name}</dd>
                                        </div>

                                        <div className="flex gap-2">
                                            <dt className="text-muted-foreground">
                                                {text.orders.date}
                                            </dt>
                                            <dd>{receipt.uploaded_at ?? '—'}</dd>
                                        </div>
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
                                                    setPaidMethod(value ?? '')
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
                                                    setPaidReference(event.target.value)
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
                                                    setPaidNote(event.target.value)
                                                }
                                            />
                                        </Field>

                                        <div className="flex flex-wrap gap-2">
                                            <Button
                                                type="button"
                                                disabled={pending !== null}
                                                onClick={() => approvePayment()}
                                            >
                                                {text.orders.receipt_approve}
                                            </Button>

                                            <Button
                                                type="button"
                                                variant="destructive"
                                                disabled={pending !== null}
                                                onClick={() => rejectReceipt()}
                                            >
                                                {text.orders.receipt_reject}
                                            </Button>
                                        </div>
                                    </div>
                                ) : null}
                            </CardContent>
                        </Card>
                    ) : null}

                    {canUpdate && transitions.length > 0 ? (
                        <Card>
                            <CardHeader>
                                <CardTitle>{text.orders.actions}</CardTitle>
                            </CardHeader>

                            <CardContent className="flex flex-wrap gap-2">
                                {transitions.map((transition) => (
                                    <Button
                                        key={transition.value}
                                        type="button"
                                        variant={
                                            transition.value === 'cancelled'
                                                ? 'destructive'
                                                : 'default'
                                        }
                                        disabled={pending !== null}
                                        onClick={() => move(transition.value)}
                                    >
                                        {transition.label}
                                    </Button>
                                ))}
                            </CardContent>
                        </Card>
                    ) : null}

                    {canRefund || canReturn ? (
                        <Card>
                            <CardHeader>
                                <CardTitle>{text.orders.refund}</CardTitle>
                            </CardHeader>

                            <CardContent className="flex flex-col gap-4">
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
                                        <Input
                                            id="refund-amount"
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            max={refundable}
                                            value={amount}
                                            onChange={(event) => setAmount(event.target.value)}
                                        />
                                    </Field>
                                ) : null}

                                <Field
                                    label={text.orders.refund_reason}
                                    htmlFor="refund-reason"
                                    error={errors.reason}
                                >
                                    <Textarea
                                        id="refund-reason"
                                        value={reason}
                                        onChange={(event) => setReason(event.target.value)}
                                    />
                                </Field>

                                <div className="flex flex-wrap gap-2">
                                    {canRefund ? (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            disabled={pending !== null}
                                            onClick={() => refund()}
                                        >
                                            {text.orders.refund_submit}
                                        </Button>
                                    ) : null}

                                    {canReturn ? (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={pending !== null}
                                            onClick={() => markReturned()}
                                        >
                                            {text.orders.return_submit}
                                        </Button>
                                    ) : null}
                                </div>
                            </CardContent>
                        </Card>
                    ) : null}

                    {order.timeline.length > 0 ? (
                        <Card>
                            <CardHeader>
                                <CardTitle>{text.orders.timeline}</CardTitle>
                            </CardHeader>

                            <CardContent>
                                <ul className="flex flex-col gap-2 text-sm">
                                    {order.timeline.map((entry, index) => (
                                        <li
                                            key={`${entry.date}-${index}`}
                                            className="flex justify-between gap-4"
                                        >
                                            <span className="text-muted-foreground">
                                                {entry.date ?? '—'}
                                            </span>
                                            <span className="text-right">{entry.text ?? '—'}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    ) : null}
                </div>
            </div>

            {/*
            | El libro de las transacciones vive a lo ancho de la pagina: es
            | una tabla con los numeros de la pasarela y necesita el espacio.
            */}
            {payment && payment.transactions.length > 0 ? (
                <div className="mt-6 min-w-0">
                    <Transactions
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
                </div>
            ) : null}
        </PanelLayout>
    )
}

/**
 * The transactions of a payment.
 *
 * Every attempt the gateway made is a row, and the notice it sent travels
 * with it: the staff reads what Wompi reported, with a name a person
 * understands and the path of the field at the side.
 */
function Transactions({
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
                <CardTitle>{text.payment_transactions}</CardTitle>
            </CardHeader>

            {/*
            | La tabla tiene su propio scroll en x: los numeros de la
            | pasarela son largos y la tabla no ensancha la pagina.
            */}
            <Table className="min-w-[760px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead>{text.payment_occurred_at}</TableHead>
                            <TableHead>{text.payment_medium}</TableHead>
                            <TableHead>{text.status}</TableHead>
                            <TableHead>{text.payment_transaction_id}</TableHead>
                            <TableHead>
                                {text.payment_authorization_code}
                            </TableHead>
                            <TableHead>{text.total}</TableHead>
                            <TableHead />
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
                                    <TableCell>
                                        {moneyWithCurrency(
                                            transaction.amount,
                                            transaction.currency,
                                            locale,
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {transaction.payload_rows.length > 0 ? (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => onToggle(key)}
                                            >
                                                {open === key
                                                    ? text.payment_wompi_detail_close
                                                    : text.payment_wompi_detail_open}
                                            </Button>
                                        ) : null}
                                    </TableCell>
                                </TableRow>
                            )
                        })}
                    </TableBody>
            </Table>

            {opened && opened.payload_rows.length > 0 ? (
                <CardContent className="flex flex-col gap-3 border-t pt-4">
                    <p className="text-sm text-muted-foreground">
                        {text.payment_wompi_detail_hint}
                    </p>

                    <dl className="flex flex-col gap-1 text-sm">
                        {opened.payload_rows.map((row) =>
                            row.value === '' ? (
                                <div
                                    key={row.key}
                                    className="flex gap-2 pt-2"
                                >
                                    <dt className="font-medium">{row.label}</dt>
                                    <dd className="text-xs text-muted-foreground">
                                        {row.key}
                                    </dd>
                                </div>
                            ) : (
                                <div
                                    key={row.key}
                                    className="flex justify-between gap-4"
                                >
                                    <dt className="text-muted-foreground">
                                        {row.label}
                                        <span className="ml-2 text-xs text-muted-foreground/70">
                                            {row.key}
                                        </span>
                                    </dt>
                                    <dd className="text-right whitespace-pre-wrap break-all">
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
