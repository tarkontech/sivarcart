<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * How the store confirms a payment it collected on its own.
 *
 * The medium is optional: a payment that is only marked as paid keeps the
 * medium the buyer chose, and the staff only writes it down when the money
 * arrived another way.
 *
 * The medium has to be one of the methods of the store, so the audit never
 * carries a method that does not exist.
 */
final class ApprovePaymentRequest extends FormRequest
{
    /**
     * The request only reaches the staff of the store.
     *
     * The permission that opens the panel is checked by the controller, like
     * in every other route of the panel.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * The rules of the confirmation.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'paid_method_code' => [
                'nullable',
                'string',
                'max:64',
                Rule::exists('sivarcart_payment_methods', 'code')->whereNull('deleted_at'),
            ],
            'paid_reference' => ['nullable', 'string', 'max:128'],
            'paid_note' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * The medium the money arrived with.
     */
    public function paidMethodCode(): ?string
    {
        return $this->text('paid_method_code');
    }

    /**
     * The reference of the payment.
     */
    public function paidReference(): ?string
    {
        return $this->text('paid_reference');
    }

    /**
     * The note of the staff of the store.
     */
    public function paidNote(): ?string
    {
        return $this->text('paid_note');
    }

    /**
     * A text of the request that is not an empty string.
     */
    private function text(string $key): ?string
    {
        $value = $this->input($key);

        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }
}
