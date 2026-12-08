import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import './background/BackgroundEffects.css';
import { SectionDivider } from './background/SectionDivider';

interface CinematicBannerProps {
  onExploreGalaxy: () => void;
}

interface BannerSlide {
  id: string;
  image: string;
  alt: string;
  objectPosition: string;
  seriesLabel: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  durationMs: number;
}

const BANNER_SLIDES: BannerSlide[] = [
  {
    id: 'deep-vision',
    image: '/assets/aistudio/9467cfb7-2f05-4b57-8197-4a2991452e3c_fdb57674.webp',
    alt: 'MEDUSA GAME Underwater Visual Identity',
    objectPosition: 'object-[52%_36%]',
    seriesLabel: 'SERIES · 04',
    headline: 'دنیای دیجیتال خودت رو بساز',
    subtitle: 'کلکسیون منتخب تجهیزات گیمینگ و دیجیتال نسل جدید',
    ctaLabel: 'ورود به دنیای دیجیتال',
    durationMs: 30000,
  },
  {
    id: 'pro-ecosystem',
    image:
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=85',
    alt: 'MEDUSA GAME Pro Gaming Ecosystem',
    objectPosition: 'object-center',
    seriesLabel: 'SERIES · 05',
    headline: 'تجهیزات حرفه‌ای گیمینگ و استریم',
    subtitle: 'طراحی دقیق، نورپردازی مدرن و عملکرد پایدار برای حرفه‌ای‌ها',
    ctaLabel: 'مشاهده کلکسیون گیمینگ',
    durationMs: 5000,
  },
  {
    id: 'direct-wholesale',
    image:
      'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=1400&q=85',
    alt: 'MEDUSA GAME Direct Wholesale Controllers',
    objectPosition: 'object-center',
    seriesLabel: 'SERIES · 06',
    headline: 'پخش تخصصی و تأمین بی‌واسطه',
    subtitle: 'تضمین اصالت کالا، موجودی آماده و ارسال سریع سراسری',
    ctaLabel: 'مشاهده کاتالوگ عمده',
    durationMs: 5000,
  },
];

const FULL_PERSIAN_BRAND = 'مدوسا گیم';

