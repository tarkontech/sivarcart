import { Head, useForm, usePage } from '@inertiajs/react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { FormEvent } from 'react'

import { Field } from '@/components/Form'
import { ImageUpload } from '@/components/ImageUpload'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { PanelLayout } from '@/layouts/PanelLayout'
import type { HomepageSettings, PanelSharedProps } from '@/types'

/**
 * The portada of the store.
 *
 * The staff of the store writes here what the buyer sees when he enters the
 * store: the texts of the hero, its fondo and the sections that the tienda
 * shows. The portada is written by the service of the homepage, the same
 * one the storefront reads.
 */
export default function HomepageIndex({
    homepage,
    canUpdate,
}: {
    homepage: HomepageSettings
    canUpdate: boolean
}) {
    const { nav, text } = usePage<PanelSharedProps>().props

    const { data, setData, put, processing, errors } = useForm({
        hero_title: homepage.title,
        hero_subtitle: homepage.subtitle,
        hero_body: homepage.body,
        hero_cta_label: homepage.cta_label,
        hero_cta_url: homepage.cta_url,
        hero_background_color: homepage.background_color,
        hero_overlay: homepage.overlay,
        sections: homepage.sections.map((section) => ({
            key: section.key,
            label: section.label,
            enabled: section.enabled,
            title: section.title,
            default_title: section.default_title,
        })),
    })

    const url = nav.find((item) => item.key === 'homepage')?.url ?? window.location.pathname

    const submit = (event: FormEvent) => {
        event.preventDefault()

        put(url, { preserveScroll: true })
    }

    /**
     * Move a section one place up or down.
     *
     * The order of the sections is the order the storefront draws them, so
     * the merchant moves them here the way he wants them to show.
     */
    const move = (index: number, direction: -1 | 1) => {
        const sections = [...data.sections]
        const target = index + direction

        if (target < 0 || target >= sections.length) {
            return
        }

        const [section] = sections.splice(index, 1)

        sections.splice(target, 0, section)

        setData('sections', sections)
    }

    /**
     * Change one field of one section.
     */
    const change = (
        index: number,
        field: 'enabled' | 'title',
        value: boolean | string,
    ) => {
        setData(
            'sections',
            data.sections.map((section, position) =>
                position === index ? { ...section, [field]: value } : section,
            ),
        )
    }

    return (
        <PanelLayout breadcrumbs={[{ key: 'homepage' }]}>
            <Head title={text.homepage.title} />

            <PageHeader
                title={text.homepage.title}
                description={text.homepage.description}
            />

            <Card className="max-w-3xl">
                <CardHeader>
                    <CardTitle>{text.homepage.hero}</CardTitle>
                </CardHeader>

                <CardContent>
                    <form onSubmit={submit} className="flex flex-col gap-4">
                        <Field
                            label={text.homepage.title_label}
                            htmlFor="hero_title"
                            error={errors.hero_title}
                        >
                            <Input
                                id="hero_title"
                                name="hero_title"
                                value={data.hero_title}
                                disabled={!canUpdate}
                                placeholder={text.homepage.title_placeholder}
                                onChange={(event) =>
                                    setData('hero_title', event.target.value)
                                }
                            />
                        </Field>

                        <Field
                            label={text.homepage.subtitle_label}
                            htmlFor="hero_subtitle"
                            error={errors.hero_subtitle}
                        >
                            <Input
                                id="hero_subtitle"
                                name="hero_subtitle"
                                value={data.hero_subtitle}
                                disabled={!canUpdate}
                                placeholder={text.homepage.subtitle_placeholder}
                                onChange={(event) =>
                                    setData('hero_subtitle', event.target.value)
                                }
                            />
                        </Field>

                        <Field
                            label={text.homepage.body_label}
                            htmlFor="hero_body"
                            error={errors.hero_body}
                        >
                            <Textarea
                                id="hero_body"
                                name="hero_body"
                                value={data.hero_body}
                                disabled={!canUpdate}
                                placeholder={text.homepage.body_placeholder}
                                onChange={(event) =>
                                    setData('hero_body', event.target.value)
                                }
                            />
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                label={text.homepage.cta_label}
                                htmlFor="hero_cta_label"
                                error={errors.hero_cta_label}
                            >
                                <Input
                                    id="hero_cta_label"
                                    name="hero_cta_label"
                                    value={data.hero_cta_label}
                                    disabled={!canUpdate}
                                    placeholder={text.homepage.cta_placeholder}
                                    onChange={(event) =>
                                        setData(
                                            'hero_cta_label',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>

                            <Field
                                label={text.homepage.cta_url}
                                htmlFor="hero_cta_url"
                                error={errors.hero_cta_url}
                                hint={text.homepage.cta_url_hint}
                            >
                                <Input
                                    id="hero_cta_url"
                                    name="hero_cta_url"
                                    value={data.hero_cta_url}
                                    disabled={!canUpdate}
                                    placeholder="/tienda/productos"
                                    onChange={(event) =>
                                        setData(
                                            'hero_cta_url',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                label={text.homepage.background_color}
                                htmlFor="hero_background_color"
                                error={errors.hero_background_color}
                                hint={text.homepage.background_color_hint}
                            >
                                <div className="flex items-center gap-2">
                                    <Input
                                        id="hero_background_color_picker"
                                        type="color"
                                        aria-label={text.homepage.background_color}
                                        className="size-9 shrink-0 p-1"
                                        value={
                                            data.hero_background_color ||
                                            text.homepage.background_color_default
                                        }
                                        disabled={!canUpdate}
                                        onChange={(event) =>
                                            setData(
                                                'hero_background_color',
                                                event.target.value,
                                            )
                                        }
                                    />

                                    <Input
                                        id="hero_background_color"
                                        name="hero_background_color"
                                        value={data.hero_background_color}
                                        disabled={!canUpdate}
                                        placeholder={
                                            text.homepage
                                                .background_color_default
                                        }
                                        onChange={(event) =>
                                            setData(
                                                'hero_background_color',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                            </Field>

                            <Field
                                label={text.homepage.overlay}
                                htmlFor="hero_overlay"
                                error={errors.hero_overlay}
                                hint={text.homepage.overlay_hint}
                            >
                                <Input
                                    id="hero_overlay"
                                    name="hero_overlay"
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={data.hero_overlay}
                                    disabled={!canUpdate}
                                    onChange={(event) =>
                                        setData(
                                            'hero_overlay',
                                            Number(event.target.value),
                                        )
                                    }
                                />
                            </Field>
                        </div>

                        <div>
                            <Button type="submit" disabled={processing || !canUpdate}>
                                {text.homepage.save}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {canUpdate ? (
                <Card className="max-w-3xl">
                    <CardHeader>
                        <CardTitle>{text.homepage.images}</CardTitle>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-6">
                        <ImageUpload
                            name="background"
                            label={text.homepage.background}
                            hint={text.homepage.background_hint}
                            url={homepage.background}
                            removeAction={url + '/background'}
                            removeLabel={text.homepage.remove_background}
                            removeConfirm={text.homepage.remove_background_confirm}
                        />

                        <ImageUpload
                            name="image"
                            label={text.homepage.image}
                            hint={text.homepage.image_hint}
                            url={homepage.image}
                            removeAction={url + '/image'}
                            removeLabel={text.homepage.remove_image}
                            removeConfirm={text.homepage.remove_image_confirm}
                        />
                    </CardContent>
                </Card>
            ) : null}

            <Card className="max-w-3xl">
                <CardHeader>
                    <CardTitle>{text.homepage.sections}</CardTitle>
                </CardHeader>

                <CardContent className="flex flex-col gap-4">
                    <p className="text-sm text-muted-foreground">
                        {text.homepage.sections_hint}
                    </p>

                    {data.sections.map((section, index) => (
                        <div
                            key={section.key}
                            className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:gap-4"
                        >
                            <Label className="flex items-center gap-2 text-sm sm:w-48">
                                <Checkbox
                                    checked={section.enabled}
                                    disabled={!canUpdate}
                                    onCheckedChange={(checked) =>
                                        change(index, 'enabled', checked === true)
                                    }
                                />

                                {section.label}
                            </Label>

                            <div className="flex flex-1 flex-col gap-1">
                                <Input
                                    value={section.title}
                                    disabled={!canUpdate}
                                    placeholder={
                                        section.default_title ??
                                        text.homepage.section_title_placeholder
                                    }
                                    aria-label={text.homepage.section_title}
                                    onChange={(event) =>
                                        change(index, 'title', event.target.value)
                                    }
                                />

                                {errors[`sections.${index}.title`] ? (
                                    <span className="text-sm text-destructive">
                                        {errors[`sections.${index}.title`]}
                                    </span>
                                ) : null}
                            </div>

                            <div className="flex items-center gap-1">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    disabled={!canUpdate || index === 0}
                                    aria-label={text.homepage.move_up}
                                    onClick={() => move(index, -1)}
                                >
                                    <ChevronUp />
                                </Button>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    disabled={
                                        !canUpdate ||
                                        index === data.sections.length - 1
                                    }
                                    aria-label={text.homepage.move_down}
                                    onClick={() => move(index, 1)}
                                >
                                    <ChevronDown />
                                </Button>
                            </div>
                        </div>
                    ))}

                    <div>
                        <Button
                            type="button"
                            onClick={submit}
                            disabled={processing || !canUpdate}
                        >
                            {text.homepage.save}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </PanelLayout>
    )
}
