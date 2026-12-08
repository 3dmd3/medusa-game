import React, { useEffect, useState } from 'react';
import {
  Cable,
  Cpu,
  Disc,
  Gamepad2,
  Headphones,
  Keyboard,
  Monitor,
  Mouse,
  Speaker,
  Usb,
} from 'lucide-react';

interface ProductImageProps {
  src?: string;
  alt: string;
  category?: string;
  className?: string;
  fit?: 'cover' | 'contain';
}

function getFallbackIcon(category = '') {
  const cat = category.trim();
  if (cat.includes('دسته')) return Gamepad2;
  if (cat.includes('موس')) return Mouse;
  if (cat.includes('کیبورد')) return Keyboard;
  if (cat.includes('اسپیکر')) return Speaker;
  if (cat.includes('کابل')) return Cable;
  if (cat.includes('تبدیل')) return Usb;
  if (cat.includes('هدست')) return Headphones;
  if (cat.includes('کنسول')) return Disc;
  if (cat.includes('تجهیزات')) return Cpu;
  return Monitor;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  category = '',
  className = '',
  fit = 'cover',
}) => {
  const [hasError, setHasError] = useState(!src);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setHasError(!src);
    setIsLoaded(false);
  }, [src]);

  const FallbackIcon = getFallbackIcon(category);

  if (hasError || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-[var(--surface-muted)] text-[var(--text-secondary)] ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(59,130,246,0.2), rgba(139,92,246,0.08) 45%, transparent 72%)',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-2 px-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--primary)] shadow-sm">
            <FallbackIcon className="h-6 w-6 stroke-[1.7]" />
          </div>
          <span className="line-clamp-1 max-w-[140px] text-[11px] font-medium text-[var(--text-secondary)]">
            {category || 'مدوسا گیم'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[var(--surface-muted)] ${className}`}>
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-[var(--surface-muted)]" />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`h-full w-full transition-all duration-300 ${
          fit === 'contain' ? 'object-contain p-3' : 'object-cover'
        } ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
};
