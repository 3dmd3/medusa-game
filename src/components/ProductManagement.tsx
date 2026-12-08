import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { Category, Product, ProductSpec } from '../types';
import {
  formatNumber,
  formatPrice,
  normalizePersianText,
  parseNumericInput,
  toPersianDigits,
} from '../utils/formatPrice';
import { ConfirmDialog } from './ConfirmDialog';
import { ProductImage } from './ProductImage';

interface ProductManagementProps {
  products: Product[];
  categories: Category[];
  onSaveProduct: (product: Product, isNew: boolean) => void;
  onDeleteProduct: (productId: number) => void;
}

interface ProductFormState {
  id: number;
  code: string;
  name: string;
  englishName: string;
  category: string;
  purchasePrice: number;
  price: number;
  stock: number;
  minOrderQty: number;
  featured: boolean;
  image: string;
  description: string;
  specifications: ProductSpec[];
}

function createBlankForm(categories: Category[], nextId: number): ProductFormState {
  return {
    id: nextId,
    code: `MG-NEW-${String(nextId).padStart(3, '0')}`,
    name: '',
    englishName: '',
    category: categories[0]?.name || 'لوازم جانبی کامپیوتر',
    purchasePrice: 0,
    price: 0,
    stock: 10,
    minOrderQty: 1,
    featured: false,
    image: '',
    description: '',
    specifications: [{ label: 'نوع اتصال', value: '' }],
  };
}

