'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SaleCartItem } from '@/features/products/types';

type SaleCartState = {
  items: SaleCartItem[];
  addItem: (productId: string) => void;
  increaseItem: (productId: string) => void;
  decreaseItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

/** Stores the sale cart and persists it between page navigations. */
export const useSaleCartStore = create<SaleCartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (productId) =>
        set((state) => ({
          items: state.items.some((item) => item.productId === productId)
            ? state.items.map((item) =>
                item.productId === productId
                  ? { ...item, quantity: item.quantity + 1 }
                  : item,
              )
            : [...state.items, { productId, quantity: 1 }],
        })),
      increaseItem: (productId) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        })),
      decreaseItem: (productId) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.max(1, item.quantity - 1) }
              : item,
          ),
        })),
      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((item) => item.productId !== productId) })),
      clearCart: () => set({ items: [] }),
    }),
    { name: 'jm-sale-cart' },
  ),
);
