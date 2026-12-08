import React, { useState } from 'react';
import {
  Menu,
  Moon,
  Search,
  Settings,
  ShoppingCart,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Product } from '../types';
import { formatPrice, toPersianDigits } from '../utils/formatPrice';
import { Logo } from './Logo';
import { SearchBar } from './SearchBar';

interface HeaderProps {
  products: Product[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectSearchProduct: (product: Product) => void;
  onScrollToSection: (sectionId: string) => void;
  onSelectFeaturedFilter: () => void;
  onOpenCart: () => void;
  onOpenInvoice: () => void;
  onOpenAdmin: () => void;
  onOpenAccount: () => void;
  cartTotalQty: number;
  cartTotalAmount: number;
}

export const Header: React.FC<HeaderProps> = ({
  products,
  searchQuery,
  onSearchChange,
  onSelectSearchProduct,
  onScrollToSection,
  onSelectFeaturedFilter,
  onOpenCart,
  onOpenInvoice,
  onOpenAdmin,
  onOpenAccount,
  cartTotalQty,
  cartTotalAmount,
}) => {
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const handleNavClick = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <header className="no-print glass-panel-strong sticky top-0 z-40 border-x-0 border-t-0 transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 lg:gap-4">
        {/* Right Zone (RTL Start): Official Logo + Navigation */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <a
            href="#hero-section"
            onClick={(e) => {
              e.preventDefault();
              onScrollToSection('hero-section');
            }}
            className="flex min-w-0 items-center whitespace-nowrap shrink-0 focus:outline-none"
          >
            <Logo size="sm" showWordmark />
          </a>

          <nav
            aria-label="منوی اصلی"
            className="hidden xl:flex items-center gap-4 text-[13px] font-medium text-[var(--text-secondary)]"
          >
            <button
              type="button"
              onClick={() => onScrollToSection('hero-section')}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[var(--text-primary)]"
            >
              خانه
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('products-section')}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[var(--text-primary)]"
            >
              محصولات
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('categories-section')}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[var(--text-primary)]"
            >
              دسته‌بندی‌ها
            </button>
            <button
              type="button"
              onClick={onSelectFeaturedFilter}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[var(--text-primary)]"
            >
              پرفروش‌ها
            </button>
            <button
              type="button"
              onClick={onOpenInvoice}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[var(--text-primary)]"
            >
              صدور فاکتور
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="whitespace-nowrap shrink-0 py-1 font-semibold text-[var(--primary)] transition-opacity hover:opacity-80"
            >
              مدیریت فروشگاه
            </button>
          </nav>
        </div>

        {/* Center Zone: Live Search Bar */}
        <div className="hidden md:block flex-1 max-w-xs lg:max-w-md">
          <SearchBar
            products={products}
            value={searchQuery}
            onChange={onSearchChange}
            onSelectProduct={onSelectSearchProduct}
            onSubmitSearch={() => onScrollToSection('products-section')}
          />
        </div>

        {/* Left Zone (RTL End): Theme Switch + Account + Cart Button + Admin/Mobile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Day / Night Mode Toggle (In Mobile Menu on < sm to keep mobile topbar uncluttered) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'تغییر به حالت روز' : 'تغییر به حالت شب'}
            title={isDark ? 'تغییر به حالت روز' : 'تغییر به حالت شب'}
            className="glass-subtle hidden sm:inline-flex h-10 items-center gap-1.5 rounded-xl px-2.5 lg:px-3 text-xs font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--primary)] whitespace-nowrap shrink-0"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span className="hidden lg:inline">حالت روز</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[var(--secondary)]" />
                <span className="hidden lg:inline">حالت شب</span>
              </>
            )}
          </button>

          {/* Customer Account Panel Button (حساب کاربری — in mobile drawer on < sm) */}
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label="حساب کاربری"
            title="پنل کاربری و دفترچه نشانی‌ها"
            className="glass-subtle hidden sm:inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 lg:px-3 text-xs font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--primary)] whitespace-nowrap shrink-0"
          >
            <UserCircle2 className="h-4 w-4 text-[var(--primary)]" />
            <span className="hidden lg:inline">حساب کاربری</span>
          </button>

