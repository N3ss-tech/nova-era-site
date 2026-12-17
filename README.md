# Nova Era — site oficial

Primeira versão da página inicial da Nova Era, em HTML5, CSS3 e JavaScript puro.
A identidade usa preto, dourado e branco, com um portal 3D como elemento principal.

Branch de desenvolvimento: `redesign-nova-era`. A `main` não é alterada nesta fase.

## O que está pronto

- Cabeçalho com logotipo, navegação, menu mobile acessível e botão principal.
- Hero com portal 3D em Three.js `0.187.0`, partículas, blocos flutuantes e fallback em SVG.
- Seções: universo, modos de jogo, status do servidor, loja, comunidade, eventos e rodapé.
- Animações de entrada e revelação com GSAP `3.15.1` + ScrollTrigger.
- Movimento reduzido (`prefers-reduced-motion`): sem animações, sem WebGL e com conteúdo estático.
- Conteúdo essencial visível sem JavaScript. O menu mobile também tem versão sem JavaScript.
- Estados pendentes honestos: nenhum IP, jogador, preço, produto, benefício, convite ou evento foi inventado.

## Estrutura

```text
public/
  index.html
  404.html
  favicon.svg
  robots.txt
  _headers
  assets/
    css/styles.css
    js/config.js
    js/app.js
    js/scene/portal-scene.js
worker/
  index.js
tests/
  serve.py
  worker.test.js
wrangler.jsonc
package.json
package-lock.json
README.md
```

- `public/`: tudo o que é servido ao visitante.
- `worker/index.js`: responde somente `/api/*`. Os arquivos de `public/` são servidos pelos Static Assets.
- `tests/worker.test.js`: testes automatizados do Worker com o test runner nativo do Node.js.
- `tests/serve.py`: servidor local alternativo (somente Python padrão). Não é usado em produção.
- `wrangler.jsonc`: configuração do Worker `nova-era-site` com Static Assets em `./public`.

## Comandos

Requisitos: Node.js 22.19 ou mais recente (exigido pelo Wrangler 4.175.0; testado com Node 24) e npm. O Python 3 só é necessário para `npm run serve`.

```bash
npm install          # instala o Wrangler fixado no package-lock.json
npm test             # executa os testes do Worker (node --test)
npm run dev          # prévia local do Wrangler em http://localhost:8787 (Static Assets + Worker)
npm run preview      # mesma prévia, liberada em 0.0.0.0:8787 para acesso por celular na rede local
npm run serve        # servidor Python alternativo em http://localhost:3001
```

O Wrangler é uma dependência de desenvolvimento com versão exata (`4.175.0`). Ele não vai para produção e não é publicado pelo site. `wrangler dev` roda só na sua máquina; não faz deploy.

`python3 tests/serve.py` (ou `PORT=3001 python3 tests/serve.py`) responde `/api/status` com o mesmo estado pendente do Worker, mas não aplica `_headers` nem a CSP.

## Dados pendentes

Tudo o que ainda não foi confirmado fica em `public/assets/js/config.js` com o valor vazio e o comentário `PENDENTE`. O site mostra uma alternativa visual profissional até o dado oficial existir.

- `server.ip`, `server.port`: endereço oficial. Enquanto vazio, o botão principal rola até o status e explica que o endereço será divulgado.
- `server.version`: versão confirmada.
- `server.statusEndpoint`: já aponta para `/api/status`.
- `discord.url`: convite oficial do Discord. Aceita apenas HTTPS em `discord.gg` ou `discord.com`.
- `store.url`: URL oficial da loja CraftingStore. Aceita apenas HTTPS.
- `store.products`: produtos confirmados (nome, categoria, preço opcional, descrição, URL opcional).
- `modes`: modos de jogo confirmados.
- `events`: eventos confirmados (data ISO, rótulo opcional, categoria, título, descrição, link opcional).

Quando um campo é preenchido, o JavaScript ativa o link/botão correspondente e substitui o estado pendente. Nenhum segredo deve ir para `config.js`: ele é público.

## Status do servidor

O Worker em `worker/index.js` responde `{ "configured": false, ... }` enquanto não houver uma fonte oficial configurada no painel da Cloudflare:

- `SERVER_STATUS_URL`: URL HTTPS que devolve JSON no formato `{ "online": true, "players": 42, "maxPlayers": 100, "version": "Java 1.21.x", "ip": "..." }`.
- `SERVER_IP`: endereço público opcional, usado quando a fonte não devolve `ip`.

As variáveis ficam no painel da Cloudflare (Settings → Environment Variables), nunca no repositório.

Proteções do Worker:

- Aceita somente `GET` e `HEAD` em `/api/status`; outros métodos recebem `405`. Rotas `/api/*` desconhecidas recebem `404`.
- `players` e `maxPlayers` aceitam apenas números finitos não negativos ou strings numéricas não vazias. `null`, `undefined`, string vazia, booleano, objeto ou texto inválido viram `null`; nunca viram zero. O valor real `0` é preservado.
- A resposta da fonte é lida em streaming com limite de 64 KiB, inclusive quando o `content-length` declara tamanho maior. Respostas grandes, vazias, não JSON ou que não sejam objeto JSON viram `502` com `error: "status_unavailable"`.
- Timeout de 3,5 s, cache de 60 s e validação do protocolo HTTPS.
- Erros internos e detalhes da fonte não são expostos ao visitante.

## Bibliotecas e recursos externos

- Three.js `0.187.0` (MIT), pacote ESM fixado em `https://cdn.jsdelivr.net/npm/three@0.187.0/+esm`, carregado só quando há WebGL e o movimento não está reduzido.
- GSAP `3.15.1` + ScrollTrigger, fixados em `cdn.jsdelivr.net` com integridade SRI (`sha384`).
- Fontes Barlow Condensed e Inter (SIL OFL), via Google Fonts.
- A CSP em `_headers` permite apenas esses domínios externos, além da própria origem.

Não há React, Next.js, bundler, dependência de runtime nem recurso pago. O Wrangler é usado apenas para pré-visualização e testes locais. A documentação atual do GSAP foi consultada pelo Context7 antes da escolha da versão; a versão `3.15.1` foi confirmada no registro npm.

## Segurança e desempenho

- Sem scripts ou estilos inline no HTML; CSP restritiva (`script-src 'self' https://cdn.jsdelivr.net`, `style-src 'self' https://fonts.googleapis.com`, `connect-src 'self'`).
- GSAP carregado com SRI e `crossorigin="anonymous"`. Three.js usa URL fixada por versão.
- Links externos são validados e abertos com `noopener noreferrer`.
- O DOM é montado com `textContent`/APIs do DOM, sem `innerHTML` com dados de configuração.
- WebGL: pixel ratio limitado a 1,3 no celular e 1,65 no desktop; geometria procedural; InstancedMesh para blocos; pausa fora da tela e com aba oculta; uma única cena no hero.
- O portal só é carregado quando há WebGL e o movimento não está reduzido.
- Cabeçalhos de segurança em `public/_headers` só valem quando o site for servido pela Cloudflare (incluindo `wrangler dev`).

## Limites desta fase

- Nada foi publicado, nenhum deploy foi feito e o Worker ativo não foi alterado.
- Workers Builds não foi configurado.
- Os testes de layout foram feitos na prévia local do Wrangler; cabeçalhos e cache da Cloudflare só podem ser testados após um deploy de preview autorizado.
- O carregamento de Three.js, GSAP e fontes depende dos CDNs jsDelivr e Google Fonts. Se um deles falhar, o fallback SVG e o conteúdo estático continuam funcionando.
