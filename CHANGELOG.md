# Release Notes

## [Unreleased](https://github.com/tarkontech/sivarcart/compare/v0.2.0...main)

## [v0.2.0](https://github.com/tarkontech/sivarcart/tree/v0.2.0) - 2026-12-09

### El detalle del pedido muestra los productos y confirma los cambios

- **cada línea del pedido muestra el producto del catálogo**: el nombre del producto, la variante que se compró y el SKU de la línea. Cuando el producto ya no está en el catálogo, se queda el nombre con el que se vendió la línea
- **cambiar el estado del pedido se confirma**: un diálogo dice a qué estado va a pasar el pedido y advierte que el cambio no se puede deshacer. Rechazar un comprobante pide su propia confirmación
- **el estado del pago se aclara**: la tarjeta de pago dice si la orden está pagada o no, y la línea de tiempo muestra cómo estaba el pago en ese momento
- **el panel trae un componente `Dialog`**: vive en el registro de shadcn del paquete y usa tokens semánticos como el resto del panel

### Mantenimiento

- **el job de frontend vuelve a correr**: apuntaba a un SHA de `actions/setup-node` que no existe, y ahora instala con pnpm. `pnpm-lock.yaml` queda como único lockfile y `package-lock.json` se elimina. Ese job está en verde
- **el workbench corre en Laravel 12 y 13**: el modelo de usuario declara `$fillable` y `$hidden` en lugar de los atributos que solo existen en Laravel 13
- **el análisis estático exige larastan 3.15 y phpstan 2.3**, y el type coverage su plugin 4.0.6 o 5.1 y su motor 2.5.1
- **los assets del panel y de la tienda se recompilan** con las dependencias que fija `pnpm-lock.yaml`

### Pendiente

- **la matriz de PHP sigue en rojo**: sus 24 lanes fallan por causas que no vienen de este release. Una carrera de PHPStan en Windows al escribir `bootstrap/cache/services.php` en paralelo, el arranque del workbench en Windows, `BadMethodCallException` con las versiones mínimas y cuatro pruebas que fallan en Ubuntu `prefer-stable`: `AdminOverrideTest` en todas las versiones de PHP, y `FrontendLanguageTest`, `OrderNotificationTest` y `AccountNotificationsTest` en PHP 8.3. La suite completa pasa en local

## [v0.1.0](https://github.com/tarkontech/sivarcart/tree/v0.1.0) - 2026-12-07

### El detalle del pedido se lee de un vistazo

- **el número del pedido está en la cabecera**: con la fecha de la orden al lado y un botón que lo
  copia al portapapeles, para no escribirlo a mano
- **los movimientos del pedido son una fila de píldoras**: el personal ve a qué estados puede llevar
  el pedido y los alcanza de un clic, cada uno con el color de lo que abre
- **la orden se resume**: una tarjeta con el total, las unidades compradas y el desglose del
  subtotal, el descuento, el impuesto y el envío
- **los productos llevan su número de línea**: la tabla muestra la línea, el producto, la
  cantidad, el precio y el subtotal, con los totales alineados a la derecha
- **el reembolso y la devolución tienen su propia tarjeta**: el monto a reembolsar con su símbolo,
  el motivo del movimiento y hasta dónde llega el reembolso
- **el comprador, el pago y las acciones se leen de un vistazo**: el comprador con sus iniciales y
  su teléfono, el pago con su referencia, su monto, su método y su medio, y los movimientos del
  pedido con su color
- **la historia del pedido es una línea de tiempo**: cada cambio —la orden creada, el pedido
  enviado, el pago confirmado— lleva su ícono, su fecha y el estado del pago en ese momento, así
  que se lee qué pasó y cuándo
- la suite lo vigila: pruebas nuevas cubren la tasa de impuesto de las líneas, el orden de la
  historia, el estado del pago en cada momento y el color de cada movimiento

### Los pagos se pueden auditar

- **el detalle del pedido dice cómo se pagó**: una tarjeta "Pago" con la referencia del pago, el
  monto, el método que eligió el comprador, el medio con el que llegó el dinero y la fecha
- **las transacciones se ven una por una**: cada intento que reportó la pasarela con su fecha, su
  medio, su estado, su id de transacción, su código de autorización, su id de enlace y si fue un
  cobro real o una prueba
- **el aviso de Wompi se lee**: cada transacción abre el aviso que envió la pasarela con los
  nombres de los campos en español y la ruta del campo al lado, sin perder ni un campo
- **hay una página de pagos**: la lista de los pagos de la tienda con búsqueda por los números que
  escribió la pasarela y filtros por estado y método, para conciliar con el tablero de Wompi
- **el medio se puede confirmar**: al marcar como pagado un cobro que recogió la tienda, el
  personal puede dejar el medio que eligió el comprador o cambiarlo, y anotar la referencia del
  cobro y una nota

### La tienda del comprador se ve como una tienda

- **la portada es una portada**: el nombre de la tienda, lo que ofrece y el camino al catálogo, con las
  categorías a un clic y los destacados debajo
- **el catálogo filtra en una columna**: la búsqueda, las categorías, las marcas, el precio y las
  existencias viven en un panel pegado al borde, y el orden de la lista en una barra arriba
- **el carrito muestra lo que se va a comprar**: cada línea trae su foto, su código y un control de
  unidades, y el resumen es una caja que acompaña al comprador mientras baja
