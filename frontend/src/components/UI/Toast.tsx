import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  type?: 'success' | 'error' | 'info';
  message: string;
}

export interface ToastProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-md bg-[var(--surface-primary)] border border-[var(--border-default)] shadow-dropdown text-small-ui text-[var(--text-primary)] transition-all duration-150 animate-in slide-in-from-bottom-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
              {isError && <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />}
              {!isSuccess && !isError && <Info className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />}
              <span className="truncate">{toast.message}</span>
            </div>

            <button
              onClick={() => onDismiss(toast.id)}
              className="p-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
