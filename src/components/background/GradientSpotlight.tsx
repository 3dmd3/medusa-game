import React from 'react';

export interface GradientSpotlightProps {
  tone?: 'blue' | 'purple' | 'cyan' | 'dual';
  position?: 'top-right' | 'top-left' | 'center' | 'bottom-left' | 'bottom-right';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  intensity?: number;
  className?: string;
}

const POSITION_CLASSES = {
  'top-right': '-top-24 right-[12%]',
  'top-left': '-top-24 left-[12%]',
  center: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
  'bottom-left': '-bottom-24 left-[14%]',
  'bottom-right': '-bottom-24 right-[14%]',
};

const SIZE_CLASSES = {
  sm: 'h-56 w-56 blur-[75px]',
  md: 'h-80 w-80 blur-[100px]',
  lg: 'h-[420px] w-[420px] blur-[120px]',
  xl: 'h-[540px] w-[540px] blur-[140px]',
};

export const GradientSpotlight: React.FC<GradientSpotlightProps> = ({
  tone = 'dual',
  position = 'center',
  size = 'lg',
  intensity,
  className = '',
}) => {
  const getBackground = () => {
    switch (tone) {
      case 'blue':
        return 'radial-gradient(circle, color-mix(in srgb, var(--accent-blue) 42%, transparent) 0%, transparent 72%)';
      case 'purple':
        return 'radial-gradient(circle, color-mix(in srgb, var(--accent-purple) 40%, transparent) 0%, transparent 72%)';
      case 'cyan':
        return 'radial-gradient(circle, color-mix(in srgb, var(--accent-cyan) 34%, transparent) 0%, transparent 72%)';
      case 'dual':
      default:
        return 'radial-gradient(circle at 38% 40%, color-mix(in srgb, var(--accent-blue) 42%, transparent) 0%, color-mix(in srgb, var(--accent-purple) 26%, transparent) 46%, color-mix(in srgb, var(--accent-cyan) 12%, transparent) 66%, transparent 78%)';
    }
  };

  return (
    <div
      aria-hidden="true"
      className={`no-print pointer-events-none absolute rounded-full select-none ${POSITION_CLASSES[position]} ${SIZE_CLASSES[size]} ${
        intensity === undefined ? 'opacity-20 dark:opacity-50' : ''
      } ${className}`}
      style={{
        background: getBackground(),
        ...(intensity !== undefined ? { opacity: intensity } : {}),
      }}
    />
  );
};
