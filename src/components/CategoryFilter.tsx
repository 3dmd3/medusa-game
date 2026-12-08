import React from 'react';
import { Layers, RotateCcw } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Category, Product } from '../types';
import { AmbientBackground } from './background/AmbientBackground';
import { SectionDivider } from './background/SectionDivider';
import { CategoryCard } from './CategoryCard';

interface CategoryFilterProps {
  categories: Category[];
  products: Product[];
  selectedCategory: string;
  onSelectCategory: (categoryName: string) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  products,
  selectedCategory,
  onSelectCategory,
}) => {
  const { isDark } = useTheme();

  return (
    <section
      id="categories-section"
      className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--bg-secondary)] py-12 sm:py-16 transition-colors"
    >
      <AmbientBackground
        variant="category-section"
        theme={isDark ? 'dark' : 'light'}
        grid
        noise
        spotlight
        markers
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--primary)]">
              <Layers className="h-4 w-4" />
              <span>گروه‌های کالایی</span>
            </div>
            <h2 className="mt-1.5 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              دسته‌بندی محصولات
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              انتخاب سریع دسته‌بندی‌های کاربردی بازار لباف برای ثبت سفارش عمده
            </p>
          </div>

          {selectedCategory !== 'همه محصولات' && (
            <button
              type="button"
              onClick={() => onSelectCategory('همه محصولات')}
              className="glass-subtle inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span>نمایش همه دسته‌بندی‌ها</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:gap-3.5 lg:grid-cols-5 lg:gap-4">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <CategoryCard
                key={cat.id}
                category={cat}
                productCount={count}
                isSelected={selectedCategory === cat.name}
                onSelect={onSelectCategory}
              />
            );
          })}
        </div>
      </div>
      <SectionDivider
        variant="angled-technical"
        className="absolute right-0 bottom-0 left-0"
      />
    </section>
  );
};
