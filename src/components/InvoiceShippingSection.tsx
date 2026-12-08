import React, { useState } from 'react';
import {
  BookUser,
  Calendar,
  MapPin,
  PackageCheck,
  PenLine,
  Save,
  Truck,
  UserCheck,
} from 'lucide-react';
import {
  CustomerProfile,
  RecipientInfo,
  SavedAddress,
  SenderInfo,
  ShippingDetails,
  ShippingMethod,
  ShippingStatus,
} from '../types';
import {
  addressToRecipientSnapshot,
  createDeepSnapshot,
  hasNonEmptyRecipient,
  normalizePhoneNumber,
  normalizePostalCode,
  validateSenderInfo,
} from '../utils/addressValidation';
import { getJalaliDate } from '../utils/formatDate';
import { formatNumber, parseNumericInput, toPersianDigits } from '../utils/formatPrice';
import { createEmptyRecipient } from '../utils/storage';
import { AddressFormFields } from './AddressFormFields';
import { ConfirmDialog } from './ConfirmDialog';

interface InvoiceShippingSectionProps {
  sender: SenderInfo;
  recipient: RecipientInfo;
  shipping: ShippingDetails;
  shippingCost: number;
  customerProfile: CustomerProfile;
  savedAddresses: SavedAddress[];
  onChangeSender: (nextSender: SenderInfo) => void;
  onSaveDefaultSender: (senderDefaults: SenderInfo) => void;
  onChangeRecipient: (nextRecipient: RecipientInfo) => void;
  onChangeShipping: (patch: Partial<ShippingDetails>) => void;
  onChangeShippingCost: (cost: number) => void;
  onOpenAccountPanel: () => void;
  onNotifyInfo: (title: string, description?: string) => void;
  onNotifyError: (title: string, description?: string) => void;
}

const SHIPPING_METHODS: Exclude<ShippingMethod, ''>[] = [
  'پست',
  'تیپاکس',
  'باربری',
  'پیک',
  'تحویل حضوری',
  'سایر روش‌ها',
];

const SHIPPING_STATUSES: ShippingStatus[] = [
  'آماده ارسال',
  'تحویل به شرکت حمل‌ونقل',
  'در حال ارسال',
  'تحویل داده شده',
];

interface PendingOverwrite {
  title: string;
  message: string;
  apply: () => void;
}

