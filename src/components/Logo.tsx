import React from 'react';
import { BRAND_INFO, brandLogos } from '../config/brand';
import { ThemeMode, useTheme } from '../context/ThemeContext';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'hero';
  forceTheme?: ThemeMode;
  showWordmark?: boolean;
  subtitle?: string;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg' | 'hero', string> = {
  sm: 'h-10 w-10 sm:h-11 sm:w-11',
  md: 'h-14 w-14 sm:h-16 sm:w-16',
  lg: 'h-16 w-16 sm:h-20 sm:w-20',
  hero: 'h-48 w-48 sm:h-56 sm:w-56 lg:h-64 lg:w-64',
};

export const Logo: React.FC<LogoProps> = ({
  size = 'sm',
  forceTheme,
  showWordmark = true,
  subtitle = BRAND_INFO.persianName,
  className = '',
}) => {
  const { theme } = useTheme();
  const activeTheme = forceTheme ?? theme;
  const logoSrc = activeTheme === 'dark' ? brandLogos.dark : brandLogos.light;

  const dropShadowClass =
    forceTheme === 'light'
      ? ''
      : size === 'hero'
        ? 'drop-shadow-[0_14px_34px_rgba(37,99,235,0.22)] dark:drop-shadow-[0_16px_40px_rgba(59,130,246,0.34)]'
        : 'drop-shadow-[0_4px_12px_rgba(37,99,235,0.16)] dark:drop-shadow-[0_4px_14px_rgba(59,130,246,0.28)]';

  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <div
        className={`flex items-center justify-center shrink-0 ${SIZE_CLASSES[size]}`}
      >
        <img
          src={logoSrc}
          alt={`${BRAND_INFO.englishName} | ${BRAND_INFO.persianName}`}
          className={`h-full w-full object-contain ${dropShadowClass}`}
        />
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-sm font-extrabold tracking-wide whitespace-nowrap ${
              forceTheme === 'light'
                ? 'text-black'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {BRAND_INFO.englishName}
          </span>
          {subtitle && (
            <span
              className={`mt-1 text-[11px] font-medium whitespace-nowrap ${
                forceTheme === 'light'
                  ? 'text-neutral-700'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
