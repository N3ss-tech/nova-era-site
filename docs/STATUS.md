# Status do projeto — Nova Era

Última atualização: **18/12/2026**

## Resumo

| Item | Estado |
| --- | --- |
| Código do site | Completo (9 páginas, build e tipos sem erros) |
| Identidade visual | Completa (coroa em voxels, ilustração do hero, OG image, favicon) |
| Testes | 60/60 passando localmente |
| Documentação | Completa (`README.md` + 5 documentos em `docs/`) |
| Repositório GitHub | Branch `reconstrucao/nova-era-2026` criada a partir de `main`; `main` e demais branches preservadas |
| Publicação Cloudflare Pages | **Pendente** — bloqueada por falta de permissão de escrita no Cloudflare |
| URL pública | `https://nova-era-site.pages.dev` (ainda não existe) |

## O que está pronto

- `src/config/site.ts` com todos os estados pendentes (IP, porta, versão, status, Discord permanente, e-mail, WhatsApp, loja, produtos, preços, dados legais).
- Páginas: `/`, `/loja`, `/termos`, `/privacidade`, `/cookies`, `/reembolso`, `/contato`, `/regras`, `/404`.
- `public/_headers` com CSP estrita e cabeçalhos de segurança; `robots.txt`; sitemap.
- Scripts: `generate-brand-assets.mjs`, `generate-og.mjs`, `sync-fonts.mjs`, `ensure-assets.mjs`, `serve-dist.mjs`, `screenshots.mjs`, `perf-measure.mjs`, `fetch-browser-deps.mjs`, `deploy-cloudflare.sh`.
- Ativos gerados (fontes, `crown-hero.svg`, `og-image.jpg`, `apple-touch-icon.png`) não são versionados: `prebuild`/`predev` os recriam automaticamente (`sync-fonts.mjs` + `ensure-assets.mjs`).
- Workflow `.github/workflows/deploy-cloudflare.yml` e configuração de testes de produção `playwright.prod.config.ts`.
- Testes: `tests/site.spec.ts`, `tests/a11y.spec.ts`, `tests/fixtures.ts`.

## Bloqueio atual: deploy

O Cloudflare MCP conectado autentica, mas só tem leitura. A criação do projeto retorna HTTP 403 exigindo `Pages Write (page.write)`. Não há `CLOUDFLARE_API_TOKEN` no ambiente.

**Para destravar:**

1. Criar um token em Cloudflare → My Profile → API Tokens → Create Custom Token com permissão **Account → Cloudflare Pages → Edit**.
2. Salvar em Freebuff → **Settings → Project settings → Secrets** com o nome `CLOUDFLARE_API_TOKEN`.
3. Na próxima mensagem, rodar `npm run deploy` (o script compila, cria o projeto `nova-era-site` se necessário e envia `dist/` para a branch `reconstrucao/nova-era-2026`).
4. Validar a produção: abrir a URL, conferir headers/HTTPS e rodar `PROD_URL=https://nova-era-site.pages.dev npx playwright test --config=playwright.prod.config.ts`.

Alternativa sem o Freebuff: cadastrar `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` (`5576c0ebdf299567fe672b7763483a67`) nos segredos do GitHub Actions; o workflow publica a cada push na branch.

## Ambiente (para retomar)

- Node v24.22.1, npm 11.19.1; Astro 7.5.2; Playwright 1.66.1; axe-core 4.14.1.
- 4 GB de RAM, sem swap. Evitar rodar dois Chromium ao mesmo tempo (o Lighthouse junto com os testes causou falhas transitórias por memória).
- Bibliotecas do Chromium em `.deps/root` (gitignored), baixadas por `node scripts/fetch-browser-deps.mjs`. `LD_LIBRARY_PATH` já é configurado por `playwright.config.ts` e `playwright.prod.config.ts`.
- Servidor local: `node scripts/serve-dist.mjs 4321` (aplica os headers de `public/_headers`). Log em `.preview/server.log`.
- **Não usar `pkill -f "serve-dist.mjs 4321"`** no terminal: o padrão casa com a própria linha de comando e mata o shell. Encerrar pelo PID obtido com `ss -ltnp` ou `ps`.
- Lighthouse não conecta ao Chrome neste sandbox; usar `npm run perf` para medições locais e rodar Lighthouse após o deploy.
- `npm audit`: 4 avisos moderados, todos de `css-what@7.0.0` (build, entrada confiável) propagados a `css-select`, `svgo` e `astro`. Sem correção nas faixas atuais; a corrigida (`css-what@8.1.0`) é ESM-only e depende de atualização do `svgo`. Não rodar `npm audit fix --force` (faria downgrade do Astro). Detalhes em `docs/SEGURANCA.md`.
- `package-lock.json` (v3) versionado; instalação reproduzível com `npm ci` (local e no workflow).

## Pendências do proprietário

Ver [`docs/CHECKLIST_PROPRIETARIO.md`](CHECKLIST_PROPRIETARIO.md). Principais: IP/porta, confirmação da versão 1.20.1, status real, convite permanente do Discord, e-mail de contato, dados legais, regras oficiais, preços/produtos finais, provedor de pagamento e entrega.

## Próxima sessão — roteiro sugerido

1. Verificar se `CLOUDFLARE_API_TOKEN` está disponível; se sim, `npm run deploy`.
2. Conferir a URL pública (páginas, headers, HTTPS, 404) e rodar a suíte de produção.
3. Rodar Lighthouse em produção e registrar os números em `docs/RELATORIO_FINAL.md`.
4. Revisão independente da URL pública (conteúdo, links, acessibilidade, SEO).
5. Atualizar `docs/STATUS.md` e `docs/RELATORIO_FINAL.md` com o resultado do deploy.
6. Se o proprietário enviar dados confirmados (IP, Discord permanente, e-mail etc.), aplicar em `src/config/site.ts`, testar e publicar de novo.
