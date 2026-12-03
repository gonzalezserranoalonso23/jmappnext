'use client';

import { Toaster } from 'react-hot-toast';
import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { ThemeController } from '@/components/theme-controller';

type ProvidersProps = {
  children: ReactNode;
};

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeController />
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      {children}
    </QueryClientProvider>
  );
}
