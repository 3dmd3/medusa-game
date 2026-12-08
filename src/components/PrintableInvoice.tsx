import React from 'react';
import { InvoiceState, InvoiceTotals, StoreSettings } from '../types';
import { formatFullAddress, hasNonEmptyRecipient } from '../utils/addressValidation';
import { formatPrice, toPersianDigits } from '../utils/formatPrice';
import {
  createEmptyRecipient,
  createEmptyShipping,
  DEFAULT_SENDER_SETTINGS,
} from '../utils/storage';
import { Logo } from './Logo';

interface PrintableInvoiceProps {
  invoice: InvoiceState;
  totals: InvoiceTotals;
  settings: StoreSettings;
}

export const PrintableInvoice: React.FC<PrintableInvoiceProps> = ({
  invoice,
  totals,
  settings,
}) => {
  const buyerFullName =
    invoice.customer.customerName ||
    [invoice.customer.firstName, invoice.customer.lastName].filter(Boolean).join(' ').trim();

  const sender = invoice.sender ?? DEFAULT_SENDER_SETTINGS;
  const senderAddress = formatFullAddress(sender);

  const recipient = invoice.recipient ?? createEmptyRecipient();
  const recipientFullName = [recipient.firstName, recipient.lastName].filter(Boolean).join(' ').trim();
  const recipientAddress = formatFullAddress(recipient);
  const recipientPresent = hasNonEmptyRecipient(recipient);

  const shipping = invoice.shipping ?? createEmptyShipping();

  return (
    <div dir="rtl" className="print-only bg-white p-2 text-black">
      {/* Formal Header with White-Background Official Logo */}
      <div className="print-invoice-row flex items-start justify-between border-b-2 border-black pb-3.5">
        <div className="flex items-center gap-3">
          <Logo size="lg" forceTheme="light" showWordmark={false} />
          <div>
            <h1 className="text-xl font-black tracking-tight text-black">
              MEDUSA GAME | مدوسا گیم
            </h1>
            <p className="mt-0.5 text-xs font-semibold text-neutral-700">
              {settings.storeSubtitle}
            </p>
            <p className="mt-1 text-[11px] text-neutral-700">{settings.address}</p>
            <p className="mt-0.5 text-[11px] text-neutral-700">تلفن: {settings.phone}</p>
          </div>
        </div>

        <div className="rounded-lg border border-black px-4 py-2.5 text-xs">
          <p className="text-sm font-black text-black">فاکتور فروش عمده</p>
          <div className="mt-2 space-y-1">
            <p>
              <span className="font-semibold">شماره فاکتور: </span>
              <span dir="ltr" className="font-mono font-bold">
                {invoice.invoiceNumber}
              </span>
            </p>
            <p>
              <span className="font-semibold">تاریخ شمسی: </span>
              <span className="tabular-nums font-bold">{invoice.jalaliDate}</span>
            </p>
          </div>
        </div>
      </div>

      {/* 1. مشخصات خریدار */}
      <div className="print-invoice-row mt-3.5 rounded-lg border border-neutral-500 bg-neutral-50 p-3 text-xs">
        <p className="mb-2 border-b border-neutral-300 pb-1 text-[11px] font-black text-black">
          مشخصات خریدار
        </p>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <span className="font-bold text-neutral-700">نام و نام خانوادگی خریدار: </span>
            <span className="font-semibold text-black">{buyerFullName || '—'}</span>
          </div>
          <div>
            <span className="font-bold text-neutral-700">نام فروشگاه: </span>
            <span className="font-semibold text-black">
              {invoice.customer.storeName || '—'}
            </span>
          </div>
          <div>
            <span className="font-bold text-neutral-700">شماره تماس: </span>
            <span dir="ltr" className="tabular-nums font-mono font-semibold text-black">
              {invoice.customer.phoneNumber ? toPersianDigits(invoice.customer.phoneNumber) : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. جدول محصولات */}
      <table className="mt-3.5 w-full border-collapse border border-black text-right text-xs">
        <thead>
          <tr className="bg-neutral-200 text-black">
            <th className="w-12 border border-black px-2 py-2 text-center font-bold">ردیف</th>
            <th className="w-28 border border-black px-2 py-2 font-bold">کد کالا</th>
            <th className="border border-black px-2.5 py-2 font-bold">نام کالا</th>
            <th className="w-16 border border-black px-2 py-2 text-center font-bold">تعداد</th>
            <th className="w-32 border border-black px-2.5 py-2 font-bold">قیمت واحد</th>
            <th className="w-36 border border-black px-2.5 py-2 font-bold">مبلغ ردیف</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => (
            <tr key={item.productId} className="print-invoice-row">
              <td className="tabular-nums border border-black px-2 py-1.5 text-center">
                {toPersianDigits(idx + 1)}
              </td>
              <td dir="ltr" className="border border-black px-2 py-1.5 text-center font-mono text-[11px]">
                {item.code}
              </td>
              <td className="border border-black px-2.5 py-1.5 font-semibold">{item.name}</td>
              <td className="tabular-nums border border-black px-2 py-1.5 text-center font-bold">
                {toPersianDigits(item.quantity)}
              </td>
              <td className="tabular-nums border border-black px-2.5 py-1.5">
                {formatPrice(item.unitPrice)}
              </td>
              <td className="tabular-nums border border-black px-2.5 py-1.5 font-bold">
                {formatPrice(item.quantity * item.unitPrice)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* 3. خلاصه مالی و توضیحات فاکتور */}
      <div className="print-invoice-row mt-3.5 grid grid-cols-12 gap-3">
        <div className="col-span-7 rounded-lg border border-neutral-500 p-3 text-xs">
          <p className="font-black text-black">توضیحات فاکتور:</p>
          <p className="mt-1.5 leading-relaxed text-neutral-800">
            {invoice.customer.notes ||
              'اجناس فوق به صورت عمده و سالم تحویل گردید. اعتبار پیش‌فاکتور به مدت ۲۴ ساعت می‌باشد.'}
          </p>
        </div>

        <div className="col-span-5 space-y-1.5 rounded-lg border border-black p-3 text-xs">
          <div className="flex items-center justify-between">
            <span>تعداد کل اقلام:</span>
            <span className="tabular-nums font-bold">
              {toPersianDigits(totals.totalQuantity)} قلم
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>جمع کل:</span>
            <span className="tabular-nums font-bold">{formatPrice(totals.subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>تخفیف:</span>
            <span className="tabular-nums font-bold">
              {totals.discountAmount > 0 ? `${formatPrice(totals.discountAmount)} -` : '۰ تومان'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>هزینه ارسال:</span>
            <span className="tabular-nums font-bold">{formatPrice(totals.shippingCost)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-black pt-1.5 text-sm font-black">
            <span>مبلغ قابل پرداخت:</span>
            <span className="tabular-nums">{formatPrice(totals.finalTotal)}</span>
          </div>
        </div>
      </div>

      {/* 4 & 5. اطلاعات فرستنده و اطلاعات گیرنده (در کنار هم با جلوگیری از شکست صفحه) */}
      <div className="print-invoice-row mt-4 border-t-2 border-neutral-300 pt-3">
        <h2 className="mb-2 text-xs font-black text-black">
          اطلاعات حمل‌ونقل و ارسال کالا
        </h2>

        <div className="grid grid-cols-2 gap-3 text-[11px]">
          {/* اطلاعات فرستنده */}
          <div className="rounded-lg border border-black p-3 space-y-1.5">
            <p className="border-b border-neutral-300 pb-1 text-xs font-black text-black">
              اطلاعات فرستنده
            </p>
            <p>
              <span className="font-bold text-neutral-700">نام فرستنده: </span>
              <span className="font-semibold text-black">{sender.name || '—'}</span>
            </p>
            <p>
              <span className="font-bold text-neutral-700">شماره تماس: </span>
              <span dir="ltr" className="tabular-nums font-mono font-semibold text-black">
                {sender.phone ? toPersianDigits(sender.phone) : '—'}
              </span>
            </p>
            <p>
              <span className="font-bold text-neutral-700">مبدأ: </span>
              <span className="font-semibold text-black">
                {[sender.province, sender.city].filter(Boolean).join(' / ') || '—'}
              </span>
            </p>
            <p className="leading-relaxed">
              <span className="font-bold text-neutral-700">نشانی کامل: </span>
              <span className="text-black">{senderAddress || settings.address || '—'}</span>
            </p>
            {sender.postalCode && (
              <p>
                <span className="font-bold text-neutral-700">کد پستی: </span>
                <span dir="ltr" className="tabular-nums font-mono font-semibold text-black">
                  {toPersianDigits(sender.postalCode)}
                </span>
              </p>
            )}
            {sender.additionalNotes && (
              <p className="text-neutral-700">
                <span className="font-bold">توضیحات: </span>
                <span>{sender.additionalNotes}</span>
              </p>
            )}
          </div>

          {/* اطلاعات گیرنده */}
          <div className="rounded-lg border border-black p-3 space-y-1.5">
            <p className="border-b border-neutral-300 pb-1 text-xs font-black text-black">
              اطلاعات گیرنده
            </p>
            <p>
              <span className="font-bold text-neutral-700">نام گیرنده: </span>
              <span className="font-semibold text-black">
                {recipientFullName || buyerFullName || '—'}
              </span>
            </p>
            <p>
              <span className="font-bold text-neutral-700">شماره تماس: </span>
              <span dir="ltr" className="tabular-nums font-mono font-semibold text-black">
                {recipient.phone
                  ? toPersianDigits(recipient.phone)
                  : invoice.customer.phoneNumber
                    ? toPersianDigits(invoice.customer.phoneNumber)
                    : '—'}
              </span>
            </p>
            <p>
              <span className="font-bold text-neutral-700">مقصد: </span>
              <span className="font-semibold text-black">
                {[recipient.province, recipient.city].filter(Boolean).join(' / ') || '—'}
              </span>
            </p>
            <p className="leading-relaxed">
              <span className="font-bold text-neutral-700">نشانی کامل: </span>
              <span className="text-black">
                {recipientAddress || (recipientPresent ? '—' : 'تحویل حضوری / ثبت نشده')}
              </span>
            </p>
            {recipient.postalCode && (
              <p>
                <span className="font-bold text-neutral-700">کد پستی: </span>
                <span dir="ltr" className="tabular-nums font-mono font-semibold text-black">
                  {toPersianDigits(recipient.postalCode)}
                </span>
              </p>
            )}
            {recipient.additionalNotes && (
              <p className="text-neutral-700">
                <span className="font-bold">توضیحات نشانی: </span>
                <span>{recipient.additionalNotes}</span>
              </p>
            )}
          </div>
        </div>

        {/* 6. جزئیات حمل‌ونقل */}
        <div className="mt-3 rounded-lg border border-neutral-500 bg-neutral-50 p-3 text-[11px]">
          <p className="mb-2 border-b border-neutral-300 pb-1 text-xs font-black text-black">
            جزئیات حمل‌ونقل
          </p>
          <div className="grid grid-cols-3 gap-x-4 gap-y-1.5">
            <p>
              <span className="font-bold text-neutral-700">روش ارسال: </span>
              <span className="font-semibold text-black">{shipping.method || '—'}</span>
            </p>
            <p>
              <span className="font-bold text-neutral-700">شرکت حمل‌ونقل: </span>
              <span className="font-semibold text-black">{shipping.carrier || '—'}</span>
            </p>
            <p>
              <span className="font-bold text-neutral-700">کد رهگیری / بارنامه: </span>
              <span dir="ltr" className="tabular-nums font-mono font-semibold text-black">
                {shipping.trackingNumber || '—'}
              </span>
            </p>
            <p>
              <span className="font-bold text-neutral-700">تاریخ ارسال: </span>
              <span className="tabular-nums font-semibold text-black">
                {shipping.shippingDate ? toPersianDigits(shipping.shippingDate) : '—'}
              </span>
            </p>
            <p>
              <span className="font-bold text-neutral-700">وضعیت ارسال: </span>
              <span className="font-semibold text-black">{shipping.status || '—'}</span>
            </p>
            <p>
              <span className="font-bold text-neutral-700">هزینه ارسال: </span>
              <span className="tabular-nums font-semibold text-black">
                {formatPrice(totals.shippingCost)}
              </span>
            </p>
          </div>
          {shipping.notes && (
            <p className="mt-2 border-t border-neutral-200 pt-1.5 leading-relaxed text-neutral-800">
              <span className="font-bold text-neutral-700">توضیحات ارسال: </span>
              <span>{shipping.notes}</span>
            </p>
          )}
        </div>
      </div>

      {/* 7. محل مهر و امضا */}
      <div className="print-invoice-row mt-7 grid grid-cols-2 gap-8 text-center text-xs">
        <div className="rounded-lg border border-dashed border-neutral-500 pt-3 pb-12">
          <p className="font-bold text-black">مهر و امضای فروشنده (مدوسا گیم)</p>
        </div>
        <div className="rounded-lg border border-dashed border-neutral-500 pt-3 pb-12">
          <p className="font-bold text-black">امضای خریدار / تحویل‌گیرنده</p>
        </div>
      </div>
    </div>
  );
};

