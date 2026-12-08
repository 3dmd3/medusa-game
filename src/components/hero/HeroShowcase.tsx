import React from 'react';
import { Cpu, ShieldCheck } from 'lucide-react';
import { GamerHUD } from './GamerHUD';
import { GamerPortrait } from './GamerPortrait';

export interface HeroShowcaseProps {
  portraitSrc?: string;
  className?: string;
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  portraitSrc = './images/hero-gamer.png',
  className = '',
}) => {
  return (
    <div
      className={`relative mx-auto flex w-full max-w-[540px] items-center justify-center ${className}`}
    >
      {/* Atmospheric Halo Behind Showcase */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full opacity-35 dark:opacity-50 blur-[85px]"
        style={{
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--accent-blue) 45%, transparent) 0%, color-mix(in srgb, var(--accent-purple) 32%, transparent) 55%, transparent 78%)',
        }}
      />

      {/* Main Layered HUD + Portrait Frame */}
      <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-[2rem] border border-[var(--border-subtle)] bg-[var(--bg-primary)]/40 backdrop-blur-[6px]">
        {/* Circular & Coordinate HUD Elements */}
        <GamerHUD className="z-10" />

        {/* Central Blended Portrait */}
        <GamerPortrait src={portraitSrc} className="h-full w-full" />

        {/* Peripheral Glass Panel — Top Right (Clear of Face) */}
        <div className="glass-panel hidden sm:flex absolute bottom-5 right-5 z-30 items-center gap-2.5 rounded-2xl px-3.5 py-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-blue)]/15 text-[var(--accent-blue)]">
            <Cpu className="h-4 w-4" />
          </div>
          <div className="text-right">
            <p className="text-[11px] font-bold text-[var(--text-primary)]">تضمین اصالت کالا</p>
            <p className="text-[10px] text-[var(--text-secondary)]">کیفیت منتخب بازار لباف</p>
          </div>
        </div>

        {/* Peripheral Glass Panel — Bottom Left (Clear of Face) */}
        <div className="glass-panel hidden sm:flex absolute bottom-5 left-5 z-30 items-center gap-2 rounded-2xl px-3.5 py-2.5">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent-purple)]" />
          <span className="text-[11px] font-bold text-[var(--text-primary)]">
            پخش تخصصی گیمینگ
          </span>
        </div>
      </div>
    </div>
  );
};
