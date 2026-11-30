import { router, useForm, usePage } from '@inertiajs/react'
import { Trash2 } from 'lucide-react'
import { useRef } from 'react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { PanelSharedProps, ProductImageItem } from '@/types'

/**
 * The gallery of the images of a product.
 *
 * The files travel as files and not as the body of a form, so the screen
 * sends them the way the browser knows how to send them. The gallery asks the
 * server for three things: which images there are, which one is the main
 * one, and what happens when the staff makes another one the main one or
 * takes one away.
 *
 * The gallery lives inside the form of the product, so none of its buttons
 * is a button of submission: the form of the product saves the product, and
 * the gallery writes the images.
 */
export function ImageGallery({
    uploadUrl,
    primaryUrl,
    destroyUrl,
    images,
    canUpdate,
    title,
}: {
    uploadUrl: string
    primaryUrl: (uuid: string) => string
    destroyUrl: (uuid: string) => string
    images: ProductImageItem[]
    canUpdate: boolean
    title?: string
}) {
    const { text } = usePage<PanelSharedProps>().props

    const input = useRef<HTMLInputElement>(null)

    /*
    | The address of the upload identifies the gallery in the page, and the
    | name of the field has to be one the label can point at.
    */
    const fieldId = `images-${uploadUrl.replace(/[^a-zA-Z0-9]+/g, '-')}`

    const { data, setData, post, processing, errors, clearErrors } = useForm<{
        images: File[]
        alt: string
        is_primary: boolean
    }>({
        images: [],
        alt: '',
        is_primary: false,
    })

    const upload = () => {
        if (data.images.length === 0) {
            return
        }

        post(uploadUrl, {
            forceFormData: true,
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setData('images', [])
                setData('alt', '')
                setData('is_primary', false)

                if (input.current !== null) {
                    input.current.value = ''
                }
            },
        })
    }

    const remove = (image: ProductImageItem) => {
        if (!window.confirm(text.products.remove_image_confirm)) {
            return
        }

        router.delete(destroyUrl(image.uuid), {
            preserveScroll: true,
            preserveState: true,
        })
    }

    return (
        <div className="flex flex-col gap-4">
            {title ? (
                <span className="text-sm font-medium text-muted-foreground">{title}</span>
            ) : null}

            {images.length === 0 ? (
                <p className="text-sm text-muted-foreground">{text.products.no_images}</p>
            ) : (
                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {images.map((image) => (
                        <div
                            key={image.uuid}
                            className="flex flex-col gap-2 rounded-lg border border-border p-2"
                        >
                            <div className="relative">
                                <img
                                    src={image.thumb}
                                    alt={image.alt ?? ''}
                                    className="aspect-square w-full rounded-md object-contain"
                                />

                                {image.is_primary ? (
                                    <span className="absolute top-1 left-1 rounded bg-primary px-1.5 py-0.5 text-xs text-primary-foreground">
                                        {text.products.primary_badge}
                                    </span>
                                ) : null}
                            </div>

                            {image.variant_name ? (
                                <span className="truncate text-xs text-muted-foreground">
                                    {image.variant_name}
                                </span>
                            ) : null}

                            {canUpdate ? (
                                <div className="flex items-center gap-1">
                                    {!image.is_primary ? (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                router.post(primaryUrl(image.uuid), {
                                                    preserveScroll: true,
                                                    preserveState: true,
                                                })
                                            }
                                        >
                                            {text.products.make_primary}
                                        </Button>
                                    ) : null}

                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        title={text.products.remove_image}
                                        aria-label={text.products.remove_image}
                                        onClick={() => remove(image)}
                                    >
                                        <Trash2 />
                                    </Button>
                                </div>
                            ) : null}
                        </div>
                    ))}
                </div>
            )}

            {canUpdate ? (
                <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor={fieldId}>{text.products.upload_images}</Label>

                        <Input
                            ref={input}
                            id={fieldId}
                            name="images"
                            type="file"
                            accept="image/*"
                            multiple
                            className="max-w-64"
                            onChange={(event) => {
                                setData(
                                    'images',
                                    Array.from(event.target.files ?? []),
                                )

                                clearErrors()
                            }}
                        />

                        {messageOf(errors.images) ? (
                            <span className="text-sm text-destructive">
                                {messageOf(errors.images)}
                            </span>
                        ) : null}
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor={`${fieldId}-alt`}>{text.products.image_alt}</Label>

                        <Input
                            id={`${fieldId}-alt`}
                            name="alt"
                            value={data.alt}
                            maxLength={255}
                            className="max-w-64"
                            onChange={(event) => setData('alt', event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                    event.preventDefault()

                                    upload()
                                }
                            }}
                        />
                    </div>

                    <label className="flex items-center gap-2 text-sm">
                        <Checkbox
                            checked={data.is_primary}
                            onCheckedChange={(checked) =>
                                setData('is_primary', checked === true)
                            }
                        />
                        {text.products.image_primary_option}
                    </label>

                    <div>
                        <Button
                            type="button"
                            size="sm"
                            disabled={processing || data.images.length === 0}
                            onClick={() => upload()}
                        >
                            {text.products.upload_images}
                        </Button>
                    </div>
                </div>
            ) : null}
        </div>
    )
}

/**
 * The error of a field, as a line of text.
 *
 * A field that holds several files answers with a list of errors, and the
 * list has to be read as one line.
 */
function messageOf(error: unknown): string | null {
    if (typeof error === 'string') {
        return error
    }

    if (Array.isArray(error)) {
        return error.filter((item): item is string => typeof item === 'string').join(' ')
    }

    return null
}
