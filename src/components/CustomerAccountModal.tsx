import React, { useEffect, useState } from 'react';
import {
  BookUser,
  CheckCircle2,
  Edit3,
  MapPin,
  MapPinned,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Send,
  Star,
  Trash2,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { CustomerProfile, SavedAddress } from '../types';
import {
  formatFullAddress,
  normalizePhoneNumber,
  normalizePostalCode,
  validateAddressInput,
  validateCustomerProfile,
} from '../utils/addressValidation';
import { toPersianDigits } from '../utils/formatPrice';
import { EMPTY_CUSTOMER_PROFILE } from '../utils/storage';
import { AddressFormFields } from './AddressFormFields';
import { ConfirmDialog } from './ConfirmDialog';
import { Logo } from './Logo';

type AccountTab = 'personal' | 'contact' | 'addressBook' | 'manageAddress';

interface CustomerAccountModalProps {
  open: boolean;
  profile: CustomerProfile;
  addresses: SavedAddress[];
  onClose: () => void;
  onSaveProfile: (nextProfile: CustomerProfile) => void;
  onClearProfile: () => void;
  onSaveAddress: (addr: SavedAddress, isNew: boolean) => void;
  onDeleteAddress: (id: string) => void;
  onSetDefaultAddress: (id: string) => void;
  onSelectAddressForInvoice: (addr: SavedAddress) => void;
  onNotifyError: (msg: string) => void;
}

type AddressDraft = Omit<SavedAddress, 'id'>;

function createEmptyAddressDraft(
  profile: CustomerProfile,
  hasExistingAddresses: boolean
): AddressDraft {
  return {
    title: hasExistingAddresses ? '' : 'آدرس فروشگاه',
    firstName: profile.firstName || '',
    lastName: profile.lastName || '',
    phone: profile.phone || '',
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
    isDefault: !hasExistingAddresses,
  };
}

export const CustomerAccountModal: React.FC<CustomerAccountModalProps> = ({
  open,
  profile,
  addresses,
  onClose,
  onSaveProfile,
  onClearProfile,
  onSaveAddress,
  onDeleteAddress,
  onSetDefaultAddress,
  onSelectAddressForInvoice,
  onNotifyError,
}) => {
  const [activeTab, setActiveTab] = useState<AccountTab>('personal');
  const [profileDraft, setProfileDraft] = useState<CustomerProfile>(profile);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [confirmClearProfileOpen, setConfirmClearProfileOpen] = useState(false);

  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressDraft, setAddressDraft] = useState<AddressDraft>(() =>
    createEmptyAddressDraft(profile, addresses.length > 0)
  );
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});
  const [deleteAddressTarget, setDeleteAddressTarget] = useState<SavedAddress | null>(null);

  const hasSavedProfile = Boolean(
    profile.firstName.trim() || profile.lastName.trim() || profile.phone.trim()
  );

  useEffect(() => {
    if (open) {
      setProfileDraft(profile);
      setProfileErrors({});
      setIsEditingProfile(
        !(profile.firstName.trim() || profile.lastName.trim() || profile.phone.trim())
      );
    }
  }, [open, profile]);

  if (!open) return null;

  const handleSaveProfileClick = () => {
    const normalized: CustomerProfile = {
      firstName: profileDraft.firstName.trim(),
      lastName: profileDraft.lastName.trim(),
      phone: normalizePhoneNumber(profileDraft.phone),
      alternatePhone: profileDraft.alternatePhone.trim()
        ? normalizePhoneNumber(profileDraft.alternatePhone)
        : '',
    };

    const validation = validateCustomerProfile(normalized);
    if (!validation.valid) {
      setProfileErrors(validation.errors);
      setIsEditingProfile(true);
      if (
        (validation.errors.firstName || validation.errors.lastName) &&
        activeTab === 'contact'
      ) {
        setActiveTab('personal');
      } else if (
        (validation.errors.phone || validation.errors.alternatePhone) &&
        activeTab === 'personal' &&
        !validation.errors.firstName &&
        !validation.errors.lastName
      ) {
        setActiveTab('contact');
      }
      onNotifyError('لطفاً خطاهای فرم اطلاعات کاربری را بررسی و اصلاح کنید.');
      return;
    }

    setProfileErrors({});
    setProfileDraft(normalized);
    setIsEditingProfile(false);
    onSaveProfile(normalized);
  };

  const handleCancelProfileEdit = () => {
    setProfileDraft(profile);
    setProfileErrors({});
    if (hasSavedProfile) {
      setIsEditingProfile(false);
    }
  };

  const handleStartAddAddress = () => {
    setEditingAddressId(null);
    setAddressDraft(createEmptyAddressDraft(profile, addresses.length > 0));
    setAddressErrors({});
    setActiveTab('manageAddress');
  };

  const handleStartEditAddress = (addr: SavedAddress) => {
    setEditingAddressId(addr.id);
    const { id: _id, ...rest } = addr;
    setAddressDraft({ ...rest });
    setAddressErrors({});
    setActiveTab('manageAddress');
  };

  const handleSubmitAddress = (e: React.FormEvent) => {
    e.preventDefault();

    const cleaned: AddressDraft = {
      ...addressDraft,
      title: addressDraft.title.trim(),
      firstName: addressDraft.firstName.trim(),
      lastName: addressDraft.lastName.trim(),
      phone: normalizePhoneNumber(addressDraft.phone),
      province: addressDraft.province.trim(),
      city: addressDraft.city.trim(),
      district: addressDraft.district.trim(),
      neighborhood: addressDraft.neighborhood.trim(),
      street: addressDraft.street.trim(),
      alley: addressDraft.alley.trim(),
      plaque: addressDraft.plaque.trim(),
      unit: addressDraft.unit.trim(),
      postalCode: normalizePostalCode(addressDraft.postalCode),
      additionalNotes: addressDraft.additionalNotes.trim(),
    };

    const validation = validateAddressInput(cleaned);
    if (!validation.valid) {
      setAddressErrors(validation.errors);
      onNotifyError('لطفاً فیلدهای الزامی نشانی و شماره تماس معتبر را تکمیل کنید.');
      return;
    }

    const id =
      editingAddressId ??
      `addr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    onSaveAddress({ id, ...cleaned }, editingAddressId === null);
    setEditingAddressId(null);
    setAddressErrors({});
    setAddressDraft(createEmptyAddressDraft(profile, true));
    setActiveTab('addressBook');
  };

  const inputClass =
    'h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/55 transition-colors focus:border-[var(--primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-65';

  return (
    <>
      <div
        className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 sm:p-5 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-panel-title"
        onClick={onClose}
      >
        <div
          className="glass-panel-strong flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Sticky Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)]/70 bg-[var(--surface-muted)]/70 px-4 py-3.5 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <Logo size="sm" showWordmark={false} />
              <div>
                <h2
                  id="customer-panel-title"
                  className="text-sm font-extrabold text-[var(--text-primary)] sm:text-base"
                >
                  پنل کاربری | حساب مشتری مدوسا گیم
                </h2>
                <p className="text-[11px] text-[var(--text-secondary)] sm:text-xs">
                  مدیریت اطلاعات شخصی، شماره تماس و دفترچه نشانی‌های ثبت سفارش
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="glass-subtle inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
            >
              <span>بستن پنل</span>
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Four Organized Sections Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto border-b border-[var(--border)]/70 bg-[var(--surface-muted)]/45 px-4 py-2.5 sm:px-6">
            {[
              { id: 'personal', label: 'اطلاعات شخصی', Icon: User },
              { id: 'contact', label: 'اطلاعات تماس', Icon: Phone },
              {
                id: 'addressBook',
                label: `دفترچه نشانی‌ها (${toPersianDigits(addresses.length)})`,
                Icon: BookUser,
              },
              {
                id: 'manageAddress',
                label: editingAddressId ? 'ویرایش آدرس' : 'مدیریت آدرس‌ها',
                Icon: MapPinned,
              },
            ].map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id as AccountTab)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--primary)] text-white shadow-md shadow-[var(--primary)]/20'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Scrollable Tab Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {/* Section 1: اطلاعات شخصی */}
            {activeTab === 'personal' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/85 p-4 sm:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)]/12 text-[var(--primary)]">
                        <UserCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                          اطلاعات شخصی
                        </h3>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          نام و نام خانوادگی به‌صورت جداگانه ذخیره و در پیش‌فاکتور استفاده می‌شود
                        </p>
                      </div>
                    </div>

                    {hasSavedProfile && !isEditingProfile && (
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(true)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)]"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[var(--primary)]" />
                        <span>ویرایش اطلاعات</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                        نام <span className="text-[var(--color-danger)]">*</span>
                      </label>
                      <input
                        type="text"
                        value={profileDraft.firstName}
                        disabled={!isEditingProfile}
                        onChange={(e) => {
                          setProfileDraft({ ...profileDraft, firstName: e.target.value });
                          if (profileErrors.firstName) {
                            setProfileErrors({ ...profileErrors, firstName: '' });
                          }
                        }}
                        placeholder="مثلاً: علی"
                        className={`${inputClass} ${
                          profileErrors.firstName ? 'border-[var(--color-danger)]' : ''
                        }`}
                      />
                      {profileErrors.firstName && (
                        <p className="mt-1 text-[11px] text-[var(--color-danger)]">
                          {profileErrors.firstName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                        نام خانوادگی <span className="text-[var(--color-danger)]">*</span>
                      </label>
                      <input
                        type="text"
                        value={profileDraft.lastName}
                        disabled={!isEditingProfile}
                        onChange={(e) => {
                          setProfileDraft({ ...profileDraft, lastName: e.target.value });
                          if (profileErrors.lastName) {
                            setProfileErrors({ ...profileErrors, lastName: '' });
                          }
                        }}
                        placeholder="مثلاً: محمدی"
                        className={`${inputClass} ${
                          profileErrors.lastName ? 'border-[var(--color-danger)]' : ''
                        }`}
                      />
                      {profileErrors.lastName && (
                        <p className="mt-1 text-[11px] text-[var(--color-danger)]">
                          {profileErrors.lastName}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quick link to Contact Info when editing or viewing */}
                  <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                        <Phone className="h-3.5 w-3.5 text-[var(--primary)]" />
                        <span>شماره موبایل ثبت‌شده:</span>
                        <span
                          dir="ltr"
                          className="tabular-nums font-mono font-bold text-[var(--text-primary)]"
                        >
                          {profileDraft.phone ? toPersianDigits(profileDraft.phone) : 'ثبت نشده'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('contact')}
                        className="font-semibold text-[var(--primary)] hover:underline"
                      >
                        تنظیم اطلاعات تماس
                      </button>
                    </div>
                  </div>

                  {/* Profile Actions */}
                  <div className="mt-6 flex flex-col gap-2.5 border-t border-[var(--border)] pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      {isEditingProfile ? (
                        <>
                          <button
                            type="button"
                            onClick={handleSaveProfileClick}
                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white transition-colors hover:bg-emerald-500 sm:w-auto"
                          >
                            <Save className="h-4 w-4" />
                            <span>ذخیره اطلاعات</span>
                          </button>

                          {hasSavedProfile && (
                            <button
                              type="button"
                              onClick={handleCancelProfileEdit}
                              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)] sm:w-auto"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>لغو تغییرات</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(true)}
                          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-xs font-bold text-white transition-opacity hover:opacity-95 sm:w-auto"
                        >
                          <Edit3 className="h-4 w-4" />
                          <span>ویرایش اطلاعات</span>
                        </button>
                      )}
                    </div>

                    {hasSavedProfile && (
                      <button
                        type="button"
                        onClick={() => setConfirmClearProfileOpen(true)}
                        className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 text-xs font-semibold text-[var(--color-danger)] transition-colors hover:bg-red-500/20 sm:w-auto"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>پاک کردن اطلاعات</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Section 2: اطلاعات تماس */}
            {activeTab === 'contact' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/85 p-4 sm:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--secondary)]/12 text-[var(--secondary)]">
                        <Phone className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                          اطلاعات تماس
                        </h3>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          شماره موبایل با اعداد فارسی و انگلیسی و فرمت‌های ۰۹، ۹۸۹ یا +۹۸۹ پشتیبانی می‌شود
                        </p>
                      </div>
                    </div>

                    {hasSavedProfile && !isEditingProfile && (
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(true)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)]"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[var(--primary)]" />
                        <span>ویرایش اطلاعات</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                        شماره موبایل <span className="text-[var(--color-danger)]">*</span>
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={profileDraft.phone}
                        disabled={!isEditingProfile}
                        onChange={(e) => {
                          setProfileDraft({ ...profileDraft, phone: e.target.value });
                          if (profileErrors.phone) {
                            setProfileErrors({ ...profileErrors, phone: '' });
                          }
                        }}
                        placeholder="09123456789"
                        className={`tabular-nums text-right font-mono ${inputClass} ${
                          profileErrors.phone ? 'border-[var(--color-danger)]' : ''
                        }`}
                      />
                      {profileErrors.phone && (
                        <p className="mt-1 text-[11px] text-[var(--color-danger)]">
                          {profileErrors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                        شماره تماس جایگزین (اختیاری)
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={profileDraft.alternatePhone}
                        disabled={!isEditingProfile}
                        onChange={(e) => {
                          setProfileDraft({ ...profileDraft, alternatePhone: e.target.value });
                          if (profileErrors.alternatePhone) {
                            setProfileErrors({ ...profileErrors, alternatePhone: '' });
                          }
                        }}
                        placeholder="02133948210 یا 0912..."
                        className={`tabular-nums text-right font-mono ${inputClass} ${
                          profileErrors.alternatePhone ? 'border-[var(--color-danger)]' : ''
                        }`}
                      />
                      {profileErrors.alternatePhone && (
                        <p className="mt-1 text-[11px] text-[var(--color-danger)]">
                          {profileErrors.alternatePhone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 flex flex-col gap-2.5 border-t border-[var(--border)] pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      {isEditingProfile ? (
                        <>
                          <button
                            type="button"
                            onClick={handleSaveProfileClick}
                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white transition-colors hover:bg-emerald-500 sm:w-auto"
                          >
                            <Save className="h-4 w-4" />
                            <span>ذخیره اطلاعات</span>
                          </button>

                          {hasSavedProfile && (
                            <button
                              type="button"
                              onClick={handleCancelProfileEdit}
                              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)] sm:w-auto"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>لغو تغییرات</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(true)}
                          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-xs font-bold text-white transition-opacity hover:opacity-95 sm:w-auto"
                        >
                          <Edit3 className="h-4 w-4" />
                          <span>ویرایش اطلاعات</span>
                        </button>
                      )}
                    </div>

                    {hasSavedProfile && (
                      <button
                        type="button"
                        onClick={() => setConfirmClearProfileOpen(true)}
                        className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 text-xs font-semibold text-[var(--color-danger)] transition-colors hover:bg-red-500/20 sm:w-auto"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>پاک کردن اطلاعات</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Section 3: دفترچه نشانی‌ها */}
            {activeTab === 'addressBook' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                      دفترچه نشانی‌ها
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      نشانی‌های ذخیره‌شده خود را مدیریت کنید یا به‌عنوان گیرنده پیش‌فاکتور انتخاب نمایید
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleStartAddAddress}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-white transition-opacity hover:opacity-95 sm:w-auto"
                  >
                    <Plus className="h-4 w-4" />
                    <span>افزودن آدرس جدید</span>
                  </button>
                </div>

                {addresses.length === 0 ? (
                  <div className="glass-panel flex flex-col items-center justify-center rounded-2xl border-dashed px-6 py-12 text-center">
                    <MapPin className="h-11 w-11 text-[var(--text-secondary)]/60" />
                    <h4 className="mt-3.5 text-sm font-bold text-[var(--text-primary)]">
                      هنوز نشانی‌ای در دفترچه آدرس‌ها ثبت نشده است
                    </h4>
                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
                      می‌توانید آدرس فروشگاه، منزل، محل کار یا انبار را با جزئیات کامل ذخیره کنید تا در زمان صدور فاکتور سریع‌تر انتخاب شوند.
                    </p>
                    <button
                      type="button"
                      onClick={handleStartAddAddress}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      <Plus className="h-4 w-4" />
                      <span>افزودن اولین نشانی</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {addresses.map((addr) => {
                      const fullAddress = formatFullAddress(addr);
                      return (
                        <div
                          key={addr.id}
                          className={`rounded-2xl border p-4 transition-colors ${
                            addr.isDefault
                              ? 'border-[var(--primary)] bg-[var(--surface)]/95 shadow-md'
                              : 'border-[var(--border)] bg-[var(--surface)]/80'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-sm font-extrabold text-[var(--text-primary)]">
                                  {addr.title}
                                </h4>
                                {addr.isDefault && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--primary)]">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    <span>پیش‌فرض</span>
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                                گیرنده: {addr.firstName} {addr.lastName}
                              </p>
                              <p
                                dir="ltr"
                                className="tabular-nums mt-0.5 text-right font-mono text-[11px] text-[var(--text-secondary)]"
                              >
                                {toPersianDigits(addr.phone)}
                              </p>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleStartEditAddress(addr)}
                                className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2 text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                                title="ویرایش آدرس"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteAddressTarget(addr)}
                                className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2 text-[var(--text-secondary)] transition-colors hover:border-red-500/40 hover:text-[var(--color-danger)]"
                                title="حذف آدرس"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <p className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3 text-xs leading-relaxed text-[var(--text-primary)]">
                            {fullAddress}
                            {addr.postalCode && (
                              <span className="mt-1 block tabular-nums text-[11px] text-[var(--text-secondary)]">
                                کد پستی: {toPersianDigits(addr.postalCode)}
                              </span>
                            )}
                            {addr.additionalNotes && (
                              <span className="mt-1 block text-[11px] text-[var(--text-secondary)]">
                                توضیحات: {addr.additionalNotes}
                              </span>
                            )}
                          </p>

                          <div className="mt-3.5 flex flex-col gap-2 sm:flex-row sm:items-center">
                            {!addr.isDefault && (
                              <button
                                type="button"
                                onClick={() => onSetDefaultAddress(addr.id)}
                                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-[11px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)]"
                              >
                                <Star className="h-3.5 w-3.5 text-amber-500" />
                                <span>انتخاب آدرس پیش‌فرض</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onSelectAddressForInvoice(addr)}
                              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-3 text-[11px] font-bold text-white transition-opacity hover:opacity-95"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>انتخاب آدرس برای ارسال سفارش</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Section 4: مدیریت آدرس‌ها */}
            {activeTab === 'manageAddress' && (
              <form
                onSubmit={handleSubmitAddress}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/85 p-4 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
                  <div>
                    <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                      {editingAddressId ? 'ویرایش نشانی ذخیره‌شده' : 'افزودن نشانی جدید'}
                    </h3>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      جزئیات آدرس را به‌صورت ساختاریافته وارد کنید (مثال: آدرس فروشگاه، منزل، انبار)
                    </p>
                  </div>

                  {hasSavedProfile && (
                    <button
                      type="button"
                      onClick={() =>
                        setAddressDraft((prev) => ({
                          ...prev,
                          firstName: profile.firstName || prev.firstName,
                          lastName: profile.lastName || prev.lastName,
                          phone: profile.phone || prev.phone,
                        }))
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-[11px] font-semibold text-[var(--primary)] hover:border-[var(--primary)]"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>پر کردن نام و موبایل از پروفایل</span>
                    </button>
                  )}
                </div>

                {/* Title + Recipient Name & Phone */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                      عنوان آدرس <span className="text-[var(--color-danger)]">*</span>
                    </label>
                    <input
                      type="text"
                      value={addressDraft.title}
                      onChange={(e) => {
                        setAddressDraft({ ...addressDraft, title: e.target.value });
                        if (addressErrors.title) {
                          setAddressErrors({ ...addressErrors, title: '' });
                        }
                      }}
                      placeholder="مثلاً: آدرس فروشگاه"
                      className={`${inputClass} ${
                        addressErrors.title ? 'border-[var(--color-danger)]' : ''
                      }`}
                    />
                    {addressErrors.title && (
                      <p className="mt-1 text-[11px] text-[var(--color-danger)]">
                        {addressErrors.title}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                      نام گیرنده <span className="text-[var(--color-danger)]">*</span>
                    </label>
                    <input
                      type="text"
                      value={addressDraft.firstName}
                      onChange={(e) => {
                        setAddressDraft({ ...addressDraft, firstName: e.target.value });
                        if (addressErrors.firstName) {
                          setAddressErrors({ ...addressErrors, firstName: '' });
                        }
                      }}
                      placeholder="نام"
                      className={`${inputClass} ${
                        addressErrors.firstName ? 'border-[var(--color-danger)]' : ''
                      }`}
                    />
                    {addressErrors.firstName && (
                      <p className="mt-1 text-[11px] text-[var(--color-danger)]">
                        {addressErrors.firstName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                      نام خانوادگی گیرنده <span className="text-[var(--color-danger)]">*</span>
                    </label>
                    <input
                      type="text"
                      value={addressDraft.lastName}
                      onChange={(e) => {
                        setAddressDraft({ ...addressDraft, lastName: e.target.value });
                        if (addressErrors.lastName) {
                          setAddressErrors({ ...addressErrors, lastName: '' });
                        }
                      }}
                      placeholder="نام خانوادگی"
                      className={`${inputClass} ${
                        addressErrors.lastName ? 'border-[var(--color-danger)]' : ''
                      }`}
                    />
                    {addressErrors.lastName && (
                      <p className="mt-1 text-[11px] text-[var(--color-danger)]">
                        {addressErrors.lastName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                      شماره تماس گیرنده <span className="text-[var(--color-danger)]">*</span>
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={addressDraft.phone}
                      onChange={(e) => {
                        setAddressDraft({ ...addressDraft, phone: e.target.value });
                        if (addressErrors.phone) {
                          setAddressErrors({ ...addressErrors, phone: '' });
                        }
                      }}
                      placeholder="09123456789"
                      className={`tabular-nums text-right font-mono ${inputClass} ${
                        addressErrors.phone ? 'border-[var(--color-danger)]' : ''
                      }`}
                    />
                    {addressErrors.phone && (
                      <p className="mt-1 text-[11px] text-[var(--color-danger)]">
                        {addressErrors.phone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Quick Address Title Presets */}
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="text-[var(--text-secondary)]">عنوان‌های پیشنهادی:</span>
                  {['آدرس منزل', 'آدرس فروشگاه', 'آدرس محل کار', 'آدرس انبار'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAddressDraft({ ...addressDraft, title: preset })}
                      className={`rounded-lg border px-2.5 py-1 transition-colors ${
                        addressDraft.title === preset
                          ? 'border-[var(--primary)] bg-[var(--primary)]/10 font-bold text-[var(--primary)]'
                          : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                {/* Structured Address Fields + Full Address Preview */}
                <AddressFormFields
                  value={addressDraft}
                  onChange={(patch) => {
                    setAddressDraft((prev) => ({ ...prev, ...patch }));
                    const nextErrors = { ...addressErrors };
                    Object.keys(patch).forEach((k) => delete nextErrors[k]);
                    setAddressErrors(nextErrors);
                  }}
                  errors={addressErrors}
                  requiredLocation
                  showPreview
                />

                <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                    <input
                      type="checkbox"
                      checked={addressDraft.isDefault}
                      onChange={(e) =>
                        setAddressDraft({ ...addressDraft, isDefault: e.target.checked })
                      }
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    <span>انتخاب به‌عنوان آدرس پیش‌فرض</span>
                  </label>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAddressId(null);
                        setAddressErrors({});
                        setActiveTab('addressBook');
                      }}
                      className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 text-xs font-semibold text-[var(--text-primary)] sm:w-auto"
                    >
                      لغو تغییرات
                    </button>
                    <button
                      type="submit"
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white transition-colors hover:bg-emerald-500 sm:w-auto"
                    >
                      <Save className="h-4 w-4" />
                      <span>{editingAddressId ? 'ذخیره ویرایش آدرس' : 'ذخیره آدرس در دفترچه'}</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Confirm Clear Customer Profile */}
      <ConfirmDialog
        open={confirmClearProfileOpen}
        title="پاک کردن اطلاعات پروفایل"
        message="آیا از پاک کردن اطلاعات شخصی و شماره تماس پروفایل اطمینان دارید؟ فاکتورهای ثبت‌شده قبلی تغییر نخواهند کرد."
        confirmLabel="بله، پاک شود"
        cancelLabel="انصراف"
        variant="danger"
        onConfirm={() => {
          setConfirmClearProfileOpen(false);
          setProfileDraft(EMPTY_CUSTOMER_PROFILE);
          setIsEditingProfile(true);
          onClearProfile();
        }}
        onCancel={() => setConfirmClearProfileOpen(false)}
      />

      {/* Confirm Delete Saved Address */}
      <ConfirmDialog
        open={Boolean(deleteAddressTarget)}
        title="حذف آدرس از دفترچه"
        message={
          deleteAddressTarget
            ? `آیا از حذف «${deleteAddressTarget.title}» اطمینان دارید؟`
            : ''
        }
        confirmLabel="حذف آدرس"
        cancelLabel="انصراف"
        variant="danger"
        onConfirm={() => {
          if (deleteAddressTarget) onDeleteAddress(deleteAddressTarget.id);
          setDeleteAddressTarget(null);
        }}
        onCancel={() => setDeleteAddressTarget(null)}
      />
    </>
  );
};
