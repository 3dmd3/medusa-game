import {
  BackupData,
  CartItem,
  Category,
  CustomerProfile,
  InvoiceState,
  Product,
  RecipientInfo,
  SavedAddress,
  SavedInvoice,
  SenderInfo,
  ShippingDetails,
  StoreSettings,
} from '../types';
import { createDeepSnapshot } from './addressValidation';
import { generateInvoiceNumber, getJalaliDate } from './formatDate';

export const STORAGE_KEYS = {
  PRODUCTS: 'medusa_game_products_v1',
  CATEGORIES: 'medusa_game_categories_v1',
  CART: 'medusa_game_cart_v1',
  CURRENT_INVOICE: 'medusa_game_invoice_v1',
  SAVED_INVOICES: 'medusa_game_saved_invoices_v1',
  SETTINGS: 'medusa_game_settings_v1',
  THEME: 'medusa_game_theme_v1',
  CUSTOMER_PROFILE: 'medusa_game_customer_profile_v1',
  SAVED_ADDRESSES: 'medusa_game_saved_addresses_v1',
  SENDER_SETTINGS: 'medusa_game_sender_settings_v1',
} as const;

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeTitle: 'MEDUSA GAME | مدوسا گیم',
  storeSubtitle: 'پخش عمده لوازم جانبی گیمینگ و کامپیوتر',
  phone: '۰۲۱-۳۳۹۴۸۲۱۰ · ۰۹۱۲۴۸۲۹۱۰۵',
  address: 'تهران، میدان امام خمینی، خیابان لباف‌نژاد، پاساژ لباف، طبقه همکف، پلاک ۱۲',
  enforceStockLimit: true,
  invoicePrefix: 'MG',
};

export const EMPTY_CUSTOMER_PROFILE: CustomerProfile = {
  firstName: '',
  lastName: '',
  phone: '',
  alternatePhone: '',
};

export const DEFAULT_SENDER_SETTINGS: SenderInfo = {
  name: 'مدوسا گیم',
  phone: '02133948210',
  province: 'تهران',
  city: 'تهران',
  district: 'منطقه ۱۲',
  neighborhood: 'امام خمینی (بازار لباف)',
  street: 'خیابان لباف‌نژاد، پاساژ لباف',
  alley: '',
  plaque: '۱۲',
  unit: 'طبقه همکف',
  postalCode: '',
  additionalNotes: 'پخش مستقیم لوازم جانبی گیمینگ و کامپیوتر مدوسا گیم',
};

export function createEmptyRecipient(): RecipientInfo {
  return {
    firstName: '',
    lastName: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    neighborhood: '',
    street: '',
    alley: '',
    plaque: '',
    unit: '',
    postalCode: '',
    additionalNotes: '',
  };
}

export function createEmptyShipping(): ShippingDetails {
  return {
    method: '',
    carrier: '',
    trackingNumber: '',
    shippingDate: '',
    status: 'آماده ارسال',
    notes: '',
  };
}

export function createEmptyInvoice(
  prefix = 'MG',
  senderDefaults: SenderInfo = DEFAULT_SENDER_SETTINGS
): InvoiceState {
  const now = new Date().toISOString();
  return {
    invoiceNumber: generateInvoiceNumber(prefix),
    createdAt: now,
    jalaliDate: getJalaliDate(now),
    customer: {
      firstName: '',
      lastName: '',
      customerName: '',
      storeName: '',
      phoneNumber: '',
      notes: '',
    },
    sender: createDeepSnapshot(senderDefaults),
    recipient: createEmptyRecipient(),
    shipping: createEmptyShipping(),
    items: [],
    discountType: 'fixed',
    discountValue: 0,
    shippingCost: 0,
  };
}

export function normalizeInvoiceSnapshot(
  invoice: InvoiceState,
  fallbackSender: SenderInfo = DEFAULT_SENDER_SETTINGS
): InvoiceState {
  const customerFirst = invoice.customer?.firstName ?? '';
  const customerLast = invoice.customer?.lastName ?? '';
  const legacyFull = invoice.customer?.customerName ?? '';

  return {
    ...invoice,
    customer: {
      firstName: customerFirst || (legacyFull && !customerLast ? legacyFull : ''),
      lastName: customerLast,
      customerName:
        legacyFull || [customerFirst, customerLast].filter(Boolean).join(' ').trim(),
      storeName: invoice.customer?.storeName ?? '',
      phoneNumber: invoice.customer?.phoneNumber ?? '',
      notes: invoice.customer?.notes ?? '',
    },
    sender: invoice.sender
      ? { ...DEFAULT_SENDER_SETTINGS, ...invoice.sender }
      : createDeepSnapshot(fallbackSender),
    recipient: invoice.recipient
      ? { ...createEmptyRecipient(), ...invoice.recipient }
      : createEmptyRecipient(),
    shipping: invoice.shipping
      ? { ...createEmptyShipping(), ...invoice.shipping }
      : createEmptyShipping(),
    shippingCost:
      typeof invoice.shippingCost === 'number' && invoice.shippingCost >= 0
        ? Math.round(invoice.shippingCost)
        : 0,
  };
}

