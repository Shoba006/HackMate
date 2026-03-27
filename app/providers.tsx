'use client';

import type { ReactNode } from 'react';
import { ToastProvider } from '@/components/Toasts/ToastProvider';
import { DemoUserProvider } from '@/context/DemoUserContext';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <DemoUserProvider>{children}</DemoUserProvider>
    </ToastProvider>
  );
}

