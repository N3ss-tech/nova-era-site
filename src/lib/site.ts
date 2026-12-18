import { site, type Product, type ProductPrice, type ProductStatus } from '../config/site';

/** Formata um valor em reais no padrão brasileiro. */
export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

/** Texto de preço exibido na loja. Nunca transforma valor preliminar em definitivo. */
export function formatProductPrice(price: ProductPrice): string {
  if (price.amount !== null) return formatBRL(price.amount);
  if (price.alternatives && price.alternatives.length > 0) {
    return price.alternatives.map(formatBRL).join(' ou ');
  }
  return 'Preço a confirmar';
}

/** Endereço completo do servidor ou `null` quando o IP ainda não foi configurado. */
export function getServerAddress(): string | null {
  const ip = site.server.ip?.trim();
  if (!ip) return null;
  const port = site.server.port;
  return port ? `${ip}:${port}` : ip;
}

/** Convite do Discord: usa o permanente quando existir. */
export function getDiscordInvite(): string {
  return site.links.discordPermanent ?? site.links.discord;
}

/** Link de suporte: canal de tickets confirmado ou o convite do Discord. */
export function getSupportUrl(): string {
  return site.links.supportTickets ?? getDiscordInvite();
}

/** Versão exibida: valor informado + indicação de confirmação quando necessário. */
export function getVersionLabel(): string {
  const { value, confirmed } = site.server.version;
  if (!value) return 'A confirmar';
  return confirmed ? value : `${value} (em confirmação)`;
}

/** Rótulo de estado de cada produto. */
export function getProductStatusLabel(status: ProductStatus): string {
  switch (status) {
    case 'available':
      return 'Disponível';
    case 'coming-soon':
      return 'Em breve';
    case 'unavailable':
      return 'Indisponível';
    default:
      return 'Aguardando confirmação';
  }
}

/** Um produto só pode ser comprado com loja ativa, checkout definido, produto disponível e preço confirmado. */
export function isProductPurchasable(product: Product): boolean {
  return (
    site.store.enabled &&
    Boolean(site.store.checkoutUrl) &&
    product.status === 'available' &&
    product.price.confirmed
  );
}

/** URL de compra do produto (ou `null` quando a compra ainda não está liberada). */
export function getProductCheckoutUrl(product: Product): string | null {
  if (!isProductPurchasable(product)) return null;
  return site.store.checkoutUrl;
}

/** Link de contato confirmado (e-mail), se houver. */
export function getContactEmail(): string | null {
  return site.links.email ?? site.legal.privacyEmail ?? null;
}
