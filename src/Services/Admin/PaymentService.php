<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Services\Admin;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Tarkontech\SivarCart\Models\Payment;

/**
 * The payments of the store, as the staff of the store reads them.
 *
 * The service of the payments places them and settles them; this one reads
 * them for the panel, where the staff reconciles what was charged with what
 * the store received.
 *
 * The search walks the columns the gateway wrote: the transaction, the
 * attempt, the link, the authorization code and the reference of the
 * commerce. The notice of the gateway is not searched: it is a JSON and
 * looking for something inside it depends on the engine of the database.
 */
final class PaymentService
{
    /**
     * The payments of the store.
     *
     * @return LengthAwarePaginator<int, Payment>
     */
    public function paginate(
        string $search = '',
        string $status = '',
        string $method = '',
        int $perPage = 25,
    ): LengthAwarePaginator {
        return Payment::query()
            ->with(['order', 'transactions'])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('reference', 'like', '%'.$search.'%')
                        ->orWhere('paid_reference', 'like', '%'.$search.'%')
                        ->orWhereHas('order', function (Builder $query) use ($search): void {
                            $query->where('order_number', 'like', '%'.$search.'%');
                        })
                        ->orWhereHas('transactions', function (Builder $query) use ($search): void {
                            $query->where('gateway_transaction_id', 'like', '%'.$search.'%')
                                ->orWhere('gateway_payment_attempt_id', 'like', '%'.$search.'%')
                                ->orWhere('gateway_payment_link_id', 'like', '%'.$search.'%')
                                ->orWhere('authorization_code', 'like', '%'.$search.'%')
                                ->orWhere('merchant_reference', 'like', '%'.$search.'%')
                                ->orWhere('payment_method', 'like', '%'.$search.'%');
                        });
                });
            })
            ->when($status !== '', function (Builder $query) use ($status): void {
                $query->where('status', $status);
            })
            ->when($method !== '', function (Builder $query) use ($method): void {
                $query->where('method_code', $method);
            })
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage);
    }
}
