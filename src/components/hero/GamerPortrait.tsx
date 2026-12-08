import React, { useId, useState } from 'react';
import { Headphones } from 'lucide-react';
import './HeroVisual.css';

export interface GamerPortraitProps {
  src?: string;
  alt?: string;
  className?: string;
}

export const GamerPortrait: React.FC<GamerPortraitProps> = ({
  src = './images/hero-gamer.png',
  alt = 'مدوسا گیم — تجهیزات حرفه‌ای گیمینگ',
  className = '',
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const uid = useId().replace(/:/g, '');

  return (
    <div
      data-replaceable-asset="/images/hero-gamer.png"
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
    >
      {/* Dual-Tone Blue & Purple Rim Backlight Behind Subject */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] right-[18%] h-56 w-56 rounded-full opacity-35 dark:opacity-55 blur-[75px]"
        style={{ background: 'var(--accent-blue)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[18%] left-[18%] h-56 w-56 rounded-full opacity-30 dark:opacity-50 blur-[75px]"
        style={{ background: 'var(--accent-purple)' }}
      />

      {/* Masked Portrait Layer */}
      <div className="medusa-portrait-mask relative z-10 flex h-full w-full items-center justify-center">
        {!imageFailed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-top select-none"
          />
        ) : (
          /* Clean Replaceable Visual Fallback (Futuristic Headset Gamer Silhouette — Zero Broken Images) */
          <div className="relative flex h-full w-full items-center justify-center px-6 pt-6">
            <svg
              viewBox="0 0 420 460"
              className="h-full max-h-[410px] w-full max-w-[380px]"
              role="img"
              aria-label={alt}
            >
              <defs>
                <radialGradient id={`gp-halo-${uid}`} cx="50%" cy="40%" r="48%">
                  <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.28" />
                  <stop offset="55%" stopColor="var(--accent-purple)" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="var(--bg-primary)" stopOpacity="0" />
                </radialGradient>
                <linearGradient id={`gp-body-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--bg-elevated)" />
                  <stop offset="55%" stopColor="var(--bg-surface)" />
                  <stop offset="100%" stopColor="var(--bg-primary)" />
                </linearGradient>
                <linearGradient id={`gp-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--accent-cyan)" />
                  <stop offset="50%" stopColor="var(--accent-blue)" />
                  <stop offset="100%" stopColor="var(--accent-purple)" />
                </linearGradient>
              </defs>

              {/* Soft Halo */}
              <circle cx="210" cy="190" r="175" fill={`url(#gp-halo-${uid})`} />

              {/* Shoulders / Hoodie Silhouette */}
              <path
                d="M68,440 C78,342 126,304 210,304 C294,304 342,342 352,440 Z"
                fill={`url(#gp-body-${uid})`}
                stroke={`url(#gp-rim-${uid})`}
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
              {/* Collar Detail */}
              <path
                d="M158,312 L210,362 L262,312"
                fill="none"
                stroke={`url(#gp-rim-${uid})`}
                strokeOpacity="0.55"
                strokeWidth="1.5"
              />

              {/* Neck & Head Contour */}
              <rect x="188" y="255" width="44" height="58" rx="18" fill={`url(#gp-body-${uid})`} />
              <ellipse
                cx="210"
                cy="184"
                rx="64"
                ry="78"
                fill={`url(#gp-body-${uid})`}
                stroke={`url(#gp-rim-${uid})`}
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />

              {/* Visor / Eyeline Accent */}
              <path
                d="M164,174 Q210,164 256,174 L249,192 Q210,185 171,192 Z"
                fill="var(--accent-blue)"
                fillOpacity="0.22"
                stroke="var(--accent-cyan)"
                strokeOpacity="0.7"
                strokeWidth="1.25"
              />

              {/* Gaming Headset Band */}
              <path
                d="M132,184 C130,96 290,96 288,184"
                fill="none"
                stroke={`url(#gp-rim-${uid})`}
                strokeWidth="9"
                strokeLinecap="round"
              />
              {/* Left & Right Earcups with Ambient Glow */}
              <rect
                x="116"
                y="158"
                width="26"
                height="58"
                rx="13"
                fill="var(--bg-elevated)"
                stroke="var(--accent-cyan)"
                strokeWidth="1.75"
              />
              <rect
                x="278"
                y="158"
                width="26"
                height="58"
                rx="13"
                fill="var(--bg-elevated)"
                stroke="var(--accent-purple)"
                strokeWidth="1.75"
              />
              {/* Glowing Earcup Bars */}
              <line
                x1="125"
                y1="172"
                x2="125"
                y2="202"
                stroke="var(--accent-cyan)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <line
                x1="295"
                y1="172"
                x2="295"
                y2="202"
                stroke="var(--accent-purple)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Boom Mic */}
              <path
                d="M128,208 C134,242 158,250 182,250"
                fill="none"
                stroke="var(--accent-blue)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="185" cy="250" r="4" fill="var(--accent-cyan)" />
            </svg>

            <div className="glass-subtle absolute bottom-6 inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
              <Headphones className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
              <span>تجهیزات حرفه‌ای گیمینگ مدوسا</span>
            </div>
          </div>
        )}
      </div>

      {/* Edge Blending Scrim matching --bg-primary (#090A0F Dark / #F5F6FA Light) */}
      <div
        aria-hidden="true"
        className="medusa-portrait-vignette pointer-events-none absolute inset-0 z-20"
      />
    </div>
  );
};
