import { useState } from "react";
import { Upload } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { Button } from "@/components/Button";
import { Field, inputClass } from "@/components/Field";
import { brand } from "@/config/brand";

export function CatalogSettings() {
  const [name, setName] = useState("La Casa Store");
  const [slug, setSlug] = useState("lacasa");
  const [whats, setWhats] = useState("(11) 99999-0000");
  const [color, setColor] = useState(brand.defaultColor);
  const [logo, setLogo] = useState<string>();
  const [saved, setSaved] = useState(false);

  return (
    <AppLayout title="Configuração do catálogo">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <form className="space-y-5 rounded-2xl border bg-card p-6 shadow-card"
          onSubmit={(e) => { e.preventDefault(); setSaved(true); }}>
          <Field label="Nome da loja"><input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Logotipo">
            <div className="flex items-center gap-4">
              <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-2xl border-2 border-dashed bg-muted">
                {logo ? <img src={logo} alt="Logo" className="h-full w-full object-cover" /> : <Upload className="text-muted-foreground" />}
              </div>
              <input type="file" accept="image/*" className="text-sm"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) setLogo(URL.createObjectURL(f)); }} />
            </div>
          </Field>
          <Field label="Cor principal">
            <div className="flex flex-wrap items-center gap-2">
              {brand.colorOptions.map((c) => (
                <button type="button" key={c} onClick={() => setColor(c)} aria-label={c}
                  className={`h-9 w-9 rounded-full ring-offset-2 ring-offset-card ${color === c ? "ring-2 ring-ring" : ""}`}
                  style={{ background: c }} />
              ))}
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-12 cursor-pointer rounded" />
            </div>
          </Field>
          <Field label="WhatsApp"><input className={inputClass} value={whats} onChange={(e) => setWhats(e.target.value)} /></Field>
          <Field label="Link personalizado (slug)">
            <div className="flex items-center rounded-xl border bg-input/40 pl-3 text-sm">
              <span className="text-muted-foreground">/loja/</span>
              <input className="w-full bg-transparent px-1 py-2.5 outline-none" value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} />
            </div>
          </Field>
          <Button type="submit">Salvar configurações</Button>
          {saved && <p className="text-sm text-primary">Configurações salvas (demonstração).</p>}
        </form>
        <div className="rounded-2xl border bg-card p-6 shadow-card">
          <p className="text-sm text-muted-foreground">Pré-visualização</p>
          <div className="mt-4 overflow-hidden rounded-2xl border">
            <div className="p-5 text-center" style={{ background: color }}>
              <div className="mx-auto grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-card">
                {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <span className="font-display text-xl font-bold">{name[0]}</span>}
              </div>
              <p className="mt-2 font-display font-semibold text-primary-foreground">{name}</p>
            </div>
            <p className="p-3 text-center text-xs text-muted-foreground">/loja/{slug} · {whats}</p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
