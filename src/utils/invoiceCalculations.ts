import { DiscountType, InvoiceItem, InvoiceTotals } from '../types';

export function calculateSubtotal(items: InvoiceItem[]): number {
  const raw = items.reduce((sum, item) => {
    const qty = Number.isFinite(item.quantity) && item.quantity > 0 ? Math.floor(item.quantity) : 0;
    const price = Number.isFinite(item.unitPrice) && item.unitPrice >= 0 ? Math.round(item.unitPrice) : 0;
    return sum + qty * price;
  }, 0);
  return Math.max(0, Math.round(raw));
}

export function calculateDiscountAmount(
  subtotal: number,
  discountType: DiscountType,
  discountValue: number
): number {
  if (subtotal <= 0 || !Number.isFinite(discountValue) || discountValue <= 0) {
    return 0;
  }

  if (discountType === 'percentage') {
    const clampedPct = Math.min(100, Math.max(0, discountValue));
    const calculated = Math.round((subtotal * clampedPct) / 100);
    return Math.min(subtotal, Math.max(0, calculated));
  }

  const fixed = Math.round(discountValue);
  return Math.min(subtotal, Math.max(0, fixed));
}

export function calculateInvoiceTotals(
  items: InvoiceItem[],
  discountType: DiscountType,
  discountValue: number,
  shippingCost: number
): InvoiceTotals {
  const totalQuantity = items.reduce((sum, item) => {
    const qty = Number.isFinite(item.quantity) && item.quantity > 0 ? Math.floor(item.quantity) : 0;
    return sum + qty;
  }, 0);

  const subtotal = calculateSubtotal(items);
  const discountAmount = calculateDiscountAmount(subtotal, discountType, discountValue);
  const safeShipping =
    Number.isFinite(shippingCost) && shippingCost > 0 ? Math.round(shippingCost) : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount) + safeShipping;

  return {
    totalQuantity,
    rowCount: items.length,
    subtotal,
    discountAmount,
    shippingCost: safeShipping,
    finalTotal: Math.round(finalTotal),
  };
}
