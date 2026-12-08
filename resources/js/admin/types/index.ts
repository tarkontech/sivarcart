/**
 * The shapes the panel receives from the server.
 *
 * These types mirror the props the package builds in PHP. The panel never
 * receives a model as it is: it receives the data the screen shows.
 */

/** The tone a state of the store is shown with. */
export type Tone = 'neutral' | 'success' | 'warning' | 'danger'

/** A state of the store, with its label and its tone. */
export interface State {
    value: string
    label: string
    tone: Tone
}

/** One page of the navigation of the panel. */
export interface NavItem {
    key: string
    label: string
    icon: string | null
    url: string
    group: string | null
    active: boolean
}

/** The store the panel belongs to. */
export interface StoreInfo {
    name: string | null
    logo: string | null
}

/** The member of the staff that is signed in. */
export interface UserInfo {
    name: string | null
    email: string | null
    roles: string[]
}

/** The numbers of a list of the panel. */
export interface PaginationMeta {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number | null
    to: number | null
}

/** A page of a list of the panel. */
export interface Paginated<T> {
    data: T[]
    meta: PaginationMeta
}

/** One order of the list of the orders. */
export interface OrderListItem {
    uuid: string
    number: string
    customer: string
    date: string | null
    total: number
    currency: string
    status: State
    payment: State
}

/** One item of an order. */
export interface OrderItem {
    /** The name the line was sold with, frozen when the order was placed. */
    name: string
    /** The name of the product in the catalog, when the product still exists. */
    product_name: string | null
    /** The name of the variant the line bought, when the variant still exists. */
    variant_label: string | null
    /** The SKU the line was sold with. */
    sku: string | null
    quantity: number
    unit_price: number
    line_total: number
}

/** The totals of an order. */
export interface OrderTotals {
    subtotal: number
    discount: number
    tax: number
    shipping: number
    total: number
    /** The tax rate the lines of the order pay. */
    tax_rate: number | null
}

/** The buyer of an order. */
export interface OrderBuyer {
    name: string
    email: string
    phone: string
}

/** One entry of the history of an order. */
export interface OrderHistoryEntry {
    date: string | null
    /** The state the order was left in. */
    label: string | null
    /** The tone of that state. */
    tone: Tone
    /** The axis the change belongs to. */
    axis: 'created' | 'status' | 'payment'
    /** The value of the state. */
    value: string
    /** The state the payment was in at that moment. */
    payment: string | null
    /** The tone of the payment at that moment. */
    payment_tone: Tone
}

/** One row of the notice of Wompi. */
export interface WompiPayloadRow {
    key: string
    label: string
    value: string
}

/** One transaction of a payment. */
export interface PaymentTransactionDetail {
    status: State
    is_approved: boolean
    is_production: boolean
    payment_method: string | null
    payment_method_label: string | null
    authorization_code: string | null
    gateway_transaction_id: string | null
    gateway_payment_attempt_id: string | null
    gateway_payment_link_id: string | null
    merchant_reference: string | null
    amount: number
    currency: string
    occurred_at: string | null
    payload_rows: WompiPayloadRow[]
}

/** The payment of an order. */
export interface PaymentDetail {
    reference: string
    status: State
    method_code: string
    method_label: string
    medium_code: string | null
    medium_label: string | null
    paid_method_code: string | null
    paid_method_label: string | null
    paid_reference: string | null
    paid_note: string | null
    amount: number
    currency: string
    gateway: string | null
    gateway_reference: string | null
    paid_at: string | null
    failed_at: string | null
    failure_reason: string | null
    refunded_amount: number
    attempt_count: number
    transactions: PaymentTransactionDetail[]
}

/** One payment of the list of the payments. */
export interface PaymentListItem {
    uuid: string
    order_uuid: string
    order_number: string
    customer: string
    method_label: string
    medium_label: string | null
    reference: string
    amount: number
    currency: string
    status: State
    date: string | null
    transaction_id: string | null
}

/** One method of payment of the store, as the panel offers them. */
export interface PaymentMethodOption {
    code: string
    label: string
}

