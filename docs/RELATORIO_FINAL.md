# Relatório final — Nova Era

Data: **18/12/2026**
Branch de trabalho: `reconstrucao/nova-era-2026` (a `main` e as demais branches foram preservadas)
URL de produção prevista: `https://nova-era-site.pages.dev`

---

## 1. URL publicada e status

**Ainda não publicado.** O site está completo, compilado e testado localmente, mas o envio ao Cloudflare Pages está bloqueado por permissão:

- O Cloudflare está conectado ao Freebuff, mas a conexão MCP só tem leitura. A tentativa de criar o projeto retornou HTTP 403: *“This endpoint needs one of these permissions: Pages Write (`page.write`)”*.
- Não há token `CLOUDFLARE_API_TOKEN` no ambiente nem sessão do Wrangler autenticada.
- **Para concluir:** criar um token da Cloudflare com permissão **Cloudflare Pages: Edit** e salvá-lo em **Settings → Project settings → Secrets** com o nome `CLOUDFLARE_API_TOKEN`. Na próxima mensagem, `npm run deploy` cria o projeto `nova-era-site` e publica `dist/`. Alternativa: cadastrar `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` nos segredos do GitHub Actions (o workflow já está no repositório).

Tudo o que depende do site está pronto para o deploy; nada foi publicado ainda.

## 2. O que foi entregue

- **9 páginas estáticas:** `/`, `/loja`, `/termos`, `/privacidade`, `/cookies`, `/reembolso`, `/contato`, `/regras`, `/404`.
- **Identidade própria:** coroa em voxels (SVG original), ilustração isométrica da coroa sobre ilha flutuante, paleta preto/carvão + osso + dourado, tipografia Bricolage Grotesque + Instrument Sans auto-hospedadas.
- **Configuração central** em `src/config/site.ts` com estados pendentes explícitos para IP, porta, versão, status, Discord permanente, e-mail, WhatsApp, loja, produtos, preços e dados legais.
- **Loja separada** em `/loja`, aberta em nova aba, sem checkout falso: 5 produtos com preços preliminares, todos com compra desativada.
- **Documentos legais** (Termos, Privacidade, Cookies, Reembolso) escritos para o funcionamento real do site, com pendências marcadas.
- **Infraestrutura:** `public/_headers` com CSP estrita e cabeçalhos de segurança, `robots.txt`, sitemap, `og-image.jpg` (1200×630), `apple-touch-icon.png`, favicon.
- **Scripts:** geração da marca, geração da imagem OG, servidor local com headers de produção, capturas de tela, medição de performance, dependências do Chromium e deploy.
- **Testes:** 60 testes Playwright (funcionais, responsivos, acessibilidade com axe-core, segurança).
- **Documentação:** `README.md`, `docs/DESIGN.md`, `docs/CHECKLIST_PROPRIETARIO.md`, `docs/SEGURANCA.md`, `docs/STATUS.md`, este relatório.
- **Publicação automatizada:** `scripts/deploy-cloudflare.sh` e `.github/workflows/deploy-cloudflare.yml`.

## 3. Decisões criativas

- Conceito **“a coroa feita de blocos”**: símbolo geométrico em degraus que funciona de 16 px a 456 px, sem depender de imagem raster.
- **Editorial em vez de “portal”**: sem portal cenográfico, sem gradientes roxo/azul, sem neon, sem grade de cards repetidos. Seções numeradas (01–05), linhas finas, muito espaço negativo e dourado reservado a ações e detalhes.
- **Hero em tela cheia** com título grande, painel de IP e ilustração voxel animada (flutuação suave, desligada com `prefers-reduced-motion`).
- **Loja com hierarquia:** produto em destaque em painel de duas colunas e os demais em lista com divisórias, para não parecer catálogo genérico.
- **Estados pendentes como parte do design:** “Em breve”, “Valor preliminar”, “Aguardando confirmação” e blocos tracejados de pendência são visuais próprios, não falhas.
- **Voz:** português do Brasil direto, sem slogans vazios, sem números ou depoimentos inventados.

## 4. Decisões técnicas

