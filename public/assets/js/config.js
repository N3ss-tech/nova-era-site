/*
 * Nova Era — configuração pública do site.
 *
 * Este arquivo guarda apenas dados públicos. Nunca coloque tokens, chaves
 * secretas, senhas ou credenciais aqui.
 *
 * Campos vazios ou listas vazias são estados PENDENTES. O site mostra uma
 * alternativa visual honesta e nunca inventa IP, jogadores, preços, produtos,
 * benefícios, convites ou eventos.
 */
window.NOVA_ERA_CONFIG = {
  server: {
    // PENDENTE: endereço oficial (ex.: "jogar.novaera.gg"). Sem "SEU-IP" visível.
    ip: "",
    // PENDENTE: porta, se não for a padrão do Minecraft.
    port: "",
    // PENDENTE: versão confirmada (ex.: "Java 1.21.x").
    version: "",
    // Endpoint preparado. O Worker responde { configured: false } até existir
    // uma fonte oficial de status configurada em SERVER_STATUS_URL.
    statusEndpoint: "/api/status"
  },

  discord: {
    // PENDENTE: convite oficial (https://discord.gg/... ou https://discord.com/invite/...).
    url: ""
  },

  store: {
    // PENDENTE: URL oficial da loja CraftingStore (https://...).
    url: "",
    // PENDENTE: produtos confirmados. Exemplo de formato:
    // { name: "Nome do produto", category: "VIP", price: "R$ 00,00",
    //   description: "O que está incluído.", url: "https://...", badge: "Destaque" }
    products: []
  },

  // PENDENTE: modos de jogo confirmados. Exemplo de formato:
  // { name: "Nome do modo", tagline: "Frase curta", description: "Descrição curta." }
  modes: [],

  // PENDENTE: eventos confirmados. Exemplo de formato:
  // { date: "2026-12-31T20:00:00-03:00", dateLabel: "31 dez", tag: "Comunidade",
  //   title: "Nome do evento", description: "Descrição curta.", link: "https://..." }
  events: []
};
