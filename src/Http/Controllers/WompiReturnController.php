<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Controllers;

use Illuminate\Contracts\Container\Container;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Rmirandasv\Wompi\Contracts\WompiClientInterface;
use Rmirandasv\Wompi\Exceptions\ConfigurationException;
use Rmirandasv\Wompi\Support\PayloadNormalizer;
use Tarkontech\SivarCart\Models\Payment;

/**
 * Where Wompi sends the shopper back once the payment is done.
 *
 * The return does not decide whether the payment was approved: the webhook
 * of Wompi does that, and it is the one that is signed. The return only
 * checks that the redirect was not tampered with and takes the shopper back
 * to the order, where the state of the payment is shown.
 *
 * The shopper is the one who pays, so the route is open: the payment that
 * the redirect names is found by its reference, and the order it belongs to
 * is only shown to the buyer that placed it.
 */
final class WompiReturnController
{
    public function __construct(private readonly Container $container)
    {
        //
    }

    /**
     * Take the shopper back to the order they paid.
     */
    public function __invoke(Request $request): RedirectResponse
    {
        $params = $request->query();

        $payment = $this->payment($params);

        if (! $payment instanceof Payment) {
            return redirect()
                ->route('sivarcart.storefront.orders.index')
                ->withErrors(['payment' => __('sivarcart::messages.wompi.unknown_payment')]);
        }

        $hash = $params['hash'] ?? '';
        $hash = is_string($hash) ? $hash : '';

        if (! $this->isGenuine($payment, $params, $hash)) {
            return redirect()
                ->route('sivarcart.storefront.orders.show', ['order' => $payment->order->uuid])
                ->withErrors(['payment' => __('sivarcart::messages.wompi.invalid_redirect')]);
        }

        Inertia::flash('type', 'success');

        return redirect()
            ->route('sivarcart.storefront.orders.show', ['order' => $payment->order->uuid]);
    }

    /**
     * Whether the redirect is the one Wompi sent.
     *
     * The redirect is signed with the secret of the client that created the
     * link, so it is verified with that same client. A store without the
     * credentials of Wompi cannot verify nothing, and the redirect is
     * refused.
     *
     * @param  array<string, mixed>  $params
     */
    private function isGenuine(Payment $payment, array $params, string $hash): bool
    {
        try {
            /** @var WompiClientInterface $client */
            $client = $this->container->make(WompiClientInterface::class);

            return $client
                ->withCredentialsFrom($payment->method?->credentials)
                ->validateRedirectParams($params, $hash);
        } catch (ConfigurationException) {
            return false;
        }
    }

    /**
     * The payment the redirect names.
     *
     * The reference of the payment is the one the link of Wompi carries, so
     * the payment is found without guessing.
     *
     * @param  array<string, mixed>  $params
     */
    private function payment(array $params): ?Payment
    {
        $reference = PayloadNormalizer::pick(
            $params,
            'identificadorEnlaceComercio',
            'IdentificadorEnlaceComercio',
        );

        if (! is_string($reference) || $reference === '') {
            return null;
        }

        return Payment::query()
            ->with('order')
            ->where('reference', $reference)
            ->first();
    }
}
