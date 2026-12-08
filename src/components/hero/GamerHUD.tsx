import React from 'react';
import './HeroVisual.css';

export interface GamerHUDProps {
  className?: string;
}

export const GamerHUD: React.FC<GamerHUDProps> = ({ className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`no-print pointer-events-none absolute inset-0 select-none ${className}`}
    >
      {/* Outer Technological Boundary Brackets (Perimeter only — leaves center portrait clear) */}
      <span className="absolute top-2 right-2 h-7 w-7 rounded-tr-xl border-t border-r border-[var(--accent-blue)]/55" />
      <span className="absolute top-2 left-2 h-7 w-7 rounded-tl-xl border-t border-l border-[var(--accent-purple)]/55" />
      <span className="absolute bottom-2 right-2 h-7 w-7 rounded-br-xl border-b border-r border-[var(--accent-purple)]/55" />
      <span className="absolute bottom-2 left-2 h-7 w-7 rounded-bl-xl border-b border-l border-[var(--accent-cyan)]/55" />

      {/* Circular HUD Orbital Rings behind portrait */}
      <svg
        viewBox="0 0 500 500"
        className="medusa-hud-ring-slow absolute inset-0 m-auto h-[92%] w-[92%] opacity-45 dark:opacity-55"
      >
        <circle
          cx="250"
          cy="250"
          r="218"
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
        <path
          d="M250,24 A226,226 0 0,1 446,138"
          fill="none"
          stroke="var(--accent-blue)"
          strokeWidth="1.4"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
        <path
          d="M250,476 A226,226 0 0,1 54,362"
          fill="none"
          stroke="var(--accent-purple)"
          strokeWidth="1.4"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
      </svg>

      <svg
        viewBox="0 0 500 500"
        className="medusa-hud-ring-reverse absolute inset-0 m-auto h-[78%] w-[78%] opacity-35 dark:opacity-45"
      >
        <circle
          cx="250"
          cy="250"
          r="204"
          fill="none"
          stroke="var(--accent-cyan)"
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="2 14"
        />
      </svg>

      {/* Top-Left Minimal Technical Coordinate Mark */}
      <div className="hidden sm:flex absolute top-5 left-6 items-center gap-2 opacity-65">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-cyan)] shadow-[0_0_8px_var(--accent-cyan)]" />
        <span
          dir="ltr"
          className="font-mono text-[10px] tracking-[0.2em] text-[var(--text-secondary)]"
        >
          MG // PRO-SERIES
        </span>
      </div>

      {/* Top-Right Compact Technical Marker */}
      <div className="hidden sm:flex absolute top-5 right-6 items-center gap-1.5 opacity-60">
        <span
          dir="ltr"
          className="font-mono text-[10px] tracking-[0.18em] text-[var(--text-secondary)]"
        >
          35.68° N · 51.41° E
        </span>
      </div>

      {/* Subtle Vertical Alignment Ticks on Outer Edge */}
      <div className="hidden md:flex absolute left-2.5 top-1/2 -translate-y-1/2 flex-col gap-2 opacity-45">
        <span className="h-px w-2 bg-[var(--text-secondary)]" />
        <span className="h-px w-3.5 bg-[var(--accent-blue)]" />
        <span className="h-px w-2 bg-[var(--text-secondary)]" />
        <span className="h-px w-3 bg-[var(--accent-purple)]" />
        <span className="h-px w-2 bg-[var(--text-secondary)]" />
      </div>
    </div>
  );
};
