<div align="center">
    <h1>SivarCart</h1>
</div>

<p align="center">
    <a href="https://packagist.org/packages/tarkontech/sivarcart"><img src="https://img.shields.io/packagist/v/tarkontech/sivarcart.svg?style=flat-square" alt="Packagist"></a>
    <a href="https://packagist.org/packages/tarkontech/sivarcart"><img src="https://img.shields.io/packagist/php-v/tarkontech/sivarcart.svg?style=flat-square" alt="PHP from Packagist"></a>
    <a href="https://packagist.org/packages/tarkontech/sivarcart"><img src="https://img.shields.io/badge/laravel-cloud-badge/tarkontech/sivarcart?style=flat" alt="Laravel versions"></a>
    <a href="https://github.com/tarkontech/sivarcart/actions"><img alt="GitHub Workflow Status (main)" src="https://img.shields.io/github/actions/workflow/status/tarkontech/sivarcart/tests.yml?branch=main&label=Tests&style=flat-square"></a>
    <a href="https://packagist.org/packages/tarkontech/sivarcart"><img src="https://img.shields.io/packagist/dt/tarkontech/sivarcart.svg?style=flat-square" alt="Total Downloads"></a>
</p>

Tienda en linea para comercios de El Salvador.

Este es el **núcleo** de SivarCart: el modelo de datos de una tienda en linea auto
hospedada, con Wompi como pasarela de pago. El software es open source: instálalo en
tus servidores, publícalo, y úsalo como quieras.

## Installation

El paquete necesita **PHP 8.3 o superior** y **Laravel 12 o 13**.

Instala el paquete con Composer:

```bash
composer require tarkontech/sivarcart
```

Y luego instala la tienda con un solo comando:

```bash
php artisan sivarcart:install
```

El comando publica las migraciones en `database/migrations`, las ejecuta y siembra los
datos base: los 14 departamentos de El Salvador, las categorías de IVA, los roles del
personal, la tienda, los métodos de pago y los métodos de envío.

