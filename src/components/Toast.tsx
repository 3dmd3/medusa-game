import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print fixed bottom-4 left-4 z-[90] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:left-6"
      role="region"
      aria-label="اعلان‌های سیستم"
    >
      {toasts.map((toast) => {
        const styles = {
          success: {
            border: 'border-emerald-500/40',
            iconColor: 'text-[var(--color-success)]',
            Icon: CheckCircle2,
          },
          error: {
            border: 'border-red-500/40',
            iconColor: 'text-[var(--color-danger)]',
            Icon: XCircle,
          },
          warning: {
            border: 'border-amber-500/40',
            iconColor: 'text-amber-500',
            Icon: AlertTriangle,
          },
          info: {
            border: 'border-[var(--primary)]/40',
            iconColor: 'text-[var(--primary)]',
            Icon: Info,
          },
        }[toast.type];

        const Icon = styles.Icon;

        return (
          <div
            key={toast.id}
            className={`glass-panel-strong flex items-start gap-3 rounded-xl border ${styles.border} p-3.5 text-[var(--text-primary)] shadow-2xl transition-all`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${styles.iconColor}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
              aria-label="بستن اعلان"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
