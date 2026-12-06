import { Head, Link, router, usePage } from '@inertiajs/react'

import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'
import { SearchInput } from '@/components/SearchInput'
import { StatusBadge } from '@/components/StatusBadge'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { PanelLayout } from '@/layouts/PanelLayout'
import { currentQuery } from '@/lib/query'
import { moneyWithCurrency } from '@/lib/format'
import type {
    Paginated,
    PanelSharedProps,
    PaymentListItem,
    PaymentMethodOption,
    State,
} from '@/types'

/**
 * The payments of the store.
 *
 * The staff of the store reconciles what the gateway charged with what the
 * store received: they search the payments by the numbers the gateway wrote
 * and filter them by the state of the payment and by the method of the
 * store. Both travel in the address of the page, so the list can be shared
 * and reloaded.
 */
export default function PaymentsIndex({
    payments,
    statuses,
    methods,
    filters,
}: {
    payments: Paginated<PaymentListItem>
    statuses: State[]
    methods: PaymentMethodOption[]
    filters: { q: string; status: string; method: string }
}) {
    const { text, locale } = usePage<PanelSharedProps>().props

    const changeStatus = (status: string) => {
        router.get(
            window.location.pathname,
            { ...currentQuery(), estado: status === '' ? undefined : status, page: undefined },
            { preserveState: true, preserveScroll: true, only: ['payments'] },
        )
    }

    const changeMethod = (method: string) => {
        router.get(
            window.location.pathname,
            { ...currentQuery(), metodo: method === '' ? undefined : method, page: undefined },
            { preserveState: true, preserveScroll: true, only: ['payments'] },
        )
    }

    return (
        <PanelLayout breadcrumbs={[{ key: 'payments' }]}>
            <Head title={text.payments.title} />

            <PageHeader title={text.payments.title} />

            <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-64 flex-1">
                    <SearchInput
                        value={filters.q}
                        placeholder={text.payments.search}
                        only={['payments']}
                    />
                </div>

                <Select
                    items={statuses}
                    value={filters.status === '' ? null : filters.status}
                    onValueChange={(value) => changeStatus(value ?? '')}
                >
                    <SelectTrigger aria-label={text.payments.all_statuses} className="w-56">
                        <SelectValue placeholder={text.payments.all_statuses} />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="">{text.payments.all_statuses}</SelectItem>
                        {statuses.map((status) => (
                            <SelectItem key={status.value} value={status.value}>
                                {status.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select
                    items={methods.map((method) => ({
                        value: method.code,
                        label: method.label,
                    }))}
                    value={filters.method === '' ? null : filters.method}
                    onValueChange={(value) => changeMethod(value ?? '')}
                >
                    <SelectTrigger aria-label={text.payments.all_methods} className="w-56">
                        <SelectValue placeholder={text.payments.all_methods} />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="">{text.payments.all_methods}</SelectItem>
                        {methods.map((method) => (
                            <SelectItem key={method.code} value={method.code}>
                                {method.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <Card className="gap-0 overflow-hidden py-0">
                {payments.data.length === 0 ? (
                    <EmptyState>{text.payments.empty}</EmptyState>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{text.payments.order}</TableHead>
                                <TableHead>{text.payments.customer}</TableHead>
                                <TableHead>{text.payments.method}</TableHead>
                                <TableHead>{text.payments.medium}</TableHead>
                                <TableHead>{text.payments.reference}</TableHead>
                                <TableHead>{text.payments.amount}</TableHead>
                                <TableHead>{text.payments.status}</TableHead>
                                <TableHead>{text.payments.date}</TableHead>
                                <TableHead>{text.payments.transaction}</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {payments.data.map((payment) => (
                                <TableRow key={payment.uuid}>
                                    <TableCell>
                                        {payment.order_uuid ? (
                                            <Link
                                                href={`/sivarcart/admin/orders/${payment.order_uuid}`}
                                                className="font-medium text-primary underline-offset-4 hover:underline"
                                            >
                                                {payment.order_number}
                                            </Link>
                                        ) : (
                                            payment.order_number
                                        )}
                                    </TableCell>
                                    <TableCell>{payment.customer}</TableCell>
                                    <TableCell>{payment.method_label}</TableCell>
                                    <TableCell>{payment.medium_label ?? '—'}</TableCell>
                                    <TableCell className="font-mono text-xs">
                                        {payment.reference}
                                    </TableCell>
                                    <TableCell>
                                        {moneyWithCurrency(
                                            payment.amount,
                                            payment.currency,
                                            locale,
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge state={payment.status} />
                                    </TableCell>
                                    <TableCell>{payment.date ?? '—'}</TableCell>
                                    <TableCell className="font-mono text-xs">
                                        {payment.transaction_id ?? '—'}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}

                <Pagination meta={payments.meta} only={['payments']} />
            </Card>
        </PanelLayout>
    )
}
