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
wrangler.jsonc
package.json
README.md
```

- `public/`: tudo o que é servido ao visitante.
- `worker/index.js`: responde somente `/api/*`. Os arquivos de `public/` são servidos pelos Static Assets.
- `tests/serve.py`: servidor local de pré-visualização (somente Python padrão). Não é usado em produção.
- `wrangler.jsonc`: configuração do Worker `nova-era-site` com Static Assets em `./public`.

## Pré-visualização local

Não precisa instalar dependências:

```bash
python3 tests/serve.py
# http://localhost:3001
```

O servidor local responde `/api/status` com o mesmo estado pendente do Worker.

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

As variáveis ficam no painel da Cloudflare (Settings → Environment Variables), nunca no repositório. O Worker valida o protocolo, aplica timeout de 3,5 s, faz cache de 60 s e devolve apenas os campos esperados.

## Bibliotecas e recursos externos

- Three.js `0.187.0` (MIT), pacote ESM fixado em `https://cdn.jsdelivr.net/npm/three@0.187.0/+esm`, carregado só quando há WebGL e o movimento não está reduzido.
- GSAP `3.15.1` + ScrollTrigger, fixados em `cdn.jsdelivr.net` com integridade SRI (`sha384`).
- Fontes Barlow Condensed e Inter (SIL OFL), via Google Fonts.
- A CSP em `_headers` permite apenas esses domínios externos, além da própria origem.

Não há React, Next.js, bundler, dependência de runtime nem recurso pago. A documentação atual do GSAP foi consultada pelo Context7 antes da escolha da versão; a versão `3.15.1` foi confirmada no registro npm.

## Segurança e desempenho

- Sem scripts ou estilos inline no HTML; CSP restritiva (`script-src 'self' https://cdn.jsdelivr.net`, `style-src 'self' https://fonts.googleapis.com`, `connect-src 'self'`).
- GSAP carregado com SRI e `crossorigin="anonymous"`. Three.js usa URL fixada por versão.
- Links externos são validados e abertos com `noopener noreferrer`.
- O DOM é montado com `textContent`/APIs do DOM, sem `innerHTML` com dados de configuração.
- WebGL: pixel ratio limitado a 1,3 no celular e 1,65 no desktop; geometria procedural; InstancedMesh para blocos; pausa fora da tela e com aba oculta; uma única cena no hero.
- O portal só é carregado quando há WebGL e o movimento não está reduzido.
- Cabeçalhos de segurança em `public/_headers` só valem quando o site for servido pela Cloudflare.

## Limites desta fase

- Nada foi publicado, nenhum deploy foi feito e o Worker ativo não foi alterado.
- Workers Builds não foi configurado.
- O console do navegador não pôde ser validado de forma confiável com as ferramentas de preview atuais; isso precisa ser conferido com Playwright local/Chromium antes da publicação.
- Os testes de layout foram feitos no preview local; cabeçalhos e cache da Cloudflare só podem ser testados após um deploy de preview autorizado.
- O carregamento de Three.js, GSAP e fontes depende dos CDNs jsDelivr e Google Fonts. Se um deles falhar, o fallback SVG e o conteúdo estático continuam funcionando.
