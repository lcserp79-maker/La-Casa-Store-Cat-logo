import type { Catalog, Product } from "@/types";

export const pdfService = {
  generateCatalogPrint(catalog: Catalog, products: Product[]): void {
    if (typeof window === "undefined") return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Por favor, autorize pop-ups no seu navegador para gerar o catálogo em PDF.");
      return;
    }

    const whatsappDigits = (catalog.whatsapp || "").replace(/\D/g, "");
    const primaryColor = catalog.primaryColor || "#00C875";
    const secondaryColor = catalog.secondaryColor || "#002619";

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>${catalog.name} — La Casa Store</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 15mm;
          }
          * {
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #ffffff;
            color: #111827;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .cover {
            text-align: center;
            padding: 40px 20px;
            page-break-after: always;
            background: linear-gradient(135deg, #020906 0%, ${secondaryColor} 100%);
            color: #ffffff;
            border-radius: 12px;
            min-height: 90vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
          }
          .cover .logo {
            font-size: 24px;
            font-weight: 800;
            letter-spacing: 2px;
            color: ${primaryColor};
            margin-bottom: 24px;
          }
          .cover h1 {
            font-size: 38px;
            color: #ffffff;
            margin: 0 0 16px;
          }
          .cover p {
            font-size: 16px;
            color: #A3B899;
            max-width: 500px;
            line-height: 1.6;
            margin: 0 auto;
          }
          .cover .badge {
            margin-top: 40px;
            display: inline-block;
            background: rgba(0, 200, 117, 0.15);
            border: 1px solid ${primaryColor};
            color: ${primaryColor};
            padding: 10px 20px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 14px;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid ${primaryColor};
            padding-bottom: 12px;
            margin-bottom: 24px;
          }
          .header .brand {
            font-size: 20px;
            font-weight: bold;
            color: #020906;
          }
          .header .catalog-name {
            font-size: 14px;
            color: #6B7280;
          }
          .products-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
          }
          .product-card {
            border: 1px solid #E5E7EB;
            border-radius: 8px;
            padding: 16px;
            page-break-inside: avoid;
            display: flex;
            flex-direction: column;
            background: #ffffff;
          }
          .product-image {
            width: 100%;
            height: 180px;
            object-fit: cover;
            border-radius: 6px;
            background: #F3F4F6;
          }
          .product-category {
            font-size: 11px;
            font-weight: 700;
            color: ${primaryColor};
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-top: 10px;
          }
          .product-title {
            font-size: 15px;
            font-weight: 600;
            margin: 4px 0 8px;
            color: #111827;
            min-height: 38px;
          }
          .product-price {
            font-size: 18px;
            font-weight: bold;
            color: #020906;
            margin-bottom: 12px;
          }
          .product-links {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-top: auto;
          }
          .btn-link {
            display: block;
            text-align: center;
            padding: 8px 12px;
            font-size: 12px;
            font-weight: bold;
            text-decoration: none;
            border-radius: 6px;
          }
          .btn-shopee {
            background: #EE4D2D;
            color: #ffffff !important;
          }
          .btn-tiktok {
            background: #000000;
            color: #ffffff !important;
          }
          .btn-whatsapp {
            background: #25D366;
            color: #ffffff !important;
          }
          .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 11px;
            color: #6B7280;
            border-top: 1px solid #E5E7EB;
            padding-top: 12px;
          }
        </style>
      </head>
      <body>
        <div class="cover">
          <div class="logo">LA CASA STORE</div>
          <h1>${catalog.name}</h1>
          <p>${catalog.description || "Coleção exclusiva La Casa Store com móveis, decoração e utilidades."}</p>
          <div class="badge">Catálogo Digital Interativo • Clique nos botões para comprar</div>
        </div>

        <div class="header">
          <div class="brand">La Casa Store</div>
          <div class="catalog-name">${catalog.name}</div>
        </div>

        <div class="products-grid">
          ${products
            .map(
              (p) => `
            <div class="product-card">
              <img src="${p.imageUrl || p.image || ""}" alt="${p.name}" class="product-image" />
              <div class="product-category">${p.category || "Geral"}</div>
              <div class="product-title">${p.name}</div>
              <div class="product-price">R$ ${p.price.toFixed(2).replace(".", ",")}</div>
              <div class="product-links">
                ${
                  p.shopeeUrl
                    ? `<a href="${p.shopeeUrl}" target="_blank" rel="noopener noreferrer" class="btn-link btn-shopee">Comprar na Shopee</a>`
                    : ""
                }
                ${
                  p.tiktokUrl
                    ? `<a href="${p.tiktokUrl}" target="_blank" rel="noopener noreferrer" class="btn-link btn-tiktok">Comprar no TikTok Shop</a>`
                    : ""
                }
                ${
                  whatsappDigits
                    ? `<a href="https://wa.me/55${whatsappDigits}?text=Olá,%20tenho%20interesse%20no%20produto:%20${encodeURIComponent(p.name)}" target="_blank" rel="noopener noreferrer" class="btn-link btn-whatsapp">Pedir pelo WhatsApp</a>`
                    : ""
                }
              </div>
            </div>
          `
            )
            .join("")}
        </div>

        <div class="footer">
          La Casa Store — Catálogo Oficial • Gerado em ${new Date().toLocaleDateString("pt-BR")}
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 600);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  },
};