/** One order of the detail of an order. */
export interface OrderDetail {
    uuid: string
    number: string
    date: string | null
    currency: string
    status: State
    payment: State
    items: OrderItem[]
    totals: OrderTotals
    buyer: OrderBuyer
    receipt: PaymentReceiptItem | null
    payment_detail: PaymentDetail | null
    timeline: OrderHistoryEntry[]
}

/** One product of the catalog of the panel. */
export interface ProductListItem {
    uuid: string
    name: string
    sku: string | null
    price_min: number | null
    price_max: number | null
    stock: number
    status: State
    thumbnail: string | null
}

/** One image of the gallery of a product. */
export interface ProductImageItem {
    uuid: string
    url: string
    thumb: string
    alt: string | null
    is_primary: boolean
    position: number
    variant_uuid: string | null
    variant_name: string | null
}

/** One variant of a product, as the form of the panel carries it. */
export interface VariantForm {
    uuid: string | null
    name: string
    sku: string
    barcode: string
    price: string
    compare_at_price: string
    cost_price: string
    stock_quantity: number
    low_stock_threshold: number | null
    is_default: boolean
    is_active: boolean
    images: ProductImageItem[]
}

/** The product the form of the panel writes. */
export interface ProductForm {
    uuid: string | null
    name: string
    slug: string
    short_description: string
    description: string
    status: string
    type: string
    is_featured: boolean
    is_virtual: boolean
    brand_id: number | null
    weight: number | null
    categories: number[]
    variants: VariantForm[]
    images: ProductImageItem[]
}

/** One category of the catalog of the panel. */
export interface CategoryItem {
    uuid: string
    id: number
    name: string
    slug: string
    description: string
    parent_id: number | null
    position: number
    is_active: boolean
    is_featured: boolean
    products: number
}

/** One brand of the catalog of the panel. */
export interface BrandItem {
    id: number
    name: string
    slug: string
    description: string
    position: number
    is_active: boolean
    products: number
    logo: string | null
}

/** One shipping method of the panel. */
export interface ShippingMethodItem {
    uuid: string
    code: string
    name: string
    type: string
    type_label: string
    price: number
    min_order_amount: number | null
    max_order_amount: number | null
    estimated_days: number | null
    instructions: string
    position: number
    is_active: boolean
}

/** The receipt the buyer sent of a payment it collected on its own. */
export interface PaymentReceiptItem {
    url: string
    name: string
    mime_type: string
    size: number
    uploaded_at: string | null
    is_image: boolean
}

/** One payment method of the panel. */
export interface PaymentMethodItem {
    uuid: string
    code: string
    name: string
    type: string
    type_label: string
    requires_receipt: boolean
    driver: string | null
    instructions: string
    icon: string | null
    position: number
    is_active: boolean
    has_credentials: boolean
}

/** One pair of credentials of a payment method. */
export interface CredentialPair {
    key: string
    value: string
}

/** One member of the staff of the store. */
export interface StaffMember {
    id: number
    name: string | null
    email: string | null
    roles: string[]
}

/** One buyer of the panel. */
export interface CustomerListItem {
    email: string
    name: string
    phone: string
    orders: number
}

/** One role of the staff of the store. */
export interface RoleItem {
    name: string
    slug: string
    description: string
    permissions: string[]
    granted: string[]
    staff: number
}

/** The settings of the store. */
export interface StoreSettings {
    name: string
    legal_name: string
    tax_id: string
    email: string
    phone: string
}

/** One section of the portada of the store. */
export interface HomepageSectionItem {
    key: string
    label: string
    enabled: boolean
    title: string
    default_title: string | null
}

/** The portada that the staff of the store configures. */
export interface HomepageSettings {
    title: string
    subtitle: string
    body: string
    cta_label: string
    cta_url: string
    background_color: string
    overlay: number
    background: string | null
    image: string | null
    sections: HomepageSectionItem[]
}

