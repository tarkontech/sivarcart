/**
 * The token of the CSRF of the page.
 *
 * Los formularios de la tienda son de Inertia y mandan el token solos, pero
 * la tienda también habla con el servidor por su cuenta —la cotización del
 * envío del checkout— y esa petición necesita el token, así que el token
 * viaja en el "head" de la página.
 */
export function csrfToken(): string {
    return (
        document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? ''
    )
}
