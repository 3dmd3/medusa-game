import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem, Product } from '../types';
import {
  formatPrice,
  parseNumericInput,
  toPersianDigits,
} from '../utils/formatPrice';
import { ConfirmDialog } from './ConfirmDialog';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  products: Product[];
  enforceStockLimit: boolean;
  onClose: () => void;
  onContinueShopping: () => void;
  onProceedToInvoice: () => void;
  onUpdateQuantity: (productId: number, nextQuantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  products,
  enforceStockLimit,
  onClose,
  onContinueShopping,
  onProceedToInvoice,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  if (!open) return null;

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );

  const getProductStock = (item: CartItem) => {
    const live = products.find((p) => p.id === item.productId);
    return live ? live.stock : item.maxStock;
  };

  return (
    <>
      <div
        className="no-print fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        onClick={onClose}
      >
        <div
          className="glass-panel-strong flex h-full w-full flex-col border-y-0 border-l-0 shadow-2xl md:max-w-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border)]/70 bg-[var(--surface-muted)]/60 px-4 py-3.5 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)]/15 text-[var(--primary)]">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="cart-drawer-title"
                  className="text-sm font-extrabold text-[var(--text-primary)] sm:text-base"
                >
                  سبد خرید عمده
                </h2>
                <p className="tabular-nums text-xs text-[var(--text-secondary)]">
                  {totalQuantity > 0
                    ? `${toPersianDigits(totalQuantity)} قلم کالا (${toPersianDigits(items.length)} ردیف)`
                    : 'سبد خرید خالی است'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 text-xs font-semibold text-red-500 transition-colors hover:bg-red-500/20"
                  title="پاک کردن سبد خرید"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">خالی کردن</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="glass-subtle inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
              >
                <span>بستن</span>
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Items List */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
            {items.length === 0 ? (
              <div className="glass-panel flex h-full min-h-[300px] flex-col items-center justify-center rounded-2xl border-dashed px-6 py-12 text-center">
                <ShoppingBag className="h-12 w-12 text-[var(--text-secondary)]/60" />
                <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">
                  سبد خرید شما در حال حاضر خالی است
                </h3>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                  محصولات مورد نظر خود را از کاتالوگ مدوسا گیم انتخاب کرده و دکمه «افزودن به سبد خرید» را بزنید.
                </p>
                <button
                  type="button"
                  onClick={onContinueShopping}
                  className="mt-5 rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                >
                  مشاهده محصولات
                </button>
              </div>
            ) : (
              items.map((item) => {
                const availableStock = getProductStock(item);
                const lineTotal = item.quantity * item.unitPrice;
                const reachedMax = enforceStockLimit && item.quantity >= availableStock;

                return (
                  <div
                    key={item.productId}
                    className="glass-panel rounded-2xl p-3.5 sm:p-4"
                  >
                    <div className="flex items-start gap-3">
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        category={item.category}
                        className="h-16 w-16 shrink-0 rounded-xl border border-[var(--border)]"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xs font-bold leading-snug text-[var(--text-primary)] sm:text-sm">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.productId)}
                            className="shrink-0 rounded-lg p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-red-500/10 hover:text-red-500"
                            aria-label={`حذف ${item.name}`}
                            title="حذف محصول"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                          <span dir="ltr" className="font-mono font-semibold text-[var(--primary)]">
                            {item.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            قیمت واحد: {formatPrice(item.unitPrice)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)]/70 pt-3">
                      <div className="flex items-center gap-2">
                        <div className="glass-subtle flex h-9 items-center rounded-xl px-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] disabled:opacity-35"
                            aria-label="کاهش تعداد"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={toPersianDigits(item.quantity)}
                            onChange={(e) => {
                              const parsed = parseNumericInput(e.target.value);
                              onUpdateQuantity(item.productId, parsed <= 0 ? 1 : parsed);
                            }}
                            aria-label={`تعداد ${item.name}`}
                            className="tabular-nums w-12 bg-transparent text-center text-xs font-bold text-[var(--text-primary)] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                            disabled={reachedMax}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] disabled:opacity-35"
                            aria-label="افزایش تعداد"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {reachedMax && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-500">
                            <AlertCircle className="h-3.5 w-3.5" />
                            <span>سقف موجودی</span>
                          </span>
                        )}
                      </div>

                      <div className="text-left">
                        <span className="block text-[10px] text-[var(--text-secondary)]">
                          قیمت کل ردیف
                        </span>
                        <span className="tabular-nums text-sm font-extrabold text-[var(--primary)]">
                          {formatPrice(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Summary & Footer Actions */}
          <div className="border-t border-[var(--border)]/70 bg-[var(--surface-muted)]/60 p-4 backdrop-blur-md sm:px-6 sm:py-4">
            <div className="mb-4 space-y-2 text-xs">
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span>تعداد کل اقلام:</span>
                <span className="tabular-nums font-bold text-[var(--text-primary)]">
                  {toPersianDigits(totalQuantity)} قلم
                </span>
              </div>
              <div className="flex items-center justify-between text-sm font-extrabold text-[var(--text-primary)]">
                <span>جمع مبلغ سبد خرید:</span>
                <span className="tabular-nums text-base font-black text-[var(--primary)]">
                  {formatPrice(cartSubtotal)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={onContinueShopping}
                className="glass-subtle flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)]"
              >
                <span>ادامه خرید</span>
              </button>

              <button
                type="button"
                onClick={onProceedToInvoice}
                disabled={items.length === 0}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-white shadow-lg shadow-[var(--primary)]/20 transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>ادامه و صدور فاکتور</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="خالی کردن سبد خرید"
        message="آیا از حذف تمام محصولات داخل سبد خرید اطمینان دارید؟"
        confirmLabel="بله، خالی شود"
        cancelLabel="انصراف"
        variant="danger"
        onConfirm={() => {
          setConfirmClearOpen(false);
          onClearCart();
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </>
  );
};