export function safeReadStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    if (parsed === null || parsed === undefined) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function buildBackupPayload(data: {
  products: Product[];
  categories: Category[];
  cartItems: CartItem[];
  currentInvoice: InvoiceState;
  savedInvoices: SavedInvoice[];
  settings: StoreSettings;
  customerProfile: CustomerProfile;
  savedAddresses: SavedAddress[];
  senderSettings: SenderInfo;
}): BackupData {
  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    ...createDeepSnapshot(data),
  };
}

export function validateBackupPayload(input: unknown): {
  valid: boolean;
  error?: string;
  data?: BackupData;
} {
  if (!input || typeof input !== 'object') {
    return { valid: false, error: 'ساختار فایل پشتیبان معتبر نیست.' };
  }

  const candidate = input as Partial<BackupData>;

  if (!Array.isArray(candidate.products) || candidate.products.length === 0) {
    return { valid: false, error: 'لیست محصولات در فایل پشتیبان یافت نشد یا خالی است.' };
  }

  const hasValidProducts = candidate.products.every(
    (p) =>
      p &&
      typeof p === 'object' &&
      typeof p.id === 'number' &&
      typeof p.code === 'string' &&
      typeof p.name === 'string' &&
      typeof p.price === 'number' &&
      typeof p.stock === 'number'
  );

  if (!hasValidProducts) {
    return { valid: false, error: 'فرمت اطلاعات محصولات در فایل پشتیبان نامعتبر است.' };
  }

  if (!Array.isArray(candidate.categories) || candidate.categories.length === 0) {
    return { valid: false, error: 'لیست دسته‌بندی‌ها در فایل پشتیبان معتبر نیست.' };
  }

  if (!Array.isArray(candidate.savedInvoices)) {
    return { valid: false, error: 'لیست فاکتورهای ثبت‌شده در فایل پشتیبان معتبر نیست.' };
  }

  const validCart = Array.isArray(candidate.cartItems) ? candidate.cartItems : [];

  const validSettings: StoreSettings =
    candidate.settings && typeof candidate.settings === 'object'
      ? { ...DEFAULT_STORE_SETTINGS, ...candidate.settings }
      : DEFAULT_STORE_SETTINGS;

  const validSenderSettings: SenderInfo =
    candidate.senderSettings && typeof candidate.senderSettings === 'object'
      ? { ...DEFAULT_SENDER_SETTINGS, ...candidate.senderSettings }
      : createDeepSnapshot(DEFAULT_SENDER_SETTINGS);

  const validInvoice =
    candidate.currentInvoice &&
    typeof candidate.currentInvoice === 'object' &&
    Array.isArray(candidate.currentInvoice.items)
      ? normalizeInvoiceSnapshot(candidate.currentInvoice, validSenderSettings)
      : createEmptyInvoice(validSettings.invoicePrefix, validSenderSettings);

  const validCustomerProfile: CustomerProfile =
    candidate.customerProfile && typeof candidate.customerProfile === 'object'
      ? {
          firstName: String(candidate.customerProfile.firstName ?? ''),
          lastName: String(candidate.customerProfile.lastName ?? ''),
          phone: String(candidate.customerProfile.phone ?? ''),
          alternatePhone: String(candidate.customerProfile.alternatePhone ?? ''),
        }
      : createDeepSnapshot(EMPTY_CUSTOMER_PROFILE);

  const validSavedAddresses: SavedAddress[] = Array.isArray(candidate.savedAddresses)
    ? candidate.savedAddresses.filter(
        (a): a is SavedAddress =>
          Boolean(a && typeof a === 'object' && typeof a.id === 'string' && typeof a.city === 'string')
      )
    : [];

  return {
    valid: true,
    data: {
      version: typeof candidate.version === 'number' ? candidate.version : 2,
      exportedAt:
        typeof candidate.exportedAt === 'string'
          ? candidate.exportedAt
          : new Date().toISOString(),
      products: candidate.products,
      categories: candidate.categories,
      cartItems: validCart,
      currentInvoice: validInvoice,
      savedInvoices: candidate.savedInvoices,
      settings: validSettings,
      customerProfile: validCustomerProfile,
      savedAddresses: validSavedAddresses,
      senderSettings: validSenderSettings,
    },
  };
}
