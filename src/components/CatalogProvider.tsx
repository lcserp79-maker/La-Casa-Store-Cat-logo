import { useSuspenseQuery } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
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
  const queryResult = useSuspenseQuery(catalogQueryOptions);
  const data = queryResult.data as { products: Product[]; config: StoreConfig };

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

  useEffect(() => {
    if (ready) saveCart(storedCart);
  }, [ready, storedCart]);

  const cart = useMemo(() => logic.reconcileCart(storedCart, data.products), [storedCart, data.products]);

  const addToCart = useCallback((product: Product, variation?: string) => {
    setStoredCart((prev) => logic.addItem(prev, product, variation));
    toast.success("Adicionado ao carrinho", {
      description: variation ? `${product.name} · ${variation}` : product.name,
      action: { label: "Ver carrinho", onClick: () => setCartOpen(true) },
    });
  }, []);

  const changeQuantity = useCallback((id: string, delta: number) => {
    setStoredCart((prev) => logic.changeQuantity(prev, id, delta));
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setStoredCart((prev) => logic.removeItem(prev, id));
  }, []);

  const clearCart = useCallback(() => setStoredCart([]), []);

  const setAdminToken = useCallback((token: string | null) => {
    setAdminTokenState(token);
    saveAdminToken(token);
  }, []);

  const unlockAdmin = useCallback(
    async (pin: string): Promise<UnlockResult> => {
      try {
        const res = await adminLogin({ data: { pin } });
        if (res.ok) {
          setAdminToken(res.token);
          return { ok: true };
        }
        if (res.reason === "locked") {
          return { ok: false, message: `Painel temporariamente bloqueado por excesso de tentativas. Tente em ${res.minutes} min.` };
        }
        return { ok: false, message: `PIN incorreto (${res.attemptsLeft} tentativa(s) restante(s)).` };
      } catch (err) {
        return { ok: false, message: "Erro ao comunicar com o servidor." };
      }
    },
    [setAdminToken],
  );

  const value = useMemo<CatalogContextValue>(
    () => ({
      ready,
      products: data.products,
      config: data.config,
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
    [ready, data.products, data.config, cart, cartOpen, addToCart, changeQuantity, removeFromCart, clearCart, adminToken, setAdminToken, unlockAdmin],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog deve ser utilizado dentro de um CatalogProvider");
  return ctx;
}
