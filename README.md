# A La Casa Store — Catálogo Digital

Aplicativo independente para criar catálogos digitais por link, com a identidade visual da A La Casa Store.
Feito com React, TypeScript, Vite, Tailwind CSS e TanStack Start (rotas por arquivo).

## Rodar localmente
```sh
npm install
npm run dev
```
Abra http://localhost:8080 (ou a porta exibida no terminal).

## Telas
| Tela | Endereço |
| --- | --- |
| Dashboard | `/` |
| Configuração do catálogo | `/configuracao` |
| Produtos | `/produtos` |
| Loja pública | `/loja/alacasa` |

## Estrutura
- `src/pages` — telas
- `src/layouts` — layout com menu lateral
- `src/components` — componentes reutilizáveis
- `src/services` — camada de dados (hoje fictícia; troque aqui ao ligar um backend)
- `src/types` — tipos TypeScript
- `src/data` — dados demonstrativos
- `src/config` — marca e cores
- `src/assets` — logotipo
- `src/routes` — arquivos finos que ligam endereços às telas
- `src/styles.css` — cores e fontes (config do Tailwind v4, sem tailwind.config.js)

## Próximos passos (não implementados)
Banco de dados, login, upload real de imagens, pedidos via WhatsApp e pagamentos — conectar em `src/services`.
