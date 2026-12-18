# Checklist do proprietário — Nova Era

Tudo o que ainda depende de confirmação do proprietário está listado aqui. Nenhum item abaixo foi inventado pelo site: onde falta informação, o site mostra um estado pendente honesto.

Arquivo principal para editar: **`src/config/site.ts`**. Depois de qualquer alteração, rode `npm run build` e publique novamente (veja o `README.md`).

---

## 1. Obrigatório antes de divulgar o endereço do servidor

- [ ] **IP do servidor** — preencher `server.ip` em `src/config/site.ts`. Enquanto estiver `null`, o site mostra “Em breve” e o botão de copiar fica desativado.
- [ ] **Porta** — preencher `server.port` somente se for diferente da padrão (25565). Com `null`, o site usa apenas o IP.
- [ ] **Versão suportada** — confirmar se é mesmo **1.20.1**. Se sim, mude `server.version.confirmed` para `true`; se for outra, ajuste `server.version.value` e confirme.
- [ ] **Status real** — ajustar `server.status.label` e `server.status.state` (`preparing`, `online`, `offline` ou `unknown`). O texto atual “Servidor em preparação” veio da configuração antiga e deve ser confirmado.
- [ ] **Convite permanente do Discord** — criar um convite sem expiração e preencher `links.discordPermanent`. O convite atual (`https://discord.gg/wvgmBaxAJ`) expira em **13/01/2027**. Enquanto o permanente não existir, o site usa o atual.
- [ ] **Link direto do suporte por tickets** — se existir um canal ou formulário de tickets confirmado, preencher `links.supportTickets`. Sem ele, os botões de suporte abrem o convite do Discord.

## 2. Recomendado (não bloqueia o site)

- [ ] **Limite de jogadores** — preencher `server.maxPlayers` se houver limite público. O site ainda não exibe esse dado.
- [ ] **Data de abertura** — preencher `server.openingDate` (formato ISO, ex.: `2027-01-15`) se houver data definida. O site ainda não exibe esse dado.
- [ ] **Redes sociais** — não há campos para redes sociais nesta versão; se forem criadas, adicione em `links` e no rodapé.
- [ ] **Domínio próprio** — se um domínio for comprado, atualizar `site.url`, `SITE_URL` em `astro.config.mjs` e `public/robots.txt`, e configurar o domínio no Cloudflare Pages.

## 3. Obrigatório antes de ativar a loja (vendas)

