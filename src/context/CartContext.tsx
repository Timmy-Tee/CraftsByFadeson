import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from '@/types';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, quantity?: number, selectedSize?: string, customNote?: string) => void;
  removeItem: (productId: string, selectedSize?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedSize?: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'craftsbyfadeson_cart';

function itemKey(productId: string, selectedSize?: string): string {
  return `${productId}::${selectedSize || ''}`;
}

export function CartProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (
    product: Product,
    quantity = 1,
    selectedSize?: string,
    customNote?: string
  ): void => {
    setItems((prev) => {
      const targetKey = itemKey(product._id, selectedSize);
      const idx = prev.findIndex((i) => itemKey(i.product._id, i.selectedSize) === targetKey);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(product.stock, updated[idx].quantity + quantity),
          customNote: customNote ?? updated[idx].customNote,
        };
        return updated;
      }
      return [
        ...prev,
        { product, quantity: Math.min(product.stock, quantity), selectedSize, customNote },
      ];
    });
    setIsOpen(true);
  };

  const removeItem = (productId: string, selectedSize?: string): void => {
    const targetKey = itemKey(productId, selectedSize);
    setItems((prev) => prev.filter((i) => itemKey(i.product._id, i.selectedSize) !== targetKey));
  };

  const updateQuantity = (productId: string, quantity: number, selectedSize?: string): void => {
    if (quantity <= 0) {
      removeItem(productId, selectedSize);
      return;
    }
    const targetKey = itemKey(productId, selectedSize);
    setItems((prev) =>
      prev.map((i) =>
        itemKey(i.product._id, i.selectedSize) === targetKey
          ? { ...i, quantity: Math.min(i.product.stock, quantity) }
          : i
      )
    );
  };

  const clearCart = (): void => setItems([]);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const shippingFee = subtotal === 0 || subtotal >= 75000 ? 0 : 3500;
    return {
      items,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      itemCount,
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
    };
  }, [items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
