import { createContext, useContext, useState, type ReactNode } from 'react';
import type { BomLineItem } from '../types';

interface RecentReference {
  referenceCode: string;
  phone: string;
  type: 'quote' | 'inspection';
  title: string;
}

interface BomContextValue {
  items: BomLineItem[];
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: Omit<BomLineItem, 'quantity'>, qty?: number) => void;
  updateQty: (sku: string, quantity: number) => void;
  removeItem: (sku: string) => void;
  clearBom: () => void;
  totalItemsCount: number;
  estimatedTotalInr: number;
  recentRefs: RecentReference[];
  addRecentRef: (ref: RecentReference) => void;
}

const BomContext = createContext<BomContextValue | null>(null);

export function BomProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BomLineItem[]>([]);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [recentRefs, setRecentRefs] = useState<RecentReference[]>([]);

  const addItem = (item: Omit<BomLineItem, 'quantity'>, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((p) => p.sku === item.sku);
      if (existing) {
        return prev.map((p) =>
          p.sku === item.sku ? { ...p, quantity: p.quantity + qty } : p
        );
      }
      return [...prev, { ...item, quantity: qty }];
    });
  };

  const updateQty = (sku: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((p) => p.sku !== sku));
      return;
    }
    setItems((prev) => prev.map((p) => (p.sku === sku ? { ...p, quantity } : p)));
  };

  const removeItem = (sku: string) => {
    setItems((prev) => prev.filter((p) => p.sku !== sku));
  };

  const clearBom = () => setItems([]);

  const addRecentRef = (ref: RecentReference) => {
    setRecentRefs((prev) => [ref, ...prev.filter((r) => r.referenceCode !== ref.referenceCode)].slice(0, 5));
  };

  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const estimatedTotalInr = items.reduce(
    (sum, item) => sum + item.unitPriceInr * item.quantity,
    0
  );

  return (
    <BomContext.Provider
      value={{
        items,
        isDrawerOpen,
        setDrawerOpen,
        addItem,
        updateQty,
        removeItem,
        clearBom,
        totalItemsCount,
        estimatedTotalInr,
        recentRefs,
        addRecentRef,
      }}
    >
      {children}
    </BomContext.Provider>
  );
}

export function useBom() {
  const ctx = useContext(BomContext);
  if (!ctx) {
    throw new Error('useBom must be used within BomProvider');
  }
  return ctx;
}
