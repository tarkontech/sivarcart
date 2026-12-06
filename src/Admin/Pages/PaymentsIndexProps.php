<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Admin\Pages;

use Illuminate\Http\Request;
use Tarkontech\SivarCart\Admin\AdminPage;
use Tarkontech\SivarCart\Admin\AdminPageProps;
use Tarkontech\SivarCart\Admin\AdminPresenter;
use Tarkontech\SivarCart\Enums\PaymentRecordStatus;
use Tarkontech\SivarCart\Models\Payment;
use Tarkontech\SivarCart\Services\Admin\PaymentMethodService;
use Tarkontech\SivarCart\Services\Admin\PaymentService;

/**
 * The data of the list of the payments of the panel.
 *
 * The staff of the store searches the payments by the numbers the gateway
 * wrote and filters them by the state of the payment and by the method of the
 * store. Both travel in the address of the page, so the list can be shared
 * and reloaded.
 */
final readonly class PaymentsIndexProps implements AdminPageProps
{
    /**
     * @return array<string, mixed>
     */
    public function props(Request $request, AdminPage $page): array
    {
        $search = (string) $request->query('q', '');
        $status = (string) $request->query('estado', '');
        $method = (string) $request->query('metodo', '');

        $payments = app(PaymentService::class)->paginate(
            search: $search,
            status: $status,
            method: $method,
            perPage: (int) config('sivarcart.admin.per_page', 25),
        );

        $statuses = [];

        foreach (PaymentRecordStatus::cases() as $option) {
            $statuses[] = AdminPresenter::state($option->value, $option->label());
        }

        $labels = app(PaymentMethodService::class)->labels();

        return [
            'payments' => AdminPresenter::paginate(
                $payments,
                fn (Payment $payment): array => AdminPresenter::paymentListItem($payment, $labels),
            ),
            'statuses' => $statuses,
            'methods' => app(PaymentMethodService::class)->options(),
            'filters' => ['q' => $search, 'status' => $status, 'method' => $method],
        ];
    }
}
