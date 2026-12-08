import { toPersianDigits } from './formatPrice';

export function getJalaliDate(dateInput?: string | Date): string {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) {
    return getJalaliDate(new Date());
  }

  try {
    const formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(date);
  } catch {
    const iso = date.toISOString().slice(0, 10).replace(/-/g, '/');
    return toPersianDigits(iso);
  }
}

export function getJalaliDateTime(dateInput?: string | Date): string {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) {
    return getJalaliDateTime(new Date());
  }

  try {
    const formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    return formatter.format(date);
  } catch {
    return getJalaliDate(date);
  }
}

export function generateInvoiceNumber(prefix = 'MG'): string {
  const now = new Date();
  let yearPart = '1405';
  let monthPart = '01';
  let dayPart = '01';

  try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);

    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y) yearPart = y.replace(/\D/g, '').slice(-4) || '1405';
    if (m) monthPart = m.padStart(2, '0');
    if (d) dayPart = d.padStart(2, '0');
  } catch {
    yearPart = String(now.getFullYear());
    monthPart = String(now.getMonth() + 1).padStart(2, '0');
    dayPart = String(now.getDate()).padStart(2, '0');
  }

  const randomSuffix = String(Math.floor(1000 + Math.random() * 9000));
  return `${prefix}-${yearPart}${monthPart}${dayPart}-${randomSuffix}`;
}
