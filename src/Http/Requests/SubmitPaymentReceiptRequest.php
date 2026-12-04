<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;
use Tarkontech\SivarCart\Support\Media;

/**
 * The proof of a payment the shopper sends.
 *
 * The file is a screenshot of a transfer or the document of the bank, so the
 * store says what it accepts: the kinds of file and how big they may be.
 */
final class SubmitPaymentReceiptRequest extends FormRequest
{
    /**
     * The request only reaches a buyer that is signed in.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * The rules of the receipt.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'receipt' => [
                'required',
                'file',
                File::types(Media::receiptMimes()),
                'max:'.Media::receiptMaxSize(),
            ],
        ];
    }
}
