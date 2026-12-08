import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingCart,
  X,
  XCircle,
} from 'lucide-react';
import { Product } from '../types';
import {
  formatPrice,
  parseNumericInput,
  toPersianDigits,
} from '../utils/formatPrice';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  enforceStockLimit: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  enforceStockLimit,
  onClose,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setQuantity(Math.max(1, product.minOrderQty || 1));
    }
  }, [product]);

  if (!product) return null;

  const isAvailable = product.stock > 0 && product.stockStatus === 'موجود';
  const maxAllowed = enforceStockLimit && isAvailable ? product.stock : 9999;

  const updateQty = (next: number) => {
    if (!isAvailable) return;
    setQuantity(Math.max(1, Math.min(maxAllowed, Math.floor(next))));
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="glass-panel-strong relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border)]/70 bg-[var(--surface-muted)]/65 px-5 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" className="font-mono font-semibold text-[var(--primary)]">
              {product.code}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="glass-subtle rounded-xl p-2 text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
            aria-label="بستن پنجره"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Split */}
        <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 md:grid-cols-12">
          {/* Studio Image */}
          <div className="md:col-span-5">
            <div className="glass-subtle overflow-hidden rounded-2xl">
              <ProductImage
                src={product.image}
                alt={product.name}
                category={product.category}
                className="aspect-square w-full"
              />
            </div>
          </div>

          {/* Specifications & Purchase Module */}
          <div className="flex flex-col md:col-span-7">
            <h2
              id="pdp-modal-title"
              className="text-xl font-extrabold leading-snug text-[var(--text-primary)] sm:text-2xl"
            >
              {product.name}
            </h2>
            {product.englishName && (
              <p dir="ltr" className="mt-1 text-right text-xs font-medium text-[var(--text-secondary)]">
                {product.englishName}
              </p>
            )}

            {/* Price & Availability Box */}
            <div className="glass-panel mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
              <div>
                <p className="text-xs text-[var(--text-secondary)]">قیمت عمده همکاری:</p>
                <p className="tabular-nums mt-1 text-2xl font-black text-[var(--primary)]">
                  {formatPrice(product.price)}
                </p>
              </div>
              <div className="text-left">
                <div
                  className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                    isAvailable ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'
                  }`}
                >
                  {isAvailable ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  <span>{isAvailable ? 'موجود در انبار' : 'ناموجود'}</span>
                </div>
                {isAvailable && (
                  <p className="tabular-nums mt-1 text-xs text-[var(--text-secondary)]">
                    موجودی فعلی: {toPersianDigits(product.stock)} عدد
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="mt-5">
              <h3 className="text-xs font-bold text-[var(--text-secondary)]">توضیحات کالا</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]/90">
                {product.description}
              </p>
            </div>

            {/* Technical Specifications */}
            {product.specifications && product.specifications.length > 0 && (
              <div className="mt-5">
                <h3 className="text-xs font-bold text-[var(--text-secondary)]">
                  مشخصات فنی (قابل ویرایش در پنل مدیریت)
                </h3>
                <div className="glass-subtle mt-2 divide-y divide-[var(--border)]/70 overflow-hidden rounded-xl">
                  {product.specifications.map((spec, idx) => (
                    <div
                      key={`${spec.label}-${idx}`}
                      className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-xs"
                    >
                      <span className="font-medium text-[var(--text-secondary)]">{spec.label}</span>
                      <span className="font-semibold text-[var(--text-primary)] text-left">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border)]/70 pt-5">
              <div className="glass-subtle flex h-11 items-center rounded-xl px-1.5">
                <button
                  type="button"
                  onClick={() => updateQty(quantity - 1)}
                  disabled={!isAvailable || quantity <= 1}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)] disabled:opacity-35"
                  aria-label="کاهش تعداد"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  value={toPersianDigits(quantity)}
                  disabled={!isAvailable}
                  onChange={(e) => {
                    const parsed = parseNumericInput(e.target.value);
                    updateQty(parsed <= 0 ? 1 : parsed);
                  }}
                  aria-label="تعداد سفارش"
                  className="tabular-nums w-16 bg-transparent text-center text-sm font-bold text-[var(--text-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => updateQty(quantity + 1)}
                  disabled={!isAvailable || quantity >= maxAllowed}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)] disabled:opacity-35"
                  aria-label="افزایش تعداد"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, quantity);
                  onClose();
                }}
                disabled={!isAvailable}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-6 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/20 transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:bg-[var(--surface-muted)] disabled:text-[var(--text-secondary)]"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>افزودن به سبد خرید</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
