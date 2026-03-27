'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type ToastType = 'success' | 'error';

export type Toast = {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  createdAt: number;
};

type ToastContextValue = {
  pushToast: (toast: Omit<Toast, 'id' | 'createdAt'>) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

function makeId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const pushToast = useCallback((toast: Omit<Toast, 'id' | 'createdAt'>) => {
    const id = makeId();
    const full: Toast = { ...toast, id, createdAt: Date.now() };
    setToasts((prev) => [full, ...prev].slice(0, 5));
  }, []);

  // Auto-dismiss toasts.
  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setToasts((prev) => prev.filter((t) => now - t.createdAt < 4500));
    }, 500);
    return () => window.clearInterval(timer);
  }, [toasts.length]);

  const value = useMemo<ToastContextValue>(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center px-4">
        <div className="flex w-full max-w-md flex-col gap-2">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={[
                'pointer-events-auto rounded-xl border px-4 py-3 shadow-sm',
                t.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-red-200 bg-red-50',
              ].join(' ')}
              role="status"
              aria-live="polite"
            >
              {t.title ? (
                <div className="text-sm font-semibold text-slate-900">{t.title}</div>
              ) : null}
              <div className="text-sm text-slate-800">{t.message}</div>
            </div>
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

