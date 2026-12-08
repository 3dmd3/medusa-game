import React from 'react';
import './BackgroundEffects.css';

export interface GeometricGridProps {
  opacity?: number;
  cellSize?: number;
  withCrossNodes?: boolean;
  className?: string;
}

export const GeometricGrid: React.FC<GeometricGridProps> = ({
  opacity = 0.5,
  cellSize = 56,
  withCrossNodes = false,
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`no-print pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      style={{ opacity }}
    >
      <div
        className="medusa-grid-pattern absolute inset-0"
        style={{
          backgroundSize: `${cellSize}px ${cellSize}px`,
        }}
      />
      {withCrossNodes && (
        <div
          className="medusa-grid-pattern absolute inset-0 opacity-65"
          style={{
            backgroundImage:
              'radial-gradient(circle, var(--accent-blue) 1px, transparent 1.2px)',
            backgroundSize: `${cellSize * 2}px ${cellSize * 2}px`,
            backgroundPosition: `${cellSize}px ${cellSize}px`,
          }}
        />
      )}
    </div>
  );
};
