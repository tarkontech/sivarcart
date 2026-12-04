<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\File;
use Tarkontech\SivarCart\Exceptions\InvalidPaymentReceipt;
use Tarkontech\SivarCart\Models\Payment;
use Tarkontech\SivarCart\Models\PaymentReceipt;
use Tarkontech\SivarCart\Support\Media;
use Throwable;

/**
 * Keeps the receipts of the payments.
 *
 * A receipt is the proof the buyer sent of a payment it collected on its
 * own, like the screenshot of a bank transfer. The file lives on a private
 * disk and the service never hands out its address: the store and the panel
 * serve it through their own routes.
 *
 * Nothing is written halfway: when the store fails after the file is already
 * in the disk, the file is removed and the row is rolled back, so a rejected
 * receipt leaves nothing behind.
 */
final class PaymentReceiptService
{
    /**
     * The receipt of a payment, when it has one.
     */
    public function for(Payment $payment): ?PaymentReceipt
    {
        if ($payment->relationLoaded('receipt')) {
            $receipt = $payment->getRelation('receipt');

            return $receipt instanceof PaymentReceipt ? $receipt : null;
        }

        return $payment->receipt()->first();
    }

    /**
     * Store the receipt of a payment.
     *
     * A payment has at most one receipt: the one that was there is replaced
     * by this one. The file of the old one is removed once the new one is
     * written, so a failure leaves the payment as it was.
     */
    public function store(Payment $payment, UploadedFile $file): PaymentReceipt
    {
        $this->validate($file);

        $previous = $this->for($payment);

        $receipt = null;

        try {
            DB::transaction(function () use ($payment, $file, $previous, &$receipt): void {
                if ($previous instanceof PaymentReceipt) {
                    $previous->delete();
                }

                /** @var PaymentReceipt $receipt */
                $receipt = PaymentReceipt::query()->create([
                    'payment_id' => $payment->getKey(),
                    'disk' => Media::receiptDisk(),
                    'path' => '',
                    'original_name' => $this->originalName($file),
                    'mime_type' => $file->getMimeType() ?? 'application/octet-stream',
                    'size' => $file->getSize() ?: 0,
                    'uploaded_at' => now(),
                ]);

                /*
                | The path of the file depends on the id of the receipt, and
                | the row is written before the file is known: the name of the
                | file is the uuid of the receipt, so the row can be written
                | first without guessing anything.
                */
                $path = $file->storeAs(
                    $this->directoryOf($payment),
                    $receipt->uuid.'.'.$this->extensionOf($file),
                    ['disk' => Media::receiptDisk()],
                );

                $receipt->path = (string) $path;
                $receipt->save();
            });
        } catch (Throwable $exception) {
            $this->discard($receipt);

            throw $exception;
        }

        if ($previous instanceof PaymentReceipt) {
            $this->discardFile($previous);
        }

        /** @var PaymentReceipt $receipt */
        return $receipt;
    }

    /**
     * Remove a receipt and the file that came with it.
     */
    public function delete(PaymentReceipt $receipt): void
    {
        $receipt->delete();

        $this->discardFile($receipt);
    }

    /**
     * Check that the file is one the store accepts.
     *
     * The check happens before anything is written, so a file that does not
     * pass leaves no trace.
     */
    public function validate(UploadedFile $file): void
    {
        $maxSize = Media::receiptMaxSize();
        $size = $file->getSize();

        if ($size !== false && $size > $maxSize * 1024) {
            throw InvalidPaymentReceipt::tooBig($maxSize);
        }

        $validator = Validator::make(['file' => $file], [
            'file' => [File::types(Media::receiptMimes())],
        ]);

        if ($validator->fails()) {
            throw InvalidPaymentReceipt::invalidType();
        }
    }

    /**
     * The folder where the receipts of a payment live.
     */
    private function directoryOf(Payment $payment): string
    {
        return 'receipts/'.$payment->uuid;
    }

    /**
     * The name the file had in the computer of the buyer.
     *
     * The name travels with the receipt so the staff knows what it is, but it
     * never decides where the file is written.
     */
    private function originalName(UploadedFile $file): string
    {
        $name = basename($file->getClientOriginalName());

        if ($name === '') {
            $name = 'comprobante';
        }

        return substr($name, 0, 255);
    }

    /**
     * The extension of the file, taken from the kind of file it is and not
     * from the name it had: a name the buyer wrote does not decide what the
     * store writes.
     */
    private function extensionOf(UploadedFile $file): string
    {
        $extension = $file->guessExtension();

        if (! is_string($extension) || $extension === '') {
            return 'bin';
        }

        return $extension;
    }

    /**
     * Remove the file that was left behind when the store failed.
     *
     * The row is already gone: the transaction rolled it back. The file is
     * not, so it is removed here.
     */
    private function discard(?PaymentReceipt $receipt): void
    {
        if ($receipt === null) {
            return;
        }

        $receipt->delete();

        $this->discardFile($receipt);
    }

    /**
     * Remove the file of a receipt from its disk.
     */
    private function discardFile(PaymentReceipt $receipt): void
    {
        if ($receipt->path === '') {
            return;
        }

        $disk = Storage::disk($receipt->disk);

        if ($disk->exists($receipt->path)) {
            $disk->delete($receipt->path);
        }
    }
}