export const InvoiceShippingSection: React.FC<InvoiceShippingSectionProps> = ({
  sender,
  recipient,
  shipping,
  shippingCost,
  customerProfile,
  savedAddresses,
  onChangeSender,
  onSaveDefaultSender,
  onChangeRecipient,
  onChangeShipping,
  onChangeShippingCost,
  onOpenAccountPanel,
  onNotifyInfo,
  onNotifyError,
}) => {
  const [senderErrors, setSenderErrors] = useState<Record<string, string>>({});
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [pendingOverwrite, setPendingOverwrite] = useState<PendingOverwrite | null>(null);

  const hasProfileData = Boolean(
    customerProfile.firstName.trim() ||
      customerProfile.lastName.trim() ||
      customerProfile.phone.trim()
  );

  const inputClass =
    'h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/55 transition-colors focus:border-[var(--primary)] focus:outline-none';

  const handleSaveDefaultSenderClick = () => {
    const cleaned: SenderInfo = {
      ...sender,
      name: sender.name.trim(),
      phone: normalizePhoneNumber(sender.phone) || sender.phone.trim(),
      province: sender.province.trim(),
      city: sender.city.trim(),
      district: sender.district.trim(),
      neighborhood: sender.neighborhood.trim(),
      street: sender.street.trim(),
      alley: sender.alley.trim(),
      plaque: sender.plaque.trim(),
      unit: sender.unit.trim(),
      postalCode: normalizePostalCode(sender.postalCode),
      additionalNotes: sender.additionalNotes.trim(),
    };

    const validation = validateSenderInfo(cleaned);
    if (!validation.valid) {
      setSenderErrors(validation.errors);
      onNotifyError(
        'خطا در مشخصات فرستنده',
        'لطفاً نام، شماره تماس و نشانی مبدأ را کامل وارد کنید.'
      );
      return;
    }

    setSenderErrors({});
    onChangeSender(cleaned);
    onSaveDefaultSender(createDeepSnapshot(cleaned));
  };

  const applyWithOverwriteGuard = (title: string, message: string, apply: () => void) => {
    if (hasNonEmptyRecipient(recipient)) {
      setPendingOverwrite({ title, message, apply });
      return;
    }
    apply();
  };

  const handleUseProfileForRecipient = () => {
    if (!hasProfileData) {
      onNotifyInfo(
        'اطلاعات پروفایل ثبت نشده است',
        'ابتدا نام و شماره موبایل خود را در پنل کاربری ذخیره کنید.'
      );
      onOpenAccountPanel();
      return;
    }

    const defaultAddr = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];

    const buildNext = (): RecipientInfo => {
      const base = defaultAddr
        ? addressToRecipientSnapshot(defaultAddr)
        : createDeepSnapshot(recipient);
      return {
        ...base,
        firstName: customerProfile.firstName || base.firstName,
        lastName: customerProfile.lastName || base.lastName,
        phone: customerProfile.phone || base.phone,
      };
    };

    applyWithOverwriteGuard(
      'جایگزینی مشخصات گیرنده',
      'اطلاعات گیرنده در این فاکتور قبلاً وارد شده است. آیا با اطلاعات پروفایل کاربری جایگزین شود؟',
      () => {
        onChangeRecipient(buildNext());
        if (defaultAddr) setSelectedAddressId(defaultAddr.id);
        onNotifyInfo('مشخصات گیرنده از پروفایل کاربری پر شد');
      }
    );
  };

  const handleSelectAddressFromBook = (addrId: string) => {
    if (!addrId) return;
    const found = savedAddresses.find((a) => a.id === addrId);
    if (!found) return;

    applyWithOverwriteGuard(
      'انتخاب آدرس از دفترچه',
      `آیا مشخصات فعلی گیرنده با نشانی «${found.title}» جایگزین شود؟`,
      () => {
        onChangeRecipient(addressToRecipientSnapshot(found));
        setSelectedAddressId(found.id);
        onNotifyInfo(`نشانی «${found.title}» برای گیرنده انتخاب شد`);
      }
    );
  };

  const handleManualResetRecipient = () => {
    if (!hasNonEmptyRecipient(recipient)) {
      setSelectedAddressId('');
      onNotifyInfo('فرم گیرنده آماده ورود دستی اطلاعات است');
      return;
    }

    applyWithOverwriteGuard(
      'ورود دستی اطلاعات جدید',
      'آیا فیلدهای فعلی مشخصات گیرنده برای ورود دستی اطلاعات جدید پاک شوند؟',
      () => {
        onChangeRecipient(createEmptyRecipient());
        setSelectedAddressId('');
        onNotifyInfo('فیلدهای گیرنده برای ورود دستی آماده شد');
      }
    );
  };

  return (
    <>
      <section
        aria-labelledby="invoice-shipping-section-title"
        className="glass-panel rounded-2xl border-[var(--primary)]/25 p-4 sm:p-5 space-y-5"
      >
        {/* Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)]/12 text-[var(--primary)]">
              <Truck className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3
                id="invoice-shipping-section-title"
                className="text-sm font-extrabold text-[var(--text-primary)]"
              >
                اطلاعات حمل‌ونقل و ارسال کالا
              </h3>
              <p className="text-[11px] text-[var(--text-secondary)]">
                مشخصات فرستنده، گیرنده، نحوه ارسال و کد رهگیری محموله (مستقل از محاسبات مالی فاکتور)
              </p>
            </div>
          </div>
        </div>

        {/* Two Side-by-Side Cards on Desktop: Sender (Card A) & Recipient (Card B) */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Card A — مشخصات فرستنده */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/75 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[var(--secondary)]" />
                <h4 className="text-xs font-extrabold text-[var(--text-primary)]">
                  مشخصات فرستنده
                </h4>
              </div>
              <button
                type="button"
                onClick={handleSaveDefaultSenderClick}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 text-[11px] font-semibold text-[var(--primary)] transition-colors hover:border-[var(--primary)]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>ذخیره به‌عنوان اطلاعات پیش‌فرض فرستنده</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  نام فرستنده / فروشگاه <span className="text-[var(--color-danger)]">*</span>
                </label>
                <input
                  type="text"
                  value={sender.name}
                  onChange={(e) => {
                    onChangeSender({ ...sender, name: e.target.value });
                    if (senderErrors.name) setSenderErrors({ ...senderErrors, name: '' });
                  }}
                  placeholder="مدوسا گیم"
                  className={`${inputClass} ${
                    senderErrors.name ? 'border-[var(--color-danger)]' : ''
                  }`}
                />
                {senderErrors.name && (
                  <p className="mt-1 text-[11px] text-[var(--color-danger)]">
                    {senderErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  شماره تماس فرستنده <span className="text-[var(--color-danger)]">*</span>
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={sender.phone}
                  onChange={(e) => {
                    onChangeSender({ ...sender, phone: e.target.value });
                    if (senderErrors.phone) setSenderErrors({ ...senderErrors, phone: '' });
                  }}
                  placeholder="02133948210"
                  className={`tabular-nums text-right font-mono ${inputClass} ${
                    senderErrors.phone ? 'border-[var(--color-danger)]' : ''
                  }`}
                />
                {senderErrors.phone && (
                  <p className="mt-1 text-[11px] text-[var(--color-danger)]">
                    {senderErrors.phone}
                  </p>
                )}
              </div>
            </div>

            <AddressFormFields
              value={sender}
              onChange={(patch) => {
                onChangeSender({ ...sender, ...patch });
                const nextErrors = { ...senderErrors };
                Object.keys(patch).forEach((k) => delete nextErrors[k]);
                setSenderErrors(nextErrors);
              }}
              errors={senderErrors}
              provinceLabel="استان مبدأ"
              cityLabel="شهر مبدأ"
              notesLabel="توضیحات نشانی مبدأ"
              requiredLocation
              showPreview
            />
          </div>

          {/* Card B — مشخصات گیرنده */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/75 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-[var(--primary)]" />
                <h4 className="text-xs font-extrabold text-[var(--text-primary)]">
                  مشخصات گیرنده
                </h4>
              </div>
              <span className="text-[11px] text-[var(--text-secondary)]">
                منبع اطلاعات گیرنده را انتخاب یا دستی وارد کنید
              </span>
            </div>

            {/* 3 Recipient Data Source Controls */}
            <div className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={handleUseProfileForRecipient}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                <UserCheck className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
                <span className="truncate">استفاده از اطلاعات پروفایل کاربری</span>
              </button>

              <div className="relative flex items-center">
                <BookUser className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[var(--secondary)]" />
                <select
                  value={selectedAddressId}
                  onChange={(e) => handleSelectAddressFromBook(e.target.value)}
                  disabled={savedAddresses.length === 0}
                  aria-label="انتخاب از دفترچه نشانی‌ها"
                  className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] pr-8 pl-2 text-[11px] font-semibold text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <option value="">
                    {savedAddresses.length > 0
                      ? 'انتخاب از دفترچه نشانی‌ها...'
                      : 'دفترچه نشانی‌ها خالی است'}
                  </option>
                  {savedAddresses.map((addr) => (
                    <option key={addr.id} value={addr.id}>
                      {addr.title} — {addr.firstName} {addr.lastName} ({addr.city})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleManualResetRecipient}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--secondary)]"
              >
                <PenLine className="h-3.5 w-3.5 shrink-0 text-[var(--secondary)]" />
                <span>ورود دستی اطلاعات جدید</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  نام گیرنده
                </label>
                <input
                  type="text"
                  value={recipient.firstName}
                  onChange={(e) =>
                    onChangeRecipient({ ...recipient, firstName: e.target.value })
                  }
                  placeholder="نام"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  نام خانوادگی گیرنده
                </label>
                <input
                  type="text"
                  value={recipient.lastName}
                  onChange={(e) =>
                    onChangeRecipient({ ...recipient, lastName: e.target.value })
                  }
                  placeholder="نام خانوادگی"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  شماره تماس گیرنده
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={recipient.phone}
                  onChange={(e) =>
                    onChangeRecipient({ ...recipient, phone: e.target.value })
                  }
                  placeholder="09123456789"
                  className={`tabular-nums text-right font-mono ${inputClass}`}
                />
              </div>
            </div>

            <AddressFormFields
              value={recipient}
              onChange={(patch) => onChangeRecipient({ ...recipient, ...patch })}
              provinceLabel="استان مقصد"
              cityLabel="شهر مقصد"
              notesLabel="توضیحات تکمیلی نشانی"
              showPreview
            />
          </div>
        </div>

        {/* Shipment Details Block — جزئیات ارسال محموله */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/75 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <div className="flex items-center gap-2">
              <PackageCheck className="h-4 w-4 text-[var(--color-success)]" />
              <h4 className="text-xs font-extrabold text-[var(--text-primary)]">
                جزئیات ارسال محموله
              </h4>
            </div>
            <span className="text-[11px] text-[var(--text-secondary)]">
              هزینه ارسال در این بخش به‌صورت مستقیم با جمع کل فاکتور همگام است
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                روش ارسال
              </label>
              <select
                value={shipping.method}
                onChange={(e) =>
                  onChangeShipping({ method: e.target.value as ShippingMethod })
                }
                className={inputClass}
              >
                <option value="">انتخاب روش ارسال...</option>
                {SHIPPING_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                نام شرکت حمل‌ونقل
              </label>
              <input
                type="text"
                value={shipping.carrier}
                onChange={(e) => onChangeShipping({ carrier: e.target.value })}
                placeholder="مثلاً: تیپاکس، پست پیشتاز، باربری سعادت..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                شماره بارنامه یا کد رهگیری
              </label>
              <input
                type="text"
                dir="ltr"
                value={shipping.trackingNumber}
                onChange={(e) => onChangeShipping({ trackingNumber: e.target.value })}
                placeholder="TRK-1405-..."
                className={`tabular-nums text-right font-mono ${inputClass}`}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                تاریخ ارسال
              </label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={shipping.shippingDate}
                  onChange={(e) => onChangeShipping({ shippingDate: e.target.value })}
                  placeholder={getJalaliDate()}
                  className={`${inputClass} pl-16`}
                />
                <button
                  type="button"
                  onClick={() => onChangeShipping({ shippingDate: getJalaliDate() })}
                  className="absolute left-1.5 inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2 text-[10px] font-semibold text-[var(--primary)] hover:border-[var(--primary)]"
                >
                  <Calendar className="h-3 w-3" />
                  <span>امروز</span>
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                وضعیت ارسال
              </label>
              <select
                value={shipping.status}
                onChange={(e) =>
                  onChangeShipping({ status: e.target.value as ShippingStatus })
                }
                className={inputClass}
              >
                {SHIPPING_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                هزینه ارسال (همگام با فاکتور)
              </label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  inputMode="numeric"
                  value={shippingCost > 0 ? formatNumber(shippingCost) : ''}
                  onChange={(e) => {
                    const parsed = parseNumericInput(e.target.value);
                    onChangeShippingCost(Math.max(0, parsed));
                  }}
                  placeholder="۰ تومان"
                  className={`tabular-nums pl-14 font-semibold ${inputClass}`}
                />
                <span className="pointer-events-none absolute left-3 text-[11px] font-medium text-[var(--text-secondary)]">
                  تومان
                </span>
              </div>
              {shippingCost > 0 && (
                <p className="mt-1 tabular-nums text-[10px] text-[var(--text-secondary)]">
                  مبلغ ثبت‌شده: {toPersianDigits(formatNumber(shippingCost))} تومان
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
              توضیحات ارسال
            </label>
            <input
              type="text"
              value={shipping.notes}
              onChange={(e) => onChangeShipping({ notes: e.target.value })}
              placeholder="نحوه بسته‌بندی کارتن عمده، شماره پالت، تحویل به باربری یا هماهنگی تلفنی قبل از ارسال..."
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingOverwrite)}
        title={pendingOverwrite?.title || ''}
        message={pendingOverwrite?.message || ''}
        confirmLabel="بله، جایگزین شود"
        cancelLabel="انصراف"
        variant="primary"
        onConfirm={() => {
          const action = pendingOverwrite;
          setPendingOverwrite(null);
          action?.apply();
        }}
        onCancel={() => setPendingOverwrite(null)}
      />
    </>
  );
};