- **el checkout va paso a paso**: los pasos de arriba y las secciones numeradas —tus datos, la
  dirección, el envío, el pago y la nota— ordenan lo que hay que llenar, y el resumen queda a la
  derecha con el botón de confirmar
- **los pedidos se siguen en un panel**: el comprador ve sus pedidos en una columna, con su estado,
  el estado de su pago, las fotos de lo que compró y su total
- **el pedido cuenta su historia**: la línea de tiempo —pendiente, en preparación, enviado,
  entregado— le dice al comprador dónde está su pedido
- **el panel del comprador tiene su propia barra**: sus datos, sus pedidos y sus direcciones, con el
  lugar en el que está pintado en el color de la marca
- **los estados tienen color y las fotos tienen su lugar**: el estado del pedido y el de su pago se
  leen de un vistazo, y las imágenes que faltan dejan un espacio y no un hueco roto
- **las categorías ya no ensanchan la cabecera**: viven en un panel que se abre bajo la cabecera, con
  su foto y las subcategorías debajo, y los nombres largos se cortan con puntos suspensivos en vez de
  partirse en dos líneas
- **el menú de la tienda y el filtro del catálogo hablan el mismo idioma**: las categorías viajan
  con su id, así que el enlace de una categoría filtra el catálogo en vez de devolver al comprador
  a la portada
### El panel tiene barra lateral

- **la navegación vive en una barra lateral**: la de shadcn/ui, con su proveedor, su riel y sus
  grupos, escrita sobre Base UI como el resto del panel
- **la barra lateral se pliega hasta quedar en los iconos**: el botón de la cabecera —o
  `Ctrl+B`/`Cmd+B`— la dobla, y el personal la encuentra como la dejó, porque el estado del
  pliegue vive en una cookie
- **en una pantalla angosta la navegación es un cajón**: la barra lateral se vuelve un drawer
  que se abre sobre el contenido del panel
- **la navegación llega del servidor y llega agrupada**: cada página del panel pertenece a un
  grupo —Tienda, Catálogo, Configuración— y el personal ve solo las páginas que su permiso
  deja ver
- **cada página trae su icono**: el nombre del icono viaja del servidor, así que una página
  que registra la aplicación aparece con el suyo sin tocar el paquete
- **la barra de scroll es del panel y no del sistema**: delgada y del color del borde, y la de
  la barra lateral solo aparece cuando el personal pasa el cursor por encima o la recorre
- **el personal del panel vive en un menú desplegable**: el pie de la barra lateral muestra
  solo el avatar y el nombre, y el desplegable —que se abre hacia arriba— enseña el nombre
  con el rol, una línea de separación y el ítem de cerrar la sesión, que sigue mandando a
  `POST sivarcart/admin/logout`

### El panel cierra la sesión

- **el personal tiene un botón para cerrar la sesión**: la cabecera del panel lo muestra junto al
  nombre y a los roles, y manda a `POST sivarcart/admin/logout`
- **cierra el guard de la aplicación**: el panel no tiene usuarios propios, así que cierra la
  sesión del guard que lo dejó entrar y devuelve al personal a la pantalla de entrada —la del
  panel o la de la aplicación, según `admin.login`
- **es un POST y no un GET**: un enlace que un tercero mande no puede cerrar la sesión del
  personal
- **la sesión de la tienda no se tira**: cambia de identificador y renueva el token del CSRF, pero
  los compradores de la tienda la comparten con el personal, así que cerrar el panel no cierra la
  tienda

### El comprobante de una transferencia bancaria

- **el comprador sube el comprobante desde su pedido**: la tienda le muestra las instrucciones
  del metodo de pago —los datos de la cuenta— y el campo para adjuntar la captura o el
  documento, despues de comprar; lo puede reenviar mientras el pago no este liquidado
- **el metodo de pago decide si pide comprobante**: la bandera `requires_receipt` se enciende
  en el panel y el paquete la copia al pago cuando se coloca la orden, asi que los pedidos
  antiguos conservan la regla con la que se vendieron aunque el metodo cambie despues
- **el comprobante vive en un disco privado**: un comprobante bancario lleva datos financieros
  del comprador, asi que lo sirven las rutas de la tienda y del panel y nunca una direccion
  publica
- **el personal aprueba o rechaza**: el panel muestra el comprobante en el detalle del pedido;
  aprobarlo usa `MarkOrderAsPaid` y el pedido queda pagado, y rechazarlo borra el comprobante y
  deja el pago fallido para que el comprador pueda enviarlo de nuevo
- **un pago tiene a lo sumo un comprobante**: el indice unico de
  `sivarcart_payment_receipts.payment_id` lo deja como invariante, y un comprobante nuevo
  reemplaza al anterior y borra su archivo
- **la API de tienda hace lo mismo**: `POST /api/sivarcart/orders/{pedido}/receipt` sube el
  comprobante y `GET /api/sivarcart/orders/{pedido}/receipt` lo devuelve

### La regla del pago exitoso es del paquete de Wompi

- **el webhook marca la orden pagada cuando el paquete de Wompi lo dice**: el núcleo pregunta a
  `WompiWebhook::isSuccessful()` y no repite la regla, así que el paquete y el núcleo nunca
  cuentan distinto
- **una transacción de prueba cuenta como pago cuando la tienda lo pide**: con
  `WOMPI_REQUIRE_PRODUCTIVE_TRANSACTION=false` el paquete acepta una transacción aprobada que
  no fue un cobro real, que es lo que necesita una tienda que integra contra una cuenta en
  modo de pruebas; en producción esa opción tiene que quedar en `true`

