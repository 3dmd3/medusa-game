import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  ChevronUp,
  PackageSearch,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Product } from '../types';
import { normalizePersianText, toPersianDigits } from '../utils/formatPrice';
import { AmbientBackground } from './background/AmbientBackground';
import { SectionDivider } from './background/SectionDivider';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  selectedFilter: string;
  onSelectFilter: (filter: string) => void;
  searchQuery: string;
  onClearSearch: () => void;
  enforceStockLimit: boolean;
  onAddToCart: (product: Product, quantity: number) => void;
  onViewDetails: (product: Product) => void;
}

const CATALOG_FILTER_TABS = [
  'همه محصولات',
  'دسته بازی',
  'موس و کیبورد',
  'اسپیکر کوچک',
  'کابل و مبدل',
  'هدست',
  'سایر لوازم جانبی',
];

function matchesCatalogFilter(productCategory: string, activeFilter: string): boolean {
  if (activeFilter === 'همه محصولات') return true;
  if (activeFilter === 'دسته بازی') return productCategory === 'دسته بازی';
  if (activeFilter === 'موس و کیبورد') {
    return productCategory === 'موس و موس‌پد' || productCategory === 'کیبورد';
  }
  if (activeFilter === 'اسپیکر کوچک') return productCategory === 'اسپیکر کوچک';
  if (activeFilter === 'کابل و مبدل') {
    return productCategory === 'کابل و اتصالات' || productCategory === 'تبدیل و رابط';
  }
  if (activeFilter === 'هدست') return productCategory === 'هدست و هدفون';
  if (activeFilter === 'سایر لوازم جانبی') {
    return (
      productCategory === 'لوازم جانبی کامپیوتر' ||
      productCategory === 'تجهیزات گیمینگ' ||
      productCategory === 'لوازم جانبی کنسول'
    );
  }
  return productCategory === activeFilter;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  selectedFilter,
  onSelectFilter,
  searchQuery,
  onClearSearch,
  enforceStockLimit,
  onAddToCart,
  onViewDetails,
}) => {
  const { isDark } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCenterHovered, setIsCenterHovered] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const gridWrapperRef = useRef<HTMLDivElement>(null);

  const normalizedQuery = normalizePersianText(searchQuery);
  const hasActiveFilter =
    selectedFilter !== 'همه محصولات' || normalizedQuery.length > 0 || onlyAvailable || sortBy !== 'featured';

  const filteredProducts = useMemo(() => {
    const list = products.filter((product) => {
      if (!matchesCatalogFilter(product.category, selectedFilter)) {
        return false;
      }
      if (onlyAvailable && (product.stock <= 0 || product.stockStatus !== 'موجود')) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = normalizePersianText(
          `${product.name} ${product.englishName} ${product.code} ${product.category}`
        );
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => b.id - a.id);
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
    }

    return sorted;
  }, [products, selectedFilter, onlyAvailable, normalizedQuery, sortBy]);

  const initialEightProducts = useMemo(() => {
    const featured = filteredProducts.filter((p) => p.featured);
    if (featured.length >= 8) return featured.slice(0, 8);
    const rest = filteredProducts.filter((p) => !p.featured);
    return [...featured, ...rest].slice(0, 8);
  }, [filteredProducts]);

  const visibleProducts =
    hasActiveFilter || isExpanded ? filteredProducts : initialEightProducts;

  const hiddenRemainingCount = Math.max(0, filteredProducts.length - initialEightProducts.length);

  const isGranularCategory =
    selectedFilter !== 'همه محصولات' && !CATALOG_FILTER_TABS.includes(selectedFilter);

  const handleResetAll = () => {
    onSelectFilter('همه محصولات');
    onClearSearch();
    setOnlyAvailable(false);
    setSortBy('featured');
  };

  const showOverlayTrigger = !hasActiveFilter && hiddenRemainingCount > 0 && !isExpanded;

  const handleGridMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!showOverlayTrigger || !gridWrapperRef.current) return;
    const rect = gridWrapperRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rx = Math.abs(e.clientX - centerX) / (rect.width / 2);
    const ry = Math.abs(e.clientY - centerY) / (rect.height / 2);

    // Reveal only when cursor enters central proximity; slight hysteresis prevents edge flicker
    const enterRadius = Math.hypot(rx / 0.32, ry / 0.24);
    const exitRadius = Math.hypot(rx / 0.38, ry / 0.30);

    if (!isCenterHovered && enterRadius <= 1) {
      setIsCenterHovered(true);
    } else if (isCenterHovered && exitRadius > 1) {
      setIsCenterHovered(false);
    }
  };

  const handleGridMouseLeave = () => {
    if (isCenterHovered) {
      setIsCenterHovered(false);
    }
  };

  return (
    <section
      id="products-section"
      className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--bg-primary)] py-12 sm:py-16 transition-colors"
    >
      <AmbientBackground
        variant="product-section"
        theme={isDark ? 'dark' : 'light'}
        waves
        noise
        spotlight
        markers
      />
      <SectionDivider variant="corner-frame" className="relative z-10 mb-5" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Heading */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              محصولات فروشگاه
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              منتخب محصولات پرفروش و کاربردی بازار لوازم جانبی
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="glass-subtle inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--primary)]/50">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--primary)]"
              />
              <span>فقط کالاهای موجود</span>
            </label>

            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute right-3 z-10 h-3.5 w-3.5 text-[var(--text-secondary)]" />
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'newest'
                  )
                }
                aria-label="مرتب‌سازی محصولات"
                className="glass-subtle h-9 rounded-xl pr-8 pl-3 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              >
                <option value="featured">پرفروش‌ترین‌ها</option>
                <option value="price-asc">ارزان‌ترین قیمت عمده</option>
                <option value="price-desc">گران‌ترین قیمت عمده</option>
                <option value="newest">جدیدترین کالاها</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="mt-7 flex flex-wrap items-center gap-2 border-b border-[var(--border)] pb-4">
          {CATALOG_FILTER_TABS.map((tab) => {
            const active = selectedFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onSelectFilter(tab)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--primary)] text-white shadow-md shadow-[var(--primary)]/20'
                    : 'glass-subtle text-[var(--text-secondary)] hover:border-[var(--primary)]/40 hover:text-[var(--text-primary)]'
                }`}
              >
                {tab}
              </button>
            );
          })}

          {isGranularCategory && (
            <button
              type="button"
              onClick={() => onSelectFilter('همه محصولات')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--secondary)] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              <span>دسته: {selectedFilter}</span>
              <span aria-hidden="true">×</span>
            </button>
          )}

          {normalizedQuery && (
            <div className="glass-subtle flex items-center gap-2 rounded-xl border-[var(--primary)]/40 px-3 py-1.5 text-xs text-[var(--text-primary)]">
              <span>جست‌وجو: «{searchQuery}»</span>
              <button
                type="button"
                onClick={onClearSearch}
                className="font-bold text-[var(--primary)] hover:underline"
              >
                پاک کردن
              </button>
            </div>
          )}

          <span className="mr-auto tabular-nums text-xs text-[var(--text-secondary)]">
            نمایش {toPersianDigits(visibleProducts.length)} از {toPersianDigits(filteredProducts.length)} محصول
          </span>
        </div>

        {/* Product Grid */}
        {visibleProducts.length > 0 ? (
          <>
            <div
              ref={gridWrapperRef}
              onMouseMove={handleGridMouseMove}
              onMouseLeave={handleGridMouseLeave}
              className="relative mt-7"
            >
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    enforceStockLimit={enforceStockLimit}
                    onAddToCart={onAddToCart}
                    onViewDetails={onViewDetails}
                  />
                ))}
              </div>

              {/* Centered Hover Glassmorphism Trigger (Appears when cursor approaches center) */}
              {showOverlayTrigger && (
                <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center max-md:static max-md:mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCenterHovered(false);
                      setIsExpanded(true);
                    }}
                    className={`group/btn relative flex items-center gap-4 overflow-hidden rounded-2xl border border-white/15 bg-[#12141D]/75 px-6 py-4 text-right backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.65),0_0_25px_rgba(59,130,246,0.25)] transition-all duration-300 ease-out focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:scale-100 hover:border-blue-500/60 hover:shadow-[0_0_40px_rgba(99,102,241,0.45)] max-md:pointer-events-auto max-md:w-full max-md:max-w-sm max-md:justify-center max-md:opacity-100 max-md:scale-100 ${
                      isCenterHovered
                        ? 'pointer-events-auto opacity-100 scale-100'
                        : 'pointer-events-none opacity-0 scale-95'
                    }`}
                  >
                    {/* Subtle Inner Top Highlight */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
                    />

                    {/* Glowing + Icon Badge */}
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-500/40 bg-blue-600/20 text-blue-400 shadow-[0_0_16px_rgba(59,130,246,0.25)] transition-all duration-300 group-hover/btn:bg-blue-600/30 group-hover/btn:text-blue-300">
                      <Plus className="h-6 w-6 stroke-[2.5] transition-transform duration-300 group-hover/btn:rotate-90" />
                    </span>

                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-white sm:text-base">
                        مشاهده تمامی محصولات
                      </p>
                      <span className="mt-1 inline-flex items-center rounded-lg border border-blue-400/25 bg-blue-500/15 px-2.5 py-0.5 tabular-nums text-[11px] font-semibold text-blue-200">
                        نمایش کامل {toPersianDigits(filteredProducts.length)} کالای موجود
                      </span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Collapse Glass Pill Button (Expanded State) */}
            {!hasActiveFilter && hiddenRemainingCount > 0 && isExpanded && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsExpanded(false);
                    document
                      .getElementById('products-section')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#12141D]/75 px-6 py-2.5 text-xs font-bold text-white backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.45),0_0_18px_rgba(59,130,246,0.2)] transition-all duration-300 hover:border-blue-500/60 hover:shadow-[0_0_30px_rgba(99,102,241,0.4)] sm:text-sm"
                >
                  <ChevronUp className="h-4 w-4 text-blue-400" />
                  <span>بستن و نمایش خلاصه (مشاهده کمتر)</span>
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="glass-panel mt-10 flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
            <PackageSearch className="h-12 w-12 text-[var(--text-secondary)]/60" />
            <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">
              هیچ محصولی مطابق فیلتر انتخابی یافت نشد
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
              عبارت جست‌وجو را تغییر دهید یا فیلتر دسته‌بندی را به حالت همه محصولات بازگردانید.
            </p>
            <button
              type="button"
              onClick={handleResetAll}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-95"
            >
              <RotateCcw className="h-4 w-4" />
              <span>بازنشانی فیلترها</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
