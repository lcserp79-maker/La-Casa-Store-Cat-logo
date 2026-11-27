import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isValidWhatsApp, onlyDigits, safeUrl } from "@/lib/catalog/logic";
import { useCatalog } from "../CatalogProvider";
import { useAdminCatalog } from "./useAdminCatalog";

export function StoreSettings() {
  const { config } = useCatalog();
  const { updateStore, changePin } = useAdminCatalog();
  const [form, setForm] = useState({
    name: config.name,
    tagline: config.tagline,
    whatsappNumber: config.whatsappNumber,
    shopeeStoreUrl: config.shopeeStoreUrl,
    logoUrl: config.logoUrl ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pin, setPin] = useState({ current: "", next: "", confirm: "" });
  const [pinError, setPinError] = useState("");

  useEffect(() => {
    setForm({
      name: config.name,
      tagline: config.tagline,
      whatsappNumber: config.whatsappNumber,
      shopeeStoreUrl: config.shopeeStoreUrl,
      logoUrl: config.logoUrl ?? "",
    });
  }, [config]);

  const set = (key: keyof typeof form, value: string) => setForm((p) => ({ ...p, [key]: value }));

  const saveStore = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.name.trim()) next["name"] = "Informe o nome da loja.";
    if (!isValidWhatsApp(form.whatsappNumber)) next["whatsappNumber"] = "Informe DDI + DDD + número (ex: 5532999999999).";
    if (form.shopeeStoreUrl.trim() && !safeUrl(form.shopeeStoreUrl)) next["shopeeStoreUrl"] = "Use um link começando com https://";
    if (form.logoUrl.trim() && !safeUrl(form.logoUrl)) next["logoUrl"] = "Use um link começando com https://";
    setErrors(next);
    if (Object.keys(next).length) return;

    updateStore.mutate({
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      whatsappNumber: onlyDigits(form.whatsappNumber),
      shopeeStoreUrl: form.shopeeStoreUrl.trim(),
      logoUrl: form.logoUrl.trim() || undefined,
    });
  };

  const savePin = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{4,8}$/.test(pin.next)) return setPinError("O novo PIN deve ter entre 4 e 8 dígitos.");
    if (pin.next !== pin.confirm) return setPinError("A confirmação do PIN não confere.");
    setPinError("");

    changePin.mutate(
      { currentPin: pin.current, newPin: pin.next },
      {
        onSuccess: () => {
          toast.success("PIN de acesso atualizado com sucesso!");
          setPin({ current: "", next: "", confirm: "" });
        },
      },
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-[#1F3529] bg-[#002619] p-6 text-white space-y-4">
        <div>
          <h3 className="text-base font-bold font-sora text-white">Dados da Loja</h3>
          <p className="text-xs text-[#94A3B8]">Nome, descrição e links de contato</p>
        </div>

        <form onSubmit={saveStore} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="store-name" className="text-xs text-[#94A3B8]">Nome da Loja</Label>
            <Input
              id="store-name"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
            />
            {errors["name"] && <p className="text-xs text-[#EF4444]">{errors["name"]}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="store-tagline" className="text-xs text-[#94A3B8]">Slogan / Subtítulo</Label>
            <Input
              id="store-tagline"
              value={form.tagline}
              onChange={(e) => set("tagline", e.target.value)}
              className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="store-whatsapp" className="text-xs text-[#94A3B8]">WhatsApp (DDI + DDD + Número)</Label>
            <Input
              id="store-whatsapp"
              value={form.whatsappNumber}
              onChange={(e) => set("whatsappNumber", e.target.value)}
              placeholder="5532999999999"
              className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
            />
            {errors["whatsappNumber"] && <p className="text-xs text-[#EF4444]">{errors["whatsappNumber"]}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="store-shopee" className="text-xs text-[#94A3B8]">Link da Loja na Shopee</Label>
            <Input
              id="store-shopee"
              value={form.shopeeStoreUrl}
              onChange={(e) => set("shopeeStoreUrl", e.target.value)}
              placeholder="https://shopee.com.br/sualoja"
              className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
            />
            {errors["shopeeStoreUrl"] && <p className="text-xs text-[#EF4444]">{errors["shopeeStoreUrl"]}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="store-logo" className="text-xs text-[#94A3B8]">URL do Logotipo</Label>
            <Input
              id="store-logo"
              value={form.logoUrl}
              onChange={(e) => set("logoUrl", e.target.value)}
              placeholder="https://... ou /logo.png"
              className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
            />
          </div>

          <Button
            type="submit"
            disabled={updateStore.isPending}
            className="w-full rounded-xl bg-[#00C875] font-bold text-[#020906] hover:bg-[#00C875]/90 shadow-glow"
          >
            {updateStore.isPending ? "Salvando..." : "Salvar Configurações"}
          </Button>
        </form>
      </div>

      <div className="rounded-2xl border border-[#1F3529] bg-[#002619] p-6 text-white space-y-4 h-fit">
        <div>
          <h3 className="text-base font-bold font-sora text-white">Alterar PIN de Acesso</h3>
          <p className="text-xs text-[#94A3B8]">Segurança do Painel do Lojista</p>
        </div>

        <form onSubmit={savePin} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="pin-cur" className="text-xs text-[#94A3B8]">PIN Atual</Label>
            <Input
              id="pin-cur"
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pin.current}
              onChange={(e) => setPin((p) => ({ ...p, current: e.target.value.replace(/\D/g, "") }))}
              placeholder="PIN Atual (Padrão: 1234)"
              className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="pin-next" className="text-xs text-[#94A3B8]">Novo PIN (4 a 8 dígitos)</Label>
            <Input
              id="pin-next"
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pin.next}
              onChange={(e) => setPin((p) => ({ ...p, next: e.target.value.replace(/\D/g, "") }))}
              placeholder="Ex: 5678"
              className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="pin-conf" className="text-xs text-[#94A3B8]">Confirme o Novo PIN</Label>
            <Input
              id="pin-conf"
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pin.confirm}
              onChange={(e) => setPin((p) => ({ ...p, confirm: e.target.value.replace(/\D/g, "") }))}
              placeholder="Repita o novo PIN"
              className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
            />
          </div>

          {pinError && <p className="text-xs text-[#EF4444] font-semibold">{pinError}</p>}

          <Button
            type="submit"
            disabled={changePin.isPending || pin.next.length < 4}
            className="w-full rounded-xl border border-[#1F3529] bg-[#020906] font-bold text-white hover:border-[#00C875] hover:text-[#00C875]"
          >
            {changePin.isPending ? "Alterando..." : "Redefinir PIN"}
          </Button>
        </form>
      </div>
    </div>
  );
}
