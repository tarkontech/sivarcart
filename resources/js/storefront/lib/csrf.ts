/**
 * The token of the CSRF of the page.
 *
 * The store writes con formularios normales en las pantallas de la cuenta y
 * en el checkout, así que el token viaja en el "head" de la página.
 */
export function csrfToken(): string {
    return (
        document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? ''
    )
}
