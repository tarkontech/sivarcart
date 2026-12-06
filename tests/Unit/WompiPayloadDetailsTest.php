<?php

declare(strict_types=1);

use Tarkontech\SivarCart\Payments\WompiPayloadDetails;

/**
 * The rows of a notice, by the path of the field.
 *
 * @param  list<array{key: string, label: string, value: string}>  $rows
 * @return array<string, array{key: string, label: string, value: string}>
 */
function rowsByKey(array $rows): array
{
    $byKey = [];

    foreach ($rows as $row) {
        $byKey[$row['key']] = $row;
    }

    return $byKey;
}

beforeEach(function (): void {
    app()->setLocale('es');
});

it('names the fields of the notice in the language of the application', function () {
    $rows = rowsByKey(WompiPayloadDetails::rows([
        'IdTransaccion' => 'txn-1',
        'CodigoAutorizacion' => '123456',
        'FormaPagoUtilizada' => 'TarjetaCreditoDebito',
        'Monto' => 25.5,
    ]));

    expect($rows['IdTransaccion']['label'])->toBe('ID. Transacción')
        ->and($rows['IdTransaccion']['value'])->toBe('txn-1')
        ->and($rows['CodigoAutorizacion']['label'])->toBe('Código de autorización')
        ->and($rows['FormaPagoUtilizada']['label'])->toBe('Medio de pago');
});

it('reads the values the way a person reads them', function () {
    $rows = rowsByKey(WompiPayloadDetails::rows([
        'Monto' => 25.5,
        'EsAprobada' => true,
        'EsProductiva' => false,
        'Cantidad' => 2,
        'NombreProducto' => null,
    ]));

    expect($rows['Monto']['value'])->toBe('25.5')
        ->and($rows['EsAprobada']['value'])->toBe('Sí')
        ->and($rows['EsProductiva']['value'])->toBe('No')
        ->and($rows['Cantidad']['value'])->toBe('2')
        ->and($rows['NombreProducto']['value'])->toBe('—');
});

it('shows the path of the fields that live in a group', function () {
    $rows = rowsByKey(WompiPayloadDetails::rows([
        'EnlacePago' => [
            'IdentificadorEnlaceComercio' => 'PAY-2026-00001',
            'IdEnlace' => 'enlace-1',
        ],
        'cliente' => [
            'email' => 'pagador@ejemplo.com',
            'nombre' => 'Ana',
        ],
    ]));

    expect($rows['EnlacePago']['label'])->toBe('Enlace de pago')
        ->and($rows['EnlacePago']['value'])->toBe('')
        ->and($rows['EnlacePago.IdentificadorEnlaceComercio']['label'])->toBe('Referencia del comercio')
        ->and($rows['EnlacePago.IdentificadorEnlaceComercio']['value'])->toBe('PAY-2026-00001')
        ->and($rows['EnlacePago.IdEnlace']['label'])->toBe('Id del enlace')
        ->and($rows['cliente']['label'])->toBe('Pagador')
        ->and($rows['cliente.email']['label'])->toBe('Correo')
        ->and($rows['cliente.email']['value'])->toBe('pagador@ejemplo.com')
        ->and($rows['cliente.nombre']['value'])->toBe('Ana');
});

it('shows the name Wompi gave to a field the package does not know', function () {
    $rows = rowsByKey(WompiPayloadDetails::rows([
        'MedioDePagoNuevo' => 'ApplePay',
    ]));

    expect($rows['MedioDePagoNuevo']['label'])->toBe('MedioDePagoNuevo')
        ->and($rows['MedioDePagoNuevo']['value'])->toBe('ApplePay');
});

it('loses no field of the notice', function () {
    $rows = WompiPayloadDetails::rows([
        'IdTransaccion' => 'txn-1',
        'EnlacePago' => ['IdEnlace' => 'enlace-1'],
        'cliente' => ['email' => 'pagador@ejemplo.com'],
    ]);

    expect($rows)->toHaveCount(5);
});

it('has no rows when the notice is not there', function () {
    expect(WompiPayloadDetails::rows(null))->toBe([])
        ->and(WompiPayloadDetails::rows([]))->toBe([]);
});
