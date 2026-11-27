import { MessageCircle, Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { buildOrderMessage, buildWhatsAppUrl, formatBRL, isValidWhatsApp } from "@/lib/catalog/logic";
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
      toast.error("WhatsApp da loja não configurado.");
      return;
    }
    const message = buildOrderMessage({ storeName: config.name, cart, customerName, notes });
    window.open(buildWhatsAppUrl(config.whatsappNumber, message), "_blank", "noopener,noreferrer");
    toast.success("Pedido pronto no WhatsApp!", { description: "Toque em enviar para concluir com o atendente." });
  };

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 border-l border-[#1F3529] bg-[#002619] p-0 sm:max-w-md text-white">
        <SheetHeader className="border-b border-[#1F3529] px-6 py-5 text-left bg-[#020906]/40">
          <SheetTitle className="flex items-center gap-2 text-white font-sora">
            <ShoppingCart className="size-5 text-[#00C875]" aria-hidden /> Seu Carrinho de Compras
          </SheetTitle>
          <SheetDescription className="text-[#94A3B8]">
            {cartCount === 0 ? "Nenhum item adicionado ainda." : `${cartCount} ${cartCount === 1 ? "item selecionado" : "itens selecionados"}`}
          </SheetDescription>
        </SheetHeader>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-[#020906] border border-[#1F3529] text-[#94A3B8]">
              <ShoppingCart className="size-8" aria-hidden />
            </span>
            <p className="text-lg font-bold text-white">Seu carrinho está vazio</p>
            <p className="text-sm text-[#94A3B8]">
              Navegue pelos produtos no catálogo e clique em “+ Carrinho” para montar o seu pedido personalizado.
            </p>
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3.5 rounded-xl border border-[#1F3529] bg-[#020906]/60 p-3"
                >
                  <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-[#002619]">
                    <ProductImage src={item.imageUrl} alt={item.name} className="size-full" />
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white line-clamp-1">{item.name}</h4>
                      {item.selectedVariation && (
                        <span className="text-xs text-[#00C875] font-medium">
                          Opção: {item.selectedVariation}
                        </span>
                      )}
                      <p className="text-xs font-semibold text-white mt-0.5">
                        {formatBRL(item.price)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center rounded-lg border border-[#1F3529] bg-[#002619]">
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.id, -1)}
                          className="flex size-7 items-center justify-center text-[#94A3B8] hover:text-white"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-white">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.id, 1)}
                          className="flex size-7 items-center justify-center text-[#94A3B8] hover:text-white"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-[#94A3B8] hover:text-[#EF4444] transition-colors p-1"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-2 space-y-3">
                <div>
                  <Label htmlFor="customer-name" className="text-xs text-[#94A3B8]">Seu Nome (opcional)</Label>
                  <Input
                    id="customer-name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex: Carlos Oliveira"
                    className="mt-1 h-9 rounded-lg border-[#1F3529] bg-[#020906] text-white text-sm"
                  />
                </div>
                <div>
                  <Label htmlFor="order-notes" className="text-xs text-[#94A3B8]">Observações para a entrega</Label>
                  <Textarea
                    id="order-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex: Entregar após as 18h..."
                    className="mt-1 min-h-16 rounded-lg border-[#1F3529] bg-[#020906] text-white text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-[#1F3529] bg-[#020906] p-6 space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-[#94A3B8]">Total do Pedido:</span>
                <span className="text-2xl font-extrabold text-[#00C875]">{formatBRL(cartTotal)}</span>
              </div>

              <Button
                type="button"
                onClick={checkout}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#00C875] py-3 text-base font-bold text-[#020906] hover:bg-[#00C875]/90 shadow-glow"
              >
                <MessageCircle className="size-5" /> Finalizar pelo WhatsApp
              </Button>

              <button
                type="button"
                onClick={clearCart}
                className="w-full text-center text-xs text-[#94A3B8] hover:text-[#EF4444] transition-colors"
              >
                Esvaziar carrinho
              </button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function MobileCartBar() {
  const { cartCount, cartTotal, setCartOpen } = useCatalog();
  if (cartCount === 0) return null;

  return (
    <aside aria-label="Resumo do carrinho" className="fixed bottom-4 left-4 right-4 z-30 lg:hidden">
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="flex w-full items-center justify-between rounded-2xl bg-[#00C875] px-5 py-3.5 font-bold text-[#020906] shadow-glow"
      >
        <span className="flex items-center gap-2">
          <ShoppingCart className="size-5" /> {cartCount} {cartCount === 1 ? "item" : "itens"}
        </span>
        <span className="text-base font-extrabold">{formatBRL(cartTotal)} →</span>
      </button>
    </aside>
  );
}
