import React from 'react';
import { AmbientWaves } from './AmbientWaves';
import './BackgroundEffects.css';
import { GeometricGrid } from './GeometricGrid';
import { GradientSpotlight } from './GradientSpotlight';
import { NoiseOverlay } from './NoiseOverlay';
import { TechnicalMarkers } from './TechnicalMarkers';

export type AmbientVariant =
  | 'hero'
  | 'product-section'
  | 'category-section'
  | 'promotional'
  | 'footer'
  | 'subtle';

export interface AmbientBackgroundProps {
  variant?: AmbientVariant;
  theme?: 'dark' | 'light';
  waves?: boolean;
  grid?: boolean;
  noise?: boolean;
  spotlight?: boolean;
  markers?: boolean;
  className?: string;
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({
  variant = 'subtle',
  theme,
  waves,
  grid,
  noise,
  spotlight,
  markers,
  className = '',
}) => {
  const defaults = {
    hero: {
      gradientClass: 'medusa-gradient-hero',
      waves: true,
      waveIntensity: 'rich' as const,
      grid: true,
      gridOpacity: 0.55,
      noise: true,
      spotlight: true,
      markers: true,
      markerVariant: 'hero' as const,
    },
    'category-section': {
      gradientClass: 'medusa-gradient-category',
      waves: false,
      waveIntensity: 'subtle' as const,
      grid: true,
      gridOpacity: 0.4,
      noise: true,
      spotlight: true,
      markers: true,
      markerVariant: 'category' as const,
    },
    'product-section': {
      gradientClass: 'medusa-gradient-section',
      waves: true,
      waveIntensity: 'subtle' as const,
      grid: false,
      gridOpacity: 0.3,
      noise: true,
      spotlight: true,
      markers: true,
      markerVariant: 'products' as const,
    },
    promotional: {
      gradientClass: 'medusa-gradient-hero',
      waves: true,
      waveIntensity: 'medium' as const,
      grid: true,
      gridOpacity: 0.45,
      noise: true,
      spotlight: true,
      markers: true,
      markerVariant: 'hero' as const,
    },
    footer: {
      gradientClass: 'medusa-gradient-footer',
      waves: true,
      waveIntensity: 'subtle' as const,
      grid: false,
      gridOpacity: 0.25,
      noise: false,
      spotlight: true,
      markers: true,
      markerVariant: 'footer' as const,
    },
    subtle: {
      gradientClass: 'medusa-gradient-section',
      waves: false,
      waveIntensity: 'subtle' as const,
      grid: false,
      gridOpacity: 0.25,
      noise: false,
      spotlight: true,
      markers: false,
      markerVariant: 'products' as const,
    },
  }[variant];

  const showWaves = waves ?? defaults.waves;
  const showGrid = grid ?? defaults.grid;
  const showNoise = noise ?? defaults.noise;
  const showSpotlight = spotlight ?? defaults.spotlight;
  const showMarkers = markers ?? defaults.markers;

  return (
    <div
      aria-hidden="true"
      data-ambient-theme={theme}
      className={`no-print pointer-events-none absolute inset-0 overflow-hidden select-none ${defaults.gradientClass} ${className}`}
    >
      {showGrid && (
        <GeometricGrid
          opacity={defaults.gridOpacity}
          cellSize={variant === 'hero' ? 52 : 64}
          withCrossNodes={variant === 'hero' || variant === 'category-section'}
        />
      )}

      {showSpotlight && (
        <>
          <GradientSpotlight
            tone="blue"
            position={variant === 'hero' ? 'top-left' : 'top-right'}
            size={variant === 'hero' ? 'xl' : 'lg'}
          />
          <GradientSpotlight
            tone="purple"
            position={variant === 'hero' ? 'bottom-right' : 'bottom-left'}
            size={variant === 'hero' ? 'lg' : 'md'}
          />
          {variant === 'hero' && (
            <GradientSpotlight tone="cyan" position="center" size="md" intensity={0.22} />
          )}
        </>
      )}

      {showWaves && (
        <AmbientWaves
          intensity={defaults.waveIntensity}
          flip={variant === 'product-section' || variant === 'footer'}
          showBeam={variant === 'hero'}
        />
      )}

      {showNoise && <NoiseOverlay />}

      {showMarkers && <TechnicalMarkers variant={defaults.markerVariant} />}
    </div>
  );
};
