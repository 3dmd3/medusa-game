import React, { useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  DatabaseBackup,
  Download,
  Edit3,
  FileText,
  FolderKanban,
  Layers,
  Package,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import {
  BackupData,
  Category,
  Product,
  SavedInvoice,
  StoreSettings,
} from '../types';
import { formatFullAddress, hasNonEmptyRecipient } from '../utils/addressValidation';
import {
  formatPrice,
  normalizePersianText,
  toPersianDigits,
} from '../utils/formatPrice';
import { validateBackupPayload } from '../utils/storage';
import { ConfirmDialog } from './ConfirmDialog';
import { Logo } from './Logo';
import { ProductManagement } from './ProductManagement';

interface DashboardProps {
  open: boolean;
  products: Product[];
  categories: Category[];
  savedInvoices: SavedInvoice[];
  settings: StoreSettings;
  onClose: () => void;
  onSaveProduct: (product: Product, isNew: boolean) => void;
  onDeleteProduct: (productId: number) => void;
  onAddCategory: (name: string) => void;
  onRenameCategory: (id: string, newName: string) => void;
  onDeleteCategory: (id: string, reassignToCategory?: string) => void;
  onLoadInvoiceForEdit: (invoice: SavedInvoice) => void;
  onReprintInvoice: (invoice: SavedInvoice) => void;
  onDeleteSavedInvoice: (invoiceId: string) => void;
  onUpdateSettings: (settings: StoreSettings) => void;
  onExportBackup: () => void;
  onRestoreBackup: (data: BackupData) => void;
  onNotifyError: (msg: string) => void;
}

type AdminTab = 'overview' | 'products' | 'categories' | 'invoices' | 'backup';

export const Dashboard: React.FC<DashboardProps> = ({
  open,
  products,
  categories,
  savedInvoices,
  settings,
  onClose,
  onSaveProduct,
  onDeleteProduct,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onLoadInvoiceForEdit,
  onReprintInvoice,
  onDeleteSavedInvoice,
  onUpdateSettings,
  onExportBackup,
  onRestoreBackup,
  onNotifyError,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [viewingInvoice, setViewingInvoice] = useState<SavedInvoice | null>(null);
  const [deleteInvoiceTarget, setDeleteInvoiceTarget] = useState<SavedInvoice | null>(null);

  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');
  const [deleteCatTarget, setDeleteCatTarget] = useState<Category | null>(null);
  const [reassignTarget, setReassignTarget] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingRestore, setPendingRestore] = useState<BackupData | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);

  const stats = useMemo(() => {
    const availableCount = products.filter(
      (p) => p.stock > 0 && p.stockStatus === 'موجود'
    ).length;
    const outOfStockCount = products.length - availableCount;
    const totalSales = savedInvoices.reduce(
      (sum, inv) => sum + (inv.totals?.finalTotal ?? 0),
      0
    );
    return {
      totalProducts: products.length,
      availableCount,
      outOfStockCount,
      savedCount: savedInvoices.length,
      totalSales,
    };
  }, [products, savedInvoices]);

  const filteredInvoices = useMemo(() => {
    const q = normalizePersianText(invoiceSearch);
    if (!q) return savedInvoices;
    return savedInvoices.filter((inv) =>
      normalizePersianText(
        `${inv.invoiceNumber} ${inv.customer.customerName} ${inv.customer.storeName} ${
          inv.recipient?.firstName ?? ''
        } ${inv.recipient?.lastName ?? ''} ${inv.recipient?.city ?? ''} ${
          inv.shipping?.trackingNumber ?? ''
        }`
      ).includes(q)
    );
  }, [savedInvoices, invoiceSearch]);

  if (!open) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validation = validateBackupPayload(parsed);
        if (!validation.valid || !validation.data) {
          onNotifyError(validation.error || 'فایل پشتیبان معتبر نیست.');
          return;
        }
        setPendingRestore(validation.data);
      } catch {
        onNotifyError('خطا در خواندن فایل JSON. لطفاً یک فایل پشتیبان معتبر انتخاب کنید.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRequestDeleteCategory = (cat: Category) => {
    const fallback = categories.find((c) => c.id !== cat.id)?.name || '';
    setReassignTarget(fallback);
    setDeleteCatTarget(cat);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dashboard-title"
    >
      <div className="glass-panel-strong flex h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl shadow-2xl">
        {/* Top Header with Official Logo */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)]/70 bg-[var(--surface-muted)]/60 px-5 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <Logo size="sm" showWordmark={false} />
            <div>
              <h2
                id="admin-dashboard-title"
                className="text-base font-extrabold text-[var(--text-primary)]"
              >
                مدیریت فروشگاه | MEDUSA GAME
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                داشبورد فروش، مدیریت کالاها، دسته‌بندی‌ها، فاکتورهای ثبت‌شده و پشتیبان‌گیری
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="glass-subtle inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
          >
            <span>بستن پنل</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-[var(--border)]/70 bg-[var(--surface-muted)]/45 px-5 py-2.5">
          {[
            { id: 'overview', label: 'داشبورد فروش', Icon: BarChart3 },
            { id: 'products', label: 'مدیریت محصولات', Icon: Package },
            { id: 'categories', label: 'دسته‌بندی‌ها', Icon: Layers },
            { id: 'invoices', label: 'فاکتورهای ثبت‌شده', Icon: FileText },
            { id: 'backup', label: 'پشتیبان‌گیری و تنظیمات', Icon: DatabaseBackup },
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id as AdminTab);
                  if (id === 'backup') setSettingsDraft(settings);
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* 1. Overview / Sales Dashboard */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs text-[var(--text-secondary)]">تعداد کل محصولات</p>
                  <p className="tabular-nums mt-2 text-2xl font-black text-[var(--text-primary)]">
                    {toPersianDigits(stats.totalProducts)}
                  </p>
                </div>

                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs text-[var(--text-secondary)]">محصولات موجود</p>
                  <p className="tabular-nums mt-2 flex items-center gap-1.5 text-2xl font-black text-[var(--color-success)]">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>{toPersianDigits(stats.availableCount)}</span>
                  </p>
                </div>

                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs text-[var(--text-secondary)]">محصولات ناموجود</p>
                  <p className="tabular-nums mt-2 flex items-center gap-1.5 text-2xl font-black text-[var(--color-danger)]">
                    <XCircle className="h-5 w-5" />
                    <span>{toPersianDigits(stats.outOfStockCount)}</span>
                  </p>
                </div>

                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs text-[var(--text-secondary)]">تعداد فاکتورهای ثبت‌شده</p>
                  <p className="tabular-nums mt-2 text-2xl font-black text-[var(--secondary)]">
                    {toPersianDigits(stats.savedCount)}
                  </p>
                </div>

                <div className="glass-panel col-span-2 rounded-2xl border-[var(--primary)]/40 p-4 sm:col-span-1">
                  <p className="text-xs text-[var(--text-secondary)]">مجموع فروش ثبت‌شده</p>
                  <p className="tabular-nums mt-2 text-lg font-black text-[var(--primary)]">
                    {formatPrice(stats.totalSales)}
                  </p>
                </div>
              </div>

              {/* Recent Saved Invoices */}
              <div className="glass-panel rounded-2xl p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    آخرین فاکتورهای ثبت‌شده
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('invoices')}
                    className="text-xs font-semibold text-[var(--primary)] hover:underline"
                  >
                    مدیریت همه فاکتورها
                  </button>
                </div>

                {savedInvoices.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] border-collapse text-right text-xs">
                      <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                          <th className="py-2.5 font-semibold">شماره فاکتور</th>
                          <th className="py-2.5 font-semibold">خریدار / فروشگاه</th>
                          <th className="py-2.5 font-semibold">تاریخ</th>
                          <th className="py-2.5 font-semibold">تعداد اقلام</th>
                          <th className="py-2.5 font-semibold">مبلغ کل</th>
                          <th className="py-2.5 font-semibold text-center">عملیات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)]">
                        {savedInvoices.slice(0, 6).map((inv) => (
                          <tr key={inv.id} className="hover:bg-[var(--surface)]">
                            <td dir="ltr" className="py-2.5 text-right font-mono text-[var(--primary)]">
                              {inv.invoiceNumber}
                            </td>
                            <td className="py-2.5 text-[var(--text-primary)]">
                              {inv.customer.customerName || inv.customer.storeName || 'مشتری حضوری'}
                            </td>
                            <td className="tabular-nums py-2.5 text-[var(--text-secondary)]">
                              {inv.jalaliDate}
                            </td>
                            <td className="tabular-nums py-2.5 text-[var(--text-primary)]">
                              {toPersianDigits(inv.totals.totalQuantity)} قلم
                            </td>
                            <td className="tabular-nums py-2.5 font-bold text-[var(--color-success)]">
                              {formatPrice(inv.totals.finalTotal)}
                            </td>
                            <td className="py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => onReprintInvoice(inv)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--text-primary)] hover:border-[var(--primary)]"
                              >
                                <Printer className="h-3.5 w-3.5" />
                                <span>چاپ</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="py-8 text-center text-xs text-[var(--text-secondary)]">
                    هنوز فاکتوری ذخیره نشده است. پس از ثبت اولین پیش‌فاکتور، آمار فروش در اینجا نمایش داده می‌شود.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 2. Product Management */}
          {activeTab === 'products' && (
            <ProductManagement
              products={products}
              categories={categories}
              onSaveProduct={onSaveProduct}
              onDeleteProduct={onDeleteProduct}
            />
          )}

          {/* 3. Category Management */}
          {activeTab === 'categories' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = newCategoryName.trim();
                  if (!trimmed) return;
                  onAddCategory(trimmed);
                  setNewCategoryName('');
                }}
                className="glass-panel flex flex-wrap items-center gap-2.5 rounded-2xl p-4"
              >
                <FolderKanban className="h-5 w-5 text-[var(--primary)]" />
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="نام دسته‌بندی جدید..."
                  className="h-10 flex-1 min-w-[200px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-white hover:opacity-95"
                >
                  <Plus className="h-4 w-4" />
                  <span>افزودن دسته‌بندی</span>
                </button>
              </form>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {categories.map((cat) => {
                  const count = products.filter((p) => p.category === cat.name).length;
                  const isEditing = editingCatId === cat.id;

                  return (
                    <div
                      key={cat.id}
                      className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-3.5"
                    >
                      {isEditing ? (
                        <div className="flex flex-1 items-center gap-2">
                          <input
                            type="text"
                            value={editingCatName}
                            onChange={(e) => setEditingCatName(e.target.value)}
                            className="h-9 flex-1 rounded-lg border border-[var(--primary)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editingCatName.trim()) {
                                onRenameCategory(cat.id, editingCatName.trim());
                              }
                              setEditingCatId(null);
                            }}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            ثبت
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCatId(null)}
                            className="rounded-lg bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)]"
                          >
                            لغو
                          </button>
                        </div>
                      ) : (
                        <>
                          <div>
                            <p className="text-sm font-bold text-[var(--text-primary)]">{cat.name}</p>
                            <p className="tabular-nums mt-0.5 text-xs text-[var(--text-secondary)]">
                              {toPersianDigits(count)} کالا
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCatId(cat.id);
                                setEditingCatName(cat.name);
                              }}
                              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                              title="ویرایش نام دسته‌بندی"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={categories.length <= 1}
                              onClick={() => handleRequestDeleteCategory(cat)}
                              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text-secondary)] hover:border-red-500/40 hover:text-[var(--color-danger)] disabled:opacity-30"
                              title="حذف دسته‌بندی"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Saved Invoices Management */}
          {activeTab === 'invoices' && (
            <div className="space-y-4">
              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  value={invoiceSearch}
                  onChange={(e) => setInvoiceSearch(e.target.value)}
                  placeholder="جست‌وجو با شماره فاکتور، نام خریدار یا فروشگاه..."
                  className="glass-subtle h-10 w-full rounded-xl pr-9 pl-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                />
              </div>

              {filteredInvoices.length > 0 ? (
                <div className="glass-panel overflow-x-auto rounded-2xl">
                  <table className="w-full min-w-[820px] border-collapse text-right text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border)]/70 bg-[var(--surface-muted)]/65 text-[var(--text-secondary)]">
                        <th className="px-4 py-3 font-semibold">شماره فاکتور</th>
                        <th className="px-3 py-3 font-semibold">خریدار</th>
                        <th className="px-3 py-3 font-semibold">نام فروشگاه</th>
                        <th className="px-3 py-3 font-semibold">تاریخ</th>
                        <th className="px-3 py-3 font-semibold">ارسال و وضعیت</th>
                        <th className="px-3 py-3 font-semibold">اقلام</th>
                        <th className="px-3 py-3 font-semibold">مبلغ قابل پرداخت</th>
                        <th className="px-3 py-3 font-semibold text-center">عملیات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {filteredInvoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-[var(--surface)]">
                          <td dir="ltr" className="px-4 py-3 text-right font-mono text-[var(--primary)]">
                            {inv.invoiceNumber}
                          </td>
                          <td className="px-3 py-3 font-semibold text-[var(--text-primary)]">
                            {inv.customer.customerName || '—'}
                          </td>
                          <td className="px-3 py-3 text-[var(--text-secondary)]">
                            {inv.customer.storeName || '—'}
                          </td>
                          <td className="tabular-nums px-3 py-3 text-[var(--text-secondary)]">
                            {inv.jalaliDate}
                          </td>
                          <td className="px-3 py-3 text-[11px] text-[var(--text-secondary)]">
                            {inv.shipping?.method || inv.recipient?.city ? (
                              <div>
                                <span className="font-semibold text-[var(--text-primary)]">
                                  {inv.shipping?.method || 'ارسال'}
                                  {inv.recipient?.city ? ` (${inv.recipient.city})` : ''}
                                </span>
                                {inv.shipping?.status && (
                                  <span className="mt-0.5 block text-[10px] text-[var(--primary)]">
                                    {inv.shipping.status}
                                  </span>
                                )}
                              </div>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="tabular-nums px-3 py-3 text-[var(--text-primary)]">
                            {toPersianDigits(inv.totals.totalQuantity)} قلم
                          </td>
                          <td className="tabular-nums px-3 py-3 font-bold text-[var(--color-success)]">
                            {formatPrice(inv.totals.finalTotal)}
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewingInvoice(inv)}
                                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] text-[var(--text-primary)] hover:border-[var(--primary)]"
                              >
                                مشاهده
                              </button>
                              <button
                                type="button"
                                onClick={() => onLoadInvoiceForEdit(inv)}
                                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] text-[var(--primary)] hover:border-[var(--primary)]"
                              >
                                ویرایش
                              </button>
                              <button
                                type="button"
                                onClick={() => onReprintInvoice(inv)}
                                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--text-primary)] hover:border-[var(--primary)]"
                                title="چاپ مجدد"
                              >
                                <Printer className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteInvoiceTarget(inv)}
                                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--text-secondary)] hover:border-red-500/40 hover:text-[var(--color-danger)]"
                                title="حذف فاکتور"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="glass-panel rounded-2xl py-12 text-center text-xs text-[var(--text-secondary)]">
                  فاکتوری مطابق جست‌وجوی شما یافت نشد.
                </div>
              )}

              {viewingInvoice && (
                <div className="glass-panel rounded-2xl border-[var(--primary)]/40 p-4 space-y-3.5">
                  <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
                    <div>
                      <p className="text-sm font-bold text-[var(--text-primary)]">
                        جزئیات فاکتور {viewingInvoice.invoiceNumber}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        خریدار: {viewingInvoice.customer.customerName || '—'} · فروشگاه:{' '}
                        {viewingInvoice.customer.storeName || '—'} · تماس:{' '}
                        {viewingInvoice.customer.phoneNumber || '—'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setViewingInvoice(null)}
                      className="rounded-lg p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Snapshot of Sender / Recipient / Shipping */}
                  {(hasNonEmptyRecipient(viewingInvoice.recipient) ||
                    viewingInvoice.shipping?.method ||
                    viewingInvoice.shipping?.trackingNumber) && (
                    <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3 text-xs md:grid-cols-2">
                      <div className="space-y-1">
                        <p className="font-bold text-[var(--text-primary)]">مشخصات گیرنده:</p>
                        <p className="text-[var(--text-secondary)]">
                          {[viewingInvoice.recipient?.firstName, viewingInvoice.recipient?.lastName]
                            .filter(Boolean)
                            .join(' ') || '—'}{' '}
                          {viewingInvoice.recipient?.phone
                            ? `(${toPersianDigits(viewingInvoice.recipient.phone)})`
                            : ''}
                        </p>
                        <p className="leading-relaxed text-[var(--text-secondary)]">
                          {formatFullAddress(viewingInvoice.recipient) || '—'}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-[var(--text-primary)]">جزئیات حمل‌ونقل:</p>
                        <p className="text-[var(--text-secondary)]">
                          روش: {viewingInvoice.shipping?.method || '—'} · شرکت:{' '}
                          {viewingInvoice.shipping?.carrier || '—'}
                        </p>
                        <p className="text-[var(--text-secondary)]">
                          وضعیت: {viewingInvoice.shipping?.status || '—'} · کد رهگیری:{' '}
                          <span dir="ltr" className="font-mono">
                            {viewingInvoice.shipping?.trackingNumber || '—'}
                          </span>
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5 text-xs">
                    {viewingInvoice.items.map((it, i) => (
                      <div
                        key={it.productId}
                        className="flex items-center justify-between border-b border-[var(--border)] py-1.5"
                      >
                        <span className="text-[var(--text-primary)]">
                          {toPersianDigits(i + 1)}. {it.name} ({toPersianDigits(it.quantity)} عدد)
                        </span>
                        <span className="tabular-nums font-bold text-[var(--primary)]">
                          {formatPrice(it.quantity * it.unitPrice)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[var(--text-secondary)]">مبلغ قابل پرداخت:</span>
                    <span className="tabular-nums text-sm text-[var(--color-success)]">
                      {formatPrice(viewingInvoice.totals.finalTotal)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. Backup & Settings */}
          {activeTab === 'backup' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                  تنظیمات فروشگاه و چاپ
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                      عنوان فروشگاه
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.storeTitle}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, storeTitle: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                      شماره‌های تماس چاپ‌شده در فاکتور
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.phone}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, phone: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                      نشانی فروشگاه (چاپ در سربرگ فاکتور)
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.address}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, address: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                    />
                  </div>
                  <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-[var(--text-primary)]">
                    <input
                      type="checkbox"
                      checked={settingsDraft.enforceStockLimit}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          enforceStockLimit: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    <span>کنترل سقف موجودی انبار هنگام ثبت تعداد در سبد خرید و فاکتور</span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => onUpdateSettings(settingsDraft)}
                  className="rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-bold text-white hover:opacity-95"
                >
                  ذخیره تنظیمات فروشگاه
                </button>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                  پشتیبان‌گیری و بازیابی اطلاعات (JSON)
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  تمامی کالاها، قیمت‌ها، دسته‌بندی‌ها، سبد خرید، فاکتورهای ثبت‌شده، پروفایل مشتری، دفترچه نشانی‌ها و تنظیمات فرستنده به صورت محلی در مرورگر ذخیره می‌شوند. برای انتقال بین دستگاه‌ها یا نگهداری امن، فایل پشتیبان JSON دریافت کنید.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onExportBackup}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500"
                  >
                    <Download className="h-4 w-4" />
                    <span>دریافت نسخه پشتیبان JSON</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileSelect}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--secondary)]"
                  >
                    <Upload className="h-4 w-4 text-[var(--secondary)]" />
                    <span>بازیابی از فایل پشتیبان</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Category Deletion Dialog */}
      {deleteCatTarget && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-panel-strong w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              حذف دسته‌بندی «{deleteCatTarget.name}»
            </h3>
            {(() => {
              const attachedCount = products.filter(
                (p) => p.category === deleteCatTarget.name
              ).length;
              return (
                <>
                  <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {attachedCount > 0
                      ? `این دسته‌بندی دارای ${toPersianDigits(attachedCount)} محصول است. قبل از حذف، دسته‌بندی مقصد برای انتقال این محصولات را انتخاب کنید:`
                      : 'آیا از حذف این دسته‌بندی اطمینان دارید؟'}
                  </p>
                  {attachedCount > 0 && (
                    <select
                      value={reassignTarget}
                      onChange={(e) => setReassignTarget(e.target.value)}
                      className="mt-3 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-xs text-[var(--text-primary)]"
                    >
                      {categories
                        .filter((c) => c.id !== deleteCatTarget.id)
                        .map((c) => (
                          <option key={c.id} value={c.name}>
                            انتقال به: {c.name}
                          </option>
                        ))}
                    </select>
                  )}
                </>
              );
            })()}
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteCatTarget(null)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-xs font-medium text-[var(--text-primary)]"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteCategory(deleteCatTarget.id, reassignTarget);
                  setDeleteCatTarget(null);
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white"
              >
                تایید و حذف
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Saved Invoice Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteInvoiceTarget)}
        title="حذف فاکتور ثبت‌شده"
        message={
          deleteInvoiceTarget
            ? `آیا از حذف فاکتور شماره ${deleteInvoiceTarget.invoiceNumber} از تاریخچه فروش اطمینان دارید؟`
            : ''
        }
        confirmLabel="حذف فاکتور"
        cancelLabel="انصراف"
        variant="danger"
        onConfirm={() => {
          if (deleteInvoiceTarget) onDeleteSavedInvoice(deleteInvoiceTarget.id);
          setDeleteInvoiceTarget(null);
        }}
        onCancel={() => setDeleteInvoiceTarget(null)}
      />

      {/* Restore Backup Confirmation */}
      <ConfirmDialog
        open={Boolean(pendingRestore)}
        title="بازیابی اطلاعات پشتیبان"
        message="با تایید بازیابی، تمامی محصولات، دسته‌بندی‌ها و فاکتورهای فعلی با اطلاعات فایل پشتیبان جایگزین می‌شوند. آیا ادامه می‌دهید؟"
        confirmLabel="بله، بازیابی شود"
        cancelLabel="انصراف"
        variant="primary"
        onConfirm={() => {
          if (pendingRestore) onRestoreBackup(pendingRestore);
          setPendingRestore(null);
        }}
        onCancel={() => setPendingRestore(null)}
      />
    </div>
  );
};
