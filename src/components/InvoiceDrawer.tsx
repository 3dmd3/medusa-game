import React, { useState } from 'react';
import {
  FilePlus2,
  Printer,
  Save,
  Trash2,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CustomerProfile,
  DiscountType,
  InvoiceCustomer,
  InvoiceState,
  InvoiceTotals,
  Product,
  RecipientInfo,
  SavedAddress,
  SenderInfo,
  ShippingDetails,
} from '../types';
import { hasNonEmptyRecipient } from '../utils/addressValidation';
import { createEmptyRecipient, createEmptyShipping, DEFAULT_SENDER_SETTINGS } from '../utils/storage';
import { ConfirmDialog } from './ConfirmDialog';
import { InvoiceShippingSection } from './InvoiceShippingSection';
import { InvoiceSummary } from './InvoiceSummary';
import { InvoiceTable } from './InvoiceTable';
import { Logo } from './Logo';

interface InvoiceDrawerProps {
  open: boolean;
  invoice: InvoiceState;
  totals: InvoiceTotals;
  products: Product[];
  enforceStockLimit: boolean;
  cartCount: number;
  customerProfile: CustomerProfile;
  savedAddresses: SavedAddress[];
  onImportFromCart: () => void;
  onClose: () => void;
  onUpdateCustomer: (patch: Partial<InvoiceCustomer>) => void;
  onUpdateSender: (sender: SenderInfo) => void;
  onSaveDefaultSender: (sender: SenderInfo) => void;
  onUpdateRecipient: (recipient: RecipientInfo) => void;
  onUpdateShipping: (patch: Partial<ShippingDetails>) => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onChangeDiscountType: (type: DiscountType) => void;
  onChangeDiscountValue: (value: number) => void;
  onChangeShippingCost: (cost: number) => void;
  onSaveInvoice: () => void;
  onPrintInvoice: () => void;
  onClearInvoice: () => void;
  onNewInvoice: () => void;
  onOpenAccountPanel: () => void;
  onNotifyInfo: (title: string, description?: string) => void;
  onNotifyError: (title: string, description?: string) => void;
}

