import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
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

  useEffect(() => {
    if (ready) saveCart(storedCart);
  }, [ready, storedCart]);

  const cart = useMemo(() => logic.reconcileCart(storedCart, data?.products ?? []), [storedCart, data]);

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
        const result = await login({ data: { pin } });
        if (result.ok) {
          setAdminToken(result.token);
          return { ok: true };
        }
        if (result.reason === "locked") {
          return {
            ok: false,
            message: `Muitas tentativas. Tente novamente em ${result.minutes} ${result.minutes === 1 ? "minuto" : "minutos"}.`,
          };
        }
        return {
          ok: false,
          message: `PIN incorreto. ${result.attemptsLeft === 1 ? "Resta 1 tentativa" : `Restam ${result.attemptsLeft} tentativas`}.`,
        };
      } catch {
        return { ok: false, message: "Não foi possível verificar o PIN. Confira sua conexão." };
      }
    },
    [login, setAdminToken],
  );

  const value = useMemo<CatalogContextValue>(
    () => ({
      ready,
      products: data?.products ?? [],
      config: data?.config ?? {
        name: "La Casa Store",
        tagline: "Catálogos Digitais & Decoração Premium para o Seu Lar",
        whatsappNumber: "5532999999999",
        shopeeStoreUrl: "https://shopee.com.br",
        logoUrl: "/logo.png",
      },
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
    [ready, data, cart, cartOpen, addToCart, changeQuantity, removeFromCart, clearCart, adminToken, setAdminToken, unlockAdmin],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used inside CatalogProvider");
  return ctx;
}
