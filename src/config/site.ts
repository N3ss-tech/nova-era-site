/**
 * Configuração central da Nova Era.
 *
 * Este é o único arquivo que o proprietário precisa editar para atualizar
 * IP, porta, versão, status, links, produtos, preços e dados legais.
 * Campos com `null` ou `confirmed: false` aparecem no site como pendentes,
 * nunca como informação definitiva.
 *
 * Guia completo de atualização: docs/CHECKLIST_PROPRIETARIO.md e README.md.
 */

export type ProductStatus = 'available' | 'pending' | 'coming-soon' | 'unavailable';

export interface ProductPrice {
  /** Valor em reais. Use `null` quando o preço ainda não foi definido. */
  amount: number | null;
  /** Valores alternativos em estudo (ex.: R$ 10,00 ou R$ 15,00). */
  alternatives?: number[];
  currency: 'BRL';
  /** `true` somente quando o proprietário confirmar o valor final. */
  confirmed: boolean;
  /** Observação exibida junto ao preço (ex.: "valor preliminar"). */
  note?: string;
}

export interface Product {
  id: string;
  name: string;
  category: 'assinatura' | 'cla' | 'cosmetico';
  summary: string;
  benefits: string[];
  price: ProductPrice;
  status: ProductStatus;
  featured?: boolean;
  note?: string;
}

export const site = {
  name: 'Nova Era',
  url: 'https://nova-era-site.pages.dev',
  locale: 'pt-BR',
  themeColor: '#0B0B0D',

  seo: {
    defaultTitle: 'Nova Era — Servidor de Minecraft Java semi-anárquico',
    titleTemplate: '%s — Nova Era',
    description:
      'A Nova Era é um servidor de Minecraft Java semi-anárquico: liberdade para explorar, construir e formar clãs, com uma comunidade que se organiza no Discord.',
    ogImage: '/og-image.jpg',
    ogImageAlt: 'Coroa dourada da Nova Era feita de blocos, sobre uma ilha flutuante.',
  },

  server: {
    edition: 'Java',
    /** Versão informada anteriormente. Publique como definitiva só após confirmar. */
    version: { value: '1.20.1', confirmed: false },
    mode: 'Semi-anarquia',
    /** IP público do servidor. Enquanto `null`, o site mostra "Em breve". */
    ip: null as string | null,
    /** Porta, se for diferente da padrão (25565). */
    port: null as number | null,
    status: {
      label: 'Servidor em preparação',
      state: 'preparing' as 'preparing' | 'online' | 'offline' | 'unknown',
    },
    maxPlayers: null as number | null,
    openingDate: null as string | null,
  },

  links: {
    /** Convite atual do Discord. */
    discord: 'https://discord.gg/wvgmBaxAJ',
    /** Convite permanente (sem expiração). Quando preenchido, tem prioridade. */
    discordPermanent: null as string | null,
    /** Link direto para o canal de tickets, se existir e for confirmado. */
    supportTickets: null as string | null,
    /** E-mail de contato. Não publicar sem confirmação explícita do proprietário. */
    email: null as string | null,
    /** WhatsApp. Não publicar sem confirmação explícita do proprietário. */
    whatsapp: null as string | null,
  },

  store: {
    /** `true` somente quando o checkout externo estiver conectado e testado. */
    enabled: false,
    /** URL do checkout externo (ex.: CraftingStore). Enquanto `null`, nada é vendido. */
    checkoutUrl: null as string | null,
    paymentProvider: null as string | null,
    deliveryMethod: null as string | null,
    supportChannel: 'Discord, por tickets',
    notice:
      'Catálogo em preparação. Preços e benefícios são preliminares e ainda não foram confirmados. Nenhuma compra é processada neste site.',
    products: [
      {
        id: 'vip',
        name: 'VIP',
        category: 'assinatura',
        summary:
          'Apoie o servidor e participe da comunidade com identificação e canais de voz exclusivos.',
        benefits: [
          'Permissão para criar clã',
          'Canal de voz exclusivo do clã',
          'Canal de voz do clã visível somente para seus membros',
          'Tag VIP',
          'Medalha exclusiva',
          'Canal de voz exclusivo para VIPs',
        ],
        price: {
          amount: 25,
          currency: 'BRL',
          confirmed: false,
          note: 'Valor preliminar informado pelo responsável. Ainda não confirmado.',
        },
        status: 'pending',
        featured: true,
      },
      {
        id: 'criacao-de-cla',
        name: 'Criação de clã',
        category: 'cla',
        summary:
          'Produto para criar o seu próprio clã. Benefícios e condições ainda serão detalhados pelo responsável.',
        benefits: [],
        price: {
          amount: null,
          alternatives: [10, 15],
          currency: 'BRL',
          confirmed: false,
          note: 'Valores preliminares em estudo: R$ 10,00 ou R$ 15,00.',
        },
        status: 'pending',
      },
      {
        id: 'expansao-cla-5',
        name: 'Expansão de clã · +5 vagas',
        category: 'cla',
        summary: 'Aumenta em 5 o número de vagas do seu clã.',
        benefits: [],
        price: {
          amount: 5,
          currency: 'BRL',
          confirmed: false,
          note: 'Valor preliminar. Ainda não confirmado.',
        },
        status: 'pending',
      },
      {
        id: 'expansao-cla-20',
        name: 'Expansão de clã · +20 vagas',
        category: 'cla',
        summary: 'Aumenta em 20 o número de vagas do seu clã.',
        benefits: [],
        price: {
          amount: 15,
          currency: 'BRL',
          confirmed: false,
          note: 'Valor preliminar. Ainda não confirmado.',
        },
        status: 'pending',
      },
      {
        id: 'mensagem-de-entrada',
        name: 'Mensagem de entrada',
        category: 'cosmetico',
        summary:
          'Produto mencionado pelo responsável. Preço, opções de personalização e condições ainda não foram confirmados.',
        benefits: [],
        price: {
          amount: null,
          currency: 'BRL',
          confirmed: false,
          note: 'Preço e condições a confirmar.',
        },
        status: 'pending',
      },
    ] satisfies Product[],
  },

  legal: {
    /** Data de preparação dos textos (ISO). Atualize ao revisar. */
    lastUpdated: '2026-12-18',
    lastUpdatedLabel: '18 de dezembro de 2026',
    /** Nome legal completo do responsável. Pendente de confirmação. */
    controllerName: null as string | null,
    brandName: 'Nova Era',
    cnpj: null as string | null,
    address: null as string | null,
    /** E-mail para assuntos de privacidade. Pendente de confirmação. */
    privacyEmail: null as string | null,
    /** Encarregado de dados (DPO), se houver. Pendente de definição. */
    dpo: null as string | null,
    /** Foro ou comarca aplicável. Pendente de definição. */
    jurisdiction: null as string | null,
    /** Idade mínima definida pelo responsável. Pendente de definição. */
    minimumAge: null as number | null,
    /** Prazo de retenção de registros de acesso. Pendente de definição. */
    retention: null as string | null,
  },
} as const;

export type SiteConfig = typeof site;
