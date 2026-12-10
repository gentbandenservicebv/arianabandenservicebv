"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { TIRES_CATALOG, type Tire } from "@/lib/tires";
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettingsData,
} from "@/lib/settings";
import { DEFAULT_BRANDS, type BrandItem } from "@/lib/brands";
import type { Locale } from "@/lib/i18n";
import { signOut, useSession } from "@/lib/auth-client";
import { CartDrawer, type CartItem } from "./CartDrawer";
import { CookieConsentBanner } from "./CookieConsentBanner";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  licensePlate?: string;
  role: string;
}

export type OrderStatus = "pending" | "confirmed" | "completed";

export interface ShopOrder {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  licensePlate?: string;
  fulfillment: "workshop" | "delivery";
  preferredDate?: string;
  address?: string;
  postalCity?: string;
  items: {
    tireId: string;
    brand: string;
    model: string;
    size: string;
    condition: "new" | "used";
    quantity: number;
    unitPrice: number;
  }[];
  mountingTotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
}

const DEMO_ORDERS: ShopOrder[] = [
  {
    id: "ABS-482910",
    createdAt: "2026-12-08",
    customerName: "Jan de Vries",
    customerEmail: "customer@arianabandenservice.example",
    customerPhone: "+31 6 0000 0002",
    licensePlate: "AB-123-C",
    fulfillment: "workshop",
    preferredDate: "2026-12-12",
    items: [
      {
        tireId: "mic-pri4-205-55-16-used",
        brand: "Michelin",
        model: "Primacy 4",
        size: "205/55 R16",
        condition: "used",
        quantity: 4,
        unitPrice: 44.5,
      },
    ],
    mountingTotal: 70.0,
    shippingFee: 0,
    total: 248.0,
    status: "confirmed",
  },
  {
    id: "ABS-482955",
    createdAt: "2026-12-09",
    customerName: "Sanne Bakker",
    customerEmail: "sanne.bakker@example.com",
    customerPhone: "+31 6 0000 0099",
    fulfillment: "delivery",
    address: "Kerkstraat 14",
    postalCity: "1017 GD Amsterdam",
    items: [
      {
        tireId: "con-ts870-205-55-16-new",
        brand: "Continental",
        model: "WinterContact TS 870",
        size: "205/55 R16",
        condition: "new",
        quantity: 2,
        unitPrice: 98.5,
      },
    ],
    mountingTotal: 0,
    shippingFee: 0,
    total: 197.0,
    status: "pending",
  },
];

interface ShopContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  settings: SiteSettingsData;
  updateSettings: (
    patch: Partial<SiteSettingsData>
  ) => Promise<{ ok: boolean; error?: string }>;
  brands: BrandItem[];
  refreshBrands: () => Promise<void>;
  tires: Tire[];
  addTire: (tire: Tire) => Promise<{ ok: boolean; error?: string }>;
  updateTire: (
    tireId: string,
    patch: Partial<Tire>
  ) => Promise<{ ok: boolean; error?: string }>;
  deleteTire: (tireId: string) => Promise<{ ok: boolean; error?: string }>;
  cart: CartItem[];
  totalCartItems: number;
  addToCart: (tire: Tire, quantity: number) => void;
  updateQty: (tireId: string, qty: number) => void;
  removeItem: (tireId: string) => void;
  clearCart: () => void;
  openCart: () => void;
  orders: ShopOrder[];
  createOrder: (order: Omit<ShopOrder, "id" | "createdAt" | "status">) => ShopOrder;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  currentUser: UserAccount | null;
  sessionPending: boolean;
  logoutUser: () => Promise<void>;
}

const ShopContext = createContext<ShopContextValue | null>(null);

const ORDERS_STORAGE_KEY = "abs_orders_v1";
const CART_STORAGE_KEY = "abs_cart_v1";
const LOCALE_STORAGE_KEY = "abs_locale_v1";