- **Astro 7.5.2 + TypeScript**, saída estática, sem framework de UI.
- **CSS global único** (25,9 KB) com tokens; **JS vanilla** (4,2 KB) em `public/scripts/main.js` para permitir CSP `script-src 'self'` sem `unsafe-inline`.
- **Fontes auto-hospedadas** em woff2 (69,7 KB no total), subset latino, `font-display: swap`.
- **Ativos derivados gerados no build:** fontes copiadas dos pacotes npm (`scripts/sync-fonts.mjs`), SVGs da marca (`scripts/generate-brand-assets.mjs`, com SVGO) e `og-image.jpg`/`apple-touch-icon.png` (`scripts/generate-og.mjs`). Nada disso é versionado; `prebuild`/`predev` recriam o que faltar (`scripts/ensure-assets.mjs`).
- **Testes com fixture compartilhada** (`tests/fixtures.ts`) porque fechar o `BrowserContext` derruba o Chromium headless neste ambiente; fechar apenas a página é seguro.
- **Servidor local com os mesmos headers de produção** (`scripts/serve-dist.mjs`) para testar CSP e cabeçalhos antes do deploy.
- **Instalação reproduzível:** `package-lock.json` (lockfile v3, 373 pacotes) versionado; o workflow usa `npm ci` com o cache npm do `actions/setup-node`; o script de deploy fixa `wrangler@4.176.0` e aceita `CLOUDFLARE_ACCOUNT_ID` (opcional quando o token vê uma conta só).
- **Deploy por Direct Upload** com Wrangler (`wrangler@4.176.0`), sem integração Git no Cloudflare, para manter o custo R$ 0 e o controle da branch.
- **Sem backend, banco, cookies, analytics ou terceiros.**

## 5. O que foi testado e resultados reais

### Build e tipos

| Verificação | Resultado |
| --- | --- |
| `npm ci` (instalação limpa, sem `node_modules`) | 282 pacotes instalados a partir do `package-lock.json`; `npm ls --all` sem dependências faltando ou sobrando |
| `npm run build` | 9 páginas geradas, `dist/` com 22 arquivos e 299 KB no total (tamanho real dos arquivos) |
| `npx astro check` | 0 erros, 0 avisos, 3 dicas |

### Testes automatizados (`npm test`)

**60 de 60 testes passaram** (46,9 s), incluindo:

- rotas, títulos, descrições, canônicas e Open Graph;
- página inicial: painel de IP pendente (“Em breve”, botão desativado), nenhum IP fictício, cópia que não afirma sucesso sem copiar;
- cópia do IP com endereço configurado (teste com fixture que injeta `data-address`): copia o valor real e anuncia em região `aria-live`;
- menu mobile: abre, fecha com Escape, fecha ao clicar em link, `aria-expanded` correto;
- FAQ com `<details>` funcionando;
- loja: 5 produtos, 5 botões de compra desativados, nenhum link de checkout, nenhum formulário, aviso de não afiliação visível;
- links do Discord com `rel="noopener noreferrer"` e abertura em nova aba;
- documentos legais: títulos, data, ausência de e-mail/WhatsApp não confirmados;
- responsividade em 360, 390, 768, 1024 e 1366 px sem rolagem horizontal;
- acessibilidade com axe-core (WCAG 2.1 AA + boas práticas) em 9 páginas × 2 viewports (desktop e mobile): **0 violações críticas ou sérias**;
- segurança: CSP e cabeçalhos presentes, ausência de scripts inline executáveis e de manipuladores `on*`, ausência de cookies/armazenamento local, nenhuma requisição a terceiros;
- sitemap, `robots.txt`, links internos e página 404;
- peso da página inicial: 7 requisições, 151,9 KB no total, JS 4,2 KB, fontes locais.

> Observação: em uma execução intermediária, 9 testes de acessibilidade falharam em conjunto; a causa foi pressão de memória do ambiente (4 GB, sem swap) enquanto outro Chromium do Lighthouse estava ativo. A suíte de acessibilidade isolada passou 18/18 e a suíte completa passou 60/60 em seguida.

### Medições de carregamento (Chromium via Playwright, servidor local, cache frio)

| Página | Requisições | Total | JS | CSS | Fontes | Imagem | FCP | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 7 | 151,9 KB | 4,2 KB | 25,9 KB | 69,7 KB | 32,2 KB | 260 ms | 260 ms | 0,0000 |
| `/loja` | 5 | 117,2 KB | 4,2 KB | 25,9 KB | 69,7 KB | 0 KB | 136 ms | 136 ms | 0,0000 |
| `/termos` | 5 | 113,4 KB | 4,2 KB | 25,9 KB | 69,7 KB | 0 KB | 120 ms | 120 ms | 0,0000 |

Medições feitas em instalação limpa (`npm ci` a partir do `package-lock.json`), TTFB de 4–19 ms; não são de rede real. Ainda não há medição de produção nem Lighthouse (ver item 7).

### Revisão visual

Capturas em 1366, 768 e 390 px (`.preview/*.png`, geradas por `scripts/screenshots.mjs`). Correções aplicadas após revisão: espaços antes de links em textos legais, badges esticados em contato/regras, 404 com destaque dourado, rodapé em 3 colunas no tablet, passos em coluna única até 899 px, separadores do hero ocultos no mobile, seta “→” trocada por “›”, aviso de não afiliação em destaque no rodapé e na loja.