export const ProductManagement: React.FC<ProductManagementProps> = ({
  products,
  categories,
  onSaveProduct,
  onDeleteProduct,
}) => {
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const nextProductId = useMemo(
    () => (products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1),
    [products]
  );

  const [form, setForm] = useState<ProductFormState>(() =>
    createBlankForm(categories, nextProductId)
  );

  const filteredProducts = useMemo(() => {
    const q = normalizePersianText(search);
    if (!q) return products;
    return products.filter((p) =>
      normalizePersianText(`${p.name} ${p.englishName} ${p.code} ${p.category}`).includes(q)
    );
  }, [products, search]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(createBlankForm(categories, nextProductId));
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingId(product.id);
    setForm({
      id: product.id,
      code: product.code,
      name: product.name,
      englishName: product.englishName,
      category: product.category,
      purchasePrice: product.purchasePrice ?? 0,
      price: product.price,
      stock: product.stock,
      minOrderQty: product.minOrderQty || 1,
      featured: product.featured,
      image: product.image,
      description: product.description,
      specifications:
        product.specifications && product.specifications.length > 0
          ? product.specifications.map((s) => ({ ...s }))
          : [{ label: '', value: '' }],
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSpecChange = (idx: number, field: 'label' | 'value', val: string) => {
    setForm((prev) => {
      const nextSpecs = [...prev.specifications];
      nextSpecs[idx] = { ...nextSpecs[idx], [field]: val };
      return { ...prev, specifications: nextSpecs };
    });
  };

  const addSpecRow = () => {
    setForm((prev) => ({
      ...prev,
      specifications: [...prev.specifications, { label: '', value: '' }],
    }));
  };

  const removeSpecRow = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedCode = form.code.trim();

    if (!trimmedName) {
      setFormError('وارد کردن نام فارسی محصول الزامی است.');
      return;
    }
    if (!trimmedCode) {
      setFormError('وارد کردن کد کالا الزامی است.');
      return;
    }
    const duplicateCode = products.some(
      (p) => p.code.toLowerCase() === trimmedCode.toLowerCase() && p.id !== editingId
    );
    if (duplicateCode) {
      setFormError('کد کالا تکراری است. لطفاً یک کد یکتا وارد کنید.');
      return;
    }
    if (form.price <= 0) {
      setFormError('قیمت عمده فروش باید بیشتر از صفر باشد.');
      return;
    }

    const cleanSpecs = form.specifications.filter(
      (s) => s.label.trim() !== '' && s.value.trim() !== ''
    );

    const payload: Product = {
      id: editingId ?? nextProductId,
      code: trimmedCode,
      name: trimmedName,
      englishName: form.englishName.trim(),
      category: form.category || categories[0]?.name || 'لوازم جانبی کامپیوتر',
      purchasePrice: Math.max(0, Math.round(form.purchasePrice)),
      price: Math.max(0, Math.round(form.price)),
      stock: Math.max(0, Math.floor(form.stock)),
      stockStatus: form.stock > 0 ? 'موجود' : 'ناموجود',
      minOrderQty: Math.max(1, Math.floor(form.minOrderQty)),
      featured: form.featured,
      image: form.image.trim(),
      description: form.description.trim() || 'محصول عمده فروشگاه مدوسا گیم',
      specifications: cleanSpecs,
    };

    onSaveProduct(payload, editingId === null);
    setFormOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جست‌وجو بر اساس نام، کد کالا یا دسته‌بندی..."
            className="glass-subtle h-10 w-full rounded-xl pr-9 pl-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--primary)] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-white transition-opacity hover:opacity-95 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>افزودن محصول</span>
        </button>
      </div>

      {/* Add / Edit Product Form */}
      {formOpen && (
        <div className="glass-panel rounded-2xl border-[var(--primary)]/40 p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
            <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
              {editingId !== null ? 'ویرایش محصول' : 'افزودن محصول جدید'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {formError && (
            <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-[var(--color-danger)]">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  نام محصول (فارسی) *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  نام مدل (انگلیسی)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.englishName}
                  onChange={(e) => setForm({ ...form, englishName: e.target.value })}
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-left text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  کد کالا *
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-left font-mono text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  دسته‌بندی *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  قیمت خرید (تومان)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.purchasePrice > 0 ? formatNumber(form.purchasePrice) : ''}
                  onChange={(e) =>
                    setForm({ ...form, purchasePrice: parseNumericInput(e.target.value) })
                  }
                  className="tabular-nums h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  قیمت عمده فروش (تومان) *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.price > 0 ? formatNumber(form.price) : ''}
                  onChange={(e) => setForm({ ...form, price: parseNumericInput(e.target.value) })}
                  className="tabular-nums h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--primary)] focus:border-[var(--primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  موجودی انبار (عدد)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={toPersianDigits(form.stock)}
                  onChange={(e) => setForm({ ...form, stock: parseNumericInput(e.target.value) })}
                  className="tabular-nums h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  آدرس تصویر محصول (URL)
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    type="text"
                    dir="ltr"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="h-10 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-left text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                  />
                  <ProductImage
                    src={form.image}
                    alt={form.name || 'پیش‌نمایش'}
                    category={form.category}
                    className="h-10 w-10 shrink-0 rounded-lg border border-[var(--border)]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                توضیحات محصول
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            {/* Technical Specifications Editor */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  مشخصات فنی کالا
                </label>
                <button
                  type="button"
                  onClick={addSpecRow}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--primary)] hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  <span>افزودن ویژگی</span>
                </button>
              </div>
              <div className="space-y-2">
                {form.specifications.map((spec, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={spec.label}
                      onChange={(e) => handleSpecChange(idx, 'label', e.target.value)}
                      placeholder="عنوان ویژگی (مثلاً: اتصال)"
                      className="h-9 w-1/3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={spec.value}
                      onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                      placeholder="مقدار (مثلاً: بلوتوث ۵.۱)"
                      className="h-9 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeSpecRow(idx)}
                      className="rounded-lg p-2 text-[var(--text-secondary)] hover:text-[var(--color-danger)]"
                      aria-label="حذف ویژگی"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-primary)]">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="h-4 w-4 accent-[var(--primary)]"
                />
                <span>نمایش در ۸ محصول منتخب صفحه اول</span>
              </label>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  {editingId !== null ? 'ذخیره تغییرات' : 'ثبت محصول'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Inventory Table */}
      <div className="glass-panel overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[760px] border-collapse text-right text-xs">
          <thead>
            <tr className="border-b border-[var(--border)]/70 bg-[var(--surface-muted)]/65 text-[var(--text-secondary)]">
              <th className="px-4 py-3 font-semibold">محصول</th>
              <th className="px-3 py-3 font-semibold">کد کالا</th>
              <th className="px-3 py-3 font-semibold">دسته‌بندی</th>
              <th className="px-3 py-3 font-semibold">قیمت خرید</th>
              <th className="px-3 py-3 font-semibold">قیمت عمده</th>
              <th className="px-3 py-3 font-semibold">موجودی</th>
              <th className="px-3 py-3 font-semibold text-center">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filteredProducts.map((product) => {
              const available = product.stock > 0 && product.stockStatus === 'موجود';
              return (
                <tr key={product.id} className="hover:bg-[var(--surface)]/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        category={product.category}
                        className="h-10 w-10 shrink-0 rounded-lg border border-[var(--border)]"
                      />
                      <span className="font-semibold text-[var(--text-primary)] line-clamp-1">
                        {product.name}
                      </span>
                    </div>
                  </td>
                  <td dir="ltr" className="px-3 py-3 text-right font-mono text-[11px] text-[var(--primary)]">
                    {product.code}
                  </td>
                  <td className="px-3 py-3 text-[var(--text-secondary)]">{product.category}</td>
                  <td className="tabular-nums px-3 py-3 text-[var(--text-secondary)]">
                    {product.purchasePrice ? formatPrice(product.purchasePrice) : '—'}
                  </td>
                  <td className="tabular-nums px-3 py-3 font-bold text-[var(--text-primary)]">
                    {formatPrice(product.price)}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        available ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'
                      }`}
                    >
                      {available ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      <span className="tabular-nums">
                        {available ? `${toPersianDigits(product.stock)} عدد` : 'ناموجود'}
                      </span>
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditForm(product)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                        title="ویرایش محصول"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>ویرایش</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(product)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-red-500/40 hover:text-[var(--color-danger)]"
                        title="حذف محصول"
                        aria-label={`حذف ${product.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف محصول"
        message={
          deleteTarget
            ? `آیا از حذف محصول «${deleteTarget.name}» با کد ${deleteTarget.code} اطمینان دارید؟`
            : ''
        }
        confirmLabel="حذف محصول"
        cancelLabel="انصراف"
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) onDeleteProduct(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
