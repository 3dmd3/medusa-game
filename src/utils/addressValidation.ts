import {
  CustomerProfile,
  RecipientInfo,
  SavedAddress,
  SenderInfo,
  StructuredAddressFields,
} from '../types';
import { toEnglishDigits, toPersianDigits } from './formatPrice';

/**
 * Normalizes Persian/Arabic digits and standard Iranian mobile formats
 * (09123456789, 989123456789, +989123456789, 9123456789) -> 09123456789.
 * Preserves valid landline numbers after cleaning separators.
 */
export function normalizePhoneNumber(raw: string): string {
  const digitsOnly = toEnglishDigits(raw).replace(/[^\d+]/g, '');
  if (!digitsOnly) return '';

  const noPlus = digitsOnly.replace(/^\+/, '');

  if (/^00989\d{9}$/.test(noPlus)) {
    return `0${noPlus.slice(4)}`;
  }
  if (/^989\d{9}$/.test(noPlus)) {
    return `0${noPlus.slice(2)}`;
  }
  if (/^9\d{9}$/.test(noPlus)) {
    return `0${noPlus}`;
  }
  if (/^0098\d{7,10}$/.test(noPlus)) {
    return `0${noPlus.slice(4)}`;
  }
  if (/^98\d{7,10}$/.test(noPlus)) {
    return `0${noPlus.slice(2)}`;
  }

  return noPlus;
}

export function isValidIranianMobile(raw: string): boolean {
  const normalized = normalizePhoneNumber(raw);
  return /^09\d{9}$/.test(normalized);
}

export function isValidPhoneOrLandline(raw: string): boolean {
  const normalized = normalizePhoneNumber(raw);
  return /^09\d{9}$/.test(normalized) || /^0\d{7,10}$/.test(normalized) || /^\d{8}$/.test(normalized);
}

export function normalizePostalCode(raw: string): string {
  return toEnglishDigits(raw).replace(/\D/g, '').slice(0, 10);
}

export function isValidPostalCode(raw: string): boolean {
  const normalized = normalizePostalCode(raw);
  return normalized.length === 0 || /^\d{10}$/.test(normalized);
}

export function formatPhoneDisplay(phone: string): string {
  if (!phone) return '';
  return toPersianDigits(phone);
}

export function formatFullAddress(
  fields?: Partial<StructuredAddressFields> | null
): string {
  if (!fields) return '';

  const parts: string[] = [];

  if (fields.province?.trim()) parts.push(`استان ${fields.province.trim()}`);
  if (fields.city?.trim()) parts.push(`شهر ${fields.city.trim()}`);
  if (fields.district?.trim()) parts.push(`منطقه ${fields.district.trim()}`);
  if (fields.neighborhood?.trim()) parts.push(`محله ${fields.neighborhood.trim()}`);
  if (fields.street?.trim()) parts.push(fields.street.trim());
  if (fields.alley?.trim()) parts.push(`کوچه ${fields.alley.trim()}`);
  if (fields.plaque?.trim()) parts.push(`پلاک ${toPersianDigits(fields.plaque.trim())}`);
  if (fields.unit?.trim()) parts.push(`واحد ${toPersianDigits(fields.unit.trim())}`);

  return parts.join('، ');
}

export function validateCustomerProfile(profile: CustomerProfile): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!profile.firstName.trim()) {
    errors.firstName = 'وارد کردن نام الزامی است.';
  }
  if (!profile.lastName.trim()) {
    errors.lastName = 'وارد کردن نام خانوادگی الزامی است.';
  }
  if (!profile.phone.trim()) {
    errors.phone = 'وارد کردن شماره موبایل الزامی است.';
  } else if (!isValidIranianMobile(profile.phone)) {
    errors.phone = 'شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹).';
  }
  if (profile.alternatePhone.trim() && !isValidPhoneOrLandline(profile.alternatePhone)) {
    errors.alternatePhone = 'شماره تماس جایگزین معتبر نیست.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateAddressInput(
  addr: Omit<SavedAddress, 'id' | 'isDefault'>
): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!addr.title.trim()) {
    errors.title = 'عنوان آدرس را وارد کنید (مثلاً: فروشگاه، منزل، انبار).';
  }
  if (!addr.firstName.trim()) {
    errors.firstName = 'وارد کردن نام گیرنده الزامی است.';
  }
  if (!addr.lastName.trim()) {
    errors.lastName = 'وارد کردن نام خانوادگی گیرنده الزامی است.';
  }
  if (!addr.phone.trim()) {
    errors.phone = 'وارد کردن شماره تماس گیرنده الزامی است.';
  } else if (!isValidIranianMobile(addr.phone)) {
    errors.phone = 'شماره موبایل گیرنده معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹).';
  }
  if (!addr.province.trim()) {
    errors.province = 'وارد کردن استان الزامی است.';
  }
  if (!addr.city.trim()) {
    errors.city = 'وارد کردن شهر الزامی است.';
  }
  if (!addr.street.trim()) {
    errors.street = 'وارد کردن نام خیابان الزامی است.';
  }
  if (addr.postalCode.trim() && !isValidPostalCode(addr.postalCode)) {
    errors.postalCode = 'کد پستی باید دقیقاً ۱۰ رقم باشد.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateSenderInfo(sender: SenderInfo): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!sender.name.trim()) {
    errors.name = 'نام فرستنده / فروشگاه الزامی است.';
  }
  if (!sender.phone.trim()) {
    errors.phone = 'شماره تماس فرستنده الزامی است.';
  } else if (!isValidPhoneOrLandline(sender.phone)) {
    errors.phone = 'شماره تماس فرستنده معتبر نیست.';
  }
  if (!sender.province.trim()) {
    errors.province = 'استان مبدأ الزامی است.';
  }
  if (!sender.city.trim()) {
    errors.city = 'شهر مبدأ الزامی است.';
  }
  if (!sender.street.trim()) {
    errors.street = 'نام خیابان مبدأ الزامی است.';
  }
  if (sender.postalCode.trim() && !isValidPostalCode(sender.postalCode)) {
    errors.postalCode = 'کد پستی مبدأ باید دقیقاً ۱۰ رقم باشد.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createDeepSnapshot<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function addressToRecipientSnapshot(addr: SavedAddress): RecipientInfo {
  return createDeepSnapshot({
    firstName: addr.firstName,
    lastName: addr.lastName,
    phone: normalizePhoneNumber(addr.phone) || addr.phone,
    province: addr.province,
    city: addr.city,
    district: addr.district,
    neighborhood: addr.neighborhood,
    street: addr.street,
    alley: addr.alley,
    plaque: addr.plaque,
    unit: addr.unit,
    postalCode: normalizePostalCode(addr.postalCode),
    additionalNotes: addr.additionalNotes,
  });
}

export function hasNonEmptyRecipient(recipient?: RecipientInfo): boolean {
  if (!recipient) return false;
  return Boolean(
    recipient.firstName.trim() ||
      recipient.lastName.trim() ||
      recipient.phone.trim() ||
      recipient.province.trim() ||
      recipient.city.trim() ||
      recipient.street.trim()
  );
}