- [ ] **Revisão das regras da Mojang/Microsoft** — ler as versões vigentes das [Minecraft Usage Guidelines](https://www.minecraft.net/en-us/usage-guidelines) e da [EULA](https://www.minecraft.net/en-us/eula). Pontos confirmados em 18/12/2026:
  - conteúdo e preços de todos os produtos devem estar visíveis antes de a pessoa entrar, cadastrar-se ou fazer login;
  - vantagens pagas não podem dar vantagem competitiva nem prejudicar a experiência dos demais jogadores;
  - servidor, vantagens e anúncios devem ser adequados a todas as idades;
  - quem paga com dinheiro real deve ter histórico online de compras;
  - o responsável deve deixar claro que é o operador do serviço (não a Mojang) e informar como ser contatado sobre compras — chat e fóruns não contam como método de contato;
  - incluir aviso em destaque de que o serviço não é oficial do Minecraft nem aprovado ou associado à Mojang/Microsoft (o site já traz esse aviso no rodapé e na loja);
  - “Minecraft” não pode ser o nome ou título principal/dominante do serviço.
- [ ] **Identificação do responsável** — preencher `legal.controllerName` (nome legal completo), `legal.cnpj` (se houver) e `legal.address`. A loja precisa dizer quem opera e vende.
- [ ] **Canal de contato para compras** — confirmar um e-mail (preencher `links.email` e `legal.privacyEmail`). O Discord continua como suporte, mas as diretrizes pedem um método de contato que não seja apenas chat/fórum.
- [ ] **Provedor de pagamento e checkout** — preencher `store.paymentProvider` e `store.checkoutUrl`. O checkout deve ser hospedado por um provedor confiável; o site nunca deve coletar senha do Minecraft nem dados de cartão.
- [ ] **Entrega dos produtos** — definir e preencher `store.deliveryMethod` (automática ou manual), prazo e como o jogador recebe.
- [ ] **Catálogo final** — revisar cada produto em `store.products`:
  - **VIP** — preço preliminar R$ 25,00; benefícios informados: permissão para criar clã, canal de voz exclusivo do clã, canal de voz do clã visível somente para membros, tag VIP, medalha exclusiva, canal de voz exclusivo para VIPs. Confirmar preço, benefícios e compatibilidade com as regras da Mojang.
  - **Criação de clã** — preço em estudo: R$ 10,00 ou R$ 15,00. Definir valor final, benefícios e condições.
  - **Expansão de clã · +5 vagas** — preço preliminar R$ 5,00.
  - **Expansão de clã · +20 vagas** — preço preliminar R$ 15,00.
  - **Mensagem de entrada** — preço, opções de personalização e condições não confirmados.
- [ ] **Política de reembolso e cancelamento** — definir prazos, condições e forma de reembolso e substituir os blocos “Pendente de confirmação” em `src/pages/reembolso.astro`.
- [ ] **Ativar a loja** — somente depois de tudo acima: preencher `store.enabled: true`, `store.checkoutUrl`, `paymentProvider`, `deliveryMethod`, marcar cada produto como `status: 'available'` e `price.confirmed: true`. O botão de compra só é habilitado quando todas essas condições são verdadeiras.
- [ ] **Testar uma compra real de ponta a ponta** antes de divulgar a loja (pagamento, entrega, histórico de compras e suporte).

## 4. Obrigatório antes de publicar definitivamente os documentos legais

Os textos de Termos de Uso, Privacidade, Cookies e Reembolso foram escritos para o funcionamento atual do site e **não constituem parecer jurídico**. Antes de considerar os documentos definitivos:

- [ ] **Nome legal completo do responsável** (`legal.controllerName`), CNPJ se houver (`legal.cnpj`) e endereço (`legal.address`).
- [ ] **E-mail de privacidade** (`legal.privacyEmail`) e definição de **encarregado de dados (DPO)** (`legal.dpo`), se aplicável.
- [ ] **Prazo de retenção** dos registros técnicos de hospedagem (`legal.retention`) — confirmar com a Cloudflare e definir.
- [ ] **Idade mínima** para participar da comunidade (`legal.minimumAge`).
- [ ] **Foro/comarca aplicável** (`legal.jurisdiction`).
- [ ] **Bases legais e transferência internacional** — revisar a indicação preliminar da Política de Privacidade com apoio jurídico.
- [ ] **Revisão jurídica** dos quatro documentos, incluindo LGPD (Lei nº 13.709/2018), CDC (Lei nº 8.078/1990) e orientações da ANPD sobre cookies.
- [ ] **Regras oficiais do servidor** — publicar em `src/pages/regras.astro` quando forem definidas. Hoje a página informa que as regras ainda não foram publicadas.
- [ ] **Atualizar a data** `legal.lastUpdated` / `legal.lastUpdatedLabel` a cada revisão.

## 5. Obrigatório antes de qualquer mudança que colete dados

- [ ] Se forem adicionados formulários, analytics, cookies não essenciais, login, pagamentos ou Sentry:
  - atualizar a Política de Privacidade e a Política de Cookies;
  - implementar consentimento adequado (aceitar, rejeitar e revisar preferências) antes de carregar tecnologias não essenciais;
  - atualizar a CSP em `public/_headers` apenas para os recursos realmente necessários;
  - documentar operadores, finalidades, bases legais e retenção.

## 6. Publicação

- [ ] Criar um token da Cloudflare com permissão **Cloudflare Pages: Edit** e salvá-lo como segredo do projeto no Freebuff com o nome `CLOUDFLARE_API_TOKEN` (ou cadastrar `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` nos segredos do GitHub Actions).
- [ ] Rodar `npm run deploy` (ou fazer push na branch `reconstrucao/nova-era-2026` com o workflow configurado).
- [ ] Abrir `https://nova-era-site.pages.dev`, conferir as páginas, os cabeçalhos de segurança e o certificado HTTPS.
- [ ] Opcional: configurar um domínio próprio no Cloudflare Pages e atualizar a URL no projeto.

## 7. Não é necessário adicionar

- **Supabase / banco de dados / autenticação:** o site é estático e não precisa de backend nesta versão.
- **Sentry / monitoramento:** não há código de servidor nem coleta de erros; se for adicionado no futuro, precisa constar na Política de Privacidade.
- **Google Drive:** não há documentos ou materiais hospedados lá que o site utilize.
- **WhatsApp:** não será publicado sem confirmação expressa; o número da versão antiga foi deliberadamente deixado de fora.