## 6. Problemas encontrados e correções

| Problema | Correção |
| --- | --- |
| Cópia do IP lia o endereço apenas no carregamento da página; se o IP fosse configurado depois, copiaria vazio | `public/scripts/main.js` passou a ler `data-address` no momento do clique e nunca copia valor vazio |
| Textos legais com espaço antes de links | Ajuste de espaçamento em `global.css` |
| Badges esticados em contato/regras | Largura ajustada para o conteúdo |
| Rodapé quebrando em 2 colunas no tablet | Grade em 3 colunas a partir de 768 px e 4 a partir de 1024 px |
| Passos em 3 colunas apertados em tablets | Coluna única até 899 px |
| Separadores do hero poluindo o mobile | Ocultos abaixo de 640 px |
| Lighthouse não iniciava o Chrome | Bibliotecas `libcairo2`, `libcups2t64` e `libpango-1.0-0` adicionadas ao script de dependências; o Chrome passou a abrir, mas o Lighthouse não conectou à porta de depuração (ver item 7) |
| Aviso de não afiliação pouco destacado | Bloco próprio no rodapé e aviso adicional na loja, seguindo as Minecraft Usage Guidelines |

## 7. O que não foi testado e por quê

- **Produção (URL pública, HTTPS, headers reais, cache da Cloudflare):** depende do deploy, bloqueado por permissão de escrita no Cloudflare.
- **Lighthouse:** o Chrome do Lighthouse não expôs a porta de depuração neste sandbox; as métricas de carregamento foram medidas com Playwright. Rodar Lighthouse após o deploy (PageSpeed Insights ou `npx lighthouse https://nova-era-site.pages.dev`).
- **Leitores de tela reais e navegadores além do Chromium:** a verificação de acessibilidade foi automatizada (axe-core) e por revisão de código; não houve teste manual com NVDA/VoiceOver, Firefox ou Safari.
- **Compra real na loja:** não existe checkout; nada a testar.
- **Testes em dispositivos físicos:** a responsividade foi verificada por viewports no Chromium.

## 8. Pendências do proprietário

Lista completa em [`docs/CHECKLIST_PROPRIETARIO.md`](CHECKLIST_PROPRIETARIO.md). Resumo:

- **Antes de divulgar o IP:** IP, porta (se diferente de 25565), confirmação da versão 1.20.1, status real, convite permanente do Discord, link direto de tickets (se houver).
- **Antes de ativar a loja:** revisão das regras de monetização da Mojang/Microsoft, nome legal/CNPJ/endereço do responsável, e-mail de contato para compras, provedor de pagamento, checkout, forma de entrega, preços e benefícios finais, política de reembolso.
- **Antes de fechar os documentos legais:** nome legal, CNPJ, endereço, e-mail de privacidade, DPO, retenção, idade mínima, foro e revisão jurídica.
- **Regras oficiais do servidor:** ainda não publicadas.
- **Publicação:** token do Cloudflare com Pages: Edit.

## 9. Custos e limites

- **Mensalidade:** R$ 0. Astro, Playwright, axe-core e fontes são gratuitos; Cloudflare Pages Free não cobra mensalidade.
- **Limites oficiais do Cloudflare Pages Free (18/12/2026):** 500 builds/mês, 1 build simultâneo, 20.000 arquivos por site, 25 MiB por arquivo; a documentação do produto declara banda e requisições ilimitadas para arquivos estáticos. O site tem 22 arquivos e 299 KB.
- **Domínio próprio:** não incluído; o endereço usa `*.pages.dev`.
- **Loja:** não há custo hoje; quando houver pagamentos, o provedor pode cobrar taxas por transação.
- **Serviços não usados:** Supabase, Sentry, Google Drive e WhatsApp não são necessários nesta versão e não foram integrados.

## 10. Riscos e limitações

- **Conteúdo pendente:** IP, versão, status, regras, preços e dados legais são estados provisórios e precisam de confirmação do proprietário.
- **Documentos legais:** foram redigidos com cuidado e base em fontes oficiais (LGPD, CDC, ANPD), mas não substituem revisão jurídica.
- **Dependências de build:** `npm audit` aponta 4 avisos moderados, todos causados por `css-what@7.0.0` (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff) e propagados para `css-select@6.0.0`, `svgo@4.1.0` e `astro@7.5.2`. É código de build, não vai para o navegador e só processa arquivos do próprio repositório. Não há correção dentro das faixas declaradas: `svgo@4.1.0` e `css-select@6.0.0` (últimas versões) pedem `css-what@^7.0.0`; a corrigida (`css-what@8.1.0`) é ESM-only e depende de atualização do `svgo` (`svg/svgo#2349`). O “fix” do npm seria downgrade de versão principal (Astro 5.15.9 / svgo 3.0.3), não aplicado; `overrides` para forçar `css-what@8.1.0` foi descartado por risco de quebrar o `svgo`. Revisar quando o `svgo` atualizar.
- **Convite do Discord:** o convite atual expira em 13/01/2027; sem o convite permanente, os botões deixarão de funcionar após essa data.
- **Segurança futura:** a loja e qualquer formulário exigirão validação no servidor, proteção contra abuso e revisão de privacidade antes de entrar no ar.
- **Sem monitoramento:** não há Sentry nem analytics; erros em produção só serão percebidos por relato de usuários ou testes.

