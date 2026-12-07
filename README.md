# Izabelle Benicio, estética facial e corporal

Site estático de cinco páginas para a clínica em Posse, GO. HTML, CSS e JS puros, sem framework e
sem build de bundler: o que está em `site/` é o que vai ao ar.

## Rodar

```sh
bun install
bun run dev        # http://127.0.0.1:5173
bun run build      # gera dist/ e mostra o peso dos arquivos críticos
```

## Publicação

Preview publicado no Freebuff Sites: https://izabelle-benicio-estetica-yckfxs-preview.freebuff.site
(id do site `55a267fe-38b9-4d78-b49f-f75a7e4bad4c`). O `wrangler.jsonc` e o `deploy.json` na raiz
apontam para `scripts/worker.js` (serve `dist/` com fallback 404) e para `dist/`, por isso o botão
Publish funciona sem configuração extra. `dist/` não inclui `site/assets/src`.

## Publicar no Cloudflare Pages

O site é estático: `site/` é o site pronto. Duas formas, sem instalar nada.

1. Baixe o ZIP do repositório (Code > Download ZIP) e descompacte.
2. Cloudflare → Workers & Pages → Create → Pages → Upload assets.
3. Arraste a pasta `site/` (ela já tem `index.html` na raiz) e publique.

Pelo Git, aponte o repositório no Pages com build command `bun run build` e output `dist`. Os links
são absolutos (`/assets/...`), as URLs limpas (`/limpeza-de-pele`) funcionam no Pages e a página
`404.html` é usada automaticamente.

Depois do deploy, troque o domínio provisório `https://izabellebenicio.com.br` pelo domínio real em
`site/index.html`, `site/limpeza-de-pele.html`, `site/estetica-facial.html`, `site/privacidade.html`,
`site/sitemap.xml` e `site/robots.txt`, e cadastre o mesmo nome, endereço e telefone no Google Meu
Negócio.

## Estrutura

```
site/
  index.html               home
  limpeza-de-pele.html     página do serviço
  estetica-facial.html     página do serviço
  privacidade.html         política LGPD
  404.html
  assets/css/site.css      tokens, componentes, seções, responsivo
  assets/js/site.js        menu, hero por scroll, luz, formulário, WhatsApp, cookies
  assets/fonts/            Fraunces + Manrope (self-hosted, woff2)
  assets/img/              imagens em AVIF e WebP, 2 larguras + OG
  assets/src/              originais e material real recebido
scripts/
  dev.ts                   servidor estático com URLs limpas
  build.ts                 copia para dist/ e mede o peso
  media.ts                 gera AVIF/WebP, retrato e OG a partir de assets/src
  shots.ts                 screenshots e checagem de console/overflow
  metrics.ts               LCP, CLS, peso, testes de menu/formulário/mapa
  audit.ts                 títulos, descrições, JSON-LD e contagem de palavras
MIDIA-PROMPTS.md           kit de prompts para o vídeo e atmosferas extras
DESIGN.md                  direção de arte, tokens e inventário de mídia
```

## Conteúdo

Todo texto está no HTML. Não há CMS. Para mudar um serviço, copie uma das páginas de serviço
inteira (o cabeçalho, o rodapé e o cartão lateral se repetem) e ajuste título, descrição, canonical,
JSON-LD, mensagem do WhatsApp e o item do sitemap.