### Las tablas del panel son el cuerpo de su card

- **la tabla ya no flota dentro de la card**: la tabla de una lista es el cuerpo de la card que la
  sostiene. La card no le pone padding y recorta lo que hay dentro, así que la tabla llega de
  borde a borde y sus esquinas quedan redondeadas con las de la card: son una sola cosa y no una
  caja dentro de otra caja
- **aplica a todas las tablas del panel**: los nueve listados (pedidos, productos, categorías,
  marcas, métodos de envío, métodos de pago, clientes, roles y personal) y la tabla de los
  artículos del pedido
- **la tabla de los artículos del pedido usa ahora el mismo componente `Table`** que el resto de
  las tablas del panel, así que se ve igual que las demás
- **la paginación y el aviso de lista vacía llevan su propio padding**: antes lo heredaban de la
  card, y ahora que la card no tiene padding, lo llevan ellos
- la suite lo vigila: el test revisa que ninguna tabla del panel quede dentro de un wrapper con
  padding

### Los avisos del panel y de la tienda se leen

- **el texto de los avisos ya no se pierde, en ninguno de los dos temas**: los avisos de éxito,
  de advertencia y de error pintaban su texto con el token `*-foreground` de su tono, que es el
  color de un texto escrito **sobre** un color sólido de la paleta, y no sobre el tinte del 10%
  que pintan de fondo. En el tema claro eso era un texto blanco sobre un fondo casi blanco, y
  en el tema oscuro un texto negro sobre un fondo casi negro: los dos ilegibles
- **el texto del aviso es el texto del panel** (`text-foreground`) y **el icono sigue con el
  color de su tono**: el verde del éxito, el ámbar de la advertencia y el rojo del error, que
  es lo que le dice al lector qué pasó
- la suite lo vigila: el test pinta cada aviso como lo pinta el navegador y mide el contraste
  de su texto con su fondo en los dos temas, y falla si no llega al mínimo de 4.5:1 que pide
  la WCAG AA

### El frontend habla español

- **el panel y la tienda hablan español**, sin importar el idioma de la aplicación que
  instala el paquete: el paquete no trae dos idiomas para el frontend, trae uno solo
- el middleware de Inertia del panel y el de la tienda cambian el locale del traductor
  durante la petición, y lo devuelven a su idioma cuando la petición termina, así que
  el resto de la aplicación sigue hablando como antes
- la prop `text` de las dos aplicaciones y las etiquetas de la navegación se leen del
  archivo de español (`lang/es/admin.php` y `lang/es/storefront.php`), y la prop `locale`
  de las dos es el locale de la tienda (`es_SV`), que es el que da el formato del dinero
- **los errores de los formularios salen en español**: el paquete trae el grupo
  `validation` en `lang/es/validation.php`, porque Laravel solo lo trae en inglés
- `lang/en/admin.php` y `lang/en/storefront.php` se borran: el frontend ya no se escribe
  en dos idiomas. `lang/en/messages.php` se queda, porque los correos al comprador y la
  API siguen hablando el idioma de la aplicación
- los correos al comprador siguen en el idioma de la aplicación, aunque los envíe una
  petición del panel o de la tienda
- `lang/es_SV/` apunta a `lang/es/`, así que los textos en español viven en un solo sitio
- si publicaste la vista raíz del panel (`sivarcart-panel-view`), vuélvela a publicar con
  `--force`: la copia vieja pone el idioma de la aplicación en el atributo `lang` del
  documento

### El paquete se llama SivarCart

- **el paquete ya no se llama `sivarcart-core`**: ahora es `tarkontech/sivarcart`, y la marca se
  escribe **SivarCart** (sin el sufijo "Core")
- **las clases viven en un namespace con el vendor**: `Tarkontech\SivarCart\...` en lugar del
  namespace duplicado de antes. La clase de entrada es `Tarkontech\SivarCart\SivarCart`, la
  fachada es `Tarkontech\SivarCart\Facades\SivarCart` (con el alias de Laravel `SivarCart`) y el
  provider es `Tarkontech\SivarCart\SivarCartServiceProvider`
- **la configuración se llama `config/sivarcart.php`** y su clave es `sivarcart`, así que
  `config('sivarcart.store.currency')` sustituye a `config('sivarcart-core.store.currency')`
- **los comandos pierden el sufijo**: `sivarcart:install`, `sivarcart:publish-mailables` y
  `sivarcart:create-admin` (los de `sivarcart:prune-carts` y `sivarcart:restock` no cambian)
- **los tags de publicación pierden el sufijo**: `sivarcart`, `sivarcart-config`,
  `sivarcart-views`, `sivarcart-panel-view`, `sivarcart-admin-source`,
  `sivarcart-storefront-source`, `sivarcart-storefront-view`, `sivarcart-mailables`,
  `sivarcart-lang`, `sivarcart-assets` y `sivarcart-migrations`
- **los nombres de las vistas y de las traducciones pierden el sufijo**: `sivarcart::`,
  `sivarcart-panel::` y `sivarcart-storefront::`
- **los nombres de las rutas pierden el sufijo**: `sivarcart.admin.*`, `sivarcart.api.*`,
  `sivarcart.storefront.*` y `sivarcart.wompi.webhook`
- **las tablas NO cambian**: siguen siendo `sivarcart_*`, igual que el guard y el provider de los
  compradores (`sivarcart`), los prefijos de la API (`api/sivarcart`) y del panel
  (`sivarcart/admin`). El esquema y las URLs de una instalación existente siguen valiendo
