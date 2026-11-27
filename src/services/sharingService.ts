import type { Catalog } from "@/types";

export const sharingService = {
  getPublicUrl(slug: string): string {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://casa-catalog-cove.lovable.app";
    return `${origin}/loja/${slug}`;
  },

  getQrCodeUrl(slug: string, size = 300): string {
    const url = encodeURIComponent(this.getPublicUrl(slug));
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${url}&bgcolor=020906&color=00C875&margin=2`;
  },

  getWhatsAppShareUrl(catalog: Pick<Catalog, "name" | "slug" | "description">): string {
    const url = this.getPublicUrl(catalog.slug);
    const message = `Confira o catálogo exclusivo "${catalog.name}" da La Casa Store:\n${url}`;
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  },

  getFacebookShareUrl(catalog: Pick<Catalog, "slug">): string {
    const url = encodeURIComponent(this.getPublicUrl(catalog.slug));
    return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
  },

  getTelegramShareUrl(catalog: Pick<Catalog, "name" | "slug" | "description">): string {
    const url = encodeURIComponent(this.getPublicUrl(catalog.slug));
    const text = encodeURIComponent(`Confira o catálogo "${catalog.name}" da La Casa Store`);
    return `https://t.me/share/url?url=${url}&text=${text}`;
  },

  getEmailShareUrl(catalog: Pick<Catalog, "name" | "slug" | "description">): string {
    const url = this.getPublicUrl(catalog.slug);
    const subject = encodeURIComponent(`Catálogo Oficial — ${catalog.name} | La Casa Store`);
    const body = encodeURIComponent(
      `Olá!\n\nConfira nosso catálogo de produtos exclusivos na La Casa Store:\n${url}\n\n${catalog.description || ""}`
    );
    return `mailto:?subject=${subject}&body=${body}`;
  },

  async copyLink(slugOrUrl: string): Promise<boolean> {
    const url = slugOrUrl.startsWith("http") ? slugOrUrl : this.getPublicUrl(slugOrUrl);
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  async share(catalog: Catalog): Promise<boolean> {
    const url = this.getPublicUrl(catalog.slug);
    const title = `${catalog.name} — La Casa Store`;
    const text = catalog.description || "Confira nosso catálogo de produtos exclusivos!";

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return true;
      } catch {
        return false;
      }
    } else {
      return this.copyLink(url);
    }
  },

  generatePromotionalCard(
    catalog: Catalog,
    format: "feed" | "story" | "banner" = "feed"
  ): Promise<string> {
    return new Promise((resolve) => {
      if (typeof document === "undefined") {
        resolve("");
        return;
      }

      const dimensions = {
        feed: { width: 1080, height: 1080 },
        story: { width: 1080, height: 1920 },
        banner: { width: 1200, height: 630 },
      }[format];

      const canvas = document.createElement("canvas");
      canvas.width = dimensions.width;
      canvas.height = dimensions.height;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        resolve("");
        return;
      }

      // Fundo Dark Premium
      const gradient = ctx.createLinearGradient(0, 0, dimensions.width, dimensions.height);
      gradient.addColorStop(0, "#020906");
      gradient.addColorStop(1, "#002619");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, dimensions.width, dimensions.height);

      // Bordas elegantes
      ctx.strokeStyle = "#00C875";
      ctx.lineWidth = 8;
      ctx.strokeRect(30, 30, dimensions.width - 60, dimensions.height - 60);

      // Marca La Casa Store
      ctx.fillStyle = "#00C875";
      ctx.font = "bold 44px 'Sora', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("LA CASA STORE", dimensions.width / 2, 120);

      // Título do Catálogo
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 64px 'Sora', sans-serif";
      ctx.fillText(catalog.name, dimensions.width / 2, 220);

      // Descrição
      ctx.fillStyle = "#A3B899";
      ctx.font = "32px 'Sora', sans-serif";
      ctx.fillText(catalog.description || "Catálogo Digital Exclusivo", dimensions.width / 2, 280);

      // Carregar QR Code e desenhar
      const qrImage = new Image();
      qrImage.crossOrigin = "anonymous";
      qrImage.onload = () => {
        const qrSize = format === "story" ? 420 : 360;
        const qrX = (dimensions.width - qrSize) / 2;
        const qrY = (dimensions.height - qrSize) / 2 + 50;

        ctx.fillStyle = "#020906";
        ctx.fillRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40);
        ctx.strokeStyle = "#00C875";
        ctx.lineWidth = 4;
        ctx.strokeRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40);

        ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);

        // Rodapé de Chamada para Ação
        ctx.fillStyle = "#00C875";
        ctx.font = "bold 36px 'Sora', sans-serif";
        ctx.fillText("Aponte a câmera para acessar o catálogo", dimensions.width / 2, dimensions.height - 120);

        ctx.fillStyle = "#A3B899";
        ctx.font = "28px 'Sora', sans-serif";
        ctx.fillText(`/loja/${catalog.slug}`, dimensions.width / 2, dimensions.height - 70);

        resolve(canvas.toDataURL("image/png"));
      };

      qrImage.onerror = () => {
        resolve(canvas.toDataURL("image/png"));
      };

      qrImage.src = this.getQrCodeUrl(catalog.slug, 400);
    });
  },
};
