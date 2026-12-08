import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, PackageSearch, Search, X } from 'lucide-react';
import { Product } from '../types';
import { formatPrice, normalizePersianText, toPersianDigits } from '../utils/formatPrice';
import { ProductImage } from './ProductImage';

interface SearchBarProps {
  products: Product[];
  value: string;
  onChange: (value: string) => void;
  onSelectProduct: (product: Product) => void;
  onSubmitSearch?: () => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  products,
  value,
  onChange,
  onSelectProduct,
  onSubmitSearch,
  placeholder = 'جست‌وجوی محصولات، کد کالا یا دسته‌بندی...',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const normalizedQuery = normalizePersianText(value);

  const matchedProducts = useMemo(() => {
    if (!normalizedQuery) return [];
    return products
      .filter((product) => {
        const haystack = normalizePersianText(
          `${product.name} ${product.englishName} ${product.code} ${product.category}`
        );
        return haystack.includes(normalizedQuery);
      })
      .slice(0, 8);
  }, [normalizedQuery, products]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    } else if (e.key === 'Enter' && onSubmitSearch) {
      setIsOpen(false);
      onSubmitSearch();
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-[var(--text-secondary)]" />
        <input
          type="text"
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="جست‌وجوی محصولات"
          className="glass-subtle h-10 w-full rounded-xl pr-10 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/75 transition-colors focus:border-[var(--primary)] focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setIsOpen(false);
            }}
            className="absolute left-2.5 rounded-md p-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
            aria-label="پاک کردن جست‌وجو"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {isOpen && normalizedQuery.length > 0 && (
        <div className="glass-panel-strong absolute right-0 left-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl shadow-2xl">
          {matchedProducts.length > 0 ? (
            <>
              <div className="flex items-center justify-between border-b border-[var(--border)]/70 bg-[var(--surface-muted)]/60 px-4 py-2 text-xs text-[var(--text-secondary)]">
                <span>نتایج یافت‌شده ({toPersianDigits(matchedProducts.length)})</span>
                {onSubmitSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onSubmitSearch();
                    }}
                    className="inline-flex items-center gap-1 font-medium text-[var(--primary)] hover:underline"
                  >
                    <span>نمایش در کاتالوگ</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <ul className="max-h-80 divide-y divide-[var(--border)] overflow-y-auto">
                {matchedProducts.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onSelectProduct(product);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-right transition-colors hover:bg-[var(--surface-muted)]"
                    >
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        category={product.category}
                        className="h-11 w-11 shrink-0 rounded-lg border border-[var(--border)]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {product.name}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                          <span dir="ltr" className="font-mono text-[11px] text-[var(--primary)]">
                            {product.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{product.category}</span>
                        </div>
                      </div>
                      <div className="shrink-0 text-left">
                        <p className="tabular-nums text-xs font-bold text-[var(--text-primary)]">
                          {formatPrice(product.price)}
                        </p>
                        <p
                          className={`mt-0.5 text-[11px] font-medium ${
                            product.stock > 0 && product.stockStatus === 'موجود'
                              ? 'text-[var(--color-success)]'
                              : 'text-[var(--color-danger)]'
                          }`}
                        >
                          {product.stock > 0 && product.stockStatus === 'موجود'
                            ? 'موجود'
                            : 'ناموجود'}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
              <PackageSearch className="h-8 w-8 text-[var(--text-secondary)]/60" />
              <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                محصولی با این مشخصات یافت نشد
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                عبارت دیگری را بر اساس نام فارسی، نام مدل یا کد کالا جست‌وجو کنید.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
