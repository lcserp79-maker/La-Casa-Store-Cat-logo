import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { adminLogin } from "@/lib/catalog/catalog.functions";
import * as logic from "@/lib/catalog/logic";
import { catalogQueryOptions } from "@/lib/catalog/queries";
import { CART_KEY, loadAdminToken, loadCart, saveAdminToken, saveCart } from "@/lib/catalog/storage";
import type { CartItem, Product, StoreConfig } from "@/lib/catalog/types";

export type UnlockResult = { ok: true } | { ok: false; message: string };

interface CatalogContextValue {
  ready: boolean;
  products: Product[];
  config: StoreConfig;
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, variation?: string) => void;
  changeQuantity: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  unlockAdmin: (pin: string) => Promise<UnlockResult>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(catalogQueryOptions);
  const login = useServerFn(adminLogin);
  const [ready, setReady] = useState(false);
  const [storedCart, setStoredCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminToken, setAdminTokenState] = useState<string | null>(null);

  useEffect(() => {
    setStoredCart(loadCart());
    setAdminTokenState(loadAdminToken());
    setReady(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_KEY) setStoredCart(loadCart());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setAdminToken = useCallback((token: string | null) => {
    setAdminTokenState(token);
    saveAdminToken(token);
  }, []);

  const updateCart = useCallback((next: CartItem[]) => {
    setStoredCart(next);
    saveCart(next);
  }, []);

  const products = data.products;
  const config = data.config;

  const cart = useMemo(() => {
    if (!ready) return [];
    return logic.reconcileCart(storedCart, products);
  }, [ready, storedCart, products]);

  const addToCart = useCallback(
    (product: Product, variation?: string) => {
      updateCart(logic.addItem(storedCart, product, variation));
    },
    [storedCart, updateCart],
  );

  const changeQuantity = useCallback(
    (id: string, delta: number) => {
      updateCart(logic.changeQuantity(storedCart, id, delta));
    },
    [storedCart, updateCart],
  );

  const removeFromCart = useCallback(
    (id: string) => {
      updateCart(logic.removeItem(storedCart, id));
    },
    [storedCart, updateCart],
  );

  const clearCart = useCallback(() => {
    updateCart([]);
  }, [updateCart]);

  const unlockAdmin = useCallback(
    async (pin: string): Promise<UnlockResult> => {
      try {
        const result = await login({ data: { pin } });
        if (result.ok) {
          setAdminToken(result.token);
          return { ok: true };
        }
        if (result.reason === "locked") {
          return { ok: false, message: `Muitas tentativas. Bloqueado por ${result.minutes} minuto(s).` };
        }
        return { ok: false, message: `PIN incorreto. Restam ${result.attemptsLeft} tentativa(s).` };
      } catch {
        return { ok: false, message: "Não foi possível validar o PIN." };
      }
    },
    [login, setAdminToken],
  );

  const value = useMemo(
    () => ({
      ready,
      products,
      config,
      cart,
      cartCount: logic.cartCount(cart),
      cartTotal: logic.cartTotal(cart),
      cartOpen,
      setCartOpen,
      addToCart,
      changeQuantity,
      removeFromCart,
      clearCart,
      adminToken,
      setAdminToken,
      unlockAdmin,
    }),
    [
      ready,
      products,
      config,
      cart,
      cartOpen,
      addToCart,
      changeQuantity,
      removeFromCart,
      clearCart,
      adminToken,
      setAdminToken,
      unlockAdmin,
    ],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog deve ser usado dentro de CatalogProvider");
  return ctx;
}
