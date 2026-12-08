import React, { useId } from 'react';
import { MapPin, Phone, ShieldCheck } from 'lucide-react';
import { StoreSettings } from '../types';
import { DotMatrix } from './background/DotMatrix';
import { GeometricGrid } from './background/GeometricGrid';
import './background/BackgroundEffects.css';
import { Logo } from './Logo';

interface FooterProps {
  settings: StoreSettings;
  onScrollToSection: (id: string) => void;
  onOpenCart: () => void;
  onOpenInvoice: () => void;
  onOpenAccount: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onScrollToSection,
  onOpenCart,
  onOpenInvoice,
  onOpenAccount,
  onOpenAdmin,
}) => {
  const uid = useId().replace(/:/g, '');

  const quickLinksRight = [
    { label: 'صفحه اصلی', onClick: () => onScrollToSection('hero-section'), accent: false },
    { label: 'دسته‌بندی کالاها', onClick: () => onScrollToSection('categories-section'), accent: false },
    { label: 'کاتالوگ محصولات', onClick: () => onScrollToSection('products-section'), accent: false },
    { label: 'سبد خرید عمده', onClick: onOpenCart, accent: false },
  ];

  const quickLinksLeft = [
    { label: 'صدور پیش‌فاکتور عمده', onClick: onOpenInvoice, accent: false },
    { label: 'حساب کاربری و نشانی‌ها', onClick: onOpenAccount, accent: false },
    { label: 'پنل مدیریت فروشگاه', onClick: onOpenAdmin, accent: true },
  ];

  const renderQuickLinkButton = (link: {
    label: string;
    onClick: () => void;
    accent: boolean;
  }) => (
    <button
      type="button"
      onClick={link.onClick}
      className={`group inline-flex items-center gap-2 leading-6 transition-colors duration-200 ${
        link.accent
          ? 'font-semibold text-[var(--primary)] hover:text-[#38BDF8]'
          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1 w-1 shrink-0 rounded-full transition-all duration-200 ${
          link.accent
            ? 'bg-[#38BDF8]'
            : 'bg-[var(--text-secondary)]/40 group-hover:w-2 group-hover:bg-[#38BDF8]'
        }`}
      />
      <span>{link.label}</span>
    </button>
  );

  return (
    <footer
      dir="rtl"
      className="no-print relative overflow-hidden border-t border-[var(--border)] bg-[var(--bg-secondary)] py-8 sm:py-10 lg:py-14 text-xs text-[var(--text-secondary)] transition-colors dark:border-white/10 dark:bg-[#090A0F]"
    >
      {/* Multi-Layered Fluid Neon & Architectural Tech Backdrop */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none absolute inset-0 overflow-hidden select-none transform-gpu"
      >
        <div
          className="absolute inset-0 opacity-0 dark:opacity-100"
          style={{
            background:
              'linear-gradient(180deg, #0D1018 0%, #090A0F 55%, #07080D 100%)',
          }}
        />

        <div
          className="absolute inset-0 opacity-55 dark:opacity-100"
          style={{
            background:
              'radial-gradient(ellipse 52% 58% at 86% 12%, rgba(56, 189, 248, 0.14) 0%, rgba(16, 185, 129, 0.08) 42%, transparent 72%), radial-gradient(ellipse 48% 58% at 14% 88%, rgba(139, 92, 246, 0.16) 0%, rgba(59, 130, 246, 0.07) 46%, transparent 74%), radial-gradient(ellipse 44% 46% at 50% 0%, rgba(45, 212, 191, 0.08) 0%, transparent 66%)',
          }}
        />

        <GeometricGrid opacity={0.32} cellSize={56} withCrossNodes />

        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="medusa-wave-layer-3 absolute -inset-x-[4%] -top-[6%] h-[112%] w-[108%] opacity-40 dark:opacity-75 transform-gpu"
        >
          <defs>
            <linearGradient id={`ftr-atmo-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.16" />
              <stop offset="46%" stopColor="#2DD4BF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.18" />
            </linearGradient>
            <filter id={`ftr-blur-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="28" />
            </filter>
          </defs>
          <path
            d="M1540,40 C1250,15 1020,210 720,255 C410,300 210,410 -100,495 L-100,560 C230,485 455,390 765,335 C1070,280 1290,145 1540,185 Z"
            fill={`url(#ftr-atmo-${uid})`}
            filter={`url(#ftr-blur-${uid})`}
          />
        </svg>

        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="medusa-wave-layer-2 absolute -inset-x-[3%] inset-y-0 h-full w-[106%] opacity-45 dark:opacity-80 transform-gpu"
        >
          <defs>
            <linearGradient id={`ftr-sec-${uid}`} x1="100%" y1="10%" x2="0%" y2="90%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.14" />
              <stop offset="48%" stopColor="#3B82F6" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.12" />
            </linearGradient>
            <linearGradient id={`ftr-sec-rim-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0" />
              <stop offset="32%" stopColor="#38BDF8" stopOpacity="0.45" />
              <stop offset="68%" stopColor="#8B5CF6" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M1500,75 C1210,165 980,295 660,305 C365,314 195,405 -80,505 L-80,545 C210,445 390,365 685,355 C1005,345 1235,215 1500,125 Z"
            fill={`url(#ftr-sec-${uid})`}
          />
          <path
            d="M1500,75 C1210,165 980,295 660,305 C365,314 195,405 -80,505"
            fill="none"
            stroke={`url(#ftr-sec-rim-${uid})`}
            strokeWidth="1"
          />
        </svg>

        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="medusa-wave-layer-1 absolute -inset-x-[2%] inset-y-0 h-full w-[104%] opacity-45 dark:opacity-85 transform-gpu"
        >
          <defs>
            <linearGradient id={`ftr-pri-${uid}`} x1="0%" y1="90%" x2="100%" y2="10%">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.12" />
              <stop offset="52%" stopColor="#3B82F6" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.18" />
            </linearGradient>
            <linearGradient id={`ftr-pri-rim-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.05" />
              <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.48" />
              <stop offset="78%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <path
            d="M-60,490 C220,415 415,295 725,310 C1020,325 1225,215 1500,35 L1500,175 C1260,295 1045,390 740,375 C445,360 245,465 -60,535 Z"
            fill={`url(#ftr-pri-${uid})`}
          />
          <path
            d="M-60,490 C220,415 415,295 725,310 C1020,325 1225,215 1500,35"
            fill="none"
            stroke={`url(#ftr-pri-rim-${uid})`}
            strokeWidth="1"
          />
          <path
            d="M40,515 C300,430 480,325 765,342 C1045,358 1245,255 1500,95"
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
        </svg>

        <div
          className="absolute top-0 right-0 left-0 h-px opacity-75"
          style={{
            background:
              'linear-gradient(270deg, transparent 4%, rgba(45, 212, 191, 0.45) 28%, rgba(56, 189, 248, 0.55) 52%, rgba(139, 92, 246, 0.45) 78%, transparent 96%)',
          }}
        />

        <DotMatrix
          rows={4}
          cols={10}
          gap={12}
          dotRadius={1}
          opacity={0.2}
          className="hidden lg:block absolute bottom-5 right-6"
        />

        <div className="hidden sm:flex absolute top-4 right-5 items-center gap-2 opacity-45 dark:opacity-55">
          <span className="h-3 w-3 border-t border-r border-[#38BDF8]/65" />
          <span
            dir="ltr"
            className="font-mono text-[9px] tracking-[0.22em] text-[var(--text-secondary)]"
          >
            BASE // MG
          </span>
        </div>

        <div className="hidden sm:flex absolute bottom-4 left-5 items-center gap-2 opacity-45 dark:opacity-55">
          <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
          <span className="h-3 w-3 border-b border-l border-[#8B5CF6]/65" />
        </div>
      </div>

      {/* Symmetrical Responsive RTL Content Container */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid grid-cols-1 items-start gap-7 md:grid-cols-12 lg:gap-10">
          {/* Brand & Intro */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-right md:col-span-6 lg:col-span-5 space-y-3">
            <Logo
              size="md"
              subtitle={settings.storeSubtitle}
              className="flex-col items-center text-center lg:flex-row lg:items-center lg:text-right"
            />
            <p className="max-w-md text-xs sm:text-[13px] leading-6 sm:leading-7 text-[var(--text-secondary)]">
              مرجع تخصصی پخش عمده دسته بازی، موس و کیبورد گیمینگ، هدست، اسپیکرهای کوچک و کابل‌های جانبی برای همکاران، فروشگاه‌ها و گیم‌نت‌های سراسر کشور.
            </p>
            <div className="flex w-full max-w-md items-center justify-center gap-2.5 pt-0.5 text-[11px] text-[var(--text-secondary)]">
              <span className="h-px w-8 bg-gradient-to-l from-[#38BDF8]/70 to-transparent" />
              <span>تأمین مستقیم و ارسال سریع همکاری</span>
              <span className="h-px w-8 bg-gradient-to-r from-[#38BDF8]/70 to-transparent" />
            </div>
          </div>

          {/* Quick Links: Two Clean Separate Columns/Rows on Mobile & Tablet, Single Stack on Desktop */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-right md:col-span-6 lg:col-span-3 space-y-3.5">
            <div className="flex items-center justify-center lg:justify-start gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_rgba(56,189,248,0.65)]" />
              <h4 className="text-xs font-bold tracking-wide text-[var(--text-primary)]">
                دسترسی سریع
              </h4>
            </div>

            <div className="grid w-full max-w-[330px] grid-cols-2 divide-x divide-x-reverse divide-[var(--border)] dark:divide-white/10 lg:max-w-none lg:grid-cols-1 lg:divide-x-0 lg:space-y-2.5">
              <ul className="flex flex-col items-start gap-2.5 pl-4 lg:pl-0">
                {quickLinksRight.map((link) => (
                  <li key={link.label}>{renderQuickLinkButton(link)}</li>
                ))}
              </ul>
              <ul className="flex flex-col items-start gap-2.5 pr-4 lg:pr-0">
                {quickLinksLeft.map((link) => (
                  <li key={link.label}>{renderQuickLinkButton(link)}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact & Distribution Glass Card: Inline Icon + Text Rows */}
          <div className="md:col-span-12 lg:col-span-4 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 sm:p-5 backdrop-blur-md shadow-[var(--glass-highlight),var(--glass-shadow)] dark:border-white/10 dark:bg-[#101420]/70 dark:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65),inset_0_1px_0_0_rgba(255,255,255,0.08)]">
            <div className="mb-3.5 flex items-center justify-center lg:justify-between border-b border-[var(--border)] pb-2.5 dark:border-white/10">
              <h4 className="text-xs font-bold text-[var(--text-primary)]">
                اطلاعات پخش و تماس
              </h4>
              <span
                aria-hidden="true"
                className="hidden lg:block h-1.5 w-10 rounded-full bg-gradient-to-l from-[#38BDF8]/65 via-[#8B5CF6]/55 to-transparent"
              />
            </div>

            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:items-center lg:grid-cols-1">
              <div className="flex items-start justify-start gap-3 text-right leading-relaxed">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#3B82F6]/25 bg-[#3B82F6]/10 text-[#38BDF8]">
                  <MapPin className="h-3.5 w-3.5" />
                </span>
                <span className="flex-1 text-right text-[11px] sm:text-xs leading-6 text-[var(--text-secondary)]">
                  {settings.address}
                </span>
              </div>

              <div className="flex items-center justify-start gap-3 text-right">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 text-[#A78BFA]">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                <span className="tabular-nums text-right text-[11px] sm:text-xs font-medium text-[var(--text-primary)]">
                  {settings.phone}
                </span>
              </div>

              <div className="md:col-span-2 lg:col-span-1 flex items-center justify-center lg:justify-start gap-2.5 rounded-xl border border-[#10B981]/20 bg-[#10B981]/10 px-3 py-2.5 text-center lg:text-right text-[#16A34A] dark:text-[#34D399]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span className="text-[11px] font-semibold leading-5">
                  ضمانت اصالت و تست سلامت کالا قبل از ارسال
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Bottom Copyright & Location Bar */}
        <div className="mt-6 sm:mt-8 lg:mt-10 flex flex-col items-center justify-between gap-2.5 border-t border-[var(--border)] pt-4 sm:pt-5 text-[11px] text-[var(--text-secondary)] lg:flex-row dark:border-white/10">
          <p className="text-center lg:text-right leading-relaxed">
            © ۱۴۰۵ مدوسا گیم (MEDUSA GAME) — تمامی حقوق برای پخش عمده مدوسا گیم محفوظ است.
          </p>
          <p className="inline-flex items-center justify-center gap-2 text-center lg:text-left shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2DD4BF] shadow-[0_0_8px_rgba(45,212,191,0.7)]" />
            <span>پخش مستقیم بازار لباف تهران</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
