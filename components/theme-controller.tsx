'use client';

import { useEffect } from 'react';
import { useUiStore } from '@/lib/ui-store';

export function ThemeController() {
  const theme = useUiStore((state) => state.theme);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);
  return null;
}