## 11. Como atualizar IP, versão, status, Discord e loja

Tudo em `src/config/site.ts` (detalhes no `README.md`, seção 4):

- **IP/porta:** `server.ip` e `server.port`. Enquanto `ip` for `null`, o painel mostra “Em breve”.
- **Versão:** `server.version.value` e `server.version.confirmed`.
- **Status:** `server.status.label` e `server.status.state` (`preparing`, `online`, `offline`, `unknown`).
- **Discord permanente:** `links.discordPermanent` (tem prioridade sobre `links.discord`).
- **E-mail/WhatsApp:** `links.email`, `links.whatsapp` e `legal.privacyEmail` — só preencher com confirmação expressa.
- **Loja:** `store.enabled`, `store.checkoutUrl`, `store.paymentProvider`, `store.deliveryMethod` e, em cada produto, `price.confirmed` e `status`.
- **Dados legais:** bloco `legal` e blocos “Pendente de confirmação” nas páginas legais.

Depois de editar: `npm run build`, `npm test` e `npm run deploy`.

## 12. Como publicar

1. Criar um token da Cloudflare em **My Profile → API Tokens → Create Custom Token** com permissão **Account → Cloudflare Pages → Edit**.
2. Salvar o token no Freebuff em **Settings → Project settings → Secrets** como `CLOUDFLARE_API_TOKEN`.
3. Rodar `npm run deploy` (ou fazer push na branch `reconstrucao/nova-era-2026` com os segredos do GitHub Actions configurados).
4. Conferir `https://nova-era-site.pages.dev` e rodar `PROD_URL=https://nova-era-site.pages.dev npx playwright test --config=playwright.prod.config.ts`.

## 13. Checklist de segurança

- [x] Sem segredos no repositório ou no build.
- [x] CSP estrita sem `unsafe-inline`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`.
- [x] HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
- [x] Sem scripts de terceiros, cookies, armazenamento local ou rastreadores.
- [x] Sem `innerHTML`/`eval`; links externos com `noopener noreferrer`.
- [x] Loja sem checkout falso.
- [x] `npm audit` revisado e documentado.
- [ ] Headers e HTTPS verificados em produção (após deploy).

## 14. Checklist de acessibilidade

- [x] Estrutura semântica, um `h1` por página, link “Pular para o conteúdo”.
- [x] Foco visível e alvos de toque com ≥ 44 px nos controles principais.
- [x] Menu mobile com `aria-expanded`/`aria-controls`, fechamento por Escape.
- [x] Região `aria-live` para o resultado da cópia do IP.
- [x] Contraste AA verificado por axe-core (0 violações críticas ou sérias em 18 verificações).
- [x] `prefers-reduced-motion` respeitado.
- [ ] Teste manual com leitor de tela real (recomendado após o deploy).

## 15. Checklist de performance

- [x] Saída estática, sem framework de UI, CSS único e JS de 4,2 KB.
- [x] Fontes auto-hospedadas em woff2 com `font-display: swap` e `preload`.
- [x] Imagens com dimensões explícitas; ilustração em SVG.
- [x] Cache longo para assets com hash (`_headers`).
- [x] CLS 0,0000 nas três páginas medidas; home com 151,9 KB e 7 requisições.
- [ ] Medição em produção com Lighthouse/PageSpeed Insights (após deploy).

## 16. Próximos passos recomendados

1. Salvar o token `CLOUDFLARE_API_TOKEN` e publicar (`npm run deploy`).
2. Validar a URL pública: páginas, headers, HTTPS e a suíte `playwright.prod.config.ts`.
3. Confirmar os dados do servidor (IP, porta, versão, status) e o convite permanente do Discord.
4. Confirmar e-mail de contato e dados legais; revisar os documentos com apoio jurídico.
5. Definir regras oficiais do servidor e publicá-las em `/regras`.
6. Se a loja for ativada: revisar as regras da Mojang/Microsoft, escolher provedor de checkout, definir preços finais, entrega e reembolso, e testar uma compra real de ponta a ponta.
7. Rodar Lighthouse em produção e, se desejado, configurar domínio próprio.
