import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  MapPin,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Product } from '../types';
import { formatPrice } from '../utils/formatPrice';
import { AmbientBackground } from './background/AmbientBackground';
import './background/BackgroundEffects.css';
import { SectionDivider } from './background/SectionDivider';
import { Logo } from './Logo';
import { ProductImage } from './ProductImage';

interface HeroProps {
  featuredProducts: Product[];
  onExploreProducts: () => void;
  onOpenInvoice: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty: number) => void;
}

export const Hero: React.FC<HeroProps> = ({
  featuredProducts,
  onExploreProducts,
  onOpenInvoice,
  onSelectProduct,
  onAddToCart,
}) => {
  const { isDark } = useTheme();
  const spotlightPool = featuredProducts.slice(0, 3);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSpotlightPaused, setIsSpotlightPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const currentHeroProduct = spotlightPool[activeIndex] ?? spotlightPool[0];

  const handlePrev = useCallback(() => {
    if (spotlightPool.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + spotlightPool.length) % spotlightPool.length);
  }, [spotlightPool.length]);

  const handleNext = useCallback(() => {
    if (spotlightPool.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % spotlightPool.length);
  }, [spotlightPool.length]);

  useEffect(() => {
    if (spotlightPool.length <= 1 || isSpotlightPaused) return;
    const timer = window.setInterval(handleNext, 4800);
    return () => window.clearInterval(timer);
  }, [handleNext, isSpotlightPaused, spotlightPool.length]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setIsSpotlightPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current !== null) {
      const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
      const delta = endX - touchStartX.current;
      if (Math.abs(delta) > 40) {
        if (delta > 0) {
          handlePrev();
        } else {
          handleNext();
        }
      }
      touchStartX.current = null;
    }
    setIsSpotlightPaused(false);
  };

  return (
    <section
      id="hero-section"
      className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--bg-primary)] pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-18 lg:pb-22 transition-colors"
    >
      {/* Multi-Layered Ambient Background Aligned with MEDUSA Logo Palette */}
      <AmbientBackground
        variant="hero"
        theme={isDark ? 'dark' : 'light'}
        waves
        grid
        noise
        spotlight
        markers
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Right Column (RTL Start): Official Transparent Logo Focal Anchor & Wholesale Value Props */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-right lg:col-span-6">
          <h1 className="relative flex items-center justify-center lg:justify-start">
            {/* Dual-Tone Cyan (Right) & Violet (Left) Ambient Halo Matching the Official Medusa Crest */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-full opacity-35 dark:opacity-55 blur-2xl"
              style={{
                background:
                  'radial-gradient(circle at 68% 45%, color-mix(in srgb, var(--accent-cyan) 55%, transparent) 0%, transparent 55%), radial-gradient(circle at 32% 45%, color-mix(in srgb, var(--accent-purple) 55%, transparent) 0%, transparent 55%)',
              }}
            />
            <Logo size="hero" showWordmark={false} className="relative z-10 lg:-mr-3" />
            <span className="sr-only">مدوسا گیم | MEDUSA GAME</span>
          </h1>

          <p className="mt-4 text-xl font-black leading-snug text-[var(--text-primary)] sm:text-2xl lg:text-3xl">
            پخش عمده لوازم جانبی گیمینگ و کامپیوتر
          </p>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            تنوع محصولات دیجیتال و گیمینگ، قیمت مناسب عمده و سفارش سریع.
          </p>

          {/* Three Wholesale Info Markers */}
          <div className="mt-7 grid w-full grid-cols-1 gap-3 sm:grid-cols-3 text-right">
            <div className="glass-panel flex items-center gap-2.5 rounded-xl px-3.5 py-3 transition-transform duration-200 hover:-translate-y-0.5">
              <MapPin className="h-4 w-4 shrink-0 text-[var(--accent-cyan)]" />
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                پخش مستقیم بازار لباف
              </span>
            </div>
            <div className="glass-panel flex items-center gap-2.5 rounded-xl px-3.5 py-3 transition-transform duration-200 hover:-translate-y-0.5">
              <Truck className="h-4 w-4 shrink-0 text-[var(--accent-purple)]" />
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                ارسال به سراسر کشور
              </span>
            </div>
            <div className="glass-panel flex items-center gap-2.5 rounded-xl px-3.5 py-3 transition-transform duration-200 hover:-translate-y-0.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--color-success)]" />
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                قیمت ویژه همکاری و عمده
              </span>
            </div>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
            <button
              type="button"
              onClick={onExploreProducts}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-6 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/25 transition-all hover:opacity-95 whitespace-nowrap"
            >
              <span>مشاهده محصولات</span>
              <ArrowDownLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenInvoice}
              className="glass-panel hidden md:inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold text-[var(--text-primary)] transition-all hover:border-[var(--secondary)] whitespace-nowrap"
            >
              <FilePlus2 className="h-4 w-4 text-[var(--secondary)]" />
              <span>ساخت فاکتور</span>
            </button>
          </div>
        </div>

        {/* Left Column (RTL End): Dramatic Glass Hardware Spotlight Slider */}
        {currentHeroProduct && (
          <div className="lg:col-span-6">
            <div
              onMouseEnter={() => setIsSpotlightPaused(true)}
              onMouseLeave={() => setIsSpotlightPaused(false)}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="glass-panel-strong relative rounded-3xl p-5 sm:p-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 dark:opacity-45 blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, color-mix(in srgb, var(--accent-cyan) 42%, transparent) 0%, color-mix(in srgb, var(--accent-purple) 34%, transparent) 55%, transparent 78%)',
                }}
              />

              {/* Top Strip: Code + Category */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <span className="glass-subtle rounded-lg px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
                  {currentHeroProduct.category}
                </span>
                <span dir="ltr" className="font-mono text-xs font-semibold text-[var(--primary)]">
                  {currentHeroProduct.code}
                </span>
              </div>

              {/* Main Spotlight Slide Image */}
              <div
                onClick={() => onSelectProduct(currentHeroProduct)}
                className="group relative z-10 mt-4 aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-muted)]/75"
              >
                {spotlightPool.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={item.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-all duration-500 ease-out ${
                        isActive
                          ? 'z-10 opacity-100 scale-100'
                          : 'z-0 opacity-0 scale-[1.02] pointer-events-none'
                      }`}
                    >
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        category={item.category}
                        eager
                        className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Product Spotlight Details */}
              <div className="relative z-10 mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div key={`hero-info-${currentHeroProduct.id}`} className="medusa-slide-fade min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(currentHeroProduct)}
                    className="text-right text-base font-bold text-[var(--text-primary)] transition-colors hover:text-[var(--primary)] sm:text-lg"
                  >
                    {currentHeroProduct.name}
                  </button>
                  <div className="mt-1.5 flex items-center gap-3">
                    <span className="tabular-nums text-base font-extrabold text-[var(--primary)]">
                      {formatPrice(currentHeroProduct.price)}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">قیمت عمده</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAddToCart(currentHeroProduct, 1)}
                    disabled={currentHeroProduct.stock <= 0}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 text-xs font-semibold text-white shadow-md shadow-[var(--primary)]/20 transition-opacity hover:opacity-95 disabled:opacity-40 whitespace-nowrap"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    <span>افزودن به سبد خرید</span>
                  </button>

                  {spotlightPool.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="محصول قبلی"
                        className="glass-subtle flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="محصول بعدی"
                        className="glass-subtle flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Thumbnail Strip (Image-Only on Mobile to avoid text truncation, Image + Title on Tablet/Desktop) */}
              {spotlightPool.length > 1 && (
                <div className="relative z-10 mt-4 grid grid-cols-3 gap-2.5 border-t border-[var(--glass-border)] pt-4">
                  {spotlightPool.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={item.name}
                      className={`flex items-center justify-center md:justify-start gap-2 rounded-xl border p-1.5 md:p-2 text-right transition-all backdrop-blur-md ${
                        idx === activeIndex
                          ? 'border-[var(--primary)] bg-[var(--primary)]/12 shadow-[0_0_16px_rgba(59,130,246,0.18)]'
                          : 'glass-subtle hover:border-[var(--primary)]/50'
                      }`}
                    >
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        category={item.category}
                        eager
                        className="h-14 w-full md:h-9 md:w-9 shrink-0 rounded-lg"
                      />
                      <span className="hidden md:block min-w-0">
                        <span className="line-clamp-1 text-[11px] font-medium text-[var(--text-primary)]">
                          {item.name}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Geometric Diagonal Beam Transition */}
      <SectionDivider
        variant="diagonal-beam"
        className="absolute right-0 bottom-0 left-0"
      />
    </section>
  );
};
