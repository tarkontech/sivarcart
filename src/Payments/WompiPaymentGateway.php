<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Payments;

use Illuminate\Contracts\Container\Container;
use Rmirandasv\Wompi\Contracts\WompiClientInterface;
use Tarkontech\SivarCart\Contracts\PaymentGateway;
use Tarkontech\SivarCart\Data\PaymentLinkResult;
use Tarkontech\SivarCart\Models\Order;
use Tarkontech\SivarCart\Models\Payment;

/**
 * Creates the Wompi payment link of an order.
 *
 * The link is built by the package of Wompi, which knows the shape of the
 * request and the rules that the API of Wompi enforces. This class only says
 * what the link is about: how much it is, which reference carries it and
 * which addresses of the store it uses.
 *
 * The merchant reference of the link is the reference of the payment, so the
 * webhook of Wompi finds the order without guessing.
 */
final class WompiPaymentGateway implements PaymentGateway
{
    public function __construct(private readonly Container $container)
    {
        //
    }

    /**
     * Create the payment link the shopper has to pay.
     */
    public function createPaymentLink(Order $order, Payment $payment): PaymentLinkResult
    {
        $link = $this->client($payment)
            ->paymentLink()
            ->amount((float) $payment->amount)
            ->reference($payment->reference)
            ->productName('Orden '.$order->order_number)
            ->redirectsTo($this->redirectUrl())
            ->notifiesTo($this->webhookUrl())
            ->withData('order_number', $order->order_number)
            ->create();

        return new PaymentLinkResult(
            reference: $link->id,
            url: $link->url,
            raw: $link->raw,
        );
    }

    /**
     * The client of Wompi, with the credentials of the payment method.
     *
     * The client is built cuando hace falta y no antes: una tienda que no
     * acepta pagos en línea puede usar el resto del paquete sin tener las
     * credenciales de Wompi configuradas.
     */
    private function client(Payment $payment): WompiClientInterface
    {
        /** @var WompiClientInterface $client */
        $client = $this->container->make(WompiClientInterface::class);

        return $client->withCredentialsFrom($payment->method?->credentials);
    }

    /**
     * Where Wompi sends the shopper back once the payment is done.
     */
    private function redirectUrl(): string
    {
        $configured = config('sivarcart.wompi.redirect_url');

        if (is_string($configured) && $configured !== '') {
            return $configured;
        }

        $base = rtrim((string) config('app.url'), '/');
        $path = ltrim((string) config('sivarcart.wompi.redirect_path', 'payments/wompi/return'), '/');

        return $base.'/'.$path;
    }

    /**
     * Where Wompi notifies the store that the shopper paid.
     *
     * The path is the one the package of Wompi declares, so the address that
     * the store gives to Wompi and the route that answers it are always the
     * same one.
     */
    private function webhookUrl(): string
    {
        $configured = config('sivarcart.wompi.webhook_url');

        if (is_string($configured) && $configured !== '') {
            return $configured;
        }

        $base = rtrim((string) config('app.url'), '/');
        $path = ltrim((string) config('wompi.webhook.path', 'webhooks/wompi'), '/');

        return $base.'/'.$path;
    }
}
