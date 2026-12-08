import React, { useId } from 'react';

export interface DotMatrixProps {
  rows?: number;
  cols?: number;
  gap?: number;
  dotRadius?: number;
  opacity?: number;
  color?: string;
  className?: string;
}

export const DotMatrix: React.FC<DotMatrixProps> = ({
  rows = 8,
  cols = 10,
  gap = 12,
  dotRadius = 1.25,
  opacity = 0.28,
  color = 'currentColor',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const width = cols * gap;
  const height = rows * gap;

  return (
    <svg
      aria-hidden="true"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`no-print pointer-events-none select-none text-[var(--text-secondary)] ${className}`}
      style={{ opacity }}
    >
      <defs>
        <pattern
          id={`dot-matrix-${uid}`}
          width={gap}
          height={gap}
          patternUnits="userSpaceOnUse"
        >
          <circle cx={gap / 2} cy={gap / 2} r={dotRadius} fill={color} />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#dot-matrix-${uid})`} />
    </svg>
  );
};
