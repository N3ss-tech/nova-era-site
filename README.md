# Nova Era — site oficial

Website da **Nova Era**, servidor de Minecraft Java semi-anárquico. Reconstrução completa feita do zero em **Astro + TypeScript**, com saída estática, JavaScript mínimo e custo de hospedagem R$ 0 no plano gratuito do Cloudflare Pages.

- **Branch desta reconstrução:** `reconstrucao/nova-era-2026`
- **Versão anterior preservada:** branch `main` (e demais branches existentes no repositório)
- **URL de produção prevista:** `https://nova-era-site.pages.dev` (o deploy depende de um token do Cloudflare; veja [Publicação](#publicação))
- **Documentação complementar:** [`docs/DESIGN.md`](docs/DESIGN.md), [`docs/CHECKLIST_PROPRIETARIO.md`](docs/CHECKLIST_PROPRIETARIO.md), [`docs/SEGURANCA.md`](docs/SEGURANCA.md), [`docs/RELATORIO_FINAL.md`](docs/RELATORIO_FINAL.md), [`docs/STATUS.md`](docs/STATUS.md)

---

## 1. O que existe no site

| Rota | Conteúdo |
| --- | --- |
| `/` | Página inicial: hero, o servidor, como começar (com painel de IP), faixa da loja, perguntas frequentes e CTA para o Discord. |
| `/loja` | Loja em página separada (abre em nova aba a partir do site). Catálogo configurável, produtos marcados como preliminares, botões de compra desativados enquanto o checkout não existe. |
| `/termos` | Termos de Uso, com pendências marcadas. |
| `/privacidade` | Política de Privacidade, refletindo o funcionamento real do site (sem formulários, cookies próprios ou rastreadores). |
| `/cookies` | Política de Cookies. |
| `/reembolso` | Política de Reembolso e Cancelamento. |
| `/contato` | Canais de contato: Discord confirmado; e-mail pendente. |
| `/regras` | Estado honesto: regras oficiais ainda não publicadas. |
| `/404` | Página de erro personalizada. |

O site **não** tem backend, banco de dados, login, formulários, checkout, cookies próprios, analytics ou scripts de terceiros.

---

## 2. Tecnologias e decisões

- **Astro 7** com `output: 'static'`: gera HTML puro por página, CSS único e cacheável, e apenas um pequeno script JS (4 KB) compartilhado.
- **TypeScript** na configuração central (`src/config/site.ts`) e nos testes.
- **Fontes auto-hospedadas** (Bricolage Grotesque e Instrument Sans, subset latino, woff2): sem requisições ao Google Fonts, melhores para privacidade, CSP e desempenho.
- **Sem framework de UI** (React/Vue/Svelte): o site é editorial e estático; não há ganho que justifique o peso.
- **SVG original da coroa** gerado por script (`scripts/generate-brand-assets.mjs`), incluindo a ilustração voxel do hero.
- **Cloudflare Pages** (plano gratuito) para hospedagem estática com HTTPS, headers próprios (`public/_headers`) e domínio `*.pages.dev`.
- **Playwright + axe-core** para testes funcionais, responsivos, de acessibilidade e de segurança.

### Estrutura de pastas

```text
├── public/
│   ├── brand/               # coroa (marca) e ilustração voxel do hero (gerada no build)
│   ├── fonts/               # fontes woff2 (copiadas no build por scripts/sync-fonts.mjs)
│   ├── scripts/main.js      # menu mobile, estado do header e cópia do IP
│   ├── _headers             # CSP e cabeçalhos de segurança (Cloudflare Pages)
│   ├── favicon.svg, robots.txt (og-image.jpg e apple-touch-icon.png são gerados no build)
├── scripts/
│   ├── generate-brand-assets.mjs   # gera os SVGs da marca
│   ├── generate-og.mjs             # gera og-image.jpg e apple-touch-icon.png
│   ├── serve-dist.mjs              # servidor local com os mesmos headers de produção
│   ├── screenshots.mjs             # capturas em vários viewports
│   ├── perf-measure.mjs            # medição de carregamento com Chromium
│   ├── sync-fonts.mjs              # copia as fontes dos pacotes npm para public/fonts
│   ├── ensure-assets.mjs           # gera os ativos ausentes antes do build
│   └── fetch-browser-deps.mjs      # bibliotecas do Chromium em ambiente sem root
├── src/
│   ├── config/site.ts       # ⚙️ CONFIGURAÇÃO CENTRAL (edite aqui)
│   ├── lib/site.ts          # funções auxiliares (preço, IP, status, links)
│   ├── layouts/             # BaseLayout.astro e LegalLayout.astro
│   ├── components/          # Header, Footer, Logo, Icon
│   ├── pages/               # uma página por rota
│   └── styles/global.css    # tokens e componentes visuais
├── tests/                   # testes Playwright (site.spec.ts, a11y.spec.ts)
├── docs/                    # design, checklist, segurança, relatório, status
└── astro.config.mjs         # URL do site, sitemap, build
```

---

## 3. Rodando localmente

Requisitos: Node.js 20+ (testado com Node 24) e npm.

```bash
npm ci             # instala exatamente as versões do package-lock.json
npm run dev        # servidor de desenvolvimento em http://localhost:3002
npm run build      # gera dist/
npm run preview    # pré-visualiza o build (Astro)
npm run serve      # serve dist/ com os headers de produção em http://localhost:4321
npm run check      # verificação de tipos (astro check)
npm test           # testes Playwright (site + acessibilidade)
npm run brand      # regenera os SVGs da marca
npm run perf       # mede carregamento local (requisições, KB, LCP, CLS)
```

> Os ativos gerados não são versionados: as fontes são copiadas dos pacotes `@fontsource-variable` por `scripts/sync-fonts.mjs`, a ilustração do hero é gerada por `scripts/generate-brand-assets.mjs` e `og-image.jpg`/`apple-touch-icon.png` por `scripts/generate-og.mjs`. Tudo roda automaticamente antes de `npm run build` e `npm run dev` (`prebuild`/`predev`). Para gerar as imagens em uma máquina nova, rode `npx playwright install chromium` uma vez.
>
> Em ambientes sem root (como o sandbox do Freebuff), rode `node scripts/fetch-browser-deps.mjs` uma vez antes dos testes para baixar as bibliotecas do Chromium em `.deps/`. O `playwright.config.ts` já aponta `LD_LIBRARY_PATH` para essa pasta quando ela existe.

---

## 4. Configuração central: como atualizar o site

**Todo o conteúdo editável fica em `src/config/site.ts`.** Depois de editar, rode `npm run build` (ou `npm test`) e publique novamente.

### 4.1 IP, porta, versão e status do servidor

```ts
server: {
  edition: 'Java',
  version: { value: '1.20.1', confirmed: false }, // mude confirmed para true após confirmar
  mode: 'Semi-anarquia',
  ip: null,          // ex.: 'play.novaera.com.br'
  port: null,        // ex.: 25565 (ou null para usar a porta padrão)
  status: { label: 'Servidor em preparação', state: 'preparing' }, // 'online' | 'offline' | 'unknown'
  maxPlayers: null,
  openingDate: null,
}
```

- Enquanto `ip` for `null`, o painel mostra **“Em breve”**, o botão **Copiar endereço** fica desativado e nenhum IP fictício é exibido ou copiado.
- Ao preencher `ip` (e opcionalmente `port`), o painel passa a mostrar o endereço real, o botão é habilitado e a cópia usa a Clipboard API com fallback e mensagem acessível. Se a cópia falhar, o site informa o endereço para cópia manual — nunca afirma ter copiado sem copiar.
- `version.confirmed: false` exibe “1.20.1 (em confirmação)”. Com `true`, exibe apenas “1.20.1”.
- `status.state`: `preparing` (dourado), `online` (verde), `offline` (cinza), `unknown` (dourado). Ajuste também `status.label`.

### 4.2 Discord e contatos

```ts
links: {
  discord: 'https://discord.gg/wvgmBaxAJ', // convite atual
  discordPermanent: null,   // preencha com o convite permanente quando existir; tem prioridade
  supportTickets: null,     // URL direta do canal de tickets, se confirmada
  email: null,              // e-mail de contato confirmado (não publicar sem confirmação)
  whatsapp: null,           // WhatsApp confirmado (não publicar sem confirmação)
}
```

- **Convite permanente do Discord:** quando o proprietário criar o convite sem expiração, basta preencher `links.discordPermanent`. Todos os botões do site passam a usá-lo automaticamente. O convite atual (`wvgmBaxAJ`) expira em **13/01/2027**.
- **E-mail:** enquanto `links.email` e `legal.privacyEmail` forem `null`, a página `/contato` mostra o e-mail como pendente e não há link `mailto:` em nenhuma página.
- **WhatsApp:** não é publicado em nenhuma hipótese enquanto `links.whatsapp` for `null`. O número da versão antiga não foi trazido.

### 4.3 Loja, produtos e preços

```ts
store: {
  enabled: false,            // true somente com checkout conectado e testado
  checkoutUrl: null,         // URL do checkout externo (ex.: CraftingStore)
  paymentProvider: null,
  deliveryMethod: null,
  products: [ /* ... */ ],
}
```

Cada produto tem `name`, `summary`, `benefits`, `price` (`amount`, `alternatives`, `confirmed`, `note`), `status` (`pending` | `available` | `coming-soon` | `unavailable`) e `featured`.

- Um produto só mostra botão de compra ativo quando **todas** as condições são verdadeiras: `store.enabled === true`, `store.checkoutUrl` preenchido, `product.status === 'available'` e `product.price.confirmed === true`.
- Enquanto qualquer condição falhar, o botão fica desativado e o site explica o motivo.
- Para confirmar um preço: ajuste `amount` (e `alternatives` se houver), mude `confirmed: true`, atualize `note` e `status: 'available'`. Para liberar vendas, preencha `enabled`, `checkoutUrl`, `paymentProvider` e `deliveryMethod`.
- **Antes de ativar a loja**, cumpra o [`docs/CHECKLIST_PROPRIETARIO.md`](docs/CHECKLIST_PROPRIETARIO.md) (inclui regras de monetização da Mojang/Microsoft, identificação do responsável e canal de contato para compras).

### 4.4 Documentos legais

```ts
legal: {
  lastUpdated: '2026-12-18',
  lastUpdatedLabel: '18 de dezembro de 2026',
  controllerName: null,   // nome legal completo do responsável
  cnpj: null,
  address: null,
  privacyEmail: null,
  dpo: null,
  jurisdiction: null,
  minimumAge: null,
  retention: null,
}
```

Os textos legais ficam em `src/pages/termos.astro`, `privacidade.astro`, `cookies.astro` e `reembolso.astro`. Os blocos `<div class="pending-box">` marcam o que falta confirmar. Ao confirmar um dado, substitua o texto do bloco pela informação real e remova o bloco quando não houver mais pendência naquele ponto.

### 4.5 SEO e URL

- `site.url` em `src/config/site.ts` e `SITE_URL` em `astro.config.mjs` (e `public/robots.txt`) devem apontar para o mesmo endereço. Ao configurar um domínio próprio, atualize os três.
- Títulos e descrições por página ficam no frontmatter de cada arquivo em `src/pages/`.
- A imagem de compartilhamento é `public/og-image.jpg` (1200×630), gerada por `node scripts/generate-og.mjs` (recriada automaticamente no build se estiver ausente).

---

## 5. Publicação

### Estado atual

O Cloudflare está conectado ao Freebuff, mas a conexão MCP tem **somente leitura** (a API recusou criar o projeto com `Pages Write (page.write)` ausente). Por isso o deploy ainda não foi feito. Há dois caminhos prontos:

### Opção A — token do Cloudflare como segredo do projeto (recomendado)

1. No painel do Cloudflare: **My Profile → API Tokens → Create Token → Create Custom Token**.
2. Permissões: **Account → Cloudflare Pages → Edit**. Recursos: a conta do proprietário.
3. Salve o token no Freebuff em **Settings → Project settings → Secrets** com o nome `CLOUDFLARE_API_TOKEN`. Se o token tiver acesso a mais de uma conta Cloudflare, salve também `CLOUDFLARE_ACCOUNT_ID` (`5576c0ebdf299567fe672b7763483a67`); com uma conta só, ele é opcional.
4. Na próxima mensagem, o deploy é feito com:

```bash
npm run deploy
```

O script `scripts/deploy-cloudflare.sh` compila o site, cria o projeto `nova-era-site` (se ainda não existir) e envia `dist/` para a branch de produção `reconstrucao/nova-era-2026`. O token nunca é gravado em arquivo do repositório.

### Opção B — GitHub Actions

O workflow `.github/workflows/deploy-cloudflare.yml` compila e publica a cada push na branch `reconstrucao/nova-era-2026`. Ele instala as dependências com `npm ci` a partir do `package-lock.json` versionado e usa o cache npm do `actions/setup-node`. Para ativá-lo, cadastre em **GitHub → Settings → Secrets and variables → Actions**:

- `CLOUDFLARE_API_TOKEN` (token com Cloudflare Pages: Edit)
- `CLOUDFLARE_ACCOUNT_ID` (`5576c0ebdf299567fe672b7763483a67`)

### Opção C — envio manual pelo painel

Rode `npm run build` e arraste a pasta `dist/` para **Cloudflare → Workers & Pages → Create → Pages → Upload assets**. O projeto deve se chamar `nova-era-site` para manter a URL `https://nova-era-site.pages.dev`.

> O projeto usa **Direct Upload** (arquivos já compilados). A documentação do Cloudflare informa que um projeto criado assim não pode ser convertido depois para integração via Git.

### Verificação pós-deploy

```bash
curl -sI https://nova-era-site.pages.dev/ | grep -iE "content-security|x-frame|strict-transport|cache-control"
npx playwright test --config=playwright.prod.config.ts   # testes contra a URL pública (quando disponível)
```

---

## 6. Custos

| Item | Situação |
| --- | --- |
| Astro, TypeScript, Playwright, axe-core, fontes | Gratuitos e open source. |
| Cloudflare Pages (plano Free) | R$ 0 de mensalidade. Limites oficiais (18/12/2026): 500 builds/mês, 1 build por vez, 20.000 arquivos por site, 25 MiB por arquivo; a documentação do produto declara banda e requisições ilimitadas para arquivos estáticos. |
| Domínio próprio | Não foi comprado. O site usa o subdomínio gratuito `*.pages.dev`. Um domínio próprio seria um custo à parte. |
| Loja / pagamentos | Não implementados. Quando existirem, o provedor escolhido pode cobrar taxa por transação — isso deve ser avaliado e informado separadamente. |
| Sentry, Supabase | Não utilizados nesta versão (sem backend, sem coleta de erros). |

Os limites e condições podem mudar; confirme na documentação oficial antes de decisões comerciais.

---

## 7. Testes e qualidade

- `npm test` executa **60 testes** Playwright: rotas e metadados, links e `rel`, cópia de IP (pendente e configurada), menu mobile, FAQ, loja sem checkout, documentos legais, responsividade em 360/390/768/1024/1366 px, acessibilidade (axe-core, WCAG 2.1 AA + boas práticas, desktop e mobile), cabeçalhos de segurança, ausência de scripts inline, sitemap/robots, links internos e peso da página inicial.
- Resultados e evidências da última execução estão em [`docs/RELATORIO_FINAL.md`](docs/RELATORIO_FINAL.md).
- Capturas de tela por viewport: `node scripts/screenshots.mjs` (saída em `.preview/`).

---

## 8. Licença e marcas

Código e identidade visual da Nova Era pertencem ao projeto. Minecraft é uma marca registrada da Mojang Studios. A Nova Era é um projeto independente, sem vínculo, patrocínio ou aprovação da Mojang Studios ou da Microsoft.
