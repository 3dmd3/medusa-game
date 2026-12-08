import React, { useId } from 'react';

export interface NoiseOverlayProps {
  opacity?: number;
  className?: string;
}

export const NoiseOverlay: React.FC<NoiseOverlayProps> = ({
  opacity,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');

  return (
    <div
      aria-hidden="true"
      className={`no-print pointer-events-none absolute inset-0 overflow-hidden select-none mix-blend-overlay ${
        opacity === undefined ? 'opacity-[0.045] dark:opacity-[0.075]' : ''
      } ${className}`}
      style={opacity !== undefined ? { opacity } : undefined}
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <filter id={`medusa-grain-${uid}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect
          width="100%"
          height="100%"
          filter={`url(#medusa-grain-${uid})`}
          opacity="0.9"
        />
      </svg>
    </div>
  );
};