- **el código de error del dominio cambia**: la API responde `sivar_cart_exception` en lugar de
  `sivarcart_core_exception`, porque el código es el nombre de la excepción en snake_case
- **la skill de Boost se llama `sivarcart-development`** y el paquete de npm es
  `@tarkontech/sivarcart-admin`
- **para actualizar una instalación que ya tenía el paquete**: borra el `config/sivarcart-core.php`
  que se había publicado (el nuevo es `config/sivarcart.php`) y las vistas publicadas en
  `resources/views/vendor/sivarcart-core*`, y vuelve a publicar. Las migraciones conservan su
  nombre, así que republicar el tag `sivarcart-migrations` no duplica ninguna

### La tienda del comprador entra en el núcleo

- **el paquete trae la tienda donde el cliente compra**: la portada, el catálogo con sus
  filtros, la ficha del producto, el carrito, el checkout, la confirmación del pedido y la
  cuenta del comprador (entrar, registrarse y restablecer la contraseña). Vive bajo el
  prefijo de la sección `storefront` de la configuración (`tienda` por defecto) y se apaga
  con `storefront.enabled`
- **la tienda viene encendida por defecto**: es la respuesta a "quiero una tienda que
  funcione". El comerciante instala el paquete y la tienda está, sin Node y sin un paso de
  compilación: el bundle de la tienda viaja con el paquete ya compilado
- **los dos modos de la tienda conviven**: la API (`api/sivarcart`) es el modo *headless* y
  la tienda de Inertia es el modo *con interfaz*. Apagar la tienda no apaga la API, y
  apagar la API no apaga la tienda. Cada una se apaga con su bandera
- **la tienda es una segunda aplicación de Inertia**, con su propio root view y su propio
  middleware: una aplicación que ya tiene un Inertia de su propio no se ve afectada. Sus
  páginas se llaman `Storefront/...` y las del panel `Admin/...`, así que nunca se mezclan
- **la tienda usa los servicios del dominio**, los mismos que la API y el panel, y no llama
  a la API por HTTP: los totales los calcula el servidor y el cliente solo los muestra
- **la tienda dibuja la pantalla que cambia la contraseña**: el enlace del correo del
  restablecimiento apunta ahí cuando la tienda está encendida. Una aplicación que quiere su
  propia pantalla la declara y nombra su ruta en `buyers.password_reset_route`. La
  **verificación del correo** sigue siendo de la aplicación
- **ningún color de la tienda es un color de la paleta de Tailwind**: todos son tokens
  semánticos, y la tienda tiene su propio tema (la sección `storefront.theme` de la
  configuración) para que la marca del panel y la de la tienda no se mezclen
- **la tienda se sobreescribe de cuatro maneras**: los tokens del tema, el bundle propio
  (con `vendor:publish --tag=sivarcart-core-storefront-source`), el código, y la vista raíz
  (con `vendor:publish --tag=sivarcart-core-storefront-view`)
- **el panel y la tienda tienen cada uno su bundle y su carpeta**: el del panel vive en
  `resources/dist/admin` y el de la tienda en `resources/dist/storefront`, así que el build
  de uno nunca borra el bundle del otro
- **la suite de pruebas ya no depende del `.env` del esqueleto**: la clave de la aplicación
  se fija en el entorno de pruebas, porque el esqueleto se purga en cada build y una suite
  que necesita un archivo que un build borra es una suite que se rompe sin decir por qué

### El panel de administración entra en el núcleo

- **el paquete trae el panel del personal de la tienda**: el tablero, los pedidos (lista y
  detalle, con el ciclo de vida de la orden), el catálogo (los productos, las categorías, las
  marcas, los métodos de envío y los de pago), los clientes, los ajustes de la tienda, los
  roles y el personal. Vive bajo `sivarcart/admin` y se apaga con `admin.enabled`
- el panel **no autentica a nadie**: usa los usuarios, el guard y la sesión de la
  aplicación, así que el modelo del usuario tiene que llevar el trait `HasStoreRoles`. Sin
  él, el panel abre su pantalla de instalación y explica qué hacer
- **el panel es una aplicación de Inertia y React**: sus pantallas son componentes de React
  escritos en TypeScript, y el panel tiene su propio root view y su propio middleware, así
  que una aplicación que ya tenga un Inertia de su propio no se ve afectada
- **el panel no le pide Node a nadie**: el bundle viaja con el paquete ya compilado y lo
  sirve el propio paquete, así que el comerciante instala el paquete y el panel está. Si el
  comerciante compila su propio bundle, **el suyo gana**, sin tocar la configuración
- **el panel se sobreescribe de cuatro maneras**: la página entera (con
  `SivarcartCore::admin()->page()` y `SivarcartCore::admin()->widget()`), los tokens del
  tema (la sección `admin.theme` de la configuración), el bundle propio, y el código
  (con `vendor:publish --tag=sivarcart-core-admin-source` o con el registro de shadcn del
  paquete)
- **ningún color del panel es un color de la paleta de Tailwind**: todos son tokens
  semánticos (`bg-background`, `text-foreground`, `bg-primary`…), así que un tema es un
  cambio del CSS y nunca un cambio de los componentes. Un test del paquete lo comprueba
- el panel trae su propia hoja de estilo con **Tailwind 4 y el sistema de diseño de
  shadcn/ui sobre Base UI**, y sus textos viajan del servidor, así que el panel habla el
  idioma de la aplicación
