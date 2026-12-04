import { usePage } from '@inertiajs/react'
import { CircleCheck, CircleX, X } from 'lucide-react'
import { useState } from 'react'

import { Alert } from '@storefront/components/ui/alert'
import { Button } from '@storefront/components/ui/button'
import type { StorefrontSharedProps } from '@storefront/types'

/**
 * The notices of the store: what happened and what went wrong.
 *
 * The notices come from the server as flash data, and the errors come from
 * the validation of the server. Only the errors that belong to no field are
 * shown here: the ones of a field are shown under the field, and the form
 * that asked for them is the one that knows where they belong.
 */
export function Flash() {
    const page = usePage<StorefrontSharedProps>()
    const flash = page.flash as { type?: unknown; notice?: unknown } | undefined
    const errors = page.props.errors as Record<string, string> | undefined

    const [dismissed, setDismissed] = useState(false)

    const notice = typeof flash?.type === 'string' ? flash.type : null
    const message =
        typeof flash?.notice === 'string' && flash.notice !== ''
            ? flash.notice
            : (page.props.text?.common?.saved ?? '')

    const failure = errors?.checkout ?? errors?.payment ?? errors?.status ?? null

    if ((!notice && !failure) || dismissed) {
        return null
    }

    return (
        <div className="flex flex-col gap-2">
            {notice ? (
                <Alert tone="success" className="pr-2">
                    <CircleCheck />

                    <span className="flex-1">{message}</span>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="-my-1 size-7"
                        onClick={() => setDismissed(true)}
                        aria-label={page.props.text?.common?.close ?? 'Cerrar'}
                    >
                        <X />
                    </Button>
                </Alert>
            ) : null}

            {failure ? (
                <Alert tone="danger" className="pr-2">
                    <CircleX />

                    <span className="flex-1">{failure}</span>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="-my-1 size-7"
                        onClick={() => setDismissed(true)}
                        aria-label={page.props.text?.common?.close ?? 'Cerrar'}
                    >
                        <X />
                    </Button>
                </Alert>
            ) : null}
        </div>
    )
}
