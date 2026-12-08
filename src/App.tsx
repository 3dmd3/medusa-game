import { useCallback, useMemo, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CategoryFilter } from './components/CategoryFilter';
import { CinematicBanner } from './components/CinematicBanner';
import { ConfirmDialog } from './components/ConfirmDialog';
import { CustomerAccountModal } from './components/CustomerAccountModal';
import { Dashboard } from './components/Dashboard';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InvoiceDrawer } from './components/InvoiceDrawer';
import { PrintableInvoice } from './components/PrintableInvoice';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductGrid } from './components/ProductGrid';
import { ToastContainer } from './components/Toast';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from './data/products';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  BackupData,
  CartItem,
  Category,
  CustomerProfile,
  DiscountType,
  InvoiceCustomer,
  InvoiceState,
  Product,
  RecipientInfo,
  SavedAddress,
  SavedInvoice,
  SenderInfo,
  ShippingDetails,
  StoreSettings,
  ToastMessage,
} from './types';
import {
  addressToRecipientSnapshot,
  createDeepSnapshot,
  hasNonEmptyRecipient,
} from './utils/addressValidation';
import { generateInvoiceNumber, getJalaliDate } from './utils/formatDate';
import { formatPrice, toPersianDigits } from './utils/formatPrice';
import { calculateInvoiceTotals } from './utils/invoiceCalculations';
import {
  buildBackupPayload,
  createEmptyInvoice,
  createEmptyShipping,
  DEFAULT_SENDER_SETTINGS,
  DEFAULT_STORE_SETTINGS,
  EMPTY_CUSTOMER_PROFILE,
  normalizeInvoiceSnapshot,
  STORAGE_KEYS,
} from './utils/storage';