> **El servidor necesita la extensión `exif` de PHP.** El paquete guarda las imágenes
> con [Spatie Media Library](https://github.com/spatie/laravel-medialibrary), y esa
> librería la exige: sin `exif`, Composer no instala el paquete. Para las miniaturas
> hace falta además la extensión `gd`.
>
> La migración de la librería **no se publica**: el paquete guarda los archivos en su
> propia tabla de imágenes, así que no hace falta la tabla `media` de la librería. No
> publiques el tag `media-library-migrations`.

> **La aplicación necesita su propia tabla de usuarios.** El personal de la tienda son
> los usuarios de la aplicación, así que la migración que crea la tabla `users` tiene que
> existir antes de correr las migraciones del paquete.

> **El modelo del usuario tiene que llevar el trait `HasStoreRoles`.** El panel de
> administración y el middleware de permisos leen los roles del personal de ahí. Sin el trait,
> el panel abre su pantalla de instalación y te dice qué hacer (ver *El panel de
> administración*).

Si prefieres hacerlo paso a paso:

```bash
php artisan vendor:publish --tag="sivarcart-migrations"
php artisan migrate
php artisan db:seed --class="Tarkontech\\SivarCart\\Database\\Seeders\\DatabaseSeeder"
```

### Dar de alta al personal

El seeder deja los **roles** de la tienda (`owner`, `manager` y `staff`), pero no las personas:
el personal de la tienda son los usuarios de la aplicación. El comando `sivarcart:create-admin`
crea el primero y le da su rol:

```bash
php artisan sivarcart:create-admin --name="Dueño" --email="dueno@mitienda.test" --role=owner
```

Pregunta lo que no le digas por opción (incluida la contraseña, que no se muestra), y el rol
viene por defecto en `owner`, que es el que tiene todos los permisos.

### Publicar los demás recursos

```bash
php artisan vendor:publish --tag="sivarcart"               # todo
php artisan vendor:publish --tag="sivarcart-config"        # config/sivarcart.php
php artisan vendor:publish --tag="sivarcart-views"         # resources/views/vendor/sivarcart
php artisan vendor:publish --tag="sivarcart-mailables"     # resources/views/vendor/sivarcart/mail
php artisan vendor:publish --tag="sivarcart-lang"          # lang/vendor/sivarcart
php artisan vendor:publish --tag="sivarcart-assets"        # public/vendor/sivarcart
php artisan vendor:publish --tag="sivarcart-admin-source"  # resources/js/sivarcart
php artisan vendor:publish --tag="sivarcart-panel-view"    # el root view del panel
```

> **Las migraciones se publican, no se cargan desde el paquete.** Laravel deriva la clase
> de una migración quitándole la fecha, así que una copia publicada y una del paquete
> terminarían declarando la misma clase y `php artisan migrate` fallaría. Publicarlas
> además deja el esquema en manos del comerciante, y `vendor:publish` nunca sobrescribe
> un archivo que ya existe: una personalización sobrevive a una actualización.

## Modelo de datos

Todas las tablas llevan el prefijo `sivarcart_`. Los modelos viven en
`Tarkontech\SivarCart\Models`.

### Tienda y configuración

| Tabla | Modelo | Para qué sirve |
|---|---|---|
| `sivarcart_stores` | `Store` | Perfil y ajustes de la tienda: nombre, NIT, logo, moneda, zona horaria, IVA por defecto. |
| `sivarcart_notification_settings` | `NotificationSetting` | Qué correos al comprador salen y cuáles no. La aplicación que instala el paquete la edita. |
| `sivarcart_departments` | `Department` | Los 14 departamentos de El Salvador. |
| `sivarcart_document_sequences` | `DocumentSequence` | Contadores por tipo y periodo para numerar órdenes y pagos sin colisiones. |

### Personal de la tienda

| Tabla | Modelo | Para qué sirve |
|---|---|---|
| `sivarcart_store_roles` | `StoreRole` | Roles y permisos. |
| `sivarcart_store_role_user` | — | Pivote entre el personal y los roles. |

El personal de la tienda son los usuarios de la aplicación: el paquete no tiene
contraseñas, ni sesiones, ni recuperación de contraseña **del personal**. La llave
foránea del pivote apunta a la tabla `users` de la aplicación anfitriona, y su tipo de
columna se deriva del modelo de usuario, así que una aplicación con llaves `uuid` o con
otra tabla de usuarios no necesita ningún ajuste.

#### Proteger las rutas con los permisos

El paquete trae un middleware y un *ability* de `Gate` para que la aplicación proteja
sus rutas con los permisos que ya guarda en los roles del personal. El alias
`store.permission` y el ability `store-permission` están registrados por el paquete:
la aplicación no tiene que registrar nada.

```php
// routes/web.php de la aplicación
Route::middleware(['auth', 'store.permission:orders.view'])
    ->group(function (): void {
        Route::get('/pedidos', OrderController::class)->name('orders.index');
    });
```

El permiso sale del parámetro del middleware y, cuando no hay, del parámetro
`permission` de la ruta:

```php
Route::get('/pedidos/{permission}', OrderController::class)
    ->middleware('store.permission');
```

Las plantillas preguntan por el permiso con `@can`, que usa el mismo criterio:

```blade
@can('store-permission', 'orders.update')
    <a href="{{ route('orders.edit', $order) }}">Editar</a>
@endcan
```

Una petición sin permiso, sin usuario autenticado, o con un usuario cuyo modelo no
lleva el trait de los roles recibe un **403**. El middleware no autentica a nadie: la
aplicación pone su middleware `auth` delante del suyo.

### Autenticación

El paquete **no autentica al personal de la tienda**: las credenciales, las sesiones y
los reseteos de contraseña del personal pertenecen a la aplicación que instala el
paquete, así que el personal de la tienda son los usuarios de la aplicación.

El paquete usa la autenticación de Laravel. Toma el modelo de usuario del proveedor
`users` de `config/auth.php`, que es `App\Models\User` por defecto:

```php
// config/auth.php
'providers' => [
    'users' => [
        'driver' => 'eloquent',
        'model' => App\Models\User::class,
    ],
],
```

Para que un usuario tenga los roles de la tienda, agregale el trait a tu modelo:

```php
use Illuminate\Foundation\Auth\User as Authenticatable;
use Tarkontech\SivarCart\Models\Concerns\HasStoreRoles;

class User extends Authenticatable
{
    use HasStoreRoles;
}
```

Con el trait el usuario tiene sus roles y sus permisos:

```php
$user->storeRoles;                          // Los roles de la tienda que tiene.
$user->hasStoreRole('owner');               // ¿Tiene el rol indicado?
$user->hasStorePermission('orders.view');   // ¿Alguno de sus roles da el permiso?
$user->assignStoreRole('manager');          // Le da un rol.
$user->revokeStoreRole('manager');          // Se lo quita.
```

Y el paquete resuelve el usuario autenticado con el guard configurado:

```php
use Tarkontech\SivarCart\Support\Auth;

Auth::user();     // El usuario autenticado, o null.
Auth::model();    // La clase del modelo de usuario.
Auth::guard();    // El nombre del guard.
```

El trait es opcional: sin él, el paquete sigue funcionando y los roles se pueden
asignar desde el pivote o desde el panel de la aplicación que instala el paquete. Un
usuario cuyo modelo no lleva el trait no tiene ningún permiso, así que el middleware de
los permisos le responde con un 403.

### La cuenta del comprador

El comprador es otra cosa: vive en el paquete y **se autentica con el guard del
paquete**, no con el de la aplicación. El paquete registra su provider y su guard al
arrancar, así que la aplicación no toca su `config/auth.php`:

```php
// El guard que el paquete registra.
'auth.guards.sivarcart' => ['driver' => 'session', 'provider' => 'sivarcart'];

// El provider que el paquete registra.
'auth.providers.sivarcart' => ['driver' => 'eloquent', 'model' => Customer::class];
```

El comprador inicia sesión con el servicio de la cuenta:

```php
use Tarkontech\SivarCart\Services\CustomerService;

$customers = app(CustomerService::class);

$customers->attempt('ana@example.com', 'su-contrasena');   // El comprador, o null.
$customers->user();                                          // El comprador que entró, o null.
$customers->logout();                                        // Cierra la sesión del comprador.
```

El comprador y el personal de la tienda viven en sesiones distintas: el primero en
`login_sivarcart_*` y el segundo en `login_web_*`, así que pueden estar los dos dentro
al mismo tiempo.

La aplicación pone su propio middleware delante de las rutas que piden un comprador
iniciado sesión:

```php
Route::middleware(['auth:sivarcart'])->group(function (): void {
    Route::get('/mi-cuenta', AccountController::class)->name('account');
});
```

El alta, la verificación del correo y el restablecimiento de la contraseña los trae
el paquete:

```php
$customer = $customers->register([
    'first_name' => 'Ana',
    'email' => 'ana@example.com',
    'password' => 'su-contrasena',
]);

$customers->sendPasswordResetLink('ana@example.com');   // Manda el enlace al correo.
$customers->resetPassword('ana@example.com', $token, 'su-contrasena-nueva');
```

El enlace del restablecimiento apunta a la pantalla que cambia la contraseña: la de la
tienda cuando la tienda está encendida, y la de la aplicación cuando la aplicación nombra
su ruta. El enlace de la verificación siempre es de la aplicación:

```php
// config/sivarcart.php
'buyers' => [
    'password_reset_route' => null,
    'email_verification_route' => 'verification.verify',
],
```

La tabla del token del restablecimiento es `sivarcart_password_reset_tokens`, que sale
con las migraciones del paquete. Sin ella publicada, el restablecimiento no funciona.

El documento de identidad del comprador se valida contra el tipo que declara, con el
dígito verificador de cada uno: el DUI (módulo 10), el NIT y el RUC (módulo 11), el
pasaporte y el resto. La regla está lista para usarla en los formularios:

```php
use Tarkontech\SivarCart\Enums\CustomerDocumentType;
use Tarkontech\SivarCart\Rules\CustomerDocument;

'document_number' => [new CustomerDocument(CustomerDocumentType::DUI)],
```

El documento se valida como texto y nunca como número: el DUI empieza con el código
del municipio y ese cero inicial es parte del documento.

> **Ojo con el hasher.** La contraseña del comprador la hashea el cast `hashed` del
> modelo, como hace Laravel. Ese cast lanza una excepción si el hash guardado no
> cuadra con la configuración del hasher del momento, así que cambiar los rounds del
> bcrypt después de tener compradores rompe el guardado de su cuenta hasta volver a
> hashear las contraseñas.

### Compradores

| Tabla | Modelo | Para qué sirve |
|---|---|---|
| `sivarcart_customers` | `Customer` | Los compradores. Son usuarios del paquete: se autentican con su guard y sin cuenta no pueden comprar. |
| `sivarcart_customer_addresses` | `CustomerAddress` | Las direcciones guardadas del comprador. |
| `sivarcart_password_reset_tokens` | — | Los tokens del restablecimiento de la contraseña. |

### Catálogo

| Tabla | Modelo | Para qué sirve |
|---|---|---|
| `sivarcart_categories` | `Category` | Árbol de categorías. |
| `sivarcart_category_product` | — | Pivote entre categorías y productos. |
| `sivarcart_brands` | `Brand` | Marcas. |
| `sivarcart_taxes` | `Tax` | Categorías fiscales y su tasa (IVA 13%, exento, sin IVA). |
| `sivarcart_products` | `Product` | La ficha del producto. **No tiene precio ni stock.** |
| `sivarcart_product_options` | `ProductOption` | Opciones del producto, como "Talla" o "Color". |
| `sivarcart_product_option_values` | `ProductOptionValue` | Los valores que acepta cada opción. |
| `sivarcart_product_variants` | `ProductVariant` | La unidad vendible: precio, SKU y stock. |
| `sivarcart_product_variant_values` | — | Pivote entre variantes y valores de opción. |
| `sivarcart_product_images` | `ProductImage` | Las imágenes de un producto o de una de sus variantes. También es la tabla donde el paquete guarda los archivos: la media library de Spatie los escribe aquí. |

Todo producto tiene **al menos una variante**. Un producto simple tiene exactamente una
variante sin valores de opción, así el precio, el descuento y el stock siempre pasan por
un solo camino de código:

```php
use Tarkontech\SivarCart\Models\Product;

$product = Product::query()->published()->with('variants')->first();

$product->defaultVariant()?->price;   // 25.50
$product->sku();                      // el SKU de la variante por defecto
$product->priceRange();               // ['min' => 10.0, 'max' => 25.0]
```

### Inventario

| Tabla | Modelo | Para qué sirve |
|---|---|---|
| `sivarcart_inventory_movements` | `InventoryMovement` | Libro mayorista de existencias. Solo se agrega: explica cómo el stock llegó a su valor actual. |

### Carrito y descuentos

| Tabla | Modelo | Para qué sirve |
|---|---|---|
| `sivarcart_carts` | `Cart` | Carritos de compra. Siempre son de un comprador. Caducan a los `cart.ttl_days` días. |
| `sivarcart_cart_items` | `CartItem` | Las líneas del carrito. Guardan una copia del precio y de las opciones. |
| `sivarcart_coupons` | `Coupon` | Códigos de descuento: monto fijo, porcentaje o envío gratis. |

El carrito caducado no se le vuelve a dar al comprador: se le crea uno nuevo, y el viejo lo
borra la poda (ver *La caducidad del carrito*).

### Envío

| Tabla | Modelo | Para qué sirve |
|---|---|---|
| `sivarcart_shipping_methods` | `ShippingMethod` | Tarifa fija, envío gratis o recoger en tienda. Las zonas por departamento quedan para un módulo opcional. |

### Pagos

| Tabla | Modelo | Para qué sirve |
|---|---|---|
| `sivarcart_payment_methods` | `PaymentMethod` | Métodos de pago en línea (Wompi) y fuera de línea (contra entrega, transferencia). Las credenciales de Wompi se guardan cifradas. |
| `sivarcart_payments` | `Payment` | El pago de una orden. Guarda la regla del comprobante (`requires_receipt`) tal como estaba cuando se vendió. |
| `sivarcart_payment_transactions` | `PaymentTransaction` | Cada transacción que reporta la pasarela. Es un libro que solo se agrega. |
| `sivarcart_payment_receipts` | `PaymentReceipt` | El comprobante que envía el comprador de un pago recogido por su cuenta. Un pago tiene a lo sumo uno. |

La conexión con Wompi está aislada en estas dos tablas. El paquete
[`rmirandasv/laravel-wompi`](https://github.com/rmirandasv/laravel-wompi) resuelve el
OAuth2, la firma HMAC de los webhooks y la normalización del payload; el núcleo solo
persiste lo que llega:

| Columna | Viene de Wompi |
|---|---|
| `gateway_transaction_id` | `IdTransaccion` |
| `gateway_payment_attempt_id` | `IdIntentoPago` |
| `gateway_payment_link_id` | `IdEnlace` |
| `idempotency_key` | `idTransaccion:idIntentoPago` |
| `merchant_reference` | `IdentificadorEnlaceComercio` |
| `is_approved` | `EsAprobada` |
| `is_production` | `EsProductiva` |
| `result_code` | `ResultadoTransaccion` |
| `payment_method` | `FormaPagoUtilizada` |
| `authorization_code` | `CodigoAutorizacion` |
| `raw_payload` | el payload original, intacto |

`idempotency_key` tiene un índice único. Wompi reintenta la entrega de un webhook cuando
no recibe un 2xx, así que el mismo pago puede llegar más de una vez: la base de datos,
no la caché, garantiza que solo se procese una vez.

Una orden **nunca** se marca como pagada si la transacción fue de prueba. La regla es
`is_approved AND is_production`, la misma de `WompiWebhook::isSuccessful()`:

```php
$transaction->isSuccessful();   // true solo si fue aprobada y fue un cobro real
```

### La auditoría de los pagos

El panel no dice solo si un pedido está pagado: dice **cómo se pagó**. El detalle de un pedido
trae una tarjeta "Pago" con la referencia del pago, el monto, el método que eligió el comprador,
el medio con el que llegó el dinero, la fecha, lo reembolsado y los intentos; y una tarjeta
"Transacciones" con cada intento que reportó la pasarela: su fecha, su medio, su estado, su id de
transacción, su código de autorización, su id de enlace, su referencia del comercio y si fue un
cobro real o una prueba.

Cada transacción trae un botón **"Ver detalle de Wompi"** que abre el aviso tal como lo envió la
pasarela, leído: los nombres de los campos en español, el camino del campo al lado
(`cliente.email`) y el valor como lo lee una persona —los booleanos como "Sí" o "No", los
grupos como una cabecera—. Un campo que el paquete no conoce aparece con el nombre que Wompi le
dio, y ninguno se pierde: el aviso se guarda entero en `raw_payload` y el panel solo lo lee.

La **página "Pagos"** del panel lista los pagos de la tienda para conciliarlos con la pasarela.
La búsqueda camina las columnas que escribió el gateway —el id de la transacción, el del intento,
el del enlace, el código de autorización, la referencia del comercio, la referencia del pago y el
número del pedido— y los filtros son el estado del pago y el método de la tienda. La búsqueda no
entra al `raw_payload`: es un JSON y buscar dentro de él depende del motor de la base de datos.

El **medio** del pago se decide en este orden:

1. el medio que el personal confirmó al marcar el pago como pagado;
2. el medio que reportó la pasarela (`FormaPagoUtilizada`);
3. el método que eligió el comprador.

El medio que la pasarela no conoce (una forma de pago que Wompi agrega después) se muestra con el
código crudo: la auditoría tiene que decir lo que reportó el gateway.

### El comprobante de un pago recogido por su cuenta

Un metodo de pago fuera de linea —una transferencia bancaria— no cobra nada por el paquete:
el comprador paga por su cuenta y se lo demuestra a la tienda. El metodo de pago lleva la
bandera `requires_receipt`, que el comerciante enciende en el panel, y el paquete la copia al
pago cuando se coloca la orden (`sivarcart_payments.requires_receipt`): los pedidos antiguos
conservan la regla con la que se vendieron, aunque el metodo cambie despues.

El flujo es este:

1. El comprador compra con ese metodo y entra a su pedido en la tienda.
2. La pagina del pedido le muestra las instrucciones del metodo (los datos de la cuenta) y el
   campo para subir el comprobante: una imagen o un PDF.
3. El archivo se guarda en un disco **privado** (`sivarcart.media.receipt_disk`) y lo sirven
   las rutas de la tienda y del panel, nunca una direccion publica: un comprobante bancario
   lleva datos financieros del comprador.
4. El personal de la tienda ve el comprobante en el detalle del pedido y lo aprueba —la orden
   queda pagada— o lo rechaza, y el comprobante se borra. Al aprobarlo puede confirmar **cómo
   llegó el dinero**: el medio (por defecto, el que eligió el comprador), la referencia del cobro
   y una nota. Queda en `sivarcart_payments.paid_method_code`, `paid_reference` y `paid_note`.

El comprobante se puede reenviar mientras el pago no este liquidado: el nuevo reemplaza al
anterior y el archivo viejo se borra.

| Ruta | Que hace |
|---|---|
| `POST /tienda/pedidos/{pedido}/comprobante` | El comprador envia el comprobante. |
| `GET /tienda/pedidos/{pedido}/comprobante` | El comprador abre el comprobante de su pedido. |
| `POST /api/sivarcart/orders/{pedido}/receipt` | Lo mismo, para la API de tienda. |
| `POST sivarcart/admin/orders/{pedido}/payment` | El personal aprueba el comprobante: la orden queda pagada. |
| `POST sivarcart/admin/orders/{pedido}/receipt/reject` | El personal lo rechaza: el comprobante se borra y el pago queda fallido. |

El `POST` de la aprobación acepta `paid_method_code` (un método de la tienda), `paid_reference` y
`paid_note`. El medio es opcional: si el personal no lo cambia, el pago conserva el método que
eligió el comprador y el medio efectivo sigue siendo ese. Un medio que la tienda no tiene se
rechaza.

Y el codigo, para quien arma su propia interfaz:

```php
use Tarkontech\SivarCart\Actions\SubmitPaymentReceipt;

$receipt = app(SubmitPaymentReceipt::class)->execute($order, $request->file('receipt'));
```

`SubmitPaymentReceipt` lanza `InvalidPaymentReceipt` cuando el metodo no pide comprobante,
cuando el pago ya esta liquidado o cuando el archivo no es de un tipo que la tienda acepte.
La accion `RejectPaymentReceipt` es la del personal: borra el comprobante y deja el pago
fallido, para que el comprador pueda enviarlo de nuevo.

Los tres ajustes del comprobante viven en la seccion `media` de la configuracion:

```php
'media' => [
    // El disco donde viven los comprobantes. Es privado: no se sirven por
    // una direccion publica, sino por las rutas de la tienda y del panel.
    'receipt_disk' => 'local',

    // Cuanto puede pesar un comprobante, en kilobytes.
    'receipt_max_size' => 5120,

    // Los tipos de archivo que son un comprobante.
    'receipt_mimes' => ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
],
```

### Órdenes

| Tabla | Modelo | Para qué sirve |
|---|---|---|
| `sivarcart_orders` | `Order` | La orden, con los totales y las direcciones ya congelados. |
| `sivarcart_order_items` | `OrderItem` | Lo comprado: nombre, SKU, opciones, precio y tasa de impuesto son una copia. |
| `sivarcart_order_status_histories` | `OrderStatusHistory` | Cada cambio de una orden: los de su ciclo de vida y los de su pago. |

Cambiar el precio de un producto o renombrarlo nunca reescribe una orden ya colocada. Las
líneas de la orden guardan su propia copia, y el producto puede quedar borrado sin que
la orden deje de poder leerse.

La orden lleva **dos ejes**, y nunca dicen lo mismo:

- `status` dice **dónde está la orden**: pendiente, en preparación, enviada, entregada,
  devuelta, cancelada o reembolsada.
- `payment_status` dice **dónde está el dinero**: sin pagar, pendiente, pagada, fallida,
  cancelada o reembolsada.

El ciclo de vida de la orden vive en el enum `OrderStatus`, y el del pago en
`PaymentStatus`:

```php
use Tarkontech\SivarCart\Enums\OrderStatus;
use Tarkontech\SivarCart\Enums\PaymentStatus;

$order->transitionTo(OrderStatus::SHIPPED, note: 'Salió con el courier');
$order->transitionPaymentTo(PaymentStatus::PAID, note: 'Pago recibido');

$order->status;                 // OrderStatus::SHIPPED
$order->payment_status;         // PaymentStatus::PAID
$order->statusHistories;        // la transición queda registrada
```

Los dos ejes se mueven por separado porque no siempre van al mismo paso: una orden
contra entrega sale del store sin estar pagada, y una orden pagada puede esperar días a
que la preparen. Por eso una orden se lee con dos campos y no con uno.

Los dos enums comparten algunos nombres (`pending`, `cancelled`, `refunded`), pero cada
valor vive en su propia columna, así que el campo dice siempre a qué eje pertenece:
`status = cancelled` es una orden cancelada y `payment_status = cancelled` sería un
pago cancelado.

Las transiciones que no están permitidas lanzan `InvalidOrderStatusTransition`.
`cancelled` y `refunded` son estados finales. Las transiciones del pago lanzan
`InvalidPaymentStatusTransition`, y no hacen nada cuando el pago ya está en ese estado:
el mismo pago se puede confirmar dos veces.

**El pago de la orden sigue a su pago, no al revés.** Los estados del eje del pago los
mueven las acciones que atienden el dinero:

| Estado | Lo pone | Cuándo |
|---|---|---|
| `unpaid` | el checkout | La orden se acaba de colocar y el comprador todavía no paga. |
| `pending` | `StartPayment` | Ya hay enlace de pago y el comprador todavía no paga. |
| `paid` | `MarkOrderAsPaid` y el webhook de Wompi | El dinero llegó. |
| `failed` | el webhook de Wompi | La pasarela no aprobó la transacción. |
| `cancelled` | `CancelOrder` | La orden se canceló y su pago nunca se cobró. |

Una pasarela que falla **deja el pago `unpaid`**: el comprador puede pedir el enlace otra
vez. Y una orden que ya se pagó y luego se cancela **conserva `paid`**: el dinero se cobró,
y devolverlo es el camino del reembolso, no el de la cancelación.

El historial de la orden guarda **un renglón por eje**, y la columna `axis` los
distingue:

```php
use Tarkontech\SivarCart\Enums\OrderHistoryAxis;

$order->statusHistories()->forAxis(OrderHistoryAxis::STATUS)->get();  // el ciclo de la orden
$order->statusHistories()->forAxis(OrderHistoryAxis::PAYMENT)->get(); // el estado del pago
```

**Las etiquetas de los enums salen de los archivos de idioma.** `label()` no escribe el texto
dentro del código: lo busca en el archivo de idioma del paquete, así que el enum habla el
idioma de la aplicación. El panel y la tienda los leen en español, porque el
[idioma del frontend](#el-idioma-del-frontend) es español.

```php
app()->setLocale('en');

OrderStatus::PENDING->label();   // Pending

app()->setLocale('es');

OrderStatus::PENDING->label();   // Pendiente
```

Cada enum tiene su grupo en `lang/en/messages.php` y `lang/es/messages.php` (y en
`lang/es_SV/messages.php`), con una clave por caso: `order_status.pending`,
`payment_status.unpaid`, `inventory_movement_type.sale`. El texto en español que los enums
tenían escrito antes es el que sale por defecto, porque es el que vive en el archivo de
español.

## Capa de dominio

El paquete no es solo un esquema: es el comportamiento de la tienda. Los servicios viven
en `Tarkontech\SivarCart\Services` y son la espina dorsal del dominio. Las
acciones (`Tarkontech\SivarCart\Actions`) orquestan los servicios y emiten los
eventos; los modelos no llevan reglas de negocio.

### El flujo de una compra

El comprador inicia sesión antes de comprar: el carrito es de un comprador y la orden
sin comprador no existe.

```php
use Tarkontech\SivarCart\Actions\PlaceOrder;
use Tarkontech\SivarCart\Data\CheckoutData;
use Tarkontech\SivarCart\Services\CartService;

$cart = app(CartService::class)->findOrCreate($customer->getKey());

$cart = app(CartService::class)->addItem($cart, $variant, 2);
$cart = app(CartService::class)->applyCoupon($cart, 'BIENVENIDA');

$order = app(PlaceOrder::class)->execute($cart, new CheckoutData(
    customerName: 'Ana Guzmán',
    customerEmail: 'ana@example.com',
    shippingAddress: ['municipality' => 'San Salvador', 'department' => 'San Salvador'],
    shippingMethodCode: 'estandar',
    paymentMethodCode: 'wompi',
));
```

Colocar la orden reserva el stock, congela lo comprado en la orden y cierra el carrito,
todo en una sola transacción: si algo falla, no queda nada escrito. El carrito no se
puede convertir dos veces; el segundo intento lanza `InvalidCartState`. Un carrito sin
comprador tampoco se convierte en una orden: lanza `CustomerRequired`.

La dirección del checkout se guarda como `CustomerAddress` del comprador, y en el
pedido siguiente se vuelve a leer: el comprador no la escribe otra vez.

### La caducidad del carrito

El carrito tiene fecha de caducidad: vive `cart.ttl_days` días (30 por defecto) desde que se
crea. Un carrito caducado no se le vuelve a dar al comprador — se le crea uno nuevo — y el
viejo queda en la base de datos hasta que la poda lo borra.

```bash
php artisan sivarcart:prune-carts
```

El comando borra los carritos vencidos y sus líneas, e informa cuántos borró. El paquete lo
programa solo una vez al día, así que la aplicación no tiene que hacer nada: si la tienda no
quiere la poda automática, basta con quitar la tarea del `Schedule` de la aplicación.

### Los servicios

| Servicio | Qué hace |
|---|---|
| `CartService` | El carrito del comprador: sus líneas, sus totales y sus cupones. Los totales son una caché de lo que valen las líneas: se recalculan desde los productos, nunca se confían solos. |
| `CatalogService` | La lectura del catálogo: filtra por categoría, marca, precio, disponibilidad y texto, ordena y pagina. El precio y el stock se miran en las variantes activas. |
| `CustomerService` | La cuenta del comprador: el alta, el perfil, la contraseña, la verificación del correo, el restablecimiento y las direcciones guardadas. |
| `PricingService` | Cuánto cuesta cada línea y cuánto cuesta el total. Redondea a dos decimales y siempre arma el total desde las partes ya redondeadas. |
| `CouponService` | Valida los códigos de descuento y calcula lo que valen. El valor de un cupón porcentual **es** el porcentaje: 15 significa 15 %. |
| `InventoryService` | Mueve el stock y escribe el libro mayorista de cada movimiento. |
| `OrderService` | Coloca, paga, prepara, envía, entrega, cancela y reembolsa las órdenes. |
| `PaymentService` | Los pagos y las transacciones que reporta la pasarela. |
| `SequenceService` | Numera los documentos: `SIV-2026-00001`, `PAY-2026-00001`. |
| `StoreService` | Los ajustes de la tienda única de la instalación. |
| `ShippingMethodRateCalculator` | Cuánto cuesta el envío según el método elegido. |

### El catálogo

El catálogo se lee con `CatalogService`: los filtros viven en `CatalogFilters` y el resultado es
un paginador de productos.

```php
use Tarkontech\SivarCart\Data\CatalogFilters;
use Tarkontech\SivarCart\Enums\CatalogSort;
use Tarkontech\SivarCart\Services\CatalogService;

$products = app(CatalogService::class)->search(new CatalogFilters(
    categoryId: 12,        // incluye los productos de sus subcategorías
    brandId: 3,
    minPrice: 10.00,
    maxPrice: 100.00,
    inStockOnly: true,
    search: 'zapatilla',
    sort: CatalogSort::PRICE_ASC,
    perPage: 24,
    page: 1,
));

$products->total();   // cuántos productos hay
$products->items();   // los productos de la página
```

Tres cosas que conviene saber:

- **El precio y el stock son de la variante.** El producto no tiene precio ni stock, así que los
  filtros de precio y de disponibilidad miran sus variantes activas: un producto entra en el
  resultado cuando tiene al menos una que cumple el filtro. Por eso un producto sin ninguna
  variante activa nunca aparece, y solo se ven los que están publicados.
- **El orden por precio usa la variante más barata.** Un producto con varias variantes se ordena
  por el precio de la más barata, y ese criterio no cambia cuando el filtro de precio acota el
  resultado.
- **La búsqueda mira el nombre y el SKU**, no la descripción. El texto admite los comodines de
  `LIKE` (`%` y `_`), y no distingue mayúsculas en MySQL y SQLite.

### Los medios

Las imágenes de los productos, de las marcas y de la tienda se guardan con
[Spatie Media Library](https://github.com/spatie/laravel-medialibrary), pero **en la tabla
del propio paquete** (`sivarcart_product_images`): así todas las tablas siguen llevando el
prefijo `sivarcart_` y la migración de la librería no hay que publicarla.

El `MediaService` es el dueño del dominio de los medios: valida el archivo, decide de qué
producto es la imagen y cuál es la principal.

```php
use Tarkontech\SivarCart\Services\MediaService;

$media = app(MediaService::class);

$media->storeProductImage($product, $request->file('foto'), 'Una foto del producto');
$media->storeVariantImage($variant, $request->file('foto'));
$media->storeBrandLogo($brand, $request->file('logo'));
$media->storeStoreLogo($store, $request->file('logo'));
$media->storeStoreFavicon($store, $request->file('favicon'));

$media->makePrimary($image);   // La imagen principal del producto.
$media->delete($image);         // Borra la imagen y su archivo.
```

Un archivo que la tienda no acepta lanza `InvalidMediaFile`, y **no deja nada atrás**: ni
fila en la base ni archivo en el disco.

El **panel de administración** escribe los medios con las mismas reglas: la tarjeta «Imágenes»
del formulario de un producto sube sus imágenes y las de sus variantes, elige cuál es la
principal y quita las que sobran; el formulario de una marca sube su logo. El panel pide el
permiso `catalog.update` y esconde los botones al personal que no lo tiene, pero la ruta lo
niega igual.

```php
// Comprueba un archivo antes de guardarlo: una tanda con un archivo que la
// tienda no acepta se rechaza entera.
$media->validate($request->file('foto'));
```

Cada modelo que guarda medios declara sus colecciones, y el logo de una marca o de la
tienda es siempre un archivo solo: el nuevo reemplaza al viejo.

| Modelo | Colecciones | Conversiones |
|---|---|---|
| `Product` | `images` | `thumb`, `medium` |
| `ProductVariant` | `images` | `thumb`, `medium` |
| `Brand` | `logo` | `thumb`, `medium` |
| `Store` | `logo`, `favicon` | `thumb`, `medium` |

La imagen de una variante **es también del producto**: la galería del producto la muestra,
y las imágenes de la galería se numeran en el mismo orden.

Los tamaños de las miniaturas, el disco, el tamaño máximo y los tipos de archivo que
acepta la tienda salen de la sección `media` de la configuración:

```php
// config/sivarcart.php
'media' => [
    'disk' => 'public',
    'max_size' => 10240,                 // KB
    'mimes' => ['jpg', 'jpeg', 'png', 'webp'],
    'queue_conversions' => false,         // Las miniaturas se hacen al subir el archivo.
    'thumbnails' => [
        'thumb' => ['width' => 300, 'height' => 300],
        'medium' => ['width' => 800, 'height' => 800],
    ],
],
```

> **El servidor necesita la extensión `exif` de PHP** y, para las miniaturas, la `gd`.
> Sin `exif` el paquete ni siquiera se instala, porque la media library la exige.

La API de tienda devuelve las imágenes con su ruta, su disco y su texto, y además la
dirección del archivo y la de su miniatura:

```json
{
  "path": "12/foto.jpg",
  "disk": "public",
  "alt": "Una foto del producto",
  "position": 1,
  "is_primary": true,
  "url": "/storage/12/foto.jpg",
  "thumbnail_url": "/storage/12/conversions/foto-thumb.jpg"
}
```

### El stock

El stock tiene tres momentos y el libro mayorista (`sivarcart_inventory_movements`)
explica cada uno:

| Momento | Stock | Reservado | Movimiento |
|---|---|---|---|
| Se coloca la orden | igual | + unidades | `reservation` |
| Se cobra la orden | − unidades | − unidades | `sale` |
| Se cancela la orden | igual | − unidades | `release` |
| Se reembolsa la orden | + unidades | igual | `return` |

El stock disponible nunca cuenta dos veces una unidad reservada, así que la última
unidad de un producto no se vende dos veces. Al cobrar, la reserva se convierte en
venta: **el stock disponible no cambia** al pagar.

**Despachar la orden no mueve el stock.** El libro mayorista tiene cuatro momentos y
ninguno es "enviar": preparar, enviar y entregar solo describen la realidad física de
la orden. Las unidades vuelven al stock cuando la orden se cancela o se reembolsa.

**Reponer el stock lo hace un comando.** El personal de la tienda repone lo que llegó del
proveedor y corrige los conteos con `sivarcart:restock`, y cada movimiento queda escrito en
el libro mayorista como los del checkout:

```bash
# Sumar unidades al stock de una variante.
php artisan sivarcart:restock SKU-123 10 --reason="Llegó del proveedor"

# Fijar la cantidad exacta que tiene la variante.
php artisan sivarcart:restock SKU-123 --stock=25
```

El primero suma las unidades y deja un movimiento `restock`; el segundo fija la cantidad y
deja un movimiento `adjustment`, que es la forma de explicar una diferencia de inventario.
El comando escribe el stock y su movimiento en la misma transacción, así que los dos
siempre quedan de acuerdo.

### El despacho de la orden

El despacho es la mitad física del ciclo de vida de la orden, y lo maneja el personal de
la tienda con las acciones del paquete:

```php
use Tarkontech\SivarCart\Actions\DeliverOrder;
use Tarkontech\SivarCart\Actions\PrepareOrder;
use Tarkontech\SivarCart\Actions\ReturnOrder;
use Tarkontech\SivarCart\Actions\ShipOrder;

app(PrepareOrder::class)->execute($order);        // pendiente → en preparación
app(ShipOrder::class)->execute($order);           // → enviada
app(DeliverOrder::class)->execute($order);        // → entregada
app(ReturnOrder::class)->execute($order, null, 'El comprador la rechazó');
```

El ciclo es este, y las transiciones que no están permitidas lanzan
`InvalidOrderStatusTransition`:

```
pending ──→ processing ──→ shipped ──→ delivered
   │             │             │            │
   │             │             └─→ returned ┘
   └─→ shipped   │
                 └──→ cancelled
```

Un par de reglas que vale la pena conocer:

- **Una orden sin pagar se puede enviar.** El grafo lo permite porque en el mercado
  local la orden contra entrega sale del store antes de que el comprador pague. Por eso
  `payment_status` es un eje aparte: una orden puede estar `delivered` y `unpaid` a la
  vez.
- **`cancelled` y `refunded` son finales.** Una orden que ya salió no se cancela: se
  devuelve. Y una orden devuelta todavía se puede reembolsar.

### Los precios y el IVA

Con `prices_include_tax` en la tienda (el caso de El Salvador), el precio del catálogo
ya incluye el IVA:

```
subtotal  = Σ (precio × unidades)
total     = subtotal − descuento + envío
```

El `tax_total` es informativo: es la parte del total que pertenece al Estado. Cuando la
tienda no incluye el IVA en los precios, el total lo suma:

```
total     = subtotal − descuento + IVA + envío
```

El descuento se reparte entre las líneas con el método del mayor resto, en centavos
enteros: nunca se pierde ni se inventa un centavo. Un cupón de envío gratis deja el
envío cotizado intacto y mete el ahorro en el descuento, para que la fórmula del total
siga siendo la misma.

### Cobrar con Wompi

```php
use Tarkontech\SivarCart\Actions\StartPayment;

$link = app(StartPayment::class)->execute($order);

$link->url;        // https://checkout.wompi.sv/l/...
$link->reference;  // el identificador del enlace en Wompi
```

Las direcciones de la tienda que usa el enlace de Wompi viven en la sección `wompi` de
`config/sivarcart.php`:

```php
'wompi' => [
    // La pasarela que usan los métodos de pago que no nombran ninguna.
    'driver' => 'wompi',

    // La dirección de la que Wompi recibe el aviso del pago. Se arma con la
    // URL de la aplicación y con la ruta del webhook, que es la que declara
    // el paquete de Wompi; "webhook_url" la pisa cuando la aplicación vive
    // detrás de un proxy.
    'webhook_url' => null,

    // La ruta adonde Wompi manda al comprador cuando termina de pagar.
    'redirect_path' => 'payments/wompi/return',
    'redirect_url' => null,
],
```

El **enlace** lo arma el paquete [`rmirandasv/laravel-wompi`](https://github.com/rmirandasv/laravel-wompi):
la forma de la petición, los nombres que la API lee y las reglas que la API impone son suyas.
SivarCart solo dice de qué se trata el enlace y qué direcciones de la tienda usa.

Las **formas de pago** que acepta el enlace viven en la configuración del paquete de Wompi
(`config/wompi.php`, que se publica con `php artisan vendor:publish --tag=wompi-config`):

```php
'payment_link' => [
    'forms' => [
        'tarjeta_credito_debito',
        'punto_agricola',
    ],
],
```

Los nombres son los del enum `Rmirandasv\Wompi\Enums\FormaPagoEnlace`, y al menos una
forma tiene que estar habilitada: Wompi rechaza el enlace cuando las cuatro están apagadas.

> **El `APP_URL` de la aplicación tiene que ser el público.** Las dos direcciones del enlace
> —la del webhook y la del redirect— se arman con él, así que con un `APP_URL` de
> `localhost` Wompi no puede avisarle a la tienda ni devolver al comprador.

La llamada a la pasarela **nunca** ocurre dentro de una transacción: si Wompi falla, la
orden y su reserva sobreviven y el comprador puede pagar después. Cada intento queda
contado en `payments.attempt_count`, y el enlace se guarda en `payments.meta` para que
reintentar no cree un enlace nuevo.

El paquete registra la ruta del webhook y la application **no** tiene que publicarla:

```
POST {config('wompi.webhook.path')}   →  sivarcart.wompi.webhook
```

El middleware `wompi.webhook` del paquete [`rmirandasv/laravel-wompi`](https://github.com/rmirandasv/laravel-wompi)
valida la firma HMAC antes de que corra el controlador. El controlador **siempre**
responde 200: un webhook que no se puede aplicar se registra en el log, pero responder
con un error haría que Wompi entregara el mismo webhook una y otra vez.

La orden solo se marca pagada si la transacción fue aprobada **y** fue un cobro real
(`EsAprobada && EsProductiva`). La regla es del paquete de Wompi —el núcleo pregunta a
`WompiWebhook::isSuccessful()` y no la repite—, así que una transacción de prueba deja el
pago fallido, la orden sin pagar y su reserva intacta.

Mientras la tienda integra contra una cuenta de Wompi en modo de pruebas, el paquete
acepta la transacción de prueba como un pago exitoso con
`WOMPI_REQUIRE_PRODUCTIVE_TRANSACTION=false`, para que las órdenes sí se paguen en el
sandbox. En producción esa opción tiene que quedar en `true`: una transacción de prueba
nunca debe marcar una orden como pagada.

El webhook es idempotente: la segunda entrega del mismo pago no vuelve a cobrar ni a
mover el stock, porque `payment_transactions.idempotency_key` tiene un índice único.

El paquete registra también la ruta de **regreso**, que es adonde Wompi manda al
comprador cuando termina de pagar. La aplicación tampoco tiene que publicarla:

```
GET {config('sivarcart.wompi.redirect_path')}   →  sivarcart.wompi.return
```

El regreso no decide si el pago fue aprobado — eso lo hace el webhook, que es el que
viene firmado —: solo comprueba que el redirect no fue alterado y devuelve al
comprador a su pedido, donde se ve el estado del pago. Si el redirect no se puede
verificar, el comprador vuelve al pedido con el aviso del error.

### Los eventos

Las acciones emiten eventos **después** del commit, así que ningún listener ve un estado
que todavía puede revertirse:

| Evento | Cuándo |
|---|---|
| `OrderPlaced` | Se colocó la orden. |
| `OrderPaid` | Se pagó la orden. |
| `OrderPrepared` | Empezó a preparar la orden. |
| `OrderShipped` | Se envió la orden. |
| `OrderDelivered` | Se entregó la orden. |
| `OrderReturned` | La orden volvió a la tienda. |
| `OrderCancelled` | Se canceló la orden. |
| `OrderRefunded` | Se registró un reembolso. |
| `PaymentFailed` | Un pago no pasó. |

```php
use Tarkontech\SivarCart\Events\OrderPaid;

Event::listen(function (OrderPaid $event): void {
    $event->order;      // la orden que se pagó
    $event->payment;    // el pago, cuando lo hubo
});
```

### Los correos al comprador

El paquete escribe al comprador cuando la orden avanza. Cada correo es una notificación
de Laravel que entrega un *mailable* markdown, así que el comprador recibe el resumen
de su orden con los componentes de correo de Laravel (`x-mail::message`, `x-mail::table`,
`x-mail::button`).

| Notificación | Cuándo |
|---|---|
| `order_placed` | Se colocó la orden. |
| `order_paid` | Se pagó la orden. |
| `order_shipped` | Se envió la orden. |
| `order_delivered` | Se entregó la orden. |
| `order_cancelled` | Se canceló la orden. |
| `order_refunded` | Se registró un reembolso. |
| `payment_failed` | Un pago no pasó. |

Los correos salen **encolados** (`ShouldQueue`), así que nunca alargan el checkout, y un
mailer caído no rompe una orden que ya está guardada.

**Qué correos salen lo decide el comerciante, en la base de datos.** La tabla
`sivarcart_notification_settings` guarda una fila por notificación que el panel de
administración haya cambiado:

```php
use Tarkontech\SivarCart\Enums\OrderNotification;
use Tarkontech\SivarCart\Models\NotificationSetting;

NotificationSetting::query()->updateOrCreate(
    ['notification' => OrderNotification::ORDER_PLACED],
    ['is_enabled' => false],   // este correo ya no sale
);
```

Una notificación **sin fila** no está apagada: sigue el valor de
`config('sivarcart.notifications.enabled')`, que viene habilitado. El conjunto de
notificaciones que existen lo define el código, en `OrderNotification::cases()`, que es
lo que el panel lista.

**Para reescribir un correo**, publica las plantillas y edítalas: las vistas del
namespace `sivarcart` se leen primero en la aplicación, así que la copia gana sin
tocar una línea de PHP.

```bash
php artisan sivarcart:publish-mailables
```

El comando publica las siete plantillas en
`resources/views/vendor/sivarcart/mail`. Sin `--force` no pisa las que ya están
publicadas; con `--force` las sobrescribe. El texto de los correos vive en los archivos
de idioma (`lang/en/messages.php` y `lang/es/messages.php`), que también se publican, y
ahí viven también las etiquetas de los enums.

### Cancelar y reembolsar

```php
use Tarkontech\SivarCart\Actions\CancelOrder;
use Tarkontech\SivarCart\Actions\MarkOrderAsPaid;
use Tarkontech\SivarCart\Actions\RefundOrder;

app(CancelOrder::class)->execute($order, 'El comprador se arrepintió');
app(MarkOrderAsPaid::class)->execute($order);          // el pago se cobró fuera de línea
app(RefundOrder::class)->execute($order, 25.50, 'Producto devuelto');
```

Cancelar devuelve las unidades reservadas al stock y cancela el pago que nunca se
cobró. `MarkOrderAsPaid` es la forma de confirmar un pago que la tienda cobró por su
cuenta, como el efectivo de una orden contra entrega.

> **Pagar no mueve la orden.** `MarkOrderAsPaid` solo cambia el eje del pago: la orden
> sigue `pending` hasta que el personal la prepara y la envía. Por eso una orden
> pagada se lee con los dos campos, `status` y `payment_status`.

> **El reembolso se registra, no se ejecuta.** La API de Wompi no expone la forma de
> devolver el dinero de un pago, así que el núcleo deja constancia del reembolso, repone
> el stock y cierra la orden; el comerciante aplica la devolución en el panel de Wompi.
> El stock se repone por valor: las unidades se calculan a prorrata del monto devuelto,
> en enteros y nunca por encima de lo que se vendió.

### Los puntos de extensión

Solo hay dos contratos, y los dos tienen una columna que ya los respalda:

| Contrato | Lo que trae el paquete | Cómo lo reemplaza un módulo |
|---|---|---|
| `ShippingRateCalculator` | `ShippingMethodRateCalculator`: el precio del método. | Enlaza su propia implementación: `app()->bind(ShippingRateCalculator::class, ...)`. |
| `PaymentGateway` | `WompiPaymentGateway`. | Registra un driver en el `PaymentGatewayManager`: `app(PaymentGatewayManager::class)->extend('mi-pasarela', ...)`. |

```php
use Tarkontech\SivarCart\Contracts\ShippingRateCalculator;
use Tarkontech\SivarCart\Payments\PaymentGatewayManager;

// Un módulo que cobra según el departamento.
app()->bind(ShippingRateCalculator::class, MiCalculadora::class);

// Un módulo que cobra con otra pasarela.
app(PaymentGatewayManager::class)->extend('mi-pasarela', fn () => new MiPasarela());
```

El driver de un método de pago sale de `payment_methods.driver`; cuando no dice nada,
se usa `config('sivarcart.wompi.driver')`.

No hay un contrato para el IVA: la tasa sale de la categoría fiscal del producto y, si
no tiene, del IVA por defecto de la tienda. Un módulo que necesite otra cosa (precios
sin IVA por producto, retenciones, impuestos por departamento) lo resuelve con sus
propias categorías fiscales, no reemplazando el cálculo del núcleo.

### La facade

La facade solo es azúcar: agrupa los servicios para llegar a ellos desde una plantilla o
un comando.

```php
use Tarkontech\SivarCart\Facades\SivarCart;

SivarCart::carts();       // CartService
SivarCart::customers();   // CustomerService
SivarCart::orders();      // OrderService
SivarCart::payments();    // PaymentService
SivarCart::inventory();   // InventoryService
SivarCart::catalog();     // CatalogService
SivarCart::paymentMethods();  // PaymentMethodService
SivarCart::shippingMethods(); // ShippingMethodService
SivarCart::media();       // MediaService
```

## La tienda del comprador

El paquete trae **la tienda donde el cliente compra**: la portada, el catálogo, la ficha del
producto, el carrito, el checkout, la confirmación del pedido y la cuenta del comprador
(entrar, registrarse y restablecer la contraseña). Es una aplicación de **Inertia y React**,
con su propio bundle ya compilado, así que el comerciante instala el paquete y la tienda
está: sin Node y sin un paso de compilación.

> **La tienda viene encendida por defecto.** Es la respuesta corta a "quiero una tienda que
> funcione": instala el paquete, configura la tienda en el panel y ya tienes una tienda que
> recibe pedidos.

La tienda vive bajo el prefijo de la sección `storefront` de la configuración (`tienda` por
defecto) y se puede apagar con `storefront.enabled`.

### Los dos modos de la tienda

El paquete ofrece **dos maneras de montar la misma tienda**, y **conviven**:

| Modo | Qué es | Cómo se apaga |
|---|---|---|
| **Headless** | La API de la tienda (`api/sivarcart`): el catálogo, el carrito, el checkout y las órdenes en JSON. | `api.enabled = false` |
| **Con interfaz** | La tienda de Inertia y React que trae el paquete. | `storefront.enabled = false` |

Apagar la tienda **no** apaga la API, y apagar la API **no** apaga la tienda. Un comerciante
que quiere su propia interfaz (una app móvil, un *front* hecho a medida) apaga la tienda y
deja la API; un comerciante que quiere una tienda ya funcionando deja las dos.

### Lo que hace la tienda

- **El catálogo** con los filtros de categoría, marca, precio, existencia, búsqueda y
  orden. Los filtros viajan en la dirección, así que el catálogo se puede compartir y recargar.
- **La ficha del producto** con su galería, sus variantes y sus existencias. El comprador
  elige la variante y la pone en el carrito.
- **La transición de la ficha**: la foto del producto viaja desde la tarjeta hasta la ficha y
  vuelve a su tarjeta cuando el comprador pulsa "volver". La tienda usa la API de transiciones de
  vista de Inertia, así que un navegador que no la trae cambia de página igual, solo que sin la
  animación.
- **El carrito** con sus líneas, su código de descuento y sus totales. Los totales los
  calcula el servidor: el cliente solo los muestra.
- **El checkout** con los datos del comprador, la dirección de entrega, el método de envío
  (con su cotización), el método de pago y la nota para la tienda.
- **La confirmación del pedido** con el enlace de pago cuando el método es en línea. Si la
  pasarela falla, la orden existe igual y el comprador puede pedir el enlace otra vez.
- **La cuenta del comprador**: entrar, registrarse, restablecer la contraseña y cambiar el
  perfil.
- **Los formularios de la tienda son de Inertia**: la entrada, el registro, el perfil, la clave,
  el cupón, el checkout y el comprobante del pago se mandan como visitas de Inertia, así que la
  tienda se repinta sola y el comprador nunca ve una pantalla en blanco.
- **La portada configurable**: el hero, su fondo y las secciones que la tienda muestra se
  escriben desde el panel, sin tocar el código.

> **El carrito pide un comprador.** El dominio ya exige una cuenta para completar el pedido,
> así que la tienda manda al comprador a la pantalla de entrada y lo devuelve al carrito o al
> checkout de donde venía.

### La portada configurable

La portada —la pantalla donde entra el comprador— **se configura desde el panel**. La página
**"Portada de la tienda"** (`/sivarcart/admin/homepage`) escribe:

- **El hero**: el título, el subtítulo, el párrafo y el botón. El botón apunta a una ruta de la
  tienda (`/tienda/productos`) o a una dirección de internet; una dirección externa se abre
  como un enlace y no como una visita de la tienda.
- **El fondo del hero**: una imagen y el velo que se le pone encima para que el texto se lea.
  El velo usa el color del fondo de la tienda, y el merchant puede escribir el suyo. Las dos
  imágenes se quitan también: el botón de la papelera las borra y el hero vuelve a su color.
- **Las secciones** que la tienda muestra, en el orden en que las muestra.

Las secciones son seis: la **portada** (el hero), las **categorías**, los **destacados**, las
**marcas**, las **ofertas** y las **novedades**. Cada una se enciende, se apaga, se ordena y
se le puede cambiar el título.

| Sección | Qué muestra |
|---|---|
| Portada | El hero, con los textos y el fondo que escribió el merchant |
| Categorías | Las categorías con las que el comprador empieza |
| Destacados | Los productos que la tienda recomienda (`is_featured`) |
| Marcas | Las marcas del catálogo |
| Ofertas | Los productos con descuento: su precio comparativo es mayor que su precio |
| Novedades | Los productos publicados más recientemente |

> **La portada arranca igual que siempre.** Sin tocar nada, la tienda muestra el hero, las
> categorías y los destacados, que es como la ha mostrado siempre. Las otras tres secciones
> esperan a que el merchant las pida.

La configuración vive en la fila de la tienda (`sivarcart_stores`): los textos del hero en sus
propias columnas y la lista de las secciones en `homepage_sections`. El paquete no usa tablas
de ajustes de forma libre: cada cosa que el merchant configura tiene su columna o su forma.

Las reglas de la pantalla:

- El botón del hero solo acepta rutas internas (`/tienda/...`) o direcciones `http`/`https`.
- El color del fondo es un hexadecimal (`#1d4ed8`).
- El velo va de 0 a 100: 0 deja la foto limpia y 100 la tapa.
- Las secciones que el paquete no conoce se descartan, y las que faltan vuelven con su valor
  por defecto.
- Los productos de cada sección solo se buscan cuando la sección está encendida. Cuántos son
  lo dice `storefront.homepage.products_limit` (8 por defecto); los destacados usan el tamaño
  de página del catálogo (`storefront.per_page`).
- El fondo y la imagen del hero se quitan con el botón de la papelera, que pregunta antes de
  hacerlo. La imagen va con su archivo: el store no guarda la dirección de un archivo que ya no
  está.

### Los tokens de la tienda

La tienda **no usa ningún color de la paleta de Tailwind**. Todos sus colores son *tokens
semánticos* —`bg-background`, `text-foreground`, `bg-primary`, `bg-muted`, `border-border`—,
así que un tema es un cambio del CSS y nunca un cambio de los componentes.

Los tokens viajan en la hoja de estilo del paquete y los cambia la configuración:

```php
'storefront' => [
    'theme' => [
        'primary' => '#1d4ed8',
        'primary_foreground' => '#ffffff',
        'destructive' => '#b91c1c',
        'success' => '#15803d',
        'warning' => '#b45309',
        'radius' => '0.5rem',
        'font' => 'system-ui, -apple-system, "Segoe UI", sans-serif',
    ],
],
```

La tienda tiene su propio tema y no el del panel: son dos caras de la misma tienda, y cada
una lleva su marca.

La hoja de estilo de la tienda se sirve en `/tienda/assets/{version}/storefront.css`. Si tu
aplicación tiene sus propias hojas, se cargan después con `storefront.stylesheets`, así que
ganan.

### Los niveles de sobreescritura

La tienda se puede cambiar de cuatro maneras, y cada una cuesta algo distinto:

| Nivel | Qué cambia | Costo |
|---|---|---|
| **1. Los tokens** | Los colores, el radio y la tipografía | Cero |
| **2. El bundle** | Toda la interfaz, compilada por ti | Node y Vite |
| **3. El código** | Componentes y pantallas sueltas, en TypeScript | Node y Vite |
| **4. La vista raíz** | El `<head>`, los datos de la página y el montaje | Cero |

#### Nivel 2 — El bundle

El paquete sirve su propio bundle. Si compilas el tuyo, **el tuyo gana**, sin tocar la
configuración del paquete:

```bash
# 1. Publica el fuente de la tienda.
php artisan vendor:publish --tag="sivarcart-storefront-source"

# 2. Escribe tu propia entrada en resources/js/sivarcart/storefront.tsx
#    y añade la entrada a tu vite.config.js.

# 3. Compila.
npm run build
```

El paquete mira el manifiesto de tu aplicación y, cuando encuentra la entrada
`resources/js/sivarcart/storefront.tsx`, carga tu bundle en lugar del suyo.

> **`vendor:publish` nunca sobrescribe un archivo que ya existe**, así que una personalización
> sobrevive a una actualización del paquete.

#### Nivel 3 — El código

El fuente de la tienda se publica con su propio tag:

```bash
php artisan vendor:publish --tag="sivarcart-storefront-source"
```

Queda en `resources/js/sivarcart/storefront/`, con los componentes de shadcn, las pantallas y
los layouts. Edita lo que quieras y compila.

#### Nivel 4 — La vista raíz

La vista que monta la tienda se publica con un tag propio, para quien quiera cambiar el
`<head>`, los datos de la página o el favicon:

```bash
php artisan vendor:publish --tag="sivarcart-storefront-view"
```

### La tienda no rompe tu Inertia

La tienda es una **segunda aplicación de Inertia**, con su propia vista raíz y su propio
middleware: una aplicación que ya tiene un Inertia de su propio lo mantiene intacto. Sus
páginas se llaman `Storefront/...` y las del panel `Admin/...`, así que nunca se mezclan.

La tienda habla español, y los textos viajan del servidor a los componentes. El
[idioma del frontend](#el-idioma-del-frontend) cuenta cómo lo decide el paquete.

## La API de tienda

El núcleo expone la **API de tienda**: el catálogo, el carrito, el checkout, las órdenes del
comprador y la cuenta del comprador. Es el modo **headless** de la tienda, para el
comerciante que quiere su propia interfaz: una app móvil, un *front* hecho a medida o un
cliente que habla JSON. El **panel de administración del personal** y la **tienda del
comprador** también viven en el núcleo.

Las rutas las registra el paquete: la aplicación no tiene que publicarlas. Viven bajo el
prefijo de la sección `api` de la configuración (`api/sivarcart` por defecto) y se pueden
apagar con `api.enabled`.

| Método | Ruta | Qué hace | Sesión |
|---|---|---|---|
| `GET` | `/products` | El catálogo, con los filtros de `CatalogFilters`. | — |
| `GET` | `/products/{uuid}` | Un producto con sus variantes y sus imágenes. | — |
| `GET` | `/categories` | Las categorías del catálogo. | — |
| `GET` | `/brands` | Las marcas del catálogo. | — |
| `POST` | `/account/register` | Crea la cuenta del comprador y lo deja dentro. | — |
| `POST` | `/account/login` | Entra el comprador. | — |
| `POST` | `/account/logout` | Sale el comprador. | — |
| `POST` | `/account/password/email` | Manda el enlace que restablece la contraseña. | — |
| `GET` | `/account` | La cuenta del comprador. | ✔ |
| `PATCH` | `/account` | Actualiza el perfil del comprador. | ✔ |
| `PUT` | `/account/password` | Cambia la contraseña del comprador. | ✔ |
| `GET` | `/account/addresses` | Las direcciones guardadas del comprador. | ✔ |
| `GET` | `/cart` | El carrito del comprador. | ✔ |
| `POST` | `/cart/items` | Pone una variante en el carrito. | ✔ |
| `PATCH` | `/cart/items/{id}` | Cambia las unidades de una línea. | ✔ |
| `DELETE` | `/cart/items/{id}` | Saca una línea del carrito. | ✔ |
| `POST` | `/cart/coupon` | Aplica un código de descuento. | ✔ |
| `DELETE` | `/cart/coupon` | Quita el código de descuento. | ✔ |
| `DELETE` | `/cart` | Vacía el carrito. | ✔ |
| `GET` | `/checkout/options` | Los métodos de pago, los de envío, los departamentos y la tienda. | ✔ |
| `POST` | `/checkout/shipping-quote` | Cuánto cuesta el envío de un método. | ✔ |
| `POST` | `/checkout` | Coloca la orden del carrito. | ✔ |
| `GET` | `/orders` | Las órdenes del comprador. | ✔ |
| `GET` | `/orders/{uuid}` | Una orden del comprador. | ✔ |
| `POST` | `/orders/{uuid}/payment` | El enlace para pagar la orden. | ✔ |

```bash
# El catálogo es público.
curl "http://localhost/api/sivarcart/products?sort=price_asc&per_page=24"

# El comprador entra y su carrito lo espera.
curl -c cookies.txt -X POST http://localhost/api/sivarcart/account/login \
    -H "Content-Type: application/json" \
    -d '{"email":"ana@example.com","password":"su-contrasena"}'

curl -b cookies.txt -X POST http://localhost/api/sivarcart/cart/items \
    -H "Content-Type: application/json" \
    -d '{"variant_id":12,"quantity":2}'

curl -b cookies.txt -X POST http://localhost/api/sivarcart/checkout \
    -H "Content-Type: application/json" \
    -d '{"customer_name":"Ana Guzmán","shipping_address":{"address_line1":"Calle 1","municipality":"San Salvador","department":"San Salvador"}}'
```

El comprador se autentica con el guard que el paquete registra (`sivarcart`), así que la
sesión es una **cookie**: la API sirve para una tienda de mismo origen o para una Single Page
Application servida por la misma aplicación. Una aplicación de otro origen necesita que la
aplicación configure CORS con credenciales, y una aplicación móvil necesitaría tokens, que el
paquete no trae.

> **La tienda del comprador es de la aplicación.** El núcleo expone la API de tienda, el
> dominio y el panel del personal; la tienda que ve el comprador (la que le vende al público)
> la arma la aplicación que instala el paquete, con el framework que prefiera.

### Los errores de la API

Los errores del dominio salen con el código que los distingue y con el estado que les
corresponde:

```json
{ "message": "El cupón \"BIENVENIDA\" no existe.", "code": "coupon_not_applicable" }
```

| Error | Estado | `code` |
|---|---|---|
| El comprador no ha iniciado sesión | 401 | `customer_required` |
| El correo ya está en uso | 409 | `customer_already_exists` |
| El carrito no sirve para la operación | 409 | `invalid_cart_state` |
| El cupón no existe o no se puede aplicar | 422 | `coupon_not_applicable` |
| No hay unidades disponibles | 422 | `insufficient_stock` |
| El documento no tiene el formato de su tipo | 422 | `invalid_document` |
| La pasarela de pago falló | 502 | `payment_gateway_failed` |
| Cualquier otro error del dominio | 422 | `sivar_cart_exception` |

Los errores de validación los responde Laravel: un **422** con la lista de los campos que no
cuadran, en el idioma de la aplicación. La API habla el idioma de la aplicación, así que sus
errores no son los del frontend: el panel y la tienda los dicen en español.

## El panel de administración

El paquete trae el **panel del personal de la tienda**: el tablero, los pedidos, los pagos, el catálogo (los
productos, las categorías, las marcas, los métodos de envío y los de pago), los clientes, los
ajustes de la tienda, la portada de la tienda, los roles y el personal. Vive bajo el prefijo de
la sección `admin` de la configuración (`sivarcart/admin` por defecto) y se puede apagar con
`admin.enabled`.

El panel es una aplicación de **Inertia y React**: sus pantallas son componentes de React, su
hoja de estilo es **Tailwind 4** con el sistema de diseño de **shadcn/ui** sobre Base UI, y su
código está escrito en TypeScript.

La navegación del panel vive en una **barra lateral**: la de shadcn/ui, con su proveedor, su
riel y sus grupos, escrita sobre Base UI como el resto del panel. En una pantalla ancha el
personal puede plegarla hasta quedar solo en los iconos —con el botón de la cabecera o con
`Ctrl+B`/`Cmd+B`— y el panel la recuerda como la dejó, porque el estado vive en una cookie.
En una pantalla angosta la navegación es un cajón que se abre sobre el contenido. Los grupos
y los iconos de las páginas los manda el servidor, así que el personal ve solo las páginas que
su permiso deja ver, cada una en su grupo y con su icono.

La cabecera del panel lleva el **breadcrumb** de la página: el layout lo dibuja y cada página
configura sus items con el prop `breadcrumbs`, un arreglo de objetos con la clave de la página
del panel (`key`) y el texto del item (`title`).

```tsx
<PanelLayout breadcrumbs={[{ key: 'products' }, { title: 'Editar' }]}>
```

Un item que nombra una página del panel toma su nombre y su dirección de la navegación; uno que
solo lleva un texto es una hoja del camino.

El panel habla español: el [idioma del frontend](#el-idioma-del-frontend) cuenta cómo lo
decide el paquete.

> **El panel no le pide Node a nadie.** El paquete trae el bundle del panel ya compilado y lo
> sirve él mismo, así que el comerciante instala el paquete y el panel está. Node solo hace
> falta para *desarrollar* el panel o para escribir tu propia interfaz.

El panel **no autentica a nadie**: usa los usuarios, el guard y la sesión de la aplicación. La
pantalla de entrada del panel es solo la pantalla de ese guard.

El panel **sí cierra la sesión**: el menú del personal, en el pie de la barra lateral, manda a
`POST sivarcart/admin/logout`, que cierra el guard de la aplicación y devuelve al personal a la
pantalla de entrada —la del panel o la de tu aplicación, según `admin.login`—. Es un `POST` y no
un `GET`, así que un enlace que un tercero te mande no puede cerrar tu sesión. La sesión cambia
de identificador pero no se tira: los compradores de la tienda la comparten con el personal, así
que cerrar el panel no cierra la tienda.

> **El modelo del usuario tiene que llevar el trait de los roles.** Sin
> `HasStoreRoles` el panel no sabe qué permisos tiene el personal, así que manda a su pantalla
> de instalación, que explica qué hacer.

```php
use Tarkontech\SivarCart\Models\Concerns\HasStoreRoles;

class User extends Authenticatable
{
    use HasStoreRoles;
}
```

### Lo que el panel escribe

El panel no es de lectura: escribe el catálogo, el personal, los pedidos y los ajustes de la
tienda. Cada escritura pide su propio permiso, y el permiso se pide **en el servidor**: el
panel esconde los botones al personal que no los tiene, pero la ruta los negaría igual.

| Permiso | Qué deja escribir |
|---|---|
| `catalog.update` | Los productos y sus variantes, sus imágenes, las categorías, las marcas, los métodos de envío y los de pago |
| `orders.update` | Mover un pedido, reembolsarlo y registrar su devolución |
| `settings.update` | Los ajustes de la tienda, su logo, su favicon y la portada de la tienda |
| `roles.update` | Los permisos que da cada rol de la tienda |
| `staff.update` | Dar de alta al personal y asignarle o quitarle sus roles |

Leer es otra cosa: `catalog.view`, `orders.view`, `payments.view`, `customers.view`, `settings.view`,
`roles.view` y `staff.view` dejan ver. El vocabulario completo está en
`Tarkontech\SivarCart\Admin\AdminPermissions`, y el seeder de los roles del paquete deja
`catalog.*`, `orders.*`, `payments.*` y `customers.*` al administrador y `catalog.view`,
`orders.view`, `orders.update`, `payments.view` y `customers.view` al empleado.

> **Dar de baja al personal no borra al usuario de tu aplicación.** El panel le quita los roles
> de la tienda, así que deja de ver el panel, y tu aplicación conserva el usuario. Borrar
> usuarios es cosa de tu aplicación, no del paquete.

Los roles de la tienda pueden llevar un comodín (`*` para todo, `catalog.*` para el grupo del
catálogo). El panel los muestra como tal y los conserva cuando el personal no los tocó, así que
guardar un rol no le quita en silencio un permiso que el comodín daba.

### Los cuatro niveles de sobreescritura

El panel se puede cambiar de cuatro maneras, y cada una cuesta algo distinto:

| Nivel | Qué cambia | Costo |
|---|---|---|
| **0. La página entera** | El panel pone el enlace y tu aplicación responde | Cero |
| **1. Los tokens** | Los colores, el radio y la tipografía | Cero |
| **2. El bundle** | Toda la interfaz, compilada por ti | Node y Vite |
| **3. El código** | Componentes y pantallas sueltas, en TypeScript | Node y Vite |

#### Nivel 0 — La página entera

El panel tiene un registro de páginas. La aplicación registra las suyas y el panel las pone en
la navegación, con el permiso que necesitan:

```php
use Tarkontech\SivarCart\Facades\SivarCart;

// app/Providers/AppServiceProvider.php
SivarCart::admin()->page(
    key: 'quick-view',
    label: 'Vista rápida',
    icon: 'shopping-bag',           // el nombre del icono, de lucide
    group: 'sivarcart::admin.groups.store',
    permission: 'orders.view',
    component: 'Admin/QuickView',   // el nombre del componente de React
);
```

La página queda en `/sivarcart/admin/quick-view` y el enlace aparece en la barra lateral. El
componente es el **nombre** del componente, el mismo que resuelve el bundle del panel. El
`group` es el texto del grupo —o la clave de una traducción, si el grupo lo pone el paquete—
y el `icon` es el nombre de un icono de lucide; un icono que el panel no conoce muestra el
del tablero, así que una página de la aplicación nunca rompe la navegación.

Si lo que quieres es una ruta de tu aplicación, pasa la ruta y el paquete solo pone el enlace:

```php
SivarCart::admin()->page(
    key: 'quick-view',
    label: 'Vista rápida',
    route: 'mi.quick-view',
);
```

El tablero también acepta widgets, que se renderizan en una rejilla debajo de los contadores:

```php
SivarCart::admin()->widget(
    key: 'ventas-de-hoy',
    component: 'Admin/Widgets/VentasDeHoy',
    props: new VentasDeHoyProps(),
);
```

#### Nivel 1 — Los tokens

**El panel no usa ningún color de la paleta de Tailwind.** Todos sus colores son *tokens
semánticos* —`bg-background`, `text-foreground`, `bg-primary`, `bg-muted`, `border-border`—,
así que un tema es un cambio del CSS y nunca un cambio de los componentes.

Los tokens viajan en la hoja de estilo del paquete y los cambia la configuración:

```php
'admin' => [
    'theme' => [
        'primary' => '#1d4ed8',
        'primary_foreground' => '#ffffff',
        'destructive' => '#b91c1c',
        'success' => '#15803d',
        'warning' => '#b45309',
        'radius' => '0.5rem',
        'font' => 'system-ui, -apple-system, "Segoe UI", sans-serif',
    ],
],
```

La hoja de estilo del paquete se sirve en `/sivarcart/admin/assets/{version}/admin.css`. Si tu
aplicación tiene sus propias hojas, se cargan después con `admin.stylesheets`, así que ganan.

El panel **no pide Node a nadie**: el bundle viaja con el paquete ya compilado y el propio
paquete lo sirve. La dirección de cada archivo lleva el hash de su contenido, así que el
navegador nunca se queda con un bundle que ya no es el que trae el paquete.

> **La versión es una carpeta de la dirección y no una consulta.** El bundle está partido en
> piezas y las piezas se piden entre ellas con direcciones relativas, así que la carpeta de la
> versión viaja con ellas: el navegador pide el bundle entero y nunca mezcla el bundle de una
> versión con el de otra.

#### Nivel 2 — El bundle

El paquete sirve su propio bundle. Si compilas el tuyo, **el tuyo gana**, sin tocar la
configuración del paquete:

```bash
# 1. Publica el fuente del panel.
php artisan vendor:publish --tag="sivarcart-admin-source"

# 2. Escribe tu propia entrada en resources/js/sivarcart/admin.tsx
#    y añade la entrada a tu vite.config.js.

# 3. Compila.
npm run build
```

El paquete mira el manifiesto de tu aplicación y, cuando encuentra la entrada
`resources/js/sivarcart/admin.tsx`, carga tu bundle en lugar del suyo.

> **`vendor:publish` nunca sobrescribe un archivo que ya existe**, así que una personalización
> sobrevive a una actualización del paquete.

#### Nivel 3 — El código

Hay dos caminos, y se complementan.

**Publicar el fuente.** Lo que el comerciante edita es suyo:

```bash
php artisan vendor:publish --tag="sivarcart-admin-source"
```

Queda en `resources/js/sivarcart/`, con los componentes de shadcn, las pantallas y los layouts.
Edita lo que quieras y compila.

**El registro de shadcn.** El paquete publica un registro de shadcn, así que la CLI de shadcn
instala el panel de una vez, con sus dependencias y sus variables CSS:

```bash
npx shadcn@latest registry add @sivarcart=https://raw.githubusercontent.com/tarkontech/sivarcart/main/registry/{name}.json
npx shadcn@latest add @sivarcart/admin
```

El registro trae también la tienda (`@sivarcart/storefront`) y sus componentes sueltos
(`@sivarcart/storefront-product-card`, `@sivarcart/storefront-cart-totals`,
`@sivarcart/storefront-link-button` y `@sivarcart/storefront-empty-state`).

El root view del panel, que es el archivo de Blade que monta la aplicación, se publica con un
tag propio, para quien quiera cambiar el `<head>` o el logo:

```bash
php artisan vendor:publish --tag="sivarcart-panel-view"
```

### Lo que el panel todavía no trae

El catálogo y los clientes son **de lectura**. El alta y la edición de productos, variantes,
categorías, marcas, métodos de envío y métodos de pago todavía no están: son la fase siguiente,
y son la capa de escritura del catálogo.

## El idioma del frontend

**El panel y la tienda hablan español.** El paquete no trae dos idiomas para el frontend:
trae uno solo, y el panel y la tienda lo hablan sin importar el idioma de la aplicación que
instala el paquete.

Los textos viajan del servidor a los componentes. El middleware de Inertia del panel y el de
la tienda comparten la prop `text` con los textos ya escritos en español, y la prop `locale`
con el locale de la tienda (`es_SV`), que es el que le da el formato del dinero.

```php
// La prop "text" del panel y de la tienda.
[
    'title' => 'Administración',
    'dashboard' => ['title' => 'Panel', /* ... */],
    'orders' => ['title' => 'Pedidos', /* ... */],
    // ...
]
```

El resto del paquete sigue hablando el idioma de la aplicación: los correos al comprador, las
etiquetas de los enums que consume la API y los errores que responde la API de tienda.

### Los errores de los formularios

Laravel solo trae el grupo `validation` en inglés, así que el paquete trae los suyos en
`lang/es/validation.php`. El panel y la tienda los leen, así que el error que el comprador y
el personal leen debajo de un formulario sale en español.

```php
// El error que el personal lee debajo del formulario de un producto.
'El campo nombre es obligatorio.'
```

Si la aplicación publica su propio grupo `validation` (`lang/es_SV/validation.php`), sus
mensajes ganan y el paquete solo llena los huecos que ella deja.

### Los archivos de idioma

| Archivo | Qué guarda |
| --- | --- |
| `lang/es/admin.php` | Los textos del panel |
| `lang/es/storefront.php` | Los textos de la tienda |
| `lang/es/validation.php` | Los mensajes de las reglas de validación |
| `lang/es/messages.php` | Los correos al comprador y las etiquetas de los enums |
| `lang/en/messages.php` | Lo mismo, en inglés, para las aplicaciones que hablan inglés |

`lang/es_SV/` es el idioma de la tienda: sus archivos apuntan a los de `lang/es/`, así que los
textos en español viven en un solo sitio.

Los archivos se publican con el tag `sivarcart-lang`:

```bash
php artisan vendor:publish --tag="sivarcart-lang"
```

## Configuration

`config/sivarcart.php` trae los valores por defecto de la tienda, los prefijos de
numeración de órdenes y pagos, la vida del carrito, la sección `api` de la API de tienda, la
sección `storefront` de la tienda del comprador, la sección `admin` del panel de
administración, la configuración de Wompi (ruta del webhook, ruta del redirect y las formas
de pago habilitadas), las dos claves de autenticación del personal de la tienda y la sección
`buyers` de la cuenta del comprador.

Las claves de autenticación son `null` por defecto, y en ese caso el paquete lee el
modelo del proveedor `users` y el guard por defecto de `config/auth.php`. Solo hay que
tocarlas cuando la aplicación usa otro modelo de usuario u otro guard:

```php
'auth' => [
    'model' => null,   // Por defecto: config('auth.providers.users.model').
    'guard' => null,   // Por defecto: config('auth.defaults.guard').
],
```

La cuenta del comprador tiene su propia sección, con el guard que el paquete registra,
el broker de las contraseñas y las rutas de la aplicación a las que apuntan los enlaces
del correo:

```php
'buyers' => [
    'guard' => 'sivarcart',              // El guard del comprador.
    'provider' => 'sivarcart',           // El provider del comprador.
    'password_reset_table' => 'sivarcart_password_reset_tokens',
    'password_expire_minutes' => 60,     // La vida del token del restablecimiento.
    'password_reset_route' => null,      // La pantalla de la tienda, si la tienda está encendida.
    'email_verification_route' => 'verification.verify',
],
```

> **La pantalla que cambia la contraseña es la de la tienda** cuando la tienda está encendida:
> el paquete la dibuja y el enlace del correo apunta ahí. Una aplicación que quiere su propia
> pantalla la declara y nombra su ruta en `password_reset_route`.
>
> La **verificación del correo** sigue siendo de la aplicación: la tienda no la dibuja, así
> que la ruta sigue siendo `email_verification_route`.

Los correos al comprador se controlan desde la base de datos (ver *Los correos al
comprador*), y la configuración solo pone el valor por defecto:

```php
'notifications' => [
    // El valor que se usa para las notificaciones que no tienen fila guardada.
    'enabled' => true,

    // La dirección desde la que salen los correos. Con null gana el "mail.from"
    // de la aplicación.
    'from' => null,
],
```

El carrito tiene fecha de caducidad, y su vida sale de aquí:

```php
'cart' => [
    'ttl_days' => 30,   // Los días que vive un carrito antes de caducar.
],
```

Un carrito que caducó no se le vuelve a dar al comprador: se le crea uno nuevo, y el viejo lo
borra el comando `sivarcart:prune-carts`, que el paquete programa una vez al día.

El panel de administración se monta con la sección `admin`:

```php
'admin' => [
    'enabled' => true,
    'prefix' => 'sivarcart/admin',
    'middleware' => ['web'],

    // El guard del personal. Con null gana el guard por defecto de la aplicación.
    'guard' => null,

    'login' => [
        'enabled' => true,   // El panel trae su propia pantalla de entrada.
        'route' => null,     // O la ruta de entrada de la aplicación.
    ],

    // El tema del panel. Los valores son variables CSS.
    'theme' => [
        'primary' => '#1d4ed8',
        'radius' => '0.5rem',
    ],

    // Hojas de estilo de la aplicación. Se cargan después de la del panel.
    'stylesheets' => [],

    'per_page' => 25,
],
```

La API de tienda se monta con la sección `api`:

```php
'api' => [
    'enabled' => true,            // Apaga la API sin desinstalar el paquete.
    'prefix' => 'api/sivarcart',  // Donde viven las rutas de la API.
    'middleware' => ['api'],      // El grupo de middleware de la aplicación.
    'rate_limit' => 60,           // Peticiones por minuto y comprador.
],
```

El limitador cuenta las peticiones de cada comprador por separado, y las de los que no han
iniciado sesión por IP. La API **siempre** responde JSON, así que un cliente que no manda la
cabecera `Accept: application/json` recibe un error en JSON y no una página.

Las imágenes de la tienda se guardan con la sección `media`, que dice dónde viven los
archivos y cómo son las miniaturas (ver *Los medios*):

```php
'media' => [
    'disk' => 'public',
    'max_size' => 10240,                 // El tamaño máximo de un archivo, en KB.
    'mimes' => ['jpg', 'jpeg', 'png', 'webp'],
    'queue_conversions' => false,         // Las miniaturas se hacen al subir el archivo.
    'thumbnails' => [
        'thumb' => ['width' => 300, 'height' => 300],
        'medium' => ['width' => 800, 'height' => 800],
    ],
],
```

Las credenciales de Wompi se guardan cifradas en `sivarcart_payment_methods.credentials`,
de modo que el comerciante puede tener una cuenta por tienda. Cuando el método de pago
no tiene credenciales propias, se usan las del paquete `rmirandasv/laravel-wompi`
(`WOMPI_CLIENT_ID` y `WOMPI_CLIENT_SECRET`).

Los ajustes que el comerciante cambia seguido, como el nombre, el logo, el IVA o el
horario, viven en la tabla `sivarcart_stores` y se editan desde el panel de la aplicación
que instala el paquete.

## Changelog

Please see [CHANGELOG](CHANGELOG.md) for more information on what has changed recently.

## Contributing

Thank you for considering contributing to SivarCart! Please review our
[contributing guide](.github/CONTRIBUTING.md) to get started.

## Security Vulnerabilities

Please review [our security policy](.github/SECURITY.md) on how to report security vulnerabilities.

## Credits

- [Ronald Miranda](https://github.com/tarkontech)
- [All Contributors](../../contributors)

## License

SivarCart is open-sourced software licensed under the [MIT license](LICENSE.md).