- **la escritura del panel va por sus propias rutas**: mover una orden pide
  `orders.update` y guardar los ajustes pide `settings.update`, un permiso nuevo que el
  `manager` lleva y el `staff` no
- **el comando `sivarcart-core:create-admin`** crea al primer miembro del personal de la tienda
  y le da su rol (`owner` por defecto). El seeder dejaba los roles, pero no las personas: el
  personal de la tienda son los usuarios de la aplicación, y sin una persona con rol el panel
  no tenía a quién mostrarle nada
- el paquete depende ahora de `inertiajs/inertia-laravel` (`^3.0`) y **ya no de
  `livewire/livewire`**
- **los assets del panel se versionan con el hash de su contenido**: la dirección
  de un archivo solo cambia cuando el archivo cambia, así que el navegador nunca
  se queda con un bundle que ya no es el que trae el paquete
- **la versión de los assets es una carpeta de la dirección** (`/assets/{version}/admin.js`),
  y no una consulta: el bundle está partido en piezas y las piezas se piden entre ellas con
  direcciones relativas, así que la carpeta viaja con ellas. Con la versión de consulta el
  navegador servía de su caché el `admin.js` de la versión anterior y el panel mezclaba dos
  bundles (dos copias de React y una pantalla en blanco)
- **el dinero del panel se formatea con la etiqueta del idioma que entiende
  `Intl`**: Laravel escribe el idioma con guion bajo (`es_SV`) y el estándar de
  las etiquetas de idioma usa el guion (`es-SV`)
- **el formulario de los ajustes de la tienda envía un `PUT`**, que es el método
  de la ruta que los guarda

### El panel de administración escribe

- **el panel ya no es de lectura**: escribe el catálogo (los productos y sus variantes, las
  categorías, las marcas, los métodos de envío y los de pago), el personal, los pedidos y los
  ajustes de la tienda
- **leer y escribir son permisos distintos**: `catalog.update` para el catálogo, `orders.update`
  para los pedidos, `settings.update` para los ajustes y sus imágenes, `roles.update` para los
  roles y `staff.update` para el personal. El panel esconde los botones al personal que no los
  tiene, pero la ruta los negaría igual
- **la pantalla del producto escribe el producto y sus variantes juntas** (precio, sku,
  existencias, umbral de existencias y la variante por defecto), lo publica, lo archiva y lo
  saca del catálogo. Las categorías y la marca se escriben en la misma pantalla
- **una categoría no puede quedar dentro de sí misma**, y el servicio lo niega
- **las credenciales de un método de pago nunca vuelven al navegador**: el panel ve las claves
  y la bolsa vacía, y las vuelve a escribir cuando cambian
- **dar de baja al personal no borra al usuario de la aplicación**: le quita los roles de la
  tienda, así que deja de ver el panel. Los usuarios son de la aplicación
- **los roles de la tienda conservan sus comodines** (`*`, `catalog.*`) cuando el personal no
  los tocó, así que guardar un rol no le quita en silencio un permiso que el comodín daba
- **la pantalla del pedido reembolsa y registra la devolución**: el reembolso lo escribe
  `OrderService::refund()` y la devolución `OrderService::markReturned()`, así que el stock y
  los pagos se mueven como deben
- **los ajustes de la tienda suben su logo y su favicon**, y los acepta el `MediaService`, así
  que un archivo que la tienda no acepta no deja nada detrás

### El pago de la orden sigue a su pago

- **el eje del pago de la orden deja de ser decorativo**: `PaymentStatus::PENDING`,
  `::FAILED` y `::CANCELLED` ya no son casos sin consumidor. Cada uno lo pone la acción
  que atiende el dinero, y el cambio queda en el historial de la orden
- `StartPayment` deja la orden en `pending` cuando ya hay enlace de pago, y **una
  pasarela que falla la deja en `unpaid`**: el comprador puede pedir el enlace otra vez
- el webhook de Wompi deja la orden en `failed` cuando la pasarela no aprueba la
  transacción, y el cambio se escribe junto al del pago, en la misma transacción
- `CancelOrder` deja la orden en `cancelled`, **salvo que ya estuviera pagada**: una
  orden que cobró y luego se cancela conserva `paid`, porque devolver el dinero es el
  camino del reembolso
- las transiciones del pago están protegidas: una orden ya pagada no vuelve a `failed`
  cuando llega un webhook tardío, y el webhook no se pierde

### El personal de la tienda repone el stock

- **el comando `sivarcart:restock`** pone unidades de vuelta en el stock de una variante
  y deja el movimiento escrito en el libro mayorista, como los del checkout
- con la cantidad suma unidades (movimiento `restock`) y con `--stock` fija la cantidad
  exacta (movimiento `adjustment`), que es la forma de explicar una diferencia de
  inventario
- el stock y su movimiento se escriben en la misma transacción, así que los dos siempre
  quedan de acuerdo

### El núcleo ya no declara nada sin uso

- **la tabla `sivarcart_settings` desaparece**, junto con el modelo `Setting`: ningún
  servicio, comando o API la leía o la escribía. La migración que la creaba sale del
  paquete y la nueva `2026_01_01_000038_drop_sivarcart_settings_table` limpia la base de
  las instalaciones que ya la tenían publicada
- **la nota interna de la orden (`orders.admin_note`) también desaparece**: las notas de
  una orden viven en el historial de sus cambios. La migración
  `2026_01_01_000039_drop_admin_note_from_sivarcart_orders_table` la borra, y su `down()`
  la vuelve a crear
