import { MessageCircle, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { buildOrderMessage, buildWhatsAppUrl, formatBRL, isValidWhatsApp } from "@/lib/catalog/logic";
import type { CartItem } from "@/lib/catalog/types";
import { useCatalog } from "./CatalogProvider";
import { ProductImage } from "./ProductImage";

export function CartDrawer() {
  const { cart, cartCount, cartTotal, cartOpen, setCartOpen, changeQuantity, removeFromCart, clearCart, config } =
    useCatalog();
  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");

  const checkout = () => {
    if (cart.length === 0) return;
    if (!isValidWhatsApp(config.whatsappNumber)) {
      toast.error("WhatsApp da loja não configurado.", { description: "Informe o número no painel administrativo." });
      return;
    }
    const message = buildOrderMessage({ storeName: config.name, cart, customerName, notes });
    window.open(buildWhatsAppUrl(config.whatsappNumber, message), "_blank", "noopener,noreferrer");
    toast.success("Pedido pronto no WhatsApp!", { description: "Toque em enviar na conversa para concluir." });
  };

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 border-[#1F3529] bg-[#020906] text-white p-0 sm:max-w-md">
        <SheetHeader className="border-b border-[#1F3529] px-5 py-4 text-left">
          <SheetTitle className="flex items-center gap-2 text-white font-sora">
            <ShoppingCart className="size-5 text-[#00C875]" aria-hidden /> Seu carrinho
          </SheetTitle>
          <SheetDescription className="text-[#94A3B8]">
            {cartCount === 0 ? "Nenhum item adicionado ainda." : `${cartCount} ${cartCount === 1 ? "item" : "itens"} no pedido`}
          </SheetDescription>
        </SheetHeader>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-[#002619] border border-[#1F3529] text-[#00C875]">
              <ShoppingCart className="size-7" aria-hidden />
            </span>
            <p className="text-lg font-bold text-white font-sora">Seu carrinho está vazio</p>
            <p className="text-sm text-[#94A3B8]">
              Escolha os produtos na vitrine e toque em “+ Carrinho” para montar seu pedido.
            </p>
            <Button variant="secondary" onClick={() => setCartOpen(false)} className="mt-2 bg-[#002619] hover:bg-[#003824] text-[#00C875] border border-[#1F3529]">
              Ver produtos
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
              <ul className="space-y-3">
                {cart.map((item: CartItem) => (
                  <li key={item.id} className="flex gap-3 rounded-xl border border-[#1F3529] bg-[#002619] p-3">
                    <ProductImage src={item.imageUrl} alt={item.name} className="size-16 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-semibold leading-snug text-white">{item.name}</p>
                      {item.selectedVariation && (
                        <p className="mt-0.5 text-xs text-[#00C875]">Variação: {item.selectedVariation}</p>
                      )}
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex items-center rounded-lg border border-[#1F3529] bg-[#020906]">
                          <button
                            type="button"
                            onClick={() => changeQuantity(item.id, -1)}
                            aria-label={`Diminuir quantidade de ${item.name}`}
                            className="flex size-8 items-center justify-center text-[#94A3B8] hover:text-white"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-7 text-center text-sm font-bold tabular-nums text-white" aria-live="polite">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => changeQuantity(item.id, 1)}
                            aria-label={`Aumentar quantidade de ${item.name}`}
                            className="flex size-8 items-center justify-center text-[#94A3B8] hover:text-white"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                        <p className="text-sm font-bold tabular-nums text-[#00C875]">{formatBRL(item.price * item.quantity)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remover ${item.name}`}
                      className="self-start rounded-md p-1 text-[#94A3B8] hover:text-[#EF4444]"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="cart-name" className="text-sm text-[#94A3B8]">Seu nome (opcional)</Label>
                  <Input
                    id="cart-name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    maxLength={80}
                    placeholder="Ex: Maria Silva"
                    autoComplete="name"
                    className="bg-[#002619] border-[#1F3529] text-white placeholder:text-[#64748B] focus:border-[#00C875]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cart-notes" className="text-sm text-[#94A3B8]">Observações do pedido (opcional)</Label>
                  <Textarea
                    id="cart-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    maxLength={500}
                    rows={3}
                    placeholder="Ex: preferência de cor ou horário de entrega"
                    className="bg-[#002619] border-[#1F3529] text-white placeholder:text-[#64748B] focus:border-[#00C875]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-[#1F3529] bg-[#020906] px-5 py-4">
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between text-[#94A3B8]">
                  <dt>Subtotal ({cartCount} {cartCount === 1 ? "item" : "itens"})</dt>
                  <dd className="tabular-nums text-white">{formatBRL(cartTotal)}</dd>
                </div>
                <div className="flex items-baseline justify-between">
                  <dt className="font-semibold text-white">Total</dt>
                  <dd className="text-2xl font-extrabold tabular-nums text-[#00C875]">{formatBRL(cartTotal)}</dd>
                </div>
              </dl>
              <Button onClick={checkout} className="h-12 w-full text-base font-bold bg-[#00C875] hover:bg-[#00E585] text-[#020906] shadow-[0_0_20px_rgba(0,200,117,0.3)]">
                <MessageCircle aria-hidden className="mr-2 size-5" /> Finalizar pedido no WhatsApp
              </Button>
              <button
                type="button"
                onClick={clearCart}
                className="mx-auto block text-xs text-[#94A3B8] underline-offset-4 hover:text-[#EF4444] hover:underline"
              >
                Esvaziar carrinho
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function MobileCartBar() {
  const { cartCount, cartTotal, cartOpen, setCartOpen } = useCatalog();
  if (cartCount === 0 || cartOpen) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[#00C875] px-4 py-3 text-[#020906] shadow-[0_0_25px_rgba(0,200,117,0.4)]"
      >
        <span className="flex items-center gap-2 text-sm font-bold">
          <span className="flex size-7 items-center justify-center rounded-full bg-[#020906] text-xs font-black text-[#00C875] tabular-nums">
            {cartCount}
          </span>
          Ver carrinho
        </span>
        <span className="text-base font-extrabold tabular-nums">{formatBRL(cartTotal)}</span>
      </button>
    </div>
  );
}
