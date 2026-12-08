import React from 'react';
import { Percent, Truck, Wallet } from 'lucide-react';
import { DiscountType, InvoiceTotals } from '../types';
import {
  formatNumber,
  formatPrice,
  parseNumericInput,
  toPersianDigits,
} from '../utils/formatPrice';

interface InvoiceSummaryProps {
  totals: InvoiceTotals;
  discountType: DiscountType;
  discountValue: number;
  shippingCost: number;
  onChangeDiscountType: (type: DiscountType) => void;
  onChangeDiscountValue: (value: number) => void;
  onChangeShippingCost: (cost: number) => void;
}

export const InvoiceSummary: React.FC<InvoiceSummaryProps> = ({
  totals,
  discountType,
  discountValue,
  shippingCost,
  onChangeDiscountType,
  onChangeDiscountValue,
  onChangeShippingCost,
}) => {
  const handleDiscountInput = (raw: string) => {
    const parsed = parseNumericInput(raw);
    if (discountType === 'percentage') {
      onChangeDiscountValue(Math.min(100, Math.max(0, parsed)));
    } else {
      onChangeDiscountValue(Math.min(totals.subtotal, Math.max(0, parsed)));
    }
  };

  const handleShippingInput = (raw: string) => {
    const parsed = parseNumericInput(raw);
    onChangeShippingCost(Math.max(0, parsed));
  };

  const discountExceededWarning =
    discountType === 'fixed' && discountValue > totals.subtotal && totals.subtotal > 0;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Discount & Shipping Controls */}
      <div className="glass-panel space-y-4 rounded-2xl p-4 lg:col-span-6">
        <div>
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <Percent className="h-3.5 w-3.5 text-[var(--secondary)]" />
              <span>تخفیف عمده</span>
            </label>
            <div className="glass-subtle flex items-center gap-1 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => {
                  onChangeDiscountType('fixed');
                  onChangeDiscountValue(0);
                }}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  discountType === 'fixed'
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                تخفیف مبلغی
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeDiscountType('percentage');
                  onChangeDiscountValue(0);
                }}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  discountType === 'percentage'
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                تخفیف درصدی
              </button>
            </div>
          </div>

          <div className="relative mt-2.5 flex items-center">
            <input
              type="text"
              inputMode="numeric"
              value={discountValue > 0 ? formatNumber(discountValue) : ''}
              onChange={(e) => handleDiscountInput(e.target.value)}
              placeholder={
                discountType === 'percentage'
                  ? 'درصد تخفیف (۰ تا ۱۰۰)'
                  : 'مبلغ تخفیف به تومان'
              }
              className="tabular-nums h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pr-3.5 pl-16 text-xs font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--primary)] focus:outline-none"
            />
            <span className="pointer-events-none absolute left-3 text-[11px] font-medium text-[var(--text-secondary)]">
              {discountType === 'percentage' ? 'درصد' : 'تومان'}
            </span>
          </div>
          {discountExceededWarning && (
            <p className="mt-1.5 text-[11px] text-amber-500">
              مبلغ تخفیف نمی‌تواند از جمع کل محصولات بیشتر باشد و به سقف فاکتور محدود شد.
            </p>
          )}
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
            <Truck className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>هزینه ارسال</span>
          </label>
          <div className="relative mt-2 flex items-center">
            <input
              type="text"
              inputMode="numeric"
              value={shippingCost > 0 ? formatNumber(shippingCost) : ''}
              onChange={(e) => handleShippingInput(e.target.value)}
              placeholder="مبلغ باربری / پیک (تومان)"
              className="tabular-nums h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pr-3.5 pl-16 text-xs font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--primary)] focus:outline-none"
            />
            <span className="pointer-events-none absolute left-3 text-[11px] font-medium text-[var(--text-secondary)]">
              تومان
            </span>
          </div>
        </div>
      </div>

      {/* Live Financial Summary */}
      <div className="glass-panel flex flex-col justify-between rounded-2xl p-4 lg:col-span-6">
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between text-[var(--text-secondary)]">
            <span>تعداد کل اقلام:</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {toPersianDigits(totals.totalQuantity)} قلم ({toPersianDigits(totals.rowCount)} ردیف)
            </span>
          </div>

          <div className="flex items-center justify-between text-[var(--text-secondary)]">
            <span>جمع مبلغ محصولات:</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {formatPrice(totals.subtotal)}
            </span>
          </div>

          <div className="flex items-center justify-between text-[var(--text-secondary)]">
            <span>
              تخفیف{' '}
              {discountType === 'percentage' && discountValue > 0
                ? `(${toPersianDigits(discountValue)}٪)`
                : ''}
              :
            </span>
            <span className="tabular-nums font-bold text-[var(--color-success)]">
              {totals.discountAmount > 0 ? `${formatPrice(totals.discountAmount)} -` : '۰ تومان'}
            </span>
          </div>

          <div className="flex items-center justify-between text-[var(--text-secondary)]">
            <span>هزینه ارسال:</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {formatPrice(totals.shippingCost)}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3.5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
            <Wallet className="h-4 w-4 text-[var(--primary)]" />
            <span>مبلغ قابل پرداخت:</span>
          </div>
          <span className="tabular-nums text-lg font-black text-[var(--primary)] sm:text-xl">
            {formatPrice(totals.finalTotal)}
          </span>
        </div>
      </div>
    </div>
  );
};