/**
 * One item of the breadcrumb of the panel.
 *
 * The page says which are its items: the layout draws them. An item that
 * names a page of the panel takes its name and its address from the
 * navigation; one that only carries a title is a leaf of the breadcrumb.
 */
export interface BreadcrumbItem {
    /** The key of the page of the panel the item points to. */
    key?: string
    /** The text of the item, when it does not point to a page of the panel. */
    title?: string
    /** The address of the item, when it points to something else. */
    href?: string
    /** Whether the item is the page the staff is in. */
    disabled?: boolean
}

/** One widget of the dashboard. */
export interface Widget {
    key: string
    component: string
    props: Record<string, unknown>
}

/** The texts of the panel, in the language of the application. */
export interface PanelText {
    title: string
    dashboard: {
        title: string
        description: string
        orders_today: string
        orders_awaiting: string
        orders_unpaid: string
        products: string
        low_stock: string
    }
    orders: {
        title: string
        search: string
        all_statuses: string
        empty: string
        back: string
        placed_at: string
        copy_number: string
        copied: string
        summary: string
        products_title: string
        product: string
        line_number: string
        sku: string
        variant: string
        number: string
        customer: string
        date: string
        total: string
        status: string
        payment: string
        items: string
        item: string
        quantity: string
        price: string
        line_total: string
        subtotal: string
        discount: string
        tax: string
        shipping: string
        buyer: string
        email: string
        phone: string
        actions: string
        timeline: string
        refund: string
        refund_amount: string
        refund_reason: string
        refund_reason_placeholder: string
        refund_max: string
        refund_submit: string
        return: string
        return_reason: string
        return_submit: string
        receipt: string
        receipt_none: string
        receipt_open: string
        receipt_approve: string
        receipt_reject: string
        receipt_reject_confirm: string
        receipt_reject_confirm_title: string
        payment_approved: string
        receipt_rejected: string
        payment_title: string
        payment_state: string
        paid_yes: string
        paid_no: string
        timeline_payment: string
        move_confirm_title: string
        move_confirm_body: string
        move_confirm_warning: string
        move_confirm_accept: string
        move_confirm_cancel: string
        payment_method: string
        payment_method_hint: string
        payment_medium: string
        payment_reference: string
        payment_paid_method: string
        payment_paid_reference: string
        payment_paid_note: string
        payment_amount: string
        payment_paid_at: string
        payment_attempts: string
        payment_refunded: string
        payment_failure: string
        payment_transactions: string
        payment_no_transactions: string
        payment_transaction_approved: string
        payment_transaction_rejected: string
        payment_production: string
        payment_test: string
        payment_authorization_code: string
        payment_transaction_id: string
        payment_attempt_id: string
        payment_link_id: string
        payment_merchant_reference: string
        payment_occurred_at: string
        payment_wompi_detail: string
        payment_wompi_detail_hint: string
        payment_wompi_detail_open: string
        payment_wompi_detail_close: string
        /** The title of every event of the history of an order. */
        history: Record<string, string | undefined>
    }
    payments: {
        title: string
        description: string
        search: string
        all_statuses: string
        all_methods: string
        empty: string
        order: string
        customer: string
        method: string
        medium: string
        reference: string
        amount: string
        status: string
        date: string
        transaction: string
    }
    products: {
        title: string
        back: string
        search: string
        empty: string
        name: string
        sku: string
        price: string
        stock: string
        status: string
        actions: string
        new: string
        edit: string
        create: string
        save: string
        cancel: string
        read_only: string
        slug: string
        short_description: string
        description: string
        type: string
        brand: string
        no_brand: string
        categories: string
        featured: string
        virtual: string
        weight: string
        variants: string
        variant: string
        add_variant: string
        remove_variant: string
        default_variant: string
        active: string
        compare_at_price: string
        cost_price: string
        low_stock_threshold: string
        barcode: string
        not_found: string
        delete_confirm: string
        images: string
        image: string
        images_hint: string
        upload_images: string
        image_alt: string
        image_primary_option: string
        make_primary: string
        primary_badge: string
        remove_image: string
        remove_image_confirm: string
        no_images: string
        variant_images: string
    }
    categories: {
        title: string
        back: string
        search: string
        empty: string
        name: string
        slug: string
        parent: string
        no_parent: string
        description: string
        position: string
        products: string
        active: string
        featured: string
        actions: string
        new: string
        edit: string
        create: string
        save: string
        cancel: string
        not_found: string
        delete_confirm: string
    }
    brands: {
        title: string
        back: string
        search: string
        empty: string
        name: string
        slug: string
        description: string
        position: string
        products: string
        active: string
        actions: string
        new: string
        edit: string
        create: string
        save: string
        cancel: string
        not_found: string
        delete_confirm: string
        logo: string
        logo_hint: string
    }
    shipping_methods: {
        title: string
        back: string
        search: string
        empty: string
        name: string
        code: string
        type: string
        price: string
        min_order_amount: string
        max_order_amount: string
        estimated_days: string
        instructions: string
        position: string
        active: string
        actions: string
        new: string
        edit: string
        create: string
        save: string
        cancel: string
        not_found: string
        delete_confirm: string
    }
    payment_methods: {
        title: string
        back: string
        search: string
        empty: string
        name: string
        code: string
        type: string
        driver: string
        credentials: string
        credentials_hint: string
        add_credential: string
        remove_credential: string
        instructions: string
        requires_receipt: string
        requires_receipt_hint: string
        icon: string
        position: string
        active: string
        actions: string
        new: string
        edit: string
        create: string
        save: string
        cancel: string
        not_found: string
        delete_confirm: string
    }
    staff: {
        title: string
        description: string
        search: string
        empty: string
        name: string
        email: string
        roles: string
        actions: string
        new: string
        create: string
        password: string
        password_confirmation: string
        remove: string
        remove_confirm: string
        save_roles: string
        not_found: string
    }
    customers: {
        title: string
        search: string
        empty: string
        name: string
        email: string
        phone: string
        orders: string
    }
    settings: {
        title: string
        description: string
        name: string
        legal_name: string
        tax_id: string
        email: string
        phone: string
        save: string
        logo: string
        favicon: string
        logo_hint: string
        favicon_hint: string
    }
    homepage: {
        title: string
        description: string
        hero: string
        hero_hint: string
        title_label: string
        title_placeholder: string
        subtitle_label: string
        subtitle_placeholder: string
        body_label: string
        body_placeholder: string
        cta_label: string
        cta_placeholder: string
        cta_url: string
        cta_url_hint: string
        background_color: string
        background_color_hint: string
        background_color_default: string
        overlay: string
        overlay_hint: string
        images: string
        background: string
        background_hint: string
        image: string
        image_hint: string
        remove_background: string
        remove_background_confirm: string
        remove_image: string
        remove_image_confirm: string
        sections: string
        sections_hint: string
        section_title: string
        section_title_placeholder: string
        show: string
        move_up: string
        move_down: string
        save: string
    }
    breadcrumb: {
        label: string
        new: string
        edit: string
    }
    roles: {
        title: string
        description: string
        name: string
        slug: string
        permissions: string
        staff: string
        new: string
        create: string
        save: string
        cancel: string
        remove: string
        remove_confirm: string
        system: string
    }
    login: {
        title: string
        email: string
        password: string
        remember: string
        submit: string
    }
    session: {
        logout: string
    }
    setup: {
        title: string
        body: string
        trait: string
        roles: string
    }
    pagination: {
        label: string
        previous: string
        next: string
    }
    theme: {
        light: string
        dark: string
    }
    sidebar: {
        menu: string
        toggle: string
        close: string
    }
    groups: {
        store: string
        catalog: string
        configuration: string
    }
}

/** The props the panel shares with every page. */
export interface PanelSharedProps {
    [key: string]: unknown
    nav: NavItem[]
    store: StoreInfo
    user: UserInfo
    permissions: string[]
    current: string | null
    locale: string
    text: PanelText
    logout: string
}