function detectDeviceLocale(): Locale | null {
  if (typeof navigator === "undefined") return null;
  const langs =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];
  for (const raw of langs) {
    if (!raw) continue;
    const code = raw.toLowerCase();
    if (code.startsWith("nl")) return "nl";
    if (code.startsWith("en")) return "en";
  }
  return null;
}

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending: sessionPending } = useSession();

  const [locale, setLocaleState] = useState<Locale>("nl");
  const localeUserChosenRef = useRef(false);

  const setLocale = (nextLocale: Locale) => {
    localeUserChosenRef.current = true;
    setLocaleState(nextLocale);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage errors
    }
  };
  const [settings, setSettings] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [brands, setBrands] = useState<BrandItem[]>(DEFAULT_BRANDS);
  const [tires, setTires] = useState<Tire[]>(TIRES_CATALOG);
  const [orders, setOrders] = useState<ShopOrder[]>(DEMO_ORDERS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const cartClearedRef = useRef(false);

  const refreshBrands = async () => {
    try {
      const res = await fetch("/api/brands", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.brands) && data.brands.length > 0) {
          setBrands(data.brands);
        }
      }
    } catch {
      // Ignore network errors
    }
  };

  // Load live tires, brands, and site settings from PostgreSQL
  useEffect(() => {
    fetch("/api/tires")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.tires && Array.isArray(data.tires) && data.tires.length > 0) {
          setTires(data.tires);
        }
      })
      .catch(() => { });

    fetch("/api/brands")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.brands && Array.isArray(data.brands) && data.brands.length > 0) {
          setBrands(data.brands);
        }
      })
      .catch(() => { });

    fetch("/api/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.settings) {
          setSettings(data.settings);
          if (!localeUserChosenRef.current && !detectDeviceLocale()) {
            if (data.settings.defaultLocale === "nl" || data.settings.defaultLocale === "en") {
              setLocaleState(data.settings.defaultLocale);
            }
          }
        }
      })
      .catch(() => { });

    const timer = setTimeout(() => {
      try {
        const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
        if (savedLocale === "nl" || savedLocale === "en") {
          localeUserChosenRef.current = true;
          setLocaleState(savedLocale);
        } else {
          const deviceLocale = detectDeviceLocale();
          if (deviceLocale) {
            setLocaleState(deviceLocale);
          }
        }

        const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
        if (savedOrders) setOrders(JSON.parse(savedOrders));

        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (savedCart && !cartClearedRef.current) setCart(JSON.parse(savedCart));
      } catch {
        // Ignore storage errors
      }
      setHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [hydrated, orders, cart]);

  const currentUser: UserAccount | null = session?.user
    ? {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      phone: (session.user as { phone?: string }).phone ?? "",
      licensePlate: (session.user as { licensePlate?: string }).licensePlate ?? "",
      role: (session.user as { role?: string }).role ?? "customer",
    }
    : null;

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const updateSettings = async (patch: Partial<SiteSettingsData>) => {
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || `Failed to save settings (${res.status})` };
      }
      if (data.settings) setSettings(data.settings);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Network error while saving settings.",
      };
    }
  };

  const addTire = async (tire: Tire) => {
    try {
      const res = await fetch("/api/tires", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tire),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || `Failed to save tire (${res.status})` };
      }
      const saved = data.tire ?? tire;
      setTires((prev) => [saved, ...prev]);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Network error while saving tire.",
      };
    }
  };

  const updateTire = async (tireId: string, patch: Partial<Tire>) => {
    setTires((prev) =>
      prev.map((item) => {
        if (item.id !== tireId) return item;
        const nextImages = patch.images ?? item.images;
        return {
          ...item,
          ...patch,
          imageUrl: nextImages?.[0] ?? patch.imageUrl ?? item.imageUrl,
        };
      })
    );
    try {
      const res = await fetch(`/api/tires/${tireId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || `Failed to update tire (${res.status})` };
      }
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Network error while updating tire.",
      };
    }
  };

  const deleteTire = async (tireId: string) => {
    try {
      const res = await fetch(`/api/tires/${tireId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        return { ok: false, error: data.error || `Failed to delete tire (${res.status})` };
      }
      setTires((prev) => prev.filter((item) => item.id !== tireId));
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Network error while deleting tire.",
      };
    }
  };

  const addToCart = (tire: Tire, quantity: number) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.tire.id === tire.id);
      if (existing) {
        return prev.map((i) =>
          i.tire.id === tire.id
            ? { ...i, quantity: Math.min(tire.stock, i.quantity + quantity) }
            : i
        );
      }
      return [...prev, { tire, quantity }];
    });
  };

  const updateQty = (tireId: string, qty: number) => {
    setCart((prev) =>
      prev.map((i) => (i.tire.id === tireId ? { ...i, quantity: qty } : i))
    );
  };

  const removeItem = (tireId: string) => {
    setCart((prev) => prev.filter((i) => i.tire.id !== tireId));
  };

  const clearCart = () => {
    cartClearedRef.current = true;
    setCart([]);
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const createOrder = (
    orderInput: Omit<ShopOrder, "id" | "createdAt" | "status">
  ): ShopOrder => {
    const newOrder: ShopOrder = {
      ...orderInput,
      id: `ABS-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: "2026-12-09",
      status: "pending",
    };
    setOrders((prev) => [newOrder, ...prev]);
    setTires((prev) =>
      prev.map((t) => {
        const ordered = orderInput.items.find((i) => i.tireId === t.id);
        if (!ordered) return t;
        return { ...t, stock: Math.max(0, t.stock - ordered.quantity) };
      })
    );
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const logoutUser = async () => {
    await signOut();
  };

  return (
    <ShopContext.Provider
      value={{
        locale,
        setLocale,
        settings,
        updateSettings,
        brands,
        refreshBrands,
        tires,
        addTire,
        updateTire,
        deleteTire,
        cart,
        totalCartItems,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        openCart: () => setCartOpen(true),
        orders,
        createOrder,
        updateOrderStatus,
        currentUser,
        sessionPending,
        logoutUser,
      }}
    >
      {children}
      <CartDrawer
        open={cartOpen}
        locale={locale}
        items={cart}
        mountingFeePerTire={settings.mountingFeePerTire}
        mountingFeesByRim={settings.mountingFeesByRim}
        singleTireShipping={settings.singleTireShipping}
        freeShippingMinTires={settings.freeShippingMinTires}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateQty}
        onRemove={removeItem}
      />
      <CookieConsentBanner locale={locale} />
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return ctx;
}
