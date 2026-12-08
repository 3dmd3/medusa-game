import React from 'react';
import { MapPin } from 'lucide-react';
import { StructuredAddressFields } from '../types';
import { formatFullAddress } from '../utils/addressValidation';
import { toPersianDigits } from '../utils/formatPrice';

interface AddressFormFieldsProps {
  value: StructuredAddressFields;
  onChange: (patch: Partial<StructuredAddressFields>) => void;
  disabled?: boolean;
  errors?: Record<string, string>;
  provinceLabel?: string;
  cityLabel?: string;
  notesLabel?: string;
  requiredLocation?: boolean;
  showPreview?: boolean;
}

export const AddressFormFields: React.FC<AddressFormFieldsProps> = ({
  value,
  onChange,
  disabled = false,
  errors = {},
  provinceLabel = 'استان',
  cityLabel = 'شهر',
  notesLabel = 'توضیحات تکمیلی نشانی (اختیاری)',
  requiredLocation = false,
  showPreview = true,
}) => {
  const fullPreview = formatFullAddress(value);

  const inputBase =
    'h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/55 transition-colors focus:border-[var(--primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-65';

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
            {provinceLabel} {requiredLocation && <span className="text-[var(--color-danger)]">*</span>}
          </label>
          <input
            type="text"
            value={value.province}
            disabled={disabled}
            onChange={(e) => onChange({ province: e.target.value })}
            placeholder="مثلاً: تهران"
            className={`${inputBase} ${errors.province ? 'border-[var(--color-danger)]' : ''}`}
          />
          {errors.province && (
            <p className="mt-1 text-[11px] text-[var(--color-danger)]">{errors.province}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
            {cityLabel} {requiredLocation && <span className="text-[var(--color-danger)]">*</span>}
          </label>
          <input
            type="text"
            value={value.city}
            disabled={disabled}
            onChange={(e) => onChange({ city: e.target.value })}
            placeholder="مثلاً: تهران"
            className={`${inputBase} ${errors.city ? 'border-[var(--color-danger)]' : ''}`}
          />
          {errors.city && (
            <p className="mt-1 text-[11px] text-[var(--color-danger)]">{errors.city}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
            منطقه یا شهرستان
          </label>
          <input
            type="text"
            value={value.district}
            disabled={disabled}
            onChange={(e) => onChange({ district: e.target.value })}
            placeholder="مثلاً: منطقه ۱۲"
            className={inputBase}
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
            محله
          </label>
          <input
            type="text"
            value={value.neighborhood}
            disabled={disabled}
            onChange={(e) => onChange({ neighborhood: e.target.value })}
            placeholder="مثلاً: امام خمینی"
            className={inputBase}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
            نام خیابان {requiredLocation && <span className="text-[var(--color-danger)]">*</span>}
          </label>
          <input
            type="text"
            value={value.street}
            disabled={disabled}
            onChange={(e) => onChange({ street: e.target.value })}
            placeholder="مثلاً: خیابان لباف‌نژاد، پاساژ لباف"
            className={`${inputBase} ${errors.street ? 'border-[var(--color-danger)]' : ''}`}
          />
          {errors.street && (
            <p className="mt-1 text-[11px] text-[var(--color-danger)]">{errors.street}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
            کوچه
          </label>
          <input
            type="text"
            value={value.alley}
            disabled={disabled}
            onChange={(e) => onChange({ alley: e.target.value })}
            placeholder="نام یا شماره کوچه"
            className={inputBase}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
              پلاک
            </label>
            <input
              type="text"
              value={value.plaque}
              disabled={disabled}
              onChange={(e) => onChange({ plaque: e.target.value })}
              placeholder="مثلاً: ۱۲"
              className={inputBase}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
              واحد
            </label>
            <input
              type="text"
              value={value.unit}
              disabled={disabled}
              onChange={(e) => onChange({ unit: e.target.value })}
              placeholder="مثلاً: ۳"
              className={inputBase}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
            کد پستی (۱۰ رقم)
          </label>
          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={value.postalCode}
            disabled={disabled}
            onChange={(e) => onChange({ postalCode: e.target.value })}
            placeholder="1234567890"
            className={`tabular-nums text-right font-mono ${inputBase} ${
              errors.postalCode ? 'border-[var(--color-danger)]' : ''
            }`}
          />
          {errors.postalCode && (
            <p className="mt-1 text-[11px] text-[var(--color-danger)]">{errors.postalCode}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
          {notesLabel}
        </label>
        <input
          type="text"
          value={value.additionalNotes}
          disabled={disabled}
          onChange={(e) => onChange({ additionalNotes: e.target.value })}
          placeholder="زنگ طبقه، ساعت تحویل، نام پاساژ یا توضیحات تکمیلی..."
          className={inputBase}
        />
      </div>

      {showPreview && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/75 px-3.5 py-2.5 text-xs">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
            <div className="min-w-0 flex-1 leading-relaxed">
              <span className="font-bold text-[var(--text-secondary)]">پیش‌نمایش نشانی کامل: </span>
              <span className="text-[var(--text-primary)]">
                {fullPreview || 'فیلدهای بالا را تکمیل کنید تا پیش‌نمایش نشانی نمایش داده شود.'}
              </span>
              {value.postalCode.trim() && (
                <span className="mr-2 tabular-nums text-[var(--text-secondary)]">
                  (کد پستی: {toPersianDigits(value.postalCode.trim())})
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
