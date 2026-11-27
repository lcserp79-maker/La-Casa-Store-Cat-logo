import { z } from "zod";
import { cartItemSchema, type CartItem } from "./types";

export const CART_KEY = "lacasa:v1:carrinho";
const ADMIN_TOKEN_KEY = "lacasa:v1:admin_token";

export function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    const parsed = z.array(cartItemSchema).safeParse(raw === null ? undefined : JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function saveCart(cart: CartItem[]) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // Modo de navegação privada ou armazenamento cheio
  }
}

export function loadAdminToken(): string | null {
  try {
    return window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveAdminToken(token: string | null) {
  try {
    if (token) window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    else window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    /* ignore */
  }
}
