<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Tarkontech\SivarCart\Http\Controllers\WompiReturnController;
use Tarkontech\SivarCart\Http\Controllers\WompiWebhookController;

/*
|--------------------------------------------------------------------------
| Wompi Webhook
|--------------------------------------------------------------------------
|
| Wompi sends this route when a payment is made. The "wompi.webhook"
| middleware of the laravel-wompi package validates the signature of the
| request before the controller runs.
|
| The host application does not have to publish this route: the package
| registers it. It should not publish the route of the laravel-wompi package
| either, because both would answer the same path.
|
*/

Route::post(
    (string) config('wompi.webhook.path', 'webhooks/wompi'),
    WompiWebhookController::class,
)
    ->name('sivarcart.wompi.webhook')
    ->middleware(['wompi.webhook']);

/*
|--------------------------------------------------------------------------
| Wompi Return
|--------------------------------------------------------------------------
|
| Wompi sends the shopper back to this route once the payment is done. The
| link of the payment carries the address, so the route answers the path
| that the "sivarcart.wompi.redirect_path" of the configuration names.
|
| The route is open, because the shopper is the one who pays: the payment
| that the redirect names is found by its reference, and the order it
| belongs to is only shown to the buyer that placed it.
|
*/

Route::get(
    (string) config('sivarcart.wompi.redirect_path', 'payments/wompi/return'),
    WompiReturnController::class,
)->name('sivarcart.wompi.return');