          {/* Mobile Search Trigger */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            className="glass-subtle flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl text-[var(--text-primary)] transition-colors hover:border-[var(--primary)] md:hidden shrink-0"
            aria-label="جست‌وجوی محصولات"
          >
            {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          {/* Tablet Admin Trigger */}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="glass-subtle hidden md:inline-flex xl:hidden h-10 items-center gap-1.5 rounded-xl px-2.5 lg:px-3 text-xs font-medium text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-colors hover:border-[var(--primary)]"
            title="مدیریت فروشگاه"
          >
            <Settings className="h-4 w-4 text-[var(--primary)]" />
            <span className="hidden lg:inline">مدیریت</span>
          </button>

          {/* Shopping Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="سبد خرید"
            className="flex h-9 w-9 sm:h-10 sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--primary)] sm:px-3.5 lg:px-4 text-white shadow-lg shadow-[var(--primary)]/25 transition-all hover:opacity-95 whitespace-nowrap shrink-0"
          >
            <div className="relative flex items-center">
              <ShoppingCart className="h-4 w-4" />
              {cartTotalQty > 0 && (
                <span className="tabular-nums -top-2 -left-2 absolute flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--secondary)] px-1 text-[10px] font-bold text-white">
                  {toPersianDigits(cartTotalQty)}
                </span>
              )}
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className="font-bold">سبد خرید</span>
              {cartTotalQty > 0 && (
                <span className="hidden lg:inline tabular-nums border-r border-white/25 pr-2 font-bold">
                  {toPersianDigits(cartTotalQty)} قلم · {formatPrice(cartTotalAmount)}
                </span>
              )}
            </div>
          </button>

          {/* Mobile & Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="glass-subtle flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl text-[var(--text-primary)] transition-colors hover:border-[var(--primary)] xl:hidden shrink-0"
            aria-label="باز کردن منو"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Expandable Search */}
      {mobileSearchOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 md:hidden">
          <SearchBar
            products={products}
            value={searchQuery}
            onChange={onSearchChange}
            onSelectProduct={(p) => {
              setMobileSearchOpen(false);
              onSelectSearchProduct(p);
            }}
            onSubmitSearch={() => {
              setMobileSearchOpen(false);
              onScrollToSection('products-section');
            }}
          />
        </div>
      )}

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 xl:hidden">
          <nav className="grid grid-cols-2 gap-2 text-sm font-medium">
            <button
              type="button"
              onClick={() => handleNavClick(() => onScrollToSection('hero-section'))}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-right text-[var(--text-primary)]"
            >
              خانه
            </button>
            <button
              type="button"
              onClick={() => handleNavClick(() => onScrollToSection('products-section'))}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-right text-[var(--text-primary)]"
            >
              محصولات
            </button>
            <button
              type="button"
              onClick={() => handleNavClick(() => onScrollToSection('categories-section'))}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-right text-[var(--text-primary)]"
            >
              دسته‌بندی‌ها
            </button>
            <button
              type="button"
              onClick={() => handleNavClick(onSelectFeaturedFilter)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-right text-[var(--text-primary)]"
            >
              پرفروش‌ها
            </button>
            <button
              type="button"
              onClick={() => handleNavClick(onOpenAccount)}
              className="flex items-center gap-1.5 rounded-xl border border-[var(--primary)]/35 bg-[var(--surface)] px-3 py-2.5 text-right font-semibold text-[var(--text-primary)]"
            >
              <UserCircle2 className="h-4 w-4 text-[var(--primary)]" />
              <span>حساب کاربری</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick(onOpenInvoice)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-right text-[var(--text-primary)]"
            >
              صدور فاکتور
            </button>
            <button
              type="button"
              onClick={() => handleNavClick(onOpenAdmin)}
              className="col-span-2 rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 px-3 py-2.5 text-right font-semibold text-[var(--primary)]"
            >
              مدیریت فروشگاه
            </button>
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)]"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span>تغییر به حالت روز</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[var(--secondary)]" />
                <span>تغییر به حالت شب</span>
              </>
            )}
          </button>
        </div>
      )}
    </header>
  );
};

