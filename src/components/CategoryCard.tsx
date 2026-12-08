import React from 'react';
import {
  Cable,
  ChevronLeft,
  Cpu,
  Disc,
  Gamepad2,
  Headphones,
  Keyboard,
  Monitor,
  Mouse,
  Speaker,
  Tag,
  Usb,
} from 'lucide-react';
import { Category } from '../types';
import { toPersianDigits } from '../utils/formatPrice';
import { ProductImage } from './ProductImage';

interface CategoryCardProps {
  category: Category;
  productCount: number;
  isSelected: boolean;
  onSelect: (categoryName: string) => void;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Gamepad2,
  Mouse,
  Keyboard,
  Speaker,
  Cable,
  Usb,
  Headphones,
  Monitor,
  Cpu,
  Disc,
};

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  productCount,
  isSelected,
  onSelect,
}) => {
  const Icon = ICON_MAP[category.iconName] ?? Tag;

  return (
    <button
      type="button"
      onClick={() => onSelect(category.name)}
      className={`glass-panel group flex h-[84px] sm:h-[96px] lg:h-auto flex-row lg:flex-col overflow-hidden rounded-2xl text-right transition-all duration-200 hover:-translate-y-0.5 ${
        isSelected
          ? 'border-[var(--primary)] ring-1 ring-[var(--primary)]/35'
          : 'hover:border-[var(--primary)]/50'
      }`}
    >
      <div className="relative h-full w-28 sm:w-40 shrink-0 overflow-hidden bg-[var(--surface-muted)] lg:aspect-[16/10] lg:h-auto lg:w-full">
        <ProductImage
          src={category.image}
          alt={category.name}
          category={category.name}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
        <div
          className={`absolute bottom-2 right-2 lg:bottom-2.5 lg:right-2.5 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border backdrop-blur-md transition-colors ${
            isSelected
              ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
              : 'border-white/25 bg-black/45 text-white'
          }`}
        >
          <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </div>
      </div>

      <div className="flex flex-1 min-w-0 flex-row lg:flex-col items-center lg:items-stretch justify-between gap-3 px-3.5 py-2.5 sm:px-5 lg:p-3.5">
        <div className="min-w-0 flex-1 lg:flex-none">
          <h3 className="truncate text-sm sm:text-base lg:text-sm font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--primary)]">
            {category.name}
          </h3>
          {category.description && (
            <p className="mt-0.5 hidden truncate text-xs text-[var(--text-secondary)] sm:block lg:hidden">
              {category.description}
            </p>
          )}
          <span className="mt-1 block tabular-nums text-[11px] text-[var(--text-secondary)] lg:hidden">
            {toPersianDigits(productCount)} محصول
          </span>
        </div>

        {/* Mobile & Tablet Horizontal Action Chip */}
        <span
          className={`inline-flex lg:hidden shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
            isSelected
              ? 'border-[var(--primary)] bg-[var(--primary)]/12 text-[var(--primary)]'
              : 'border-[var(--border)] bg-[var(--surface-muted)]/60 text-[var(--text-secondary)] group-hover:border-[var(--primary)]/50 group-hover:text-[var(--primary)]'
          }`}
        >
          <span>{isSelected ? 'فعال' : 'مشاهده'}</span>
          <ChevronLeft className="h-3.5 w-3.5" />
        </span>

        {/* Desktop Bottom Metadata Row (Default) */}
        <div className="mt-1.5 hidden lg:flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
          <span className="tabular-nums">{toPersianDigits(productCount)} محصول</span>
          <span className={isSelected ? 'font-semibold text-[var(--primary)]' : 'text-[var(--text-secondary)]'}>
            {isSelected ? 'فعال' : 'مشاهده'}
          </span>
        </div>
      </div>
    </button>
  );
};
