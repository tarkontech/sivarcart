import * as React from 'react'

/**
 * The width under which the panel shows its navigation in a drawer instead of
 * in the sidebar of the screen.
 */
const MOBILE_BREAKPOINT = 768

/**
 * Whether the panel is on a narrow screen.
 *
 * The panel is an application of the browser, so the answer is known before
 * the first paint: the navigation does not jump when the window changes.
 */
export function useIsMobile(): boolean {
    const [isMobile, setIsMobile] = React.useState<boolean>(() => {
        if (typeof window === 'undefined') {
            return false
        }

        return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`).matches
    })

    React.useEffect(() => {
        const query = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)

        const update = (): void => setIsMobile(query.matches)

        update()

        query.addEventListener('change', update)

        return () => query.removeEventListener('change', update)
    }, [])

    return isMobile
}
