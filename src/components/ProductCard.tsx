import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Minus,
  Plus,
  ShoppingCart,
  XCircle,
} from 'lucide-react';
import { Product } from '../types';
import {
  formatPrice,
  parseNumericInput,
  toPersianDigits,
} from '../utils/formatPrice';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  enforceStockLimit: boolean;
  onAddToCart: (product: Product, quantity: number) => void;
  onViewDetails: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  enforceStockLimit,
  onAddToCart,
  onViewDetails,
}) => {
  const isAvailable = product.stock > 0 && product.stockStatus === 'موجود';
  const [quantity, setQuantity] = useState<number>(Math.max(1, product.minOrderQty || 1));

  const maxAllowed = enforceStockLimit && isAvailable ? product.stock : 9999;

  const updateQuantity = (next: number) => {
    if (!isAvailable) return;
    const clamped = Math.max(1, Math.min(maxAllowed, Math.floor(next)));
    setQuantity(clamped);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseNumericInput(e.target.value);
    if (parsed <= 0) {
      setQuantity(1);
      return;
    }
    updateQuantity(parsed);
  };

  const handleAdd = () => {
    if (!isAvailable) return;
    onAddToCart(product, quantity);
  };

  return (
    <article className="glass-panel group flex flex-col overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)]/50">
      {/* Studio Image Area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--glass-border)] bg-[var(--surface-muted)]/60">
        <button
          type="button"
          onClick={() => onViewDetails(product)}
          className="block h-full w-full text-right focus:outline-none"
          aria-label={`مشاهده جزئیات ${product.name}`}
        >
          <ProductImage
            src={product.image}
            alt={product.name}
            category={product.category}
            className="h-full w-full transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </button>

        {/* Quick Details Button */}
        <button
          type="button"
          onClick={() => onViewDetails(product)}
          className="glass-subtle absolute top-2.5 left-2.5 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-primary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
          title="مشاهده جزئیات محصول"
          aria-label="مشاهده جزئیات محصول"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {/* Clean Unboxed Metadata Line */}
        <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
          <span className="truncate">{product.category}</span>
          <span dir="ltr" className="shrink-0 font-mono font-semibold text-[var(--primary)]">
            {product.code}
          </span>
        </div>

        {/* Product Title */}
        <h3 className="mt-1.5 min-h-[42px] text-sm font-bold leading-snug text-[var(--text-primary)]">
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="line-clamp-2 text-right transition-colors hover:text-[var(--primary)]"
          >
            {product.name}
          </button>
        </h3>

        {/* Price & Stock Row */}
        <div className="mt-3 flex flex-col gap-1.5 border-t border-[var(--glass-border)] pt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[var(--text-secondary)]">قیمت عمده:</span>
            <div
              className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                isAvailable ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'
              }`}
            >
              {isAvailable ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              <span>
                {isAvailable
                  ? `موجود (${toPersianDigits(product.stock)})`
                  : 'ناموجود'}
              </span>
            </div>
          </div>

          <p className="tabular-nums text-base font-extrabold text-[var(--text-primary)] sm:text-lg">
            {formatPrice(product.price)}
          </p>
        </div>

        {/* Quantity Selector + Add to Cart CTA */}
        <div className="mt-auto pt-3.5 space-y-2.5">
          <div className="glass-subtle flex h-9 items-center justify-between rounded-xl px-1">
            <button
              type="button"
              onClick={() => updateQuantity(quantity - 1)}
              disabled={!isAvailable || quantity <= 1}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--text-primary)] disabled:opacity-35"
              aria-label="کاهش تعداد"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>

            <input
              type="text"
              inputMode="numeric"
              value={toPersianDigits(quantity)}
              onChange={handleInputChange}
              disabled={!isAvailable}
              aria-label="تعداد سفارش"
              className="tabular-nums w-14 bg-transparent text-center text-sm font-bold text-[var(--text-primary)] focus:outline-none disabled:opacity-40"
            />

            <button
              type="button"
              onClick={() => updateQuantity(quantity + 1)}
              disabled={!isAvailable || quantity >= maxAllowed}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--text-primary)] disabled:opacity-35"
              aria-label="افزایش تعداد"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!isAvailable}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-3 text-xs font-bold text-white transition-all hover:opacity-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[var(--surface-muted)] disabled:text-[var(--text-secondary)]"
          >
            <ShoppingCart className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">
              {isAvailable ? 'افزودن به سبد خرید' : 'ناموجود'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
};
