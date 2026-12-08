import React from 'react';
import { DotMatrix } from './DotMatrix';

export interface TechnicalMarkersProps {
  variant?: 'hero' | 'category' | 'products' | 'footer';
  className?: string;
}

export const TechnicalMarkers: React.FC<TechnicalMarkersProps> = ({
  variant = 'hero',
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`no-print pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Top-Right Corner Bracket + Minimal Coordinate Indicator */}
      <div className="hidden sm:flex absolute top-5 right-5 items-center gap-2 opacity-40 dark:opacity-50">
        <span className="h-3.5 w-3.5 border-t border-r border-[var(--text-secondary)]" />
        <span
          dir="ltr"
          className="font-mono text-[9px] tracking-[0.2em] text-[var(--text-secondary)]"
        >
          {variant === 'hero'
            ? 'SYS // MG-01'
            : variant === 'category'
            ? 'CAT // GRID'
            : variant === 'products'
            ? 'INV // 02'
            : 'BASE // MG'}
        </span>
      </div>

      {/* Bottom-Left Corner Bracket + Tiny Glowing Point */}
      <div className="hidden sm:flex absolute bottom-5 left-5 items-center gap-2 opacity-40 dark:opacity-50">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-cyan)] shadow-[0_0_8px_var(--accent-cyan)]" />
        <span className="h-3.5 w-3.5 border-b border-l border-[var(--text-secondary)]" />
      </div>

      {/* Hero-Specific Micro-Geometric Architecture (Reference 18) */}
      {variant === 'hero' && (
        <>
          {/* Right Margin Alignment Ticks & Vertical Technical Label */}
          <div className="hidden xl:flex absolute right-4 top-1/2 -translate-y-1/2 flex-col items-center gap-5 opacity-35 dark:opacity-45">
            <div className="flex flex-col gap-2">
              <span className="h-px w-2 bg-[var(--text-secondary)]" />
              <span className="h-px w-3.5 bg-[var(--text-secondary)]" />
              <span className="h-px w-2 bg-[var(--text-secondary)]" />
              <span className="h-px w-5 bg-[var(--accent-blue)]" />
              <span className="h-px w-2 bg-[var(--text-secondary)]" />
            </div>

            <span
              className="text-[10px] font-medium tracking-wide text-[var(--text-secondary)]"
              style={{ writingMode: 'vertical-rl' }}
            >
              سیستم طراحی // مدوسا
            </span>

            {/* Double-framed minimal branding badge */}
            <div className="border border-[var(--border-subtle)] p-0.5">
              <div
                dir="ltr"
                className="border border-[var(--border-subtle)] px-1 py-2 font-mono text-[8px] tracking-[0.22em] text-[var(--text-secondary)]"
                style={{ writingMode: 'vertical-rl' }}
              >
                MEDUSA SYSTEM
              </div>
            </div>
          </div>

          {/* Left-edge Subtle Vertical Branding + Dot Matrix */}
          <div className="hidden xl:flex absolute left-5 top-1/4 flex-col items-center gap-4 opacity-30 dark:opacity-40">
            <DotMatrix rows={6} cols={4} gap={10} dotRadius={1.1} opacity={0.75} />
            <span
              dir="ltr"
              className="font-mono text-[9px] tracking-[0.24em] text-[var(--text-secondary)]"
              style={{ writingMode: 'vertical-rl' }}
            >
              GAMING TECHNOLOGY
            </span>
          </div>

          {/* Subtle Crosshair & Dashed Arc near upper center-left */}
          <svg
            viewBox="0 0 220 220"
            className="hidden lg:block absolute -top-10 left-[22%] h-52 w-52 opacity-20 dark:opacity-25 text-[var(--text-secondary)]"
          >
            <path
              d="M110,16 A94,94 0 0,1 204,110"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            <circle cx="110" cy="110" r="2" fill="var(--accent-blue)" />
            <path d="M104,110 H116 M110,104 V116" stroke="currentColor" strokeWidth="1" />
          </svg>
        </>
      )}

      {/* Category & Products Framing Details */}
      {variant === 'category' && (
        <>
          <DotMatrix
            rows={5}
            cols={8}
            gap={11}
            dotRadius={1.1}
            opacity={0.22}
            className="hidden md:block absolute top-6 left-6"
          />
          <div className="hidden xl:flex absolute left-5 bottom-8 items-center gap-2 opacity-30">
            <span
              dir="ltr"
              className="font-mono text-[9px] tracking-[0.22em] text-[var(--text-secondary)]"
            >
              DIGITAL ACCESSORIES
            </span>
            <span className="h-px w-8 bg-[var(--border-subtle)]" />
          </div>
        </>
      )}

      {variant === 'products' && (
        <>
          <DotMatrix
            rows={7}
            cols={5}
            gap={12}
            dotRadius={1.15}
            opacity={0.18}
            className="hidden lg:block absolute top-14 right-6"
          />
          <div className="hidden xl:flex absolute left-4 top-1/2 -translate-y-1/2 flex-col items-center gap-3 opacity-30">
            <span className="h-10 w-px bg-[var(--border-subtle)]" />
            <span
              className="text-[10px] font-medium text-[var(--text-secondary)]"
              style={{ writingMode: 'vertical-rl' }}
            >
              سیستم طراحی // مدوسا
            </span>
            <span className="h-10 w-px bg-[var(--border-subtle)]" />
          </div>
        </>
      )}

      {variant === 'footer' && (
        <DotMatrix
          rows={4}
          cols={12}
          gap={12}
          dotRadius={1}
          opacity={0.18}
          className="hidden md:block absolute bottom-4 right-6"
        />
      )}
    </div>
  );
};
