import React, { useId } from 'react';
import './BackgroundEffects.css';

export interface AmbientWavesProps {
  intensity?: 'subtle' | 'medium' | 'rich';
  flip?: boolean;
  showBeam?: boolean;
  className?: string;
}

const INTENSITY_MAP = {
  subtle: { layer1: 0.28, layer2: 0.22, layer3: 0.18 },
  medium: { layer1: 0.48, layer2: 0.36, layer3: 0.28 },
  rich: { layer1: 0.72, layer2: 0.56, layer3: 0.42 },
};

export const AmbientWaves: React.FC<AmbientWavesProps> = ({
  intensity = 'medium',
  flip = false,
  showBeam = true,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const opacities = INTENSITY_MAP[intensity];

  return (
    <div
      aria-hidden="true"
      className={`no-print pointer-events-none absolute inset-0 overflow-hidden select-none opacity-65 dark:opacity-100 ${
        flip ? '-scale-x-100' : ''
      } ${className}`}
    >
      {/* Layer 3 — Wide Blurred Atmospheric Depth Wave */}
      <svg
        viewBox="0 0 1440 760"
        preserveAspectRatio="none"
        className="medusa-wave-layer-3 absolute -inset-x-[6%] -top-[10%] h-[120%] w-[112%]"
        style={{ opacity: opacities.layer3 }}
      >
        <defs>
          <linearGradient id={`wave-atmo-${uid}`} x1="0%" y1="15%" x2="100%" y2="85%">
            <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity="0.34" />
            <stop offset="48%" stopColor="var(--accent-blue)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.08" />
          </linearGradient>
          <filter id={`wave-blur-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="32" />
          </filter>
        </defs>
        <path
          d="M-120,560 C180,460 360,640 680,470 C980,310 1160,120 1560,170 L1560,440 C1240,420 1020,590 710,660 C410,730 150,670 -120,740 Z"
          fill={`url(#wave-atmo-${uid})`}
          filter={`url(#wave-blur-${uid})`}
        />
      </svg>

      {/* Layer 2 — Secondary Thinner Fluid Glass Ribbon */}
      <svg
        viewBox="0 0 1440 760"
        preserveAspectRatio="none"
        className="medusa-wave-layer-2 absolute -inset-x-[5%] -top-[4%] h-[110%] w-[110%]"
        style={{ opacity: opacities.layer2 }}
      >
        <defs>
          <linearGradient id={`wave-sec-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.42" />
            <stop offset="45%" stopColor="var(--accent-blue)" stopOpacity="0.24" />
            <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id={`wave-sec-stroke-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--accent-cyan)" stopOpacity="0.65" />
            <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-80,620 C240,560 440,360 760,390 C1060,418 1220,250 1520,120 L1520,210 C1240,335 1050,500 740,470 C430,440 230,635 -80,690 Z"
          fill={`url(#wave-sec-${uid})`}
        />
        <path
          d="M-80,620 C240,560 440,360 760,390 C1060,418 1220,250 1520,120"
          fill="none"
          stroke={`url(#wave-sec-stroke-${uid})`}
          strokeWidth="1.25"
        />
      </svg>

      {/* Layer 1 — Primary Translucent 3D Holographic Glass Ribbon */}
      <svg
        viewBox="0 0 1440 760"
        preserveAspectRatio="none"
        className="medusa-wave-layer-1 absolute -inset-x-[4%] -top-[6%] h-[112%] w-[108%]"
        style={{ opacity: opacities.layer1 }}
      >
        <defs>
          <linearGradient id={`wave-pri-${uid}`} x1="0%" y1="90%" x2="95%" y2="10%">
            <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0.04" />
            <stop offset="32%" stopColor="var(--accent-purple)" stopOpacity="0.22" />
            <stop offset="68%" stopColor="var(--accent-blue)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.38" />
          </linearGradient>
          <linearGradient id={`wave-pri-rim-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="48%" stopColor="var(--accent-cyan)" stopOpacity="0.55" />
            <stop offset="82%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id={`wave-pri-fold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity="0.24" />
            <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Main Ribbon Sweep */}
        <path
          d="M-60,710 C190,630 340,420 640,435 C925,450 1120,360 1320,110 C1385,30 1440,-10 1500,-30 L1500,190 C1380,260 1240,435 960,510 C670,588 450,515 210,695 L-60,760 Z"
          fill={`url(#wave-pri-${uid})`}
        />
        {/* Inner Specular Fold */}
        <path
          d="M110,695 C340,545 535,470 795,472 C1045,475 1235,345 1480,85"
          fill="none"
          stroke={`url(#wave-pri-fold-${uid})`}
          strokeWidth="22"
          strokeLinecap="round"
        />
        {/* Crisp Specular Top Edge */}
        <path
          d="M-60,710 C190,630 340,420 640,435 C925,450 1120,360 1320,110 C1385,30 1440,-10 1500,-30"
          fill="none"
          stroke={`url(#wave-pri-rim-${uid})`}
          strokeWidth="1.5"
        />
        {/* Fine Contour Hairline */}
        <path
          d="M40,745 C295,605 490,485 775,500 C1050,515 1235,390 1495,125"
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
      </svg>

      {/* Vertical Frosted Glass Light Strip (inspired by Reference 17) */}
      {showBeam && (
        <div
          className="medusa-frosted-beam hidden md:block absolute top-0 bottom-0 left-[14%] w-16 opacity-45 dark:opacity-55"
        />
      )}
    </div>
  );
};
