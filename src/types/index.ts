export type StockStatus = 'موجود' | 'ناموجود';

export type DiscountType = 'fixed' | 'percentage';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: number;
  code: string;
  name: string;
  englishName: string;
  category: string;
  purchasePrice?: number;
  price: number;
  stock: number;
  stockStatus: StockStatus;
  minOrderQty: number;
  featured: boolean;
  image: string;
  description: string;
  specifications: ProductSpec[];
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
  image: string;
  description: string;
}

export interface CartItem {
  productId: number;
  code: string;
  name: string;
  englishName?: string;
  category: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
  image: string;
}

export type InvoiceItem = CartItem;

export interface CustomerProfile {
  firstName: string;
  lastName: string;
  phone: string;
  alternatePhone: string;
}

export interface StructuredAddressFields {
  province: string;
  city: string;
  district: string;
  neighborhood: string;
  street: string;
  alley: string;
  plaque: string;
  unit: string;
  postalCode: string;
  additionalNotes: string;
}

export interface SavedAddress extends StructuredAddressFields {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  phone: string;
  isDefault: boolean;
}

export interface SenderInfo extends StructuredAddressFields {
  name: string;
  phone: string;
}

export interface RecipientInfo extends StructuredAddressFields {
  firstName: string;
  lastName: string;
  phone: string;
}

export type ShippingMethod =
  | 'پست'
  | 'تیپاکس'
  | 'باربری'
  | 'پیک'
  | 'تحویل حضوری'
  | 'سایر روش‌ها'
  | '';

export type ShippingStatus =
  | 'آماده ارسال'
  | 'تحویل به شرکت حمل‌ونقل'
  | 'در حال ارسال'
  | 'تحویل داده شده';

export interface ShippingDetails {
  method: ShippingMethod;
  carrier: string;
  trackingNumber: string;
  shippingDate: string;
  status: ShippingStatus;
  notes: string;
}

export interface InvoiceCustomer {
  firstName?: string;
  lastName?: string;
  customerName: string;
  storeName: string;
  phoneNumber: string;
  notes: string;
}

export interface InvoiceState {
  id?: string;
  invoiceNumber: string;
  createdAt: string;
  jalaliDate: string;
  customer: InvoiceCustomer;
  sender?: SenderInfo;
  recipient?: RecipientInfo;
  shipping?: ShippingDetails;
  items: InvoiceItem[];
  discountType: DiscountType;
  discountValue: number;
  shippingCost: number;
}

export interface InvoiceTotals {
  totalQuantity: number;
  rowCount: number;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  finalTotal: number;
}

export interface SavedInvoice extends InvoiceState {
  id: string;
  updatedAt: string;
  totals: InvoiceTotals;
}

export interface StoreSettings {
  storeTitle: string;
  storeSubtitle: string;
  phone: string;
  address: string;
  enforceStockLimit: boolean;
  invoicePrefix: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
}

export interface BackupData {
  version: number;
  exportedAt: string;
  products: Product[];
  categories: Category[];
  cartItems?: CartItem[];
  currentInvoice: InvoiceState;
  savedInvoices: SavedInvoice[];
  settings: StoreSettings;
  customerProfile?: CustomerProfile;
  savedAddresses?: SavedAddress[];
  senderSettings?: SenderInfo;
}
