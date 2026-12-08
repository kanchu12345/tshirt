"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CmsProduct } from "@/lib/cms-types";

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  sku: string;
  name: string;
  gsmLabel: string;
  colorName: string;
  colorHex: string;
  size: string;
  priceLkr: number;
  quantity: number;
  imageUrl?: string;
  imageAlt?: string;
}

interface StoreContextValue {
  items: CartItem[];
  totalCount: number;
  subtotalLkr: number;
  addToCart: (item: Omit<CartItem, "key">) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;

  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;

  isMobileNavOpen: boolean;
  openMobileNav: () => void;
  closeMobileNav: () => void;

  isSizeGuideOpen: boolean;
  sizeGuideFit: string;
  openSizeGuide: (fit?: string) => void;
  closeSizeGuide: () => void;

  quickViewState: { product: CmsProduct; colorIndex: number } | null;
  openQuickView: (product: CmsProduct, colorIndex?: number) => void;
  closeQuickView: () => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const STORAGE_KEY = "thread_and_stitch_cart_v1";

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [sizeGuideFit, setSizeGuideFit] = useState<string>("regular");
  const [quickViewState, setQuickViewState] = useState<{
    product: CmsProduct;
    colorIndex: number;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write errors
    }
  }, [items, hydrated]);

  // Body scroll lock when any overlay is open
  const anyOverlayOpen =
    isCartOpen || isMobileNavOpen || isSizeGuideOpen || quickViewState !== null;

  useEffect(() => {
    if (!anyOverlayOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [anyOverlayOpen]);

  // Escape closes top-most overlay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (isSizeGuideOpen) {
        setIsSizeGuideOpen(false);
      } else if (quickViewState) {
        setQuickViewState(null);
      } else if (isCartOpen) {
        setIsCartOpen(false);
      } else if (isMobileNavOpen) {
        setIsMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSizeGuideOpen, quickViewState, isCartOpen, isMobileNavOpen]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = useCallback(
    (item: Omit<CartItem, "key">) => {
      const key = `${item.productId}::${item.colorName}::${item.size}`;
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + item.quantity } : i
          );
        }
        return [...prev, { ...item, key }];
      });
      showToast(`Added ${item.name} (${item.size}) to bag`);
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(999, quantity) } : i))
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalLkr = useMemo(
    () => items.reduce((sum, item) => sum + item.priceLkr * item.quantity, 0),
    [items]
  );

  const openCart = useCallback(() => {
    setIsMobileNavOpen(false);
    setQuickViewState(null);
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openMobileNav = useCallback(() => {
    setIsCartOpen(false);
    setIsMobileNavOpen(true);
  }, []);

  const closeMobileNav = useCallback(() => setIsMobileNavOpen(false), []);

  const openSizeGuide = useCallback((fit = "regular") => {
    setSizeGuideFit(fit);
    setIsSizeGuideOpen(true);
  }, []);

  const closeSizeGuide = useCallback(() => setIsSizeGuideOpen(false), []);

  const openQuickView = useCallback((product: CmsProduct, colorIndex = 0) => {
    setQuickViewState({ product, colorIndex });
  }, []);

  const closeQuickView = useCallback(() => setQuickViewState(null), []);

  const value: StoreContextValue = {
    items,
    totalCount,
    subtotalLkr,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    isCartOpen,
    openCart,
    closeCart,
    isMobileNavOpen,
    openMobileNav,
    closeMobileNav,
    isSizeGuideOpen,
    sizeGuideFit,
    openSizeGuide,
    closeSizeGuide,
    quickViewState,
    openQuickView,
    closeQuickView,
    toastMessage,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
