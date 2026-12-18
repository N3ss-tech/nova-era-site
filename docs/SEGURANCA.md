# Revisão de segurança — Nova Era

Data da revisão: **18/12/2026**
Escopo: site estático em Astro (`src/`, `public/`, `dist/`), script de navegador (`public/scripts/main.js`), cabeçalhos de hospedagem (`public/_headers`), dependências (`package.json` / `package-lock.json`) e integrações previstas.

> Este documento não declara que o site é “100% seguro”. Ele registra o que foi verificado, com evidências, e o que depende de etapas futuras (deploy e loja).

## 1. Arquitetura e superfície de ataque

- **Sem backend, banco de dados, login, formulários, cookies ou APIs.** Não há endpoints próprios para atacar, nem dados de usuários armazenados pelo site.
- **Sem scripts de terceiros.** Fontes são auto-hospedadas; não há Google Fonts, analytics, pixels ou CDNs externos. O teste automatizado confirma que a página inicial só faz requisições à própria origem.
- **JavaScript mínimo (4,2 KB):** menu mobile, estado do cabeçalho e cópia do IP. Não usa `innerHTML`, `outerHTML`, `document.write`, `eval` ou `new Function`.
- **Links externos** (Discord) usam `target="_blank"` com `rel="noopener noreferrer"`. O link da loja abre em nova aba com o mesmo `rel`.
- **Configuração pública** em `src/config/site.ts` contém apenas dados destinados a aparecer no site. Nenhum segredo, token ou chave está no repositório ou no build.

## 2. Achados