- `Store::meta` sale del `fillable` del modelo: la columna y el cast se quedan, pero el
  modelo ya no acepta escribirlos
- **el permiso `reports.*` sale del rol `manager`**: la capa de reportes no entra en el
  núcleo, así que el permiso protegía algo que no existe. Un permiso que no protege nada
  engaña al personal de la tienda
- las zonas de envío por departamento **se quedan en un módulo opcional**, como ya decía
  el README: el contrato `ShippingRateCalculator` es el punto de extensión real
- una prueba nueva comprueba el vocabulario sembrado de los permisos, para que ningún
  permiso vuelva a proteger una función que el núcleo no tiene

### La tienda sube, valida y miniatura sus imágenes

- **el paquete ya sabe guardar imágenes**: el `MediaService` sube las fotos de los
  productos, de las variantes, de las marcas y de la tienda, valida el tipo y el tamaño del
  archivo, y escribe las columnas del dominio
- las imágenes se guardan con [Spatie Media Library](https://github.com/spatie/laravel-medialibrary),
  pero **en la tabla del propio paquete** (`sivarcart_product_images`): así todas las
  tablas siguen llevando el prefijo `sivarcart_` y la migración de la librería no hay que
  publicarla
- la nueva migración `2026_01_01_000037_add_media_columns_to_sivarcart_product_images_table`
  **solo agrega columnas**: una instalación que ya tenía el paquete no pierde ni una fila
  ni un archivo. La columna `product_id` pasa a admitir nulos, porque el logo de una marca
  y el de la tienda no son de ningún producto
- **el `MediaService` no deja nada a medias**: un archivo que la tienda no acepta lanza
  `InvalidMediaFile` (422, código `invalid_media_file`) y no deja ni fila ni archivo
- las imágenes de una variante **son también del producto**, y la galería del producto las
  muestra y las numera en el mismo orden
- cada modelo declara sus colecciones: `Product` y `ProductVariant` tienen `images`, `Brand`
  tiene `logo` y `Store` tiene `logo` y `favicon`. Los logos son de un archivo solo: el
  nuevo reemplaza al viejo
- las miniaturas salen de la sección `media` de la configuración: el disco, el tamaño
  máximo, los tipos de archivo y el mapa de miniaturas
- `Brand::logo_path`, `Store::logo_path`, `Store::favicon_path` y `Product::thumbnail_path`
  por fin tienen un escritor: antes se leían y nadie los escribía
- la API de tienda devuelve las imágenes con `url` y `thumbnail_url` además de los campos
  de siempre, y la marca devuelve `logo_url`
- el paquete declara `spatie/laravel-medialibrary` como dependencia, así que **el servidor
  necesita la extensión `exif` de PHP** (y `gd` para las miniaturas)
- la CI instala `exif` y `gd` para que la matriz siga en verde en Linux y en Windows

### El núcleo expone la API de tienda

- **la capa HTTP del núcleo es una API de tienda**: el catálogo, el carrito, el cupón, el
  checkout, las órdenes del comprador y la cuenta del comprador. Las rutas las registra el
  paquete (no hay que publicarlas) y viven bajo el prefijo de la sección `api` de la
  configuración (`api/sivarcart` por defecto)
- el **panel de administración no entra en el núcleo**: vive en la aplicación que instala el
  paquete, y el README ya no lo promete. La API sí expone el catálogo, el carrito, el
  checkout y los correos del comprador
- la cuenta del comprador también está en la API: el alta, el login, el logout, el perfil, el
  cambio de contraseña y las direcciones guardadas
- los errores del dominio salen como JSON con un **código estable** (`coupon_not_applicable`,
  `invalid_cart_state`, `insufficient_stock`, `customer_required`, …) y con el estado que les
  corresponde (401, 409, 422 o 502)
- la API **siempre responde JSON**, así que un cliente sin la cabecera `Accept:
  application/json` recibe un error en JSON y no un redirect a un login que puede no existir
- el limitador de peticiones lo registra el paquete (`RateLimiter::for('sivarcart')`) y cuenta
  las peticiones de cada comprador por separado, no por IP
- la configuración gana la sección `api`, con `enabled`, `prefix`, `middleware` y `rate_limit`
- el comprador que ya compró recibe un **carrito nuevo**: `CartService::findOrCreate()` ya no
  devuelve el carrito que se convirtió en una orden, así que puede volver a comprar
- `CustomerService::verifyPassword()` deja que la aplicación (y la API) pidan la contraseña
  actual antes de cambiar la otra
- el paquete declara `laravel/framework` en sus dependencias, porque ya usa Form Requests de
  Laravel

### El comprador tiene cuenta y se autentica en el paquete

- **el comprador ahora es un usuario del paquete**: `Customer` implementa
  `Authenticatable`, `CanResetPassword` y `MustVerifyEmail`, así que inicia sesión con
  el guard del paquete y no con el de la aplicación
- el paquete registra su propio guard, su provider y su broker de contraseñas al
  arrancar, así que la aplicación **no toca su `config/auth.php`**. Los nombres salen de
  la sección `buyers` de la configuración del paquete
- el comprador y el personal de la tienda viven en sesiones distintas: el primero
  entra con `auth:sivarcart` y el segundo con el guard de la aplicación
- **desaparece el checkout de invitado**: `OrderService::place()` exige un comprador y
  lanza `CustomerRequired` cuando el carrito no tiene ninguno. `CartService::findOrCreate()`
  ahora pide el id del comprador y `CheckoutData` ya no lleva `$customerId`: el carrito
  es la única fuente de verdad de quién compra
- la columna `session_id` de `sivarcart_carts` se borra con una migración publicada: sin
  checkout de invitado no tiene consumidor
- el paquete trae **todo el ciclo de la cuenta**: el alta, la verificación del correo y
  el restablecimiento de la contraseña, con su broker, sus notificaciones y sus
  plantillas markdown publicables
- el nuevo `CustomerService` da de alta al comprador, actualiza su perfil, cambia su
  contraseña, verifica su correo, adopta las órdenes que puso como invitado, escribe
  `last_order_at`, guarda sus direcciones y lo inicia y cierra sesión
- la dirección del checkout se guarda como `CustomerAddress` del comprador y en el
  pedido siguiente se vuelve a leer: el comprador no la escribe otra vez
- el documento de identidad se valida contra el tipo que declara, con el dígito
  verificador de cada uno (DUI con módulo 10, NIT y RUC con módulo 11). La regla
  `CustomerDocument` sirve para los formularios y para el dominio
- las migraciones nuevas: `remember_token` en `sivarcart_customers` y la tabla
  `sivarcart_password_reset_tokens`
- la configuración gana la sección `buyers`, con el guard, el provider, el broker y las
  rutas de la aplicación a las que apuntan los enlaces del correo

### Las etiquetas de los enums salen de los archivos de idioma

- `label()` de los enums ya no escribe el texto dentro del código: lo busca con
  `__('sivarcart-core::messages...')`, así que la etiqueta habla el idioma de la
  aplicación. Los enums afectados son `CouponType`, `CustomerDocumentType`,
  `DocumentSequenceType`, `InventoryMovementType`, `OrderHistoryAxis`, `OrderStatus`,
  `PaymentMethodType`, `PaymentRecordStatus`, `PaymentStatus`,
  `PaymentTransactionStatus`, `ProductOptionType`, `ProductStatus`, `ProductType` y
  `ShippingMethodType`
- el texto en español que los enums traían escrito se conserva como el valor por
  defecto: vive en `lang/es/messages.php` y en `lang/es_SV/messages.php`, que ahora
  tienen un grupo por enum (`order_status`, `payment_status`,
  `inventory_movement_type`, ...) con una clave por caso
- `lang/en/messages.php` gana el texto en inglés de las mismas etiquetas, para que una
  aplicación en inglés no muestre las etiquetas en español

### El comprador recibe los correos de su orden

- el paquete trae la capa de notificación: cada evento del ciclo de la orden dispara
  una notificación de Laravel que entrega un *mailable* markdown. Los correos del
  comprador son los de la orden colocada, la orden pagada, la orden enviada, la orden
  entregada, la orden cancelada, el reembolso y el pago que no pasó
- las notificaciones van encoladas (`ShouldQueue`): el correo nunca alarga el checkout
  y un mailer caído no rompe una orden que ya está guardada. El error va al log
- **qué correos salen lo decide el comerciante en la base de datos**: la tabla nueva
  `sivarcart_notification_settings` guarda una fila por notificación que el panel de
  administración haya encendido o apagado. Una notificación sin fila sigue el valor de
  `config('sivarcart-core.notifications.enabled')`, que viene habilitado
- el enum `OrderNotification` es el registro de las notificaciones que existen: es lo
  que el panel lista
- el comando `sivarcart-core:publish-mailables` publica las plantillas markdown en
  `resources/views/vendor/sivarcart-core/mail`, con el tag `sivarcart-core-mailables`.
  Las vistas del namespace `sivarcart-core` se leen primero en la aplicación, así que
  la plantilla publicada gana sin tocar PHP
- los textos de los correos salen de los archivos de idioma: `lang/en/messages.php` deja
  de ser un placeholder y gana su versión en español (`lang/es/messages.php`) y la del
  locale de la tienda (`lang/es_SV/messages.php`)
- la configuración gana la sección `notifications`, con el valor por defecto y la
  dirección desde la que salen los correos

### La orden tiene un solo estado

- el enum `FulfillmentStatus` desaparece: su vocabulario (`processing`, `shipped`,
  `delivered`, `returned`) se integra en `OrderStatus`, que ahora cubre el ciclo
  completo de la orden. La columna `sivarcart_orders.fulfillment_status` se borra
  con una migración publicada
- `OrderStatus::PAID` desaparece del enum: el estado del pago ya lo dice
  `PaymentStatus`, y los dos campos nunca podían discrepar. Una orden pagada y sin
  preparar es `OrderStatus::PENDING`
- el pago es un eje aparte del ciclo de la orden: una orden contra entrega puede
  estar `delivered` y `unpaid` a la vez, y una orden pagada puede esperar días a
  que la preparen. `PaymentStatus` gana `allowedTransitions()` con la misma
  filosofía que el ciclo de la orden
- `Order::transitionTo()` ya no escribe el pago: el pago se mueve con
  `Order::transitionPaymentTo()`, que no hace nada cuando el pago ya está en ese
  estado y lanza `InvalidPaymentStatusTransition` cuando el cambio es imposible
- el historial de la orden guarda **un renglón por eje**: gana la columna `axis`
  (`status` o `payment`), las columnas `payment_status` y
  `previous_payment_status`, y `status` pasa a admitir nulos. El scope
  `forAxis()` los separa
- el grafo de transiciones cambia: una orden sin pagar ya se puede enviar, porque
  en el mercado local la orden contra entrega sale del store antes de que el
  comprador pague. `cancelled` y `refunded` siguen siendo finales, y una orden
  devuelta todavía se puede reembolsar

### El despacho de la orden

- las acciones `PrepareOrder`, `ShipOrder`, `DeliverOrder` y `ReturnOrder` mueven
  la orden por su ciclo físico, con las reglas del enum y un renglón en el
  historial de cada cambio
- los eventos `OrderPrepared`, `OrderShipped`, `OrderDelivered` y `OrderReturned`
  se emiten después del commit, como los demás
- el despacho **no mueve el stock**: el libro mayorista sigue con sus cuatro
  momentos (reserva, venta, liberación y devolución). Las unidades vuelven al
  stock cuando la orden se cancela o se reembolsa
- `OrderService` gana `prepare()`, `ship()`, `deliver()` y `markReturned()`, y las
  acciones de pago y de reembolso aceptan el usuario que las hizo, para que el
  historial diga quién movió cada eje

### La autenticación es la de Laravel

- el paquete ya no tiene autenticación propia: desaparecen la tabla `sivarcart_store_users`,
  el modelo `StoreUser` y su factory. Las credenciales, las sesiones y la recuperación de
  contraseña son de la aplicación que instala el paquete
- el personal de la tienda son los usuarios de la aplicación. El modelo se toma del
  proveedor `users` de `config/auth.php` y el guard de su guard por defecto, y ambos se
  pueden anular con las claves `auth.model` y `auth.guard` de la configuración del paquete
- la llave foránea de `sivarcart_store_role_user`, `sivarcart_inventory_movements` y
  `sivarcart_order_status_histories` se deriva del modelo de usuario, así que una
  aplicación con llaves `uuid` o con otra tabla de usuarios no necesita ningún ajuste
- el trait `HasStoreRoles` se agrega al modelo de usuario de la aplicación para que el
  usuario tenga sus roles y sus permisos, y `Support\Auth` resuelve el usuario
  autenticado, el modelo y el guard
- `Order::transitionTo()` ahora acepta cualquier `Authenticatable`, no un `StoreUser`

### Los permisos del personal ya protegen las rutas

- el vocabulario de permisos que el paquete siembra deja de ser decorativo: el middleware
  `EnsureStorePermission` y el ability `store-permission` del `Gate` los aplican de verdad
- el middleware queda registrado con el alias `store.permission`, así que la aplicación
  anfitriona protege sus rutas sin registrar nada:

```php
Route::middleware(['auth', 'store.permission:orders.view'])->group(function (): void {
    Route::get('/orders', OrderController::class)->name('orders.index');
});
```

- el permiso sale del parámetro del middleware y, cuando no hay, del parámetro `permission`
  de la ruta. Las plantillas preguntan por él con `@can('store-permission', 'orders.update')`
- el middleware **falla cerrado**: una petición sin permiso, sin usuario autenticado, o con
  un usuario cuyo modelo no lleva el trait `HasStoreRoles` recibe un 403. El paquete sigue
  sin autenticar a nadie: el middleware `auth` de la aplicación va delante
- el criterio de autorización vive en un solo sitio, `Support\Auth::hasStorePermission()`, que
  usan el middleware y el ability del `Gate`
- el paquete no pisa un ability `store-permission` que la aplicación ya haya definido

### La capa de dominio

- `CartService`, `PricingService`, `CouponService`, `InventoryService`, `OrderService`,
  `PaymentService`, `SequenceService` y `StoreService`: el comportamiento de la tienda,
  con los servicios como espina dorsal del dominio
- las acciones `PlaceOrder`, `StartPayment`, `HandleWompiPayment`, `MarkOrderAsPaid`,
  `CancelOrder` y `RefundOrder` orquestan los servicios y emiten los eventos
  `OrderPlaced`, `OrderPaid`, `OrderCancelled`, `OrderRefunded` y `PaymentFailed`
  después del commit
- el stock se reserva al colocar la orden, se convierte en venta al cobrarla y se
  libera al cancelarla, siempre con su entrada en el libro mayorista
- los precios se calculan con el IVA incluido o excluido según la tienda, y el
  descuento se reparte entre las líneas sin perder ni inventar un centavo
- el webhook de Wompi queda registrado en el paquete: valida la firma, responde siempre
  200 y es idempotente, así que la segunda entrega del mismo pago no cobra dos veces
- dos contratos para reemplazar lo que hace falta: `ShippingRateCalculator` y
  `PaymentGateway`, con un driver nuevo en el `PaymentGatewayManager`

### Correcciones

- las relaciones `variant` de `CartItem`, `OrderItem`, `ProductImage` e
  `InventoryMovement` apuntaban a una columna que no existe, así que nunca cargaban la
  variante
- la relación `method` de `Payment` apuntaba a `method_id` en lugar de
  `payment_method_id`
- el cupón de un carrito se quedaba cacheado al aplicarlo, y el total no tomaba el
  descuento
- el cliente de Wompi ya no se construye al resolver la pasarela, sino al crear el
  enlace de pago: una tienda sin credenciales de Wompi puede usar el resto del paquete
- `phpstan.neon.dist` excluía `workbench/storage`, que es un artefacto de compilación
  del workbench y no existe en un clon recién bajado. PHPStan se negaba a correr con
  ese error, así que la ruta se marca como opcional

