import { useSyncExternalStore } from 'react'

/**
 * The name that wears the picture of a product while it travels.
 *
 * The View Transitions API joins the old state and the new state by this
 * name, so the picture of the card that the shopper clicked and the picture
 * of the ficha are the same element for the browser: one grows into the
 * other.
 *
 * The name is written on the document and not inside the store, so it is
 * prefixed to never fight with a transition of the application that installs
 * the package.
 */
export const PRODUCT_TRANSITION_NAME = 'sivarcart-product'

/** The way the shopper walks into the product. */
export type TransitionDirection = 'forward' | 'back'

/** The product that is travelling to the other page. */
export type ArmedProduct = {
    uuid: string
    direction: TransitionDirection
}

let armed: ArmedProduct | null = null

const listeners = new Set<() => void>()

/**
 * The product that is armed.
 *
 * The state lives in the module and not in the page, because the page of
 * Inertia is replaced on every visit: a state of React would die with the
 * card, and the picture of the ficha would never know that it has to travel
 * back to the card.
 */
function getArmedProduct(): ArmedProduct | null {
    return armed
}

function notify(): void {
    listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener)

    return () => {
        listeners.delete(listener)
    }
}

/**
 * Arms the transition of a product.
 *
 * The product is armed when the shopper clicks a card and when the shopper
 * leaves the ficha, so the picture knows that it has to travel. The state is
 * not cleaned on its own: it is armed again on the next click, and a name
 * that nobody wears does nothing.
 */
export function armProduct(
    uuid: string,
    direction: TransitionDirection,
): void {
    if (armed?.uuid === uuid && armed.direction === direction) {
        return
    }

    armed = { uuid, direction }

    notify()
}

/**
 * The armed product, for the components that have to know about it.
 *
 * The card wears the name when it is the card that was clicked or when it is
 * the card the shopper comes back to, and the ficha wears it while the
 * product it shows is the armed one.
 */
export function useArmedProduct(): ArmedProduct | null {
    return useSyncExternalStore(subscribe, getArmedProduct, getArmedProduct)
}