| # | Severidade | Achado | Evidência | Impacto | Correção / estado |
| --- | --- | --- | --- | --- | --- |
| 1 | Informativo | Nenhum segredo encontrado no código, configuração ou build | Busca por `api_key`, `secret`, `token`, `password`, `bearer` em `src/`, `public/`, `scripts/` só encontrou a palavra “Tokens” em comentário de CSS; `dist/` não contém `.env`, chaves ou source maps | Nenhum | Verificado. O `.gitignore` exclui `.env`, `node_modules/`, `dist/`, `.astro/`, `.deps/`, `.preview/` e logs. |
| 2 | Informativo | Sem injeção de HTML a partir de dados não confiáveis | `public/scripts/main.js` usa apenas `textContent` para mensagens de status; nenhum uso de `innerHTML`/`outerHTML`/`document.write` | Nenhum | Verificado por revisão de código e teste que procura scripts inline e manipuladores `on*` no HTML gerado. |
| 3 | Informativo | CSP estrita sem `unsafe-inline` | `public/_headers`: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests` | Reduz risco de XSS e de carregamento de recursos externos | Verificado no servidor local que aplica os mesmos headers (`scripts/serve-dist.mjs`): nenhuma violação de CSP no console do Chromium. O JSON-LD inline (`application/ld+json`) não é executável e não foi bloqueado. |
| 4 | Informativo | Cabeçalhos de segurança adicionais | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restritiva, `Strict-Transport-Security` (1 ano) | Proteção contra sniffing, clickjacking e vazamento de referrer | Configurado em `public/_headers` e verificado localmente. **A verificação em produção depende do deploy.** |
| 5 | Baixo | Cópia do IP depende da Clipboard API | `public/scripts/main.js` tenta `navigator.clipboard.writeText` e, se falhar, usa `execCommand('copy')`; se ambos falharem, mostra o endereço para cópia manual | Nenhum risco de segurança; risco de UX se o navegador bloquear a área de transferência | Implementado fallback e mensagem acessível. Testado com endereço pendente (não afirma ter copiado) e com endereço configurado (copia o valor real). |
| 6 | Baixo | Dependências de build com avisos moderados | `npm audit` (18/12/2026): 4 avisos moderados — `css-what@7.0.0` (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff), `css-select@6.0.0`, `svgo@4.1.0` e `astro@7.5.2` (os dois últimos apenas por dependerem de `css-what`) | Cadeia: `astro → svgo@4.1.0 → css-select@6.0.0 → css-what@7.0.0`. É código de **build** (otimização de SVG/CSS), não vai para o navegador e só processa arquivos deste repositório (entrada confiável). Não há correção dentro das faixas declaradas: `svgo@4.1.0` e `css-select@6.0.0` (últimas versões) exigem `css-what@^7.0.0`; a versão corrigida é `css-what@8.1.0`, que é ESM-only (mudança incompatível) e só será adotada quando o `svgo` atualizar (`svg/svgo#2349`). O “fix” sugerido pelo npm é downgrade de versão principal (Astro 5.15.9 / svgo 3.0.3), não aplicado. `overrides` para forçar `css-what@8.1.0` foi avaliado e descartado por risco de quebrar o `svgo` | Risco residual baixo. Revisar quando sair `svgo` com `css-select@7` + `css-what@8.1.0`; não rodar `npm audit fix --force`. |
| 7 | Informativo | Sem source maps nem artefatos de depuração no build | `find dist -name "*.map"` não retornou arquivos; `dist/` contém apenas HTML, CSS, JS, fontes, imagens, `_headers`, `robots.txt` e sitemap | Nenhum | Verificado. |
| 8 | Informativo | Sem cookies, armazenamento local ou rastreadores | `public/scripts/main.js` não usa `document.cookie`, `localStorage` ou `sessionStorage`; nenhum script de terceiros é carregado | Privacidade por padrão; não há banner de consentimento porque não há tecnologia não essencial | Verificado por revisão de código e teste automatizado. A Política de Cookies reflete isso. |
| 9 | Informativo | Loja sem checkout falso | `store.enabled: false`, `checkoutUrl: null`, todos os produtos `pending` e preços `confirmed: false`; botões de compra desativados | Impede cobrança ou promessa de compra sem provedor real | Verificado por teste automatizado (5 botões desativados, nenhum link de checkout, nenhum formulário). |
| 10 | Médio (futuro) | Loja e pagamentos ainda não existem | — | Quando forem implementados, surgem riscos de fraude, webhook forjado, entrega duplicada e exposição de segredos | Antes de ativar: usar checkout hospedado por provedor confiável; confirmar pagamento no servidor via API do provedor; validar assinatura de webhooks; proteger segredos no servidor; tornar a entrega idempotente; nunca coletar senha do Minecraft nem dados de cartão; nunca confiar apenas no redirecionamento do navegador. |
| 11 | Médio (futuro) | Formulários/contato | Não existem formulários nesta versão | Se forem adicionados, precisarão de validação no servidor, proteção contra spam/abuso e atualização da Política de Privacidade | Documentado no checklist do proprietário. |

## 3. O que não pôde ser verificado nesta etapa

- **Cabeçalhos e HTTPS em produção:** dependem do deploy no Cloudflare Pages (bloqueado por permissão de escrita no Cloudflare; veja `docs/STATUS.md`). O comportamento local foi verificado com os mesmos headers.
- **Varredura de vulnerabilidades em infraestrutura de terceiros:** fora do escopo e não autorizada.
- **Lighthouse:** não foi possível executar neste ambiente (o Chrome do Lighthouse não expôs a porta de depuração). As medições de carregamento foram feitas com Chromium via Playwright (ver `docs/RELATORIO_FINAL.md`).

## 4. Checklist pré-lançamento

- [x] Sem segredos ou tokens privados no controle de versão ou em arquivos públicos do navegador.
- [x] Sem injeção insegura de DOM ou manipulação de URL não confiável.
- [x] Sem formulários ou APIs próprias que exijam validação no servidor.
- [x] Loja sem checkout falso; botões desativados e estados pendentes claros.
- [x] Links externos com `noopener noreferrer`; destinos do Discord e da loja conferidos.
- [x] CSP e cabeçalhos de segurança configurados e testados localmente.
- [x] Dependências revisadas (`npm audit` documentado).
- [ ] Cabeçalhos e HTTPS verificados na URL de produção (após deploy).
- [ ] Revisão das regras de monetização da Mojang/Microsoft antes de ativar vendas (ver `docs/CHECKLIST_PROPRIETARIO.md`).