export const InvoiceDrawer: React.FC<InvoiceDrawerProps> = ({
  open,
  invoice,
  totals,
  products,
  enforceStockLimit,
  cartCount,
  customerProfile,
  savedAddresses,
  onImportFromCart,
  onClose,
  onUpdateCustomer,
  onUpdateSender,
  onSaveDefaultSender,
  onUpdateRecipient,
  onUpdateShipping,
  onUpdateQuantity,
  onRemoveItem,
  onChangeDiscountType,
  onChangeDiscountValue,
  onChangeShippingCost,
  onSaveInvoice,
  onPrintInvoice,
  onClearInvoice,
  onNewInvoice,
  onOpenAccountPanel,
  onNotifyInfo,
  onNotifyError,
}) => {
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmProfileCustomerOpen, setConfirmProfileCustomerOpen] = useState(false);

  if (!open) return null;

  const firstNameValue =
    invoice.customer.firstName ??
    (invoice.customer.lastName ? '' : invoice.customer.customerName);
  const lastNameValue = invoice.customer.lastName ?? '';

  const hasCustomerProfile = Boolean(
    customerProfile.firstName.trim() ||
      customerProfile.lastName.trim() ||
      customerProfile.phone.trim()
  );

  const hasExistingCustomerEntries = Boolean(
    firstNameValue.trim() ||
      lastNameValue.trim() ||
      invoice.customer.phoneNumber.trim()
  );

  const applyProfileToCustomer = () => {
    const first = customerProfile.firstName.trim();
    const last = customerProfile.lastName.trim();
    const fullName = [first, last].filter(Boolean).join(' ').trim();
    onUpdateCustomer({
      firstName: first,
      lastName: last,
      customerName: fullName,
      phoneNumber: customerProfile.phone.trim(),
    });
    onNotifyInfo('اطلاعات خریدار از پروفایل کاربری پر شد');
  };

  const handleUseProfileForCustomer = () => {
    if (!hasCustomerProfile) {
      onNotifyInfo(
        'اطلاعات پروفایل ثبت نشده است',
        'ابتدا نام و شماره موبایل خود را در پنل کاربری ذخیره کنید.'
      );
      onOpenAccountPanel();
      return;
    }

    if (hasExistingCustomerEntries) {
      setConfirmProfileCustomerOpen(true);
      return;
    }

    applyProfileToCustomer();
  };

  const handleNameChange = (nextFirst: string, nextLast: string) => {
    const fullName = [nextFirst.trim(), nextLast.trim()].filter(Boolean).join(' ').trim();
    onUpdateCustomer({
      firstName: nextFirst,
      lastName: nextLast,
      customerName: fullName,
    });
  };

  const resolvedSender: SenderInfo = invoice.sender ?? DEFAULT_SENDER_SETTINGS;
  const resolvedRecipient: RecipientInfo = invoice.recipient ?? createEmptyRecipient();
  const resolvedShipping: ShippingDetails = invoice.shipping ?? createEmptyShipping();

  return (
    <>
      <div
        className="no-print fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="invoice-drawer-title"
        onClick={onClose}
      >
        <div
          className="glass-panel-strong flex h-full w-full flex-col border-y-0 border-l-0 shadow-2xl md:max-w-5xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Sticky Drawer Header with Official Logo */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)]/70 bg-[var(--surface-muted)]/60 px-4 py-3.5 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <Logo size="sm" showWordmark={false} />
              <div>
                <h2
                  id="invoice-drawer-title"
                  className="text-sm font-extrabold text-[var(--text-primary)] sm:text-base"
                >
                  پیش‌فاکتور فروش | MEDUSA GAME
                </h2>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                  <span>شماره:</span>
                  <span dir="ltr" className="font-mono font-semibold text-[var(--primary)]">
                    {invoice.invoiceNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>تاریخ: {invoice.jalaliDate}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="glass-subtle inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
            >
              <span>بستن پنجره</span>
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
            {/* Customer Info Grid */}
            <div className="glass-panel rounded-2xl p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                  <User className="h-4 w-4 text-[var(--primary)]" />
                  <span>مشخصات خریدار و فروشگاه (اختیاری)</span>
                </div>

                <button
                  type="button"
                  onClick={handleUseProfileForCustomer}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-[11px] font-semibold text-[var(--primary)] transition-colors hover:border-[var(--primary)]"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>استفاده از اطلاعات پروفایل</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    نام خریدار
                  </label>
                  <input
                    type="text"
                    value={firstNameValue}
                    onChange={(e) => handleNameChange(e.target.value, lastNameValue)}
                    placeholder="مثلاً: علی"
                    className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:border-[var(--primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    نام خانوادگی خریدار
                  </label>
                  <input
                    type="text"
                    value={lastNameValue}
                    onChange={(e) => handleNameChange(firstNameValue, e.target.value)}
                    placeholder="مثلاً: محمدی"
                    className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:border-[var(--primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    نام فروشگاه
                  </label>
                  <input
                    type="text"
                    value={invoice.customer.storeName}
                    onChange={(e) => onUpdateCustomer({ storeName: e.target.value })}
                    placeholder="مثلاً: فروشگاه گیم استور"
                    className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:border-[var(--primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    شماره تماس
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={invoice.customer.phoneNumber}
                    onChange={(e) => onUpdateCustomer({ phoneNumber: e.target.value })}
                    placeholder="0912..."
                    className="tabular-nums h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-right font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:border-[var(--primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-3">
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  توضیحات فاکتور
                </label>
                <input
                  type="text"
                  value={invoice.customer.notes}
                  onChange={(e) => onUpdateCustomer({ notes: e.target.value })}
                  placeholder="شرایط تسویه، هماهنگی سفارش یا یادداشت فاکتور..."
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:border-[var(--primary)] focus:outline-none"
                />
              </div>
            </div>

            {/* Interactive Invoice Table */}
            <InvoiceTable
              items={invoice.items}
              products={products}
              enforceStockLimit={enforceStockLimit}
              cartCount={cartCount}
              onImportFromCart={onImportFromCart}
              onUpdateQuantity={onUpdateQuantity}
              onRemoveItem={onRemoveItem}
              onBackToCatalog={onClose}
            />

            {/* Visually Independent Shipping & Delivery Management Section */}
            <InvoiceShippingSection
              sender={resolvedSender}
              recipient={resolvedRecipient}
              shipping={resolvedShipping}
              shippingCost={invoice.shippingCost}
              customerProfile={customerProfile}
              savedAddresses={savedAddresses}
              onChangeSender={onUpdateSender}
              onSaveDefaultSender={onSaveDefaultSender}
              onChangeRecipient={onUpdateRecipient}
              onChangeShipping={onUpdateShipping}
              onChangeShippingCost={onChangeShippingCost}
              onOpenAccountPanel={onOpenAccountPanel}
              onNotifyInfo={onNotifyInfo}
              onNotifyError={onNotifyError}
            />

            {/* Financial Summary & Discount / Synced Shipping */}
            <InvoiceSummary
              totals={totals}
              discountType={invoice.discountType}
              discountValue={invoice.discountValue}
              shippingCost={invoice.shippingCost}
              onChangeDiscountType={onChangeDiscountType}
              onChangeDiscountValue={onChangeDiscountValue}
              onChangeShippingCost={onChangeShippingCost}
            />
          </div>

          {/* Sticky Drawer Action Footer */}
          <div className="border-t border-[var(--border)]/70 bg-[var(--surface-muted)]/60 px-4 py-3.5 backdrop-blur-md sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onSaveInvoice}
                  disabled={invoice.items.length === 0}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                >
                  <Save className="h-4 w-4" />
                  <span>ذخیره فاکتور</span>
                </button>

                <button
                  type="button"
                  onClick={onPrintInvoice}
                  disabled={invoice.items.length === 0}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                >
                  <Printer className="h-4 w-4" />
                  <span>چاپ فاکتور</span>
                </button>

                <button
                  type="button"
                  onClick={onNewInvoice}
                  className="glass-subtle inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--secondary)] whitespace-nowrap"
                >
                  <FilePlus2 className="h-4 w-4 text-[var(--secondary)]" />
                  <span>فاکتور جدید</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  disabled={
                    invoice.items.length === 0 &&
                    !invoice.customer.customerName &&
                    !invoice.customer.storeName &&
                    !hasNonEmptyRecipient(invoice.recipient) &&
                    invoice.shippingCost === 0
                  }
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 text-xs font-semibold text-[var(--color-danger)] transition-colors hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>پاک کردن فاکتور</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="پاک کردن پیش‌فاکتور"
        message="آیا از پاک کردن تمام اقلام، اطلاعات خریدار و مشخصات ارسال این پیش‌فاکتور اطمینان دارید؟"
        confirmLabel="بله، پاک شود"
        cancelLabel="انصراف"
        variant="danger"
        onConfirm={() => {
          setConfirmClearOpen(false);
          onClearInvoice();
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ConfirmDialog
        open={confirmProfileCustomerOpen}
        title="جایگزینی مشخصات خریدار"
        message="نام یا شماره تماس خریدار در این فاکتور قبلاً وارد شده است. آیا با اطلاعات پروفایل کاربری جایگزین شود؟"
        confirmLabel="بله، جایگزین شود"
        cancelLabel="انصراف"
        variant="primary"
        onConfirm={() => {
          setConfirmProfileCustomerOpen(false);
          applyProfileToCustomer();
        }}
        onCancel={() => setConfirmProfileCustomerOpen(false)}
      />
    </>
  );
};

