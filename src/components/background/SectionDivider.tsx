import React, { useId } from 'react';

export interface SectionDividerProps {
  variant?: 'diagonal-beam' | 'angled-technical' | 'wave-fade' | 'corner-frame';
  className?: string;
}

export const SectionDivider: React.FC<SectionDividerProps> = ({
  variant = 'diagonal-beam',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');

  if (variant === 'wave-fade') {
    return (
      <div
        aria-hidden="true"
        className={`no-print pointer-events-none relative h-12 w-full overflow-hidden select-none ${className}`}
      >
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`div-wave-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0" />
              <stop offset="35%" stopColor="var(--accent-blue)" stopOpacity="0.38" />
              <stop offset="68%" stopColor="var(--accent-purple)" stopOpacity="0.42" />
              <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,48 C340,12 680,68 1060,28 C1240,10 1360,24 1440,36"
            fill="none"
            stroke={`url(#div-wave-${uid})`}
            strokeWidth="1.25"
          />
          <path
            d="M0,48 C340,12 680,68 1060,28 C1240,10 1360,24 1440,36 L1440,72 L0,72 Z"
            fill="url(#div-wave-fill)"
            opacity="0.06"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'angled-technical') {
    return (
      <div
        aria-hidden="true"
        className={`no-print pointer-events-none relative h-8 w-full overflow-hidden select-none ${className}`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
          <span className="h-px flex-1 bg-gradient-to-l from-[var(--accent-blue)]/40 via-[var(--border-subtle)] to-transparent" />
          <div className="mx-3 flex items-center gap-2 text-[var(--text-secondary)]/55">
            <span className="h-1.5 w-1.5 rotate-45 border border-[var(--accent-blue)]/60" />
            <span className="h-px w-8 bg-[var(--border-subtle)]" />
            <span className="h-1 w-1 rounded-full bg-[var(--accent-purple)]/70" />
            <span className="h-px w-8 bg-[var(--border-subtle)]" />
            <span className="h-1.5 w-1.5 rotate-45 border border-[var(--accent-purple)]/60" />
          </div>
          <span className="h-px flex-1 bg-gradient-to-r from-[var(--accent-purple)]/40 via-[var(--border-subtle)] to-transparent" />
        </div>
      </div>
    );
  }

  if (variant === 'corner-frame') {
    return (
      <div
        aria-hidden="true"
        className={`no-print pointer-events-none relative h-5 w-full select-none ${className}`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
          <span className="h-2.5 w-6 border-t border-r border-[var(--accent-blue)]/35" />
          <span className="h-px flex-1 mx-3 bg-[var(--border-subtle)]" />
          <span className="h-2.5 w-6 border-t border-l border-[var(--accent-purple)]/35" />
        </div>
      </div>
    );
  }

  // Default: 'diagonal-beam' — Soft diagonal gradient beam with thin glowing edge
  return (
    <div
      aria-hidden="true"
      className={`no-print pointer-events-none relative h-10 w-full overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={`beam-edge-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0" />
            <stop offset="28%" stopColor="var(--accent-blue)" stopOpacity="0.5" />
            <stop offset="56%" stopColor="var(--accent-cyan)" stopOpacity="0.45" />
            <stop offset="82%" stopColor="var(--accent-purple)" stopOpacity="0.42" />
            <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`beam-glow-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0.14" />
            <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon
          points="0,34 440,34 520,14 1440,14 1440,48 0,48"
          fill={`url(#beam-glow-${uid})`}
        />
        <polyline
          points="0,34 440,34 520,14 1440,14"
          fill="none"
          stroke={`url(#beam-edge-${uid})`}
          strokeWidth="1.25"
        />
      </svg>
    </div>
  );
};