export function App() {
  const [products, setProducts] = useLocalStorage<Product[]>(
    STORAGE_KEYS.PRODUCTS,
    INITIAL_PRODUCTS
  );
  const [categories, setCategories] = useLocalStorage<Category[]>(
    STORAGE_KEYS.CATEGORIES,
    INITIAL_CATEGORIES
  );
  const [cartItems, setCartItems] = useLocalStorage<CartItem[]>(
    STORAGE_KEYS.CART,
    []
  );
  const [settings, setSettings] = useLocalStorage<StoreSettings>(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_STORE_SETTINGS
  );
  const [customerProfile, setCustomerProfile] = useLocalStorage<CustomerProfile>(
    STORAGE_KEYS.CUSTOMER_PROFILE,
    EMPTY_CUSTOMER_PROFILE
  );
  const [savedAddresses, setSavedAddresses] = useLocalStorage<SavedAddress[]>(
    STORAGE_KEYS.SAVED_ADDRESSES,
    []
  );
  const [senderSettings, setSenderSettings] = useLocalStorage<SenderInfo>(
    STORAGE_KEYS.SENDER_SETTINGS,
    DEFAULT_SENDER_SETTINGS
  );
  const [currentInvoice, setCurrentInvoice] = useLocalStorage<InvoiceState>(
    STORAGE_KEYS.CURRENT_INVOICE,
    createEmptyInvoice(DEFAULT_STORE_SETTINGS.invoicePrefix, DEFAULT_SENDER_SETTINGS)
  );
  const [savedInvoices, setSavedInvoices] = useLocalStorage<SavedInvoice[]>(
    STORAGE_KEYS.SAVED_INVOICES,
    []
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('همه محصولات');
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [pendingAddressForInvoice, setPendingAddressForInvoice] =
    useState<SavedAddress | null>(null);
  const [printTargetInvoice, setPrintTargetInvoice] = useState<InvoiceState | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Normalize active invoice safely (preserves legacy drafts seamlessly)
  const normalizedCurrentInvoice = useMemo(
    () => normalizeInvoiceSnapshot(currentInvoice, senderSettings),
    [currentInvoice, senderSettings]
  );

  // Keep cart item unit prices & metadata synced with current product data
  const syncedCartItems = useMemo(() => {
    return cartItems.map((item) => {
      const live = products.find((p) => p.id === item.productId);
      if (!live) return item;
      return {
        ...item,
        code: live.code,
        name: live.name,
        englishName: live.englishName,
        category: live.category,
        unitPrice: live.price,
        maxStock: live.stock,
        image: live.image,
      };
    });
  }, [cartItems, products]);

  const cartSummary = useMemo(() => {
    const totalQuantity = syncedCartItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = syncedCartItems.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    return { totalQuantity, totalAmount };
  }, [syncedCartItems]);

  const invoiceTotals = useMemo(
    () =>
      calculateInvoiceTotals(
        normalizedCurrentInvoice.items,
        normalizedCurrentInvoice.discountType,
        normalizedCurrentInvoice.discountValue,
        normalizedCurrentInvoice.shippingCost
      ),
    [normalizedCurrentInvoice]
  );

  const printTotals = useMemo(() => {
    const target = printTargetInvoice ?? normalizedCurrentInvoice;
    return calculateInvoiceTotals(
      target.items,
      target.discountType,
      target.discountValue,
      target.shippingCost
    );
  }, [printTargetInvoice, normalizedCurrentInvoice]);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectCategory = useCallback(
    (categoryName: string) => {
      setSelectedFilter(categoryName);
      scrollToSection('products-section');
    },
    [scrollToSection]
  );

  // Shopping Cart Handlers
  const handleAddToCart = useCallback(
    (product: Product, quantity: number) => {
      if (product.stock <= 0 || product.stockStatus === 'ناموجود') {
        addToast('error', 'کالا ناموجود است', `«${product.name}» در حال حاضر موجودی ندارد.`);
        return;
      }

      const safeQty = Math.max(1, Math.floor(quantity));

      setCartItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.productId === product.id);
        const existingQty = existingIndex >= 0 ? prev[existingIndex].quantity : 0;
        let nextQty = existingQty + safeQty;

        if (settings.enforceStockLimit && nextQty > product.stock) {
          nextQty = product.stock;
          addToast(
            'warning',
            'حداکثر موجودی انبار اعمال شد',
            `موجودی «${product.name}» برابر ${toPersianDigits(product.stock)} عدد است.`
          );
        } else {
          addToast(
            'success',
            'به سبد خرید اضافه شد',
            `${toPersianDigits(safeQty)} عدد «${product.name}» در سبد خرید ثبت شد.`
          );
        }

        const nextItems = [...prev];
        if (existingIndex >= 0) {
          nextItems[existingIndex] = {
            ...nextItems[existingIndex],
            quantity: nextQty,
            unitPrice: product.price,
            maxStock: product.stock,
          };
        } else {
          nextItems.push({
            productId: product.id,
            code: product.code,
            name: product.name,
            englishName: product.englishName,
            category: product.category,
            unitPrice: product.price,
            quantity: nextQty,
            maxStock: product.stock,
            image: product.image,
          });
        }

        return nextItems;
      });
    },
    [addToast, setCartItems, settings.enforceStockLimit]
  );

  const handleUpdateCartQuantity = useCallback(
    (productId: number, nextQuantity: number) => {
      const liveProduct = products.find((p) => p.id === productId);
      const maxStock = liveProduct ? liveProduct.stock : 9999;

      let clamped = Math.max(1, Math.floor(nextQuantity));
      if (settings.enforceStockLimit && clamped > maxStock) {
        clamped = Math.max(1, maxStock);
        addToast(
          'warning',
          'محدودیت موجودی انبار',
          `حداکثر تعداد قابل سفارش برای این کالا ${toPersianDigits(maxStock)} عدد است.`
        );
      }

      setCartItems((prev) =>
        prev.map((item) =>
          item.productId === productId ? { ...item, quantity: clamped, maxStock } : item
        )
      );
    },
    [addToast, products, setCartItems, settings.enforceStockLimit]
  );

  const handleRemoveCartItem = useCallback(
    (productId: number) => {
      setCartItems((prev) => prev.filter((item) => item.productId !== productId));
      addToast('info', 'محصول از سبد خرید حذف شد');
    },
    [addToast, setCartItems]
  );

  const handleClearCart = useCallback(() => {
    setCartItems([]);
    addToast('info', 'سبد خرید خالی شد');
  }, [addToast, setCartItems]);

  // Transfer Cart -> Invoice Builder cleanly without duplicating rows
  const handleProceedToInvoice = useCallback(() => {
    if (syncedCartItems.length === 0) {
      addToast('warning', 'سبد خرید خالی است');
      return;
    }

    setCurrentInvoice((prev) => ({
      ...normalizeInvoiceSnapshot(prev, senderSettings),
      items: syncedCartItems.map((item) => ({ ...item })),
    }));
    setCartOpen(false);
    setInvoiceOpen(true);
    addToast(
      'success',
      'اقلام سبد خرید به پیش‌فاکتور منتقل شد',
      `${toPersianDigits(cartSummary.totalQuantity)} قلم کالا آماده ثبت اطلاعات خریدار و صدور فاکتور است.`
    );
  }, [
    addToast,
    cartSummary.totalQuantity,
    senderSettings,
    setCurrentInvoice,
    syncedCartItems,
  ]);

  // Customer Account Panel Handlers
  const handleSaveProfile = useCallback(
    (nextProfile: CustomerProfile) => {
      setCustomerProfile(createDeepSnapshot(nextProfile));
      addToast('success', 'اطلاعات پروفایل کاربری با موفقیت ذخیره شد');
    },
    [addToast, setCustomerProfile]
  );

  const handleClearProfile = useCallback(() => {
    setCustomerProfile(createDeepSnapshot(EMPTY_CUSTOMER_PROFILE));
    addToast('info', 'اطلاعات پروفایل کاربری پاک شد');
  }, [addToast, setCustomerProfile]);

  const handleSaveAddress = useCallback(
    (addr: SavedAddress, isNew: boolean) => {
      setSavedAddresses((prev) => {
        const shouldBeDefault = addr.isDefault || prev.length === 0;
        const cleanedAddr = createDeepSnapshot({ ...addr, isDefault: shouldBeDefault });

        if (isNew) {
          const updatedPrev = shouldBeDefault
            ? prev.map((item) => ({ ...item, isDefault: false }))
            : prev;
          return [cleanedAddr, ...updatedPrev];
        }

        return prev.map((item) => {
          if (item.id === cleanedAddr.id) return cleanedAddr;
          return shouldBeDefault ? { ...item, isDefault: false } : item;
        });
      });

      addToast(
        'success',
        isNew ? 'نشانی جدید در دفترچه ذخیره شد' : 'تغییرات نشانی ذخیره شد',
        addr.title
      );
    },
    [addToast, setSavedAddresses]
  );

  const handleDeleteAddress = useCallback(
    (id: string) => {
      setSavedAddresses((prev) => {
        const filtered = prev.filter((a) => a.id !== id);
        if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
          filtered[0] = { ...filtered[0], isDefault: true };
        }
        return filtered;
      });
      addToast('info', 'نشانی از دفترچه حذف شد');
    },
    [addToast, setSavedAddresses]
  );

  const handleSetDefaultAddress = useCallback(
    (id: string) => {
      setSavedAddresses((prev) =>
        prev.map((item) => ({ ...item, isDefault: item.id === id }))
      );
      addToast('success', 'آدرس پیش‌فرض بروزرسانی شد');
    },
    [addToast, setSavedAddresses]
  );

  const applyAddressSnapshotToInvoice = useCallback(
    (addr: SavedAddress) => {
      const snapshot = addressToRecipientSnapshot(addr);
      setCurrentInvoice((prev) => ({
        ...normalizeInvoiceSnapshot(prev, senderSettings),
        recipient: snapshot,
      }));
      setAccountOpen(false);
      setInvoiceOpen(true);
      addToast(
        'success',
        'نشانی گیرنده در فاکتور ثبت شد',
        `نشانی «${addr.title}» به مشخصات گیرنده منتقل شد.`
      );
    },
    [addToast, senderSettings, setCurrentInvoice]
  );

  const handleSelectAddressForInvoice = useCallback(
    (addr: SavedAddress) => {
      if (hasNonEmptyRecipient(normalizedCurrentInvoice.recipient)) {
        setPendingAddressForInvoice(addr);
        return;
      }
      applyAddressSnapshotToInvoice(addr);
    },
    [applyAddressSnapshotToInvoice, normalizedCurrentInvoice.recipient]
  );

  // Invoice Quantity / Customer / Shipping Handlers
  const handleUpdateInvoiceQuantity = useCallback(
    (productId: number, nextQuantity: number) => {
      const liveProduct = products.find((p) => p.id === productId);
      const maxStock = liveProduct ? liveProduct.stock : 9999;

      let clamped = Math.max(1, Math.floor(nextQuantity));
      if (settings.enforceStockLimit && clamped > maxStock) {
        clamped = Math.max(1, maxStock);
        addToast(
          'warning',
          'محدودیت موجودی انبار',
          `حداکثر تعداد قابل سفارش برای این کالا ${toPersianDigits(maxStock)} عدد است.`
        );
      }

      setCurrentInvoice((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.productId === productId ? { ...item, quantity: clamped, maxStock } : item
        ),
      }));
    },
    [addToast, products, setCurrentInvoice, settings.enforceStockLimit]
  );

  const handleRemoveInvoiceItem = useCallback(
    (productId: number) => {
      setCurrentInvoice((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.productId !== productId),
      }));
      addToast('info', 'ردیف کالا از فاکتور حذف شد');
    },
    [addToast, setCurrentInvoice]
  );

  const handleUpdateCustomer = useCallback(
    (patch: Partial<InvoiceCustomer>) => {
      setCurrentInvoice((prev) => ({
        ...prev,
        customer: { ...prev.customer, ...patch },
      }));
    },
    [setCurrentInvoice]
  );

  const handleUpdateSender = useCallback(
    (nextSender: SenderInfo) => {
      setCurrentInvoice((prev) => ({
        ...normalizeInvoiceSnapshot(prev, senderSettings),
        sender: createDeepSnapshot(nextSender),
      }));
    },
    [senderSettings, setCurrentInvoice]
  );

  const handleSaveDefaultSender = useCallback(
    (nextDefaults: SenderInfo) => {
      setSenderSettings(createDeepSnapshot(nextDefaults));
      addToast('success', 'اطلاعات پیش‌فرض فرستنده ذخیره شد');
    },
    [addToast, setSenderSettings]
  );

  const handleUpdateRecipient = useCallback(
    (nextRecipient: RecipientInfo) => {
      setCurrentInvoice((prev) => ({
        ...normalizeInvoiceSnapshot(prev, senderSettings),
        recipient: createDeepSnapshot(nextRecipient),
      }));
    },
    [senderSettings, setCurrentInvoice]
  );

  const handleUpdateShipping = useCallback(
    (patch: Partial<ShippingDetails>) => {
      setCurrentInvoice((prev) => {
        const normalized = normalizeInvoiceSnapshot(prev, senderSettings);
        return {
          ...normalized,
          shipping: {
            ...(normalized.shipping ?? createEmptyShipping()),
            ...patch,
          },
        };
      });
    },
    [senderSettings, setCurrentInvoice]
  );

  const handleSaveInvoice = useCallback(() => {
    if (normalizedCurrentInvoice.items.length === 0) {
      addToast('error', 'امکان ذخیره فاکتور خالی وجود ندارد');
      return;
    }

    const totals = calculateInvoiceTotals(
      normalizedCurrentInvoice.items,
      normalizedCurrentInvoice.discountType,
      normalizedCurrentInvoice.discountValue,
      normalizedCurrentInvoice.shippingCost
    );

    const now = new Date().toISOString();
    const recordId = normalizedCurrentInvoice.id || `inv-${Date.now()}`;

    // Store deep immutable snapshots so future profile/address/sender edits never mutate history
    const savedRecord: SavedInvoice = createDeepSnapshot({
      ...normalizedCurrentInvoice,
      id: recordId,
      jalaliDate: normalizedCurrentInvoice.jalaliDate || getJalaliDate(now),
      updatedAt: now,
      totals,
    });

    setSavedInvoices((prev) => {
      const idx = prev.findIndex((i) => i.id === recordId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = savedRecord;
        return next;
      }
      return [savedRecord, ...prev];
    });

    setCurrentInvoice((prev) => ({ ...prev, id: recordId }));
    addToast(
      'success',
      'فاکتور با موفقیت ذخیره شد',
      `شماره ${savedRecord.invoiceNumber} به مبلغ ${formatPrice(totals.finalTotal)}`
    );
  }, [addToast, normalizedCurrentInvoice, setCurrentInvoice, setSavedInvoices]);

  const triggerPrint = useCallback(
    (invoiceToPrint: InvoiceState) => {
      const snapshot = createDeepSnapshot(
        normalizeInvoiceSnapshot(invoiceToPrint, senderSettings)
      );
      setPrintTargetInvoice(snapshot);
      window.setTimeout(() => {
        window.print();
      }, 80);
    },
    [senderSettings]
  );

  const handleClearInvoice = useCallback(() => {
    setCurrentInvoice((prev) => ({
      ...createEmptyInvoice(settings.invoicePrefix, senderSettings),
      invoiceNumber: prev.invoiceNumber,
    }));
    addToast('info', 'اقلام و اطلاعات پیش‌فاکتور پاک شد');
  }, [addToast, senderSettings, setCurrentInvoice, settings.invoicePrefix]);

  const handleNewInvoice = useCallback(() => {
    const fresh = createEmptyInvoice(settings.invoicePrefix, senderSettings);
    fresh.invoiceNumber = generateInvoiceNumber(settings.invoicePrefix);
    setCurrentInvoice(fresh);
    addToast('success', 'پیش‌فاکتور جدید ایجاد شد', `شماره: ${fresh.invoiceNumber}`);
  }, [addToast, senderSettings, setCurrentInvoice, settings.invoicePrefix]);

  // Admin Handlers
  const handleSaveProduct = useCallback(
    (product: Product, isNew: boolean) => {
      setProducts((prev) => {
        if (isNew) return [product, ...prev];
        return prev.map((p) => (p.id === product.id ? product : p));
      });
      setCartItems((prev) =>
        prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                code: product.code,
                name: product.name,
                category: product.category,
                unitPrice: product.price,
                maxStock: product.stock,
                image: product.image,
              }
            : item
        )
      );
      setCurrentInvoice((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                code: product.code,
                name: product.name,
                category: product.category,
                unitPrice: product.price,
                maxStock: product.stock,
                image: product.image,
              }
            : item
        ),
      }));
      addToast(
        'success',
        isNew ? 'محصول جدید ثبت شد' : 'تغییرات محصول ذخیره شد',
        product.name
      );
    },
    [addToast, setCartItems, setCurrentInvoice, setProducts]
  );

  const handleDeleteProduct = useCallback(
    (productId: number) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCartItems((prev) => prev.filter((item) => item.productId !== productId));
      addToast('info', 'محصول از لیست کالاها حذف شد');
    },
    [addToast, setCartItems, setProducts]
  );

  const handleAddCategory = useCallback(
    (name: string) => {
      if (categories.some((c) => c.name === name)) {
        addToast('warning', 'این دسته‌بندی از قبل وجود دارد');
        return;
      }
      const newCat: Category = {
        id: `cat-${Date.now()}`,
        name,
        iconName: 'Tag',
        image: '',
        description: '',
      };
      setCategories((prev) => [...prev, newCat]);
      addToast('success', 'دسته‌بندی جدید اضافه شد', name);
    },
    [addToast, categories, setCategories]
  );

  const handleRenameCategory = useCallback(
    (id: string, newName: string) => {
      const target = categories.find((c) => c.id === id);
      if (!target) return;
      const oldName = target.name;
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, name: newName } : c))
      );
      setProducts((prev) =>
        prev.map((p) => (p.category === oldName ? { ...p, category: newName } : p))
      );
      addToast('success', 'نام دسته‌بندی بروزرسانی شد');
    },
    [addToast, categories, setCategories, setProducts]
  );

  const handleDeleteCategory = useCallback(
    (id: string, reassignToCategory?: string) => {
      const target = categories.find((c) => c.id === id);
      if (!target) return;
      if (reassignToCategory) {
        setProducts((prev) =>
          prev.map((p) =>
            p.category === target.name ? { ...p, category: reassignToCategory } : p
          )
        );
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      addToast('info', 'دسته‌بندی حذف شد', target.name);
    },
    [addToast, categories, setCategories, setProducts]
  );

  const handleLoadInvoiceForEdit = useCallback(
    (inv: SavedInvoice) => {
      const { totals: _totals, updatedAt: _updatedAt, ...rest } = inv;
      setCurrentInvoice(createDeepSnapshot(normalizeInvoiceSnapshot(rest, senderSettings)));
      setAdminOpen(false);
      setInvoiceOpen(true);
      addToast('info', 'فاکتور برای ویرایش بارگذاری شد', inv.invoiceNumber);
    },
    [addToast, senderSettings, setCurrentInvoice]
  );

  const handleDeleteSavedInvoice = useCallback(
    (invoiceId: string) => {
      setSavedInvoices((prev) => prev.filter((i) => i.id !== invoiceId));
      addToast('info', 'فاکتور از تاریخچه حذف شد');
    },
    [addToast, setSavedInvoices]
  );

  const handleExportBackup = useCallback(() => {
    const payload = buildBackupPayload({
      products,
      categories,
      cartItems: syncedCartItems,
      currentInvoice: normalizedCurrentInvoice,
      savedInvoices,
      settings,
      customerProfile,
      savedAddresses,
      senderSettings,
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medusa-game-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('success', 'فایل پشتیبان JSON با موفقیت دانلود شد');
  }, [
    addToast,
    categories,
    customerProfile,
    normalizedCurrentInvoice,
    products,
    savedAddresses,
    savedInvoices,
    senderSettings,
    settings,
    syncedCartItems,
  ]);

  const handleRestoreBackup = useCallback(
    (data: BackupData) => {
      setProducts(data.products);
      setCategories(data.categories);
      if (Array.isArray(data.cartItems)) {
        setCartItems(data.cartItems);
      }
      setCurrentInvoice(data.currentInvoice);
      setSavedInvoices(data.savedInvoices);
      setSettings(data.settings);
      if (data.customerProfile) {
        setCustomerProfile(data.customerProfile);
      }
      if (Array.isArray(data.savedAddresses)) {
        setSavedAddresses(data.savedAddresses);
      }
      if (data.senderSettings) {
        setSenderSettings(data.senderSettings);
      }
      addToast('success', 'اطلاعات فروشگاه از فایل پشتیبان بازیابی شد');
    },
    [
      addToast,
      setCartItems,
      setCategories,
      setCurrentInvoice,
      setCustomerProfile,
      setProducts,
      setSavedAddresses,
      setSavedInvoices,
      setSenderSettings,
      setSettings,
    ]
  );

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured),
    [products]
  );

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] transition-colors">
      <div className="no-print flex min-h-screen flex-col">
        <Header
          products={products}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectSearchProduct={(product) => setDetailProduct(product)}
          onScrollToSection={scrollToSection}
          onSelectFeaturedFilter={() => {
            setSelectedFilter('همه محصولات');
            setSearchQuery('');
            scrollToSection('products-section');
          }}
          onOpenCart={() => setCartOpen(true)}
          onOpenInvoice={() => setInvoiceOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
          onOpenAccount={() => setAccountOpen(true)}
          cartTotalQty={cartSummary.totalQuantity}
          cartTotalAmount={cartSummary.totalAmount}
        />

        <main className="flex-1">
          <Hero
            featuredProducts={featuredProducts.length > 0 ? featuredProducts : products}
            onExploreProducts={() => scrollToSection('products-section')}
            onOpenInvoice={() => setInvoiceOpen(true)}
            onSelectProduct={(p) => setDetailProduct(p)}
            onAddToCart={handleAddToCart}
          />

          <CategoryFilter
            categories={categories}
            products={products}
            selectedCategory={selectedFilter}
            onSelectCategory={handleSelectCategory}
          />

          <ProductGrid
            products={products}
            selectedFilter={selectedFilter}
            onSelectFilter={setSelectedFilter}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            enforceStockLimit={settings.enforceStockLimit}
            onAddToCart={handleAddToCart}
            onViewDetails={(p) => setDetailProduct(p)}
          />

          <CinematicBanner
            onExploreGalaxy={() => scrollToSection('products-section')}
          />
        </main>

        <Footer
          settings={settings}
          onScrollToSection={scrollToSection}
          onOpenCart={() => setCartOpen(true)}
          onOpenInvoice={() => setInvoiceOpen(true)}
          onOpenAccount={() => setAccountOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      </div>

      {/* Floating Mobile Shopping Cart Shortcut */}
      {cartSummary.totalQuantity > 0 &&
        !cartOpen &&
        !invoiceOpen &&
        !adminOpen &&
        !accountOpen && (
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="no-print glass-panel-strong fixed bottom-4 right-4 z-30 flex items-center gap-2.5 rounded-2xl border-[var(--primary)]/45 px-4 py-3 text-xs font-bold text-[var(--text-primary)] shadow-2xl transition-transform hover:scale-[1.02] md:hidden"
          >
            <ShoppingCart className="h-4 w-4 text-[var(--primary)]" />
            <span>سبد خرید:</span>
            <span className="tabular-nums">{toPersianDigits(cartSummary.totalQuantity)} قلم</span>
            <span aria-hidden="true" className="text-[var(--text-secondary)]">
              ·
            </span>
            <span className="tabular-nums text-[var(--primary)]">
              {formatPrice(cartSummary.totalAmount)}
            </span>
          </button>
        )}

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={detailProduct}
        enforceStockLimit={settings.enforceStockLimit}
        onClose={() => setDetailProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Shopping Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        items={syncedCartItems}
        products={products}
        enforceStockLimit={settings.enforceStockLimit}
        onClose={() => setCartOpen(false)}
        onContinueShopping={() => {
          setCartOpen(false);
          scrollToSection('products-section');
        }}
        onProceedToInvoice={handleProceedToInvoice}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
      />

      {/* Customer Account Panel (پنل کاربری) */}
      <CustomerAccountModal
        open={accountOpen}
        profile={customerProfile}
        addresses={savedAddresses}
        onClose={() => setAccountOpen(false)}
        onSaveProfile={handleSaveProfile}
        onClearProfile={handleClearProfile}
        onSaveAddress={handleSaveAddress}
        onDeleteAddress={handleDeleteAddress}
        onSetDefaultAddress={handleSetDefaultAddress}
        onSelectAddressForInvoice={handleSelectAddressForInvoice}
        onNotifyError={(msg) => addToast('error', 'خطا', msg)}
      />

      {/* Confirm Overwriting Existing Invoice Recipient when Selecting from Address Book */}
      <ConfirmDialog
        open={Boolean(pendingAddressForInvoice)}
        title="جایگزینی مشخصات گیرنده در پیش‌فاکتور"
        message={
          pendingAddressForInvoice
            ? `در پیش‌فاکتور فعلی اطلاعات گیرنده وارد شده است. آیا با نشانی «${pendingAddressForInvoice.title}» جایگزین شود؟`
            : ''
        }
        confirmLabel="بله، جایگزین شود"
        cancelLabel="انصراف"
        variant="primary"
        onConfirm={() => {
          const target = pendingAddressForInvoice;
          setPendingAddressForInvoice(null);
          if (target) applyAddressSnapshotToInvoice(target);
        }}
        onCancel={() => setPendingAddressForInvoice(null)}
      />

      {/* Wholesale Invoice Builder Drawer */}
      <InvoiceDrawer
        open={invoiceOpen}
        invoice={normalizedCurrentInvoice}
        totals={invoiceTotals}
        products={products}
        enforceStockLimit={settings.enforceStockLimit}
        cartCount={cartSummary.totalQuantity}
        customerProfile={customerProfile}
        savedAddresses={savedAddresses}
        onImportFromCart={handleProceedToInvoice}
        onClose={() => setInvoiceOpen(false)}
        onUpdateCustomer={handleUpdateCustomer}
        onUpdateSender={handleUpdateSender}
        onSaveDefaultSender={handleSaveDefaultSender}
        onUpdateRecipient={handleUpdateRecipient}
        onUpdateShipping={handleUpdateShipping}
        onUpdateQuantity={handleUpdateInvoiceQuantity}
        onRemoveItem={handleRemoveInvoiceItem}
        onChangeDiscountType={(discountType: DiscountType) =>
          setCurrentInvoice((prev) => ({ ...prev, discountType }))
        }
        onChangeDiscountValue={(discountValue: number) =>
          setCurrentInvoice((prev) => ({ ...prev, discountValue }))
        }
        onChangeShippingCost={(shippingCost: number) =>
          setCurrentInvoice((prev) => ({ ...prev, shippingCost }))
        }
        onSaveInvoice={handleSaveInvoice}
        onPrintInvoice={() => triggerPrint(normalizedCurrentInvoice)}
        onClearInvoice={handleClearInvoice}
        onNewInvoice={handleNewInvoice}
        onOpenAccountPanel={() => setAccountOpen(true)}
        onNotifyInfo={(title, description) => addToast('info', title, description)}
        onNotifyError={(title, description) => addToast('error', title, description)}
      />

      {/* Store Administration Panel */}
      <Dashboard
        open={adminOpen}
        products={products}
        categories={categories}
        savedInvoices={savedInvoices}
        settings={settings}
        onClose={() => setAdminOpen(false)}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        onAddCategory={handleAddCategory}
        onRenameCategory={handleRenameCategory}
        onDeleteCategory={handleDeleteCategory}
        onLoadInvoiceForEdit={handleLoadInvoiceForEdit}
        onReprintInvoice={(inv) => triggerPrint(inv)}
        onDeleteSavedInvoice={handleDeleteSavedInvoice}
        onUpdateSettings={(nextSettings) => {
          setSettings(nextSettings);
          addToast('success', 'تنظیمات فروشگاه ذخیره شد');
        }}
        onExportBackup={handleExportBackup}
        onRestoreBackup={handleRestoreBackup}
        onNotifyError={(msg) => addToast('error', 'خطا', msg)}
      />

      {/* Formal A4 Printable Invoice */}
      <PrintableInvoice
        invoice={
          printTargetInvoice
            ? normalizeInvoiceSnapshot(printTargetInvoice, senderSettings)
            : normalizedCurrentInvoice
        }
        totals={printTotals}
        settings={settings}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;

