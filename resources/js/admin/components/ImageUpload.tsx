import { useForm, usePage } from '@inertiajs/react'
import { useEffect, useRef, useState } from 'react'

import { DeleteButton } from '@/components/DeleteButton'
import { Field } from '@/components/Form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { PanelSharedProps } from '@/types'

/**
 * The upload of one of the images of the store.
 *
 * The file travels as a file and not as the body of a form, so the screen
 * sends it the way the browser knows how to send it. The name of the field
 * is the name the server expects, so the logo and the favicon do not need a
 * screen of their own.
 *
 * The address of the upload is the one of the screen when it is not given:
 * the screen of the settings writes its files one address away. A screen that
 * writes its files somewhere else —the logo of a brand, for example— gives
 * the address and the component uses it.
 *
 * A picture that the store already has can also be taken off it: the screen
 * gives the address of the removal and the component asks before it does it,
 * because a removal is not something the staff can undo from where they are.
 */
export function ImageUpload({
    name,
    label,
    hint,
    url,
    action,
    removeAction,
    removeLabel,
    removeConfirm,
}: {
    name: string
    label: string
    hint: string
    url: string | null
    action?: string
    removeAction?: string
    removeLabel?: string
    removeConfirm?: string
}) {
    const { text } = usePage<PanelSharedProps>().props

    const input = useRef<HTMLInputElement>(null)

    const { data, setData, post, processing, errors, clearErrors } = useForm<
        Record<string, File | null>
    >({ [name]: null })

    const [preview, setPreview] = useState<string | null>(url)

    useEffect(() => {
        setPreview(url)
    }, [url])

    const submit = (event: React.FormEvent) => {
        event.preventDefault()

        if (data[name] === null) {
            return
        }

        post(action ?? `${window.location.pathname}/${name}`, {
            forceFormData: true,
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setData(name, null)

                if (input.current !== null) {
                    input.current.value = ''
                }
            },
        })
    }

    return (
        <form onSubmit={submit} className="flex flex-col gap-2">
            <Field label={label} htmlFor={`upload-${name}`} error={errors[name]} hint={hint}>
                <div className="flex flex-wrap items-center gap-3">
                    {preview ? (
                        <img
                            src={preview}
                            alt={label}
                            className="size-12 rounded-md border border-border object-contain"
                        />
                    ) : null}

                    <Input
                        ref={input}
                        id={`upload-${name}`}
                        name={name}
                        type="file"
                        accept="image/*"
                        className="max-w-64"
                        onChange={(event) => {
                            const file = event.target.files?.[0] ?? null

                            setData(name, file)
                            clearErrors()

                            if (file !== null) {
                                setPreview(URL.createObjectURL(file))
                            }
                        }}
                    />
                </div>
            </Field>

            <div className="flex items-center gap-2">
                <Button type="submit" size="sm" disabled={processing || data[name] === null}>
                    {text.settings.save}
                </Button>

                {removeAction && url ? (
                    <DeleteButton
                        url={removeAction}
                        label={removeLabel ?? label}
                        confirm={removeConfirm ?? label}
                    />
                ) : null}
            </div>
        </form>
    )
}