export const CinematicBanner: React.FC<CinematicBannerProps> = ({
  onExploreGalaxy,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [badgeHovered, setBadgeHovered] = useState(false);
  const [typedLength, setTypedLength] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const goToNextSlide = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
  }, []);

  const goToPrevSlide = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const delay = BANNER_SLIDES[activeSlide]?.durationMs ?? 5000;
    const timer = window.setTimeout(goToNextSlide, delay);
    return () => window.clearTimeout(timer);
  }, [activeSlide, goToNextSlide, isPaused]);

  useEffect(() => {
    const targetLength = badgeHovered ? FULL_PERSIAN_BRAND.length : 0;
    if (typedLength === targetLength) return;

    const stepDelay = badgeHovered ? 48 : 24;
    const timer = window.setTimeout(() => {
      setTypedLength((prev) =>
        badgeHovered
          ? Math.min(FULL_PERSIAN_BRAND.length, prev + 1)
          : Math.max(0, prev - 1)
      );
    }, stepDelay);

    return () => window.clearTimeout(timer);
  }, [badgeHovered, typedLength]);

  const handleBadgeMouseEnter = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      window.innerWidth >= 768
    ) {
      setBadgeHovered(true);
    }
  };

  const handleBadgeMouseLeave = () => {
    setBadgeHovered(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current !== null) {
      const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
      const deltaX = endX - touchStartX.current;
      if (Math.abs(deltaX) > 40) {
        if (deltaX > 0) {
          goToPrevSlide();
        } else {
          goToNextSlide();
        }
      }
      touchStartX.current = null;
    }
    setIsPaused(false);
  };

  const currentSlide = BANNER_SLIDES[activeSlide] ?? BANNER_SLIDES[0];
  const isExpanded = badgeHovered || typedLength > 0;
  const visiblePersianText = FULL_PERSIAN_BRAND.slice(0, typedLength);

  return (
    <section
      aria-labelledby="cinematic-banner-heading"
      className="no-print relative overflow-hidden border-b border-[var(--border)] bg-[var(--bg-primary)] py-8 md:py-16 lg:py-20 transition-colors dark:bg-[#090A0F]"
    >
      {/* Scoped Synchronized Purple (#8B5CF6 / #A855F7) & Cyber Emerald (#10B981 / #34D399) Ambient System */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <div className="absolute inset-0 opacity-25 bg-[linear-gradient(to_right,rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.07)_1px,transparent_1px)] bg-[size:52px_52px]" />

        <div
          className="absolute -top-24 -left-24 h-[460px] w-[540px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, rgba(139, 92, 246, 0.22) 0%, rgba(168, 85, 247, 0.12) 42%, transparent 74%)',
          }}
        />

        <div
          className="absolute -bottom-24 -right-24 h-[460px] w-[560px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 65% 65%, rgba(16, 185, 129, 0.2) 0%, rgba(52, 211, 153, 0.1) 44%, transparent 74%)',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 72% 58% at 50% 50%, rgba(139, 92, 246, 0.08) 0%, rgba(16, 185, 129, 0.07) 52%, transparent 82%)',
          }}
        />
      </div>

      <SectionDivider
        variant="angled-technical"
        className="relative z-10 mb-6 md:mb-8"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none mb-2.5 flex items-center justify-between px-2 text-[10px] font-mono tracking-[0.2em]"
        >
          <span className="flex items-center gap-2 text-[#A855F7]/85">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6] shadow-[0_0_8px_#8B5CF6]" />
            <span>MG // DEEP-VISION</span>
          </span>
          <span className="hidden sm:inline h-px w-32 bg-gradient-to-r from-[#8B5CF6]/35 via-teal-400/25 to-[#10B981]/35" />
          <span className="flex items-center gap-2 text-[#34D399]/85">
            <span>{currentSlide.seriesLabel}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
          </span>
        </div>

        {/* Main Frosted Glass Cinematic Slider Card */}
        <div
          dir="ltr"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="group relative w-full aspect-[16/9] sm:aspect-[2.1/1] md:aspect-[2.6/1] lg:aspect-[3.2/1] overflow-hidden rounded-2xl md:rounded-3xl border border-white/15 bg-slate-950/65 backdrop-blur-xl md:backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.55),0_0_32px_rgba(139,92,246,0.12),inset_0_1px_0_0_rgba(255,255,255,0.16)] transition-all duration-500 ease-out hover:border-purple-400/35 hover:shadow-[0_24px_65px_rgba(139,92,246,0.22),0_0_48px_rgba(16,185,129,0.2),inset_0_1px_0_0_rgba(255,255,255,0.24)] transform-gpu will-change-transform"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(125deg, rgba(139, 92, 246, 0.16) 0%, rgba(168, 85, 247, 0.08) 32%, rgba(20, 184, 166, 0.08) 64%, rgba(16, 185, 129, 0.16) 100%)',
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full blur-3xl opacity-80 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(circle, rgba(168, 85, 247, 0.24) 0%, rgba(139, 92, 246, 0.1) 50%, transparent 75%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-12 h-72 w-80 rounded-full blur-3xl opacity-75 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, rgba(52, 211, 153, 0.1) 50%, transparent 75%)',
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 top-1/2 h-24 -translate-y-1/2 -rotate-6 opacity-25 blur-2xl transition-opacity duration-500 group-hover:opacity-40"
            style={{
              background:
                'linear-gradient(90deg, rgba(139, 92, 246, 0.35) 0%, rgba(45, 212, 191, 0.22) 52%, rgba(16, 185, 129, 0.35) 100%)',
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:24px_24px]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-2xl md:rounded-3xl opacity-55 transition-opacity duration-500 group-hover:opacity-90"
            style={{
              padding: '1px',
              background:
                'linear-gradient(125deg, rgba(168, 85, 247, 0.45), rgba(255, 255, 255, 0.1) 48%, rgba(52, 211, 153, 0.45))',
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 md:inset-3 z-20 rounded-xl md:rounded-2xl border border-dashed border-white/10"
          />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 z-20 h-3.5 w-3.5 border-t-2 border-l-2 border-[#A855F7]/70 transition-colors duration-300 group-hover:border-[#A855F7]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 right-3.5 z-20 h-3.5 w-3.5 border-t-2 border-r-2 border-teal-400/55 transition-colors duration-300 group-hover:border-[#34D399]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3.5 left-3.5 z-20 h-3.5 w-3.5 border-b-2 border-l-2 border-[#8B5CF6]/65 transition-colors duration-300 group-hover:border-[#A855F7]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3.5 right-3.5 z-20 h-3.5 w-3.5 border-b-2 border-r-2 border-[#34D399]/70 transition-colors duration-300 group-hover:border-[#34D399]"
          />

          {/* Visual Slide Stage (Full-bleed on Mobile; Right Stage on Tablet & Desktop) */}
          <div className="absolute inset-0 h-full w-full overflow-hidden md:left-auto md:right-0 md:w-[66%] lg:w-[64%]">
            {BANNER_SLIDES.map((slide, idx) => {
              const isActive = idx === activeSlide;
              return (
                <div
                  key={slide.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 h-full w-full overflow-hidden transition-all duration-700 ease-out transform-gpu ${
                    isActive
                      ? 'opacity-100 scale-100 translate-x-0'
                      : idx < activeSlide
                        ? 'opacity-0 scale-105 -translate-x-4 pointer-events-none'
                        : 'opacity-0 scale-105 translate-x-4 pointer-events-none'
                  }`}
                >
                  <div
                    className="h-full w-full overflow-hidden"
                    style={{
                      WebkitMaskImage:
                        'radial-gradient(ellipse 96% 94% at 54% 48%, #000 50%, rgba(0,0,0,0.68) 74%, transparent 99%)',
                      maskImage:
                        'radial-gradient(ellipse 96% 94% at 54% 48%, #000 50%, rgba(0,0,0,0.68) 74%, transparent 99%)',
                    }}
                  >
                    <img
                      src={slide.image}
                      alt={slide.alt}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      onClick={onExploreGalaxy}
                      className={`h-full w-full scale-[1.06] cursor-pointer object-cover ${slide.objectPosition} transition-transform duration-700 ease-out group-hover:scale-[1.1] transform-gpu will-change-transform select-none`}
                    />
                  </div>
                </div>
              );
            })}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/25 md:bg-gradient-to-r md:from-slate-950/95 md:via-slate-950/25 md:to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-overlay opacity-40 transition-opacity duration-500 group-hover:opacity-60"
              style={{
                background:
                  'linear-gradient(125deg, rgba(168, 85, 247, 0.32) 0%, rgba(45, 212, 191, 0.18) 48%, rgba(16, 185, 129, 0.34) 100%)',
              }}
            />
          </div>

          {/* Left Side Glass Call-To-Action Module (Hidden on Mobile; Slide-Synced on Tablet & Desktop) */}
          <div
            dir="rtl"
            className="hidden md:flex relative z-10 flex-col justify-center md:absolute md:inset-y-0 md:left-0 md:w-[54%] lg:w-[44%] md:px-7 lg:px-12 md:py-6"
          >
            <div className="max-w-md rounded-2xl border border-white/10 bg-slate-950/60 p-4 lg:p-5 backdrop-blur-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)] transition-all duration-300 group-hover:border-purple-400/25">
              {/* Brand Signature Tag (RTL: Glowing Dot + مدوسا گیم on Right -> Divider -> MG on Left) */}
              <div className="mb-3">
                <span
                  onMouseEnter={handleBadgeMouseEnter}
                  onMouseLeave={handleBadgeMouseLeave}
                  className="inline-flex w-fit cursor-default items-center rounded-full border border-[#8B5CF6]/40 bg-gradient-to-r from-[#8B5CF6]/15 via-teal-500/10 to-[#10B981]/15 px-3.5 py-1 text-xs font-semibold text-white shadow-[0_0_16px_rgba(139,92,246,0.2)] transition-all duration-300 ease-out md:hover:border-[#34D399]/55 md:hover:shadow-[0_0_20px_rgba(16,185,129,0.28)]"
                >
                  <span className="ml-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-[#A855F7] to-[#34D399] shadow-[0_0_8px_#A855F7]" />

                  <span
                    className={`inline-flex items-center overflow-hidden whitespace-nowrap transition-all duration-300 ease-out ${
                      isExpanded ? 'max-w-[155px] opacity-100' : 'max-w-0 opacity-0'
                    }`}
                  >
                    <span className="inline-flex items-center font-bold tracking-normal">
                      <span className="bg-gradient-to-l from-[#6EE7B7] via-[#34D399] to-[#C4B5FD] bg-clip-text text-transparent">
                        {visiblePersianText}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`mr-0.5 inline-block h-3.5 w-[1.5px] rounded-full bg-[#34D399] transition-opacity duration-150 ${
                          badgeHovered ||
                          (typedLength > 0 && typedLength < FULL_PERSIAN_BRAND.length)
                            ? 'animate-pulse opacity-100'
                            : 'opacity-0'
                        }`}
                      />
                    </span>
                    <span
                      aria-hidden="true"
                      className="mx-2 h-3 w-px shrink-0 bg-white/25"
                    />
                  </span>

                  <span className="shrink-0 uppercase tracking-[0.18em] text-[#C4B5FD]">
                    MG
                  </span>
                </span>
              </div>

              <div key={currentSlide.id} className="medusa-slide-fade">
                <h2
                  id="cinematic-banner-heading"
                  className="text-xl font-black leading-snug text-white md:text-[22px] lg:text-[27px]"
                >
                  {currentSlide.headline}
                </h2>

                <p className="mt-1.5 text-xs leading-relaxed text-slate-300 lg:text-[13px] lg:whitespace-nowrap">
                  {currentSlide.subtitle}
                </p>

                <div className="mt-4 lg:mt-5">
                  <button
                    type="button"
                    onClick={onExploreGalaxy}
                    className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-5 lg:px-6 py-2 lg:py-2.5 text-xs lg:text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-[#34D399]/70 hover:bg-gradient-to-r hover:from-[#8B5CF6] hover:to-[#10B981] hover:text-white hover:shadow-[0_0_22px_rgba(139,92,246,0.42),0_0_16px_rgba(16,185,129,0.38)]"
                  >
                    <span>{currentSlide.ctaLabel}</span>
                    <ArrowUpLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Slide Navigation Controls (Visible on Mobile, Tablet & Desktop) */}
          <div className="pointer-events-none absolute inset-x-4 bottom-3 md:bottom-4 z-30 flex items-center justify-between md:justify-end md:gap-3">
            <button
              type="button"
              onClick={goToPrevSlide}
              aria-label="اسلاید قبلی"
              className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-slate-950/65 text-white/85 backdrop-blur-md transition-all hover:border-[#34D399]/60 hover:bg-slate-900/90 hover:text-white md:order-2"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/60 px-2.5 py-1.5 backdrop-blur-md md:order-1">
              {BANNER_SLIDES.map((slide, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`نمایش اسلاید ${idx + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-5 bg-gradient-to-r from-[#A855F7] to-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.65)]'
                        : 'w-1.5 bg-white/35 hover:bg-white/65'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={goToNextSlide}
              aria-label="اسلاید بعدی"
              className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-slate-950/65 text-white/85 backdrop-blur-md transition-all hover:border-[#A855F7]/60 hover:bg-slate-900/90 hover:text-white md:order-3"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
