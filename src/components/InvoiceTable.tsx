import React from 'react';
import { AlertCircle, Minus, PackageOpen, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { InvoiceItem, Product } from '../types';
import {
  formatPrice,
  parseNumericInput,
  toPersianDigits,
} from '../utils/formatPrice';
import { ProductImage } from './ProductImage';

interface InvoiceTableProps {
  items: InvoiceItem[];
  products: Product[];
  enforceStockLimit: boolean;
  cartCount?: number;
  onImportFromCart?: () => void;
  onUpdateQuantity: (productId: number, nextQuantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onBackToCatalog: () => void;
}

export const InvoiceTable: React.FC<InvoiceTableProps> = ({
  items,
  products,
  enforceStockLimit,
  cartCount = 0,
  onImportFromCart,
  onUpdateQuantity,
  onRemoveItem,
  onBackToCatalog,
}) => {
  if (items.length === 0) {
    return (
      <div className="glass-panel flex flex-col items-center justify-center rounded-2xl border-dashed px-6 py-12 text-center">
        <PackageOpen className="h-12 w-12 text-[var(--text-secondary)]/60" />
        <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">
          پیش‌فاکتور شما در حال حاضر خالی است
        </h3>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
          ابتدا محصولات مورد نظر را به سبد خرید اضافه کنید یا از دکمه‌های زیر استفاده نمایید.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {cartCount > 0 && onImportFromCart && (
            <button
              type="button"
              onClick={onImportFromCart}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--secondary)] px-5 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-95"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>بارگذاری از سبد خرید ({toPersianDigits(cartCount)} قلم)</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToCatalog}
            className="rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-95"
          >
            مشاهده کاتالوگ محصولات
          </button>
        </div>
      </div>
    );
  }

  const getProductStock = (item: InvoiceItem) => {
    const live = products.find((p) => p.id === item.productId);
    return live ? live.stock : item.maxStock;
  };

  return (
    <div className="space-y-3">
      {/* Desktop Table */}
      <div className="glass-panel hidden md:block overflow-hidden rounded-2xl">
        <table className="w-full border-collapse text-right text-xs">
          <thead>
            <tr className="border-b border-[var(--border)]/70 bg-[var(--surface-muted)]/65 text-[var(--text-secondary)]">
              <th className="px-3.5 py-3 font-semibold">ردیف</th>
              <th className="px-3.5 py-3 font-semibold">نام کالا</th>
              <th className="px-3.5 py-3 font-semibold">کد کالا</th>
              <th className="px-3.5 py-3 font-semibold text-center">تعداد</th>
              <th className="px-3.5 py-3 font-semibold">قیمت واحد</th>
              <th className="px-3.5 py-3 font-semibold">قیمت کل</th>
              <th className="px-3.5 py-3 font-semibold text-center">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {items.map((item, idx) => {
              const availableStock = getProductStock(item);
              const lineTotal = item.quantity * item.unitPrice;
              const reachedMax = enforceStockLimit && item.quantity >= availableStock;

              return (
                <tr key={item.productId} className="transition-colors hover:bg-[var(--surface)]/70">
                  <td className="tabular-nums px-3.5 py-3 font-medium text-[var(--text-secondary)]">
                    {toPersianDigits(idx + 1)}
                  </td>
                  <td className="px-3.5 py-3">
                    <div className="flex items-center gap-2.5">
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        category={item.category}
                        className="h-10 w-10 shrink-0 rounded-lg border border-[var(--border)]"
                      />
                      <div>
                        <p className="font-semibold text-[var(--text-primary)] line-clamp-1">
                          {item.name}
                        </p>
                        {enforceStockLimit && (
                          <p className="tabular-nums mt-0.5 text-[11px] text-[var(--text-secondary)]">
                            موجودی انبار: {toPersianDigits(availableStock)} عدد
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td dir="ltr" className="px-3.5 py-3 text-right font-mono text-[11px] text-[var(--primary)]">
                    {item.code}
                  </td>
                  <td className="px-3.5 py-3">
                    <div className="mx-auto flex w-fit flex-col items-center gap-1">
                      <div className="glass-subtle flex h-8 items-center rounded-lg px-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="flex h-6 w-6 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] disabled:opacity-35"
                          aria-label="کاهش تعداد"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={toPersianDigits(item.quantity)}
                          onChange={(e) => {
                            const val = parseNumericInput(e.target.value);
                            onUpdateQuantity(item.productId, val <= 0 ? 1 : val);
                          }}
                          aria-label={`تعداد ${item.name}`}
                          className="tabular-nums w-11 bg-transparent text-center text-xs font-bold text-[var(--text-primary)] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                          disabled={reachedMax}
                          className="flex h-6 w-6 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] disabled:opacity-35"
                          aria-label="افزایش تعداد"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      {reachedMax && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-amber-500">
                          <AlertCircle className="h-3 w-3" />
                          <span>سقف موجودی</span>
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3.5 py-3 font-medium text-[var(--text-primary)]">
                    {formatPrice(item.unitPrice)}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-3.5 py-3 font-bold text-[var(--primary)]">
                    {formatPrice(lineTotal)}
                  </td>
                  <td className="px-3.5 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[var(--text-secondary)] transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-[var(--color-danger)]"
                      aria-label={`حذف ${item.name}`}
                      title="حذف از فاکتور"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards View */}
      <div className="space-y-3 md:hidden">
        {items.map((item, idx) => {
          const availableStock = getProductStock(item);
          const lineTotal = item.quantity * item.unitPrice;
          const reachedMax = enforceStockLimit && item.quantity >= availableStock;

          return (
            <div
              key={item.productId}
              className="glass-panel rounded-2xl p-3.5"
            >
              <div className="flex items-start gap-3">
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  category={item.category}
                  className="h-12 w-12 shrink-0 rounded-xl border border-[var(--border)]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold leading-snug text-[var(--text-primary)]">
                      {toPersianDigits(idx + 1)}. {item.name}
                    </p>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId)}
                      className="shrink-0 rounded-lg p-1 text-[var(--text-secondary)] hover:text-[var(--color-danger)]"
                      aria-label={`حذف ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                    <span dir="ltr" className="font-mono text-[var(--primary)]">
                      {item.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">واحد: {formatPrice(item.unitPrice)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--border)]/70 pt-3">
                <div className="glass-subtle flex h-9 items-center rounded-xl px-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] disabled:opacity-35"
                    aria-label="کاهش تعداد"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={toPersianDigits(item.quantity)}
                    onChange={(e) => {
                      const val = parseNumericInput(e.target.value);
                      onUpdateQuantity(item.productId, val <= 0 ? 1 : val);
                    }}
                    className="tabular-nums w-12 bg-transparent text-center text-xs font-bold text-[var(--text-primary)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                    disabled={reachedMax}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] disabled:opacity-35"
                    aria-label="افزایش تعداد"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="text-left">
                  <span className="block text-[10px] text-[var(--text-secondary)]">قیمت کل</span>
                  <span className="tabular-nums text-sm font-extrabold text-[var(--primary)]">
                    {formatPrice(lineTotal)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
