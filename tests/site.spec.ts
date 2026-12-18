import { test, expect } from './fixtures';

const DISCORD = 'https://discord.gg/wvgmBaxAJ';

const routes = [
  { path: '/', title: 'Nova Era — Servidor de Minecraft Java semi-anárquico', h1: /A história é escrita por quem joga/ },
  { path: '/loja', title: 'Loja — Nova Era', h1: /A loja ainda está sendo preparada/ },
  { path: '/termos', title: 'Termos de Uso — Nova Era', h1: /Termos de Uso/ },
  { path: '/privacidade', title: 'Política de Privacidade — Nova Era', h1: /Política de Privacidade/ },
  { path: '/cookies', title: 'Política de Cookies — Nova Era', h1: /Política de Cookies/ },
  { path: '/reembolso', title: 'Política de Reembolso e Cancelamento — Nova Era', h1: /Política de Reembolso e Cancelamento/ },
  { path: '/contato', title: 'Contato — Nova Era', h1: /Fale com a Nova Era/ },
  { path: '/regras', title: 'Regras do servidor — Nova Era', h1: /Regras do servidor/ },
];

test.describe('Rotas e metadados', () => {
  for (const route of routes) {
    test(`rota ${route.path} responde 200 com título, h1, descrição e canonical`, async ({ page }) => {
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(route.title);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(route.h1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://nova-era-site.pages.dev${route.path === '/' ? '/' : route.path}`
      );
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        'https://nova-era-site.pages.dev/og-image.jpg'
      );
    });
  }

  test('página inexistente responde 404 com página própria', async ({ page }) => {
    const response = await page.goto('/pagina-que-nao-existe');
    expect(response?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText(/Esta página não existe/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('títulos são únicos entre as páginas', async ({ page }) => {
    const titles = new Set<string>();
    for (const route of routes) {
      await page.goto(route.path);
      titles.add(await page.title());
    }
    expect(titles.size).toBe(routes.length);
  });
});

test.describe('Página inicial', () => {
  test('links do Discord apontam para o convite informado e abrem em nova aba com rel seguro', async ({ page }) => {
    await page.goto('/');
    const discordLinks = page.locator(`a[href="${DISCORD}"]`);
    expect(await discordLinks.count()).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < (await discordLinks.count()); i++) {
      const link = discordLinks.nth(i);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
      await expect(link).toHaveAttribute('rel', /noreferrer/);
    }
  });

  test('link da loja abre em nova aba com rel seguro', async ({ page }) => {
    await page.goto('/');
    const storeLinks = page.locator('a[href="/loja"]');
    expect(await storeLinks.count()).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < (await storeLinks.count()); i++) {
      await expect(storeLinks.nth(i)).toHaveAttribute('target', '_blank');
      await expect(storeLinks.nth(i)).toHaveAttribute('rel', /noopener/);
      await expect(storeLinks.nth(i)).toHaveAttribute('rel', /noreferrer/);
    }
  });

  test('IP pendente: mostra "Em breve", botão desativado e nenhum IP fictício', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('[data-ip-card]');
    await expect(card).toHaveAttribute('data-state', 'pending');
    await expect(card).toHaveAttribute('data-address', '');
    await expect(card.locator('.ip-card__value')).toHaveText('Em breve');
    await expect(card.locator('[data-copy-ip]')).toBeDisabled();
    await expect(card.locator('.ip-card__help')).toContainText('ainda não foram divulgados');
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/\b\d{1,3}(\.\d{1,3}){3}\b/);
    expect(text).not.toMatch(/SEU-IP|play\.|\.minecraft\.net|\.com\.br/i);
  });

  test('cópia de IP: estado pendente não afirma ter copiado', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('[data-ip-card]');
    const button = card.locator('[data-copy-ip]');
    // Simula o botão habilitado sem endereço para exercitar a proteção do script.
    await button.evaluate((el: HTMLButtonElement) => (el.disabled = false));
    await button.click();
    await expect(card.locator('[data-copy-status]')).toHaveText('O endereço ainda não foi divulgado.');
  });

  test('cópia de IP: estado configurado copia o endereço real e confirma', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    const card = page.locator('[data-ip-card]');
    const button = card.locator('[data-copy-ip]');
    await card.evaluate((el: HTMLElement) => {
      el.dataset.address = 'jogo.novaera.exemplo:25565';
      el.dataset.state = 'ready';
      const value = el.querySelector('.ip-card__value');
      if (value) value.textContent = 'jogo.novaera.exemplo:25565';
      const btn = el.querySelector('button');
      if (btn) btn.disabled = false;
    });
    await button.click();
    await expect(card.locator('[data-copy-status]')).toHaveText('Endereço copiado: jogo.novaera.exemplo:25565');
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toBe('jogo.novaera.exemplo:25565');
  });

  test('FAQ abre e fecha com teclado e clique', async ({ page }) => {
    await page.goto('/');
    const first = page.locator('.faq-item').first();
    await expect(first).not.toHaveAttribute('open', '');
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
    await first.locator('summary').press('Enter');
    await expect(first).not.toHaveAttribute('open', '');
  });

  test('não publica e-mail ou WhatsApp antigos', async ({ page }) => {
    for (const route of ['/', '/contato', '/loja', '/termos', '/privacidade']) {
      await page.goto(route);
      const html = await page.content();
      expect(html).not.toContain('nicolascorreadasilva15');
      expect(html).not.toContain('5535991075208');
      expect(html).not.toContain('wa.me');
      expect(html).not.toMatch(/mailto:/);
    }
  });
});

test.describe('Menu mobile', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test('abre, fecha com Escape e devolve o foco ao botão', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('[data-menu-toggle]');
    const nav = page.locator('[data-site-nav]');
    await expect(toggle).toBeVisible();
    await expect(nav).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await toggle.click();
    await expect(nav).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveAttribute('aria-label', 'Fechar menu');

    await page.keyboard.press('Escape');
    await expect(nav).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
  });

  test('fecha ao clicar em um link do menu', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('[data-menu-toggle]');
    const nav = page.locator('[data-site-nav]');
    await toggle.click();
    await nav.locator('a[href="/#servidor"]').click();
    await expect(nav).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  test('loja tem navegação própria para voltar ao site', async ({ page }) => {
    await page.goto('/loja');
    const back = page.locator('[data-site-nav] a[href="/"]');
    await expect(back).toContainText('Voltar ao site');
  });
});

test.describe('Loja', () => {
  test('todos os produtos estão pendentes, sem checkout e com botões desativados', async ({ page }) => {
    await page.goto('/loja');
    await expect(page.locator('.badge--pending').first()).toBeVisible();
    const buyButtons = page.locator('.store-products button');
    expect(await buyButtons.count()).toBe(5);
    for (let i = 0; i < (await buyButtons.count()); i++) {
      await expect(buyButtons.nth(i)).toBeDisabled();
    }
    expect(await page.locator('.store-products a[target="_blank"]').count()).toBe(0);
    expect(await page.locator('form, input, select, textarea').count()).toBe(0);
    await expect(page.locator('.product-featured')).toContainText('R$ 25,00');
    await expect(page.locator('.product-featured')).toContainText('Valor preliminar');
    await expect(page.locator('.product-featured')).toContainText('Aguardando confirmação');
    await expect(page.locator('.product-list')).toContainText('R$ 10,00 ou R$ 15,00');
    await expect(page.locator('.product-list')).toContainText('Preço a confirmar');
    const body = await page.locator('body').innerText();
    expect(body).toContain('Nenhuma compra é processada neste site');
    expect(body).not.toMatch(/comprar agora|finalizar compra|adicionar ao carrinho/i);
  });
});

test.describe('Documentos legais', () => {
  test('páginas legais têm aviso de preparação e pendências marcadas', async ({ page }) => {
    for (const route of ['/termos', '/privacidade', '/cookies', '/reembolso']) {
      await page.goto(route);
      await expect(page.locator('.notice').first()).toContainText('Documento em preparação');
      expect(await page.locator('.pending-box').count()).toBeGreaterThan(0);
      const body = await page.locator('body').innerText();
      expect(body).toContain('Pendente de confirmação');
      expect(body).not.toMatch(/\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/);
    }
  });

  test('política de cookies reflete a ausência de cookies e rastreadores', async ({ page }) => {
    await page.goto('/cookies');
    const body = await page.locator('body').innerText();
    expect(body).toContain('Cookies próprios: nenhum');
    expect(body).toContain('Ferramentas de análise, publicidade ou rastreamento: nenhuma');
    expect(await page.locator('[class*="cookie-banner"], [id*="cookie-banner"]').count()).toBe(0);
  });

  test('regras não inventa regras e mostra estado pendente', async ({ page }) => {
    await page.goto('/regras');
    const body = await page.locator('body').innerText();
    expect(body).toContain('Ainda não há regras oficiais publicadas');
    expect(body).toContain('não inventa regras provisórias');
  });

  test('contato publica apenas o Discord e mantém e-mail pendente', async ({ page }) => {
    await page.goto('/contato');
    await expect(page.locator('.contact-card').first()).toContainText('Canal confirmado');
    await expect(page.locator('.contact-card').nth(1)).toContainText('Aguardando confirmação');
    await expect(page.locator('.contact-card').nth(1)).toContainText('não é publicado aqui');
  });
});

test.describe('Responsividade', () => {
  const widths = [360, 390, 768, 1024, 1366];
  const pages = ['/', '/loja', '/termos', '/privacidade', '/cookies', '/reembolso', '/contato', '/regras'];

  for (const width of widths) {
    test(`sem rolagem horizontal e sem elementos cortados em ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of pages) {
        await page.goto(path);
        const overflow = await page.evaluate(() => {
          const doc = document.documentElement;
          const offenders: string[] = [];
          const vw = doc.clientWidth;
          document.querySelectorAll<HTMLElement>('body *').forEach((el) => {
            const style = getComputedStyle(el);
            if (style.position === 'fixed' || style.display === 'none' || style.visibility === 'hidden') return;
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;
            if (rect.right > vw + 1 || rect.left < -1) {
              // elementos decorativos com overflow oculto são aceitos
              const parent = el.closest('.hero, .final-cta, .page-hero');
              if (parent) return;
              offenders.push(`${el.tagName.toLowerCase()}.${el.className}`);
            }
          });
          return {
            scrollWidth: doc.scrollWidth,
            clientWidth: vw,
            offenders: offenders.slice(0, 5),
          };
        });
        expect(overflow.scrollWidth, `${path} em ${width}px`).toBeLessThanOrEqual(overflow.clientWidth);
        expect(overflow.offenders, `${path} em ${width}px`).toEqual([]);
      }
    });
  }

  test('alvos de toque principais têm pelo menos 44px em 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const targets = page.locator('.hero__actions a, .hero__actions button, .menu-toggle, .site-nav__cta');
    for (let i = 0; i < (await targets.count()); i++) {
      const box = await targets.nth(i).boundingBox();
      if (!box) continue;
      expect(box.height, `alvo ${i}`).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe('Acessibilidade', () => {
  test('link de pular conteúdo aparece ao focar e aponta para o main', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.locator('.skip-link');
    await expect(skip).toBeFocused();
    await expect(skip).toHaveAttribute('href', '#conteudo');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#conteudo$/);
  });

  test('foco visível em links e botões', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const style = getComputedStyle(el);
      return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
    });
    expect(outline.outlineStyle).not.toBe('none');
    expect(parseFloat(outline.outlineWidth)).toBeGreaterThanOrEqual(2);
  });

  test('imagens têm dimensões e texto alternativo adequado', async ({ page }) => {
    for (const path of ['/', '/loja', '/regras']) {
      await page.goto(path);
      const images = page.locator('img');
      for (let i = 0; i < (await images.count()); i++) {
        const img = images.nth(i);
        await expect(img).toHaveAttribute('width', /\d+/);
        await expect(img).toHaveAttribute('height', /\d+/);
        expect(await img.getAttribute('alt')).not.toBeNull();
      }
    }
  });

  test('respeita prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const state = await page.evaluate(() => {
      const copy = document.querySelector('.hero__copy > *') as HTMLElement;
      const img = document.querySelector('.hero__visual img') as HTMLElement;
      return {
        copyAnimation: getComputedStyle(copy).animationDuration,
        imgAnimation: getComputedStyle(img).animationDuration,
        copyOpacity: getComputedStyle(copy).opacity,
      };
    });
    expect(parseFloat(state.copyAnimation)).toBeLessThan(0.1);
    expect(parseFloat(state.imgAnimation)).toBeLessThan(0.1);
    expect(state.copyOpacity).toBe('1');
  });
});

test.describe('Segurança e SEO', () => {
  test('cabeçalhos de segurança estão presentes', async ({ page }) => {
    const response = await page.goto('/');
    const headers = response?.headers() ?? {};
    expect(headers['content-security-policy']).toContain("default-src 'self'");
    expect(headers['content-security-policy']).toContain("script-src 'self'");
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['strict-transport-security']).toContain('max-age=31536000');
  });

  test('página inicial não faz requisições a terceiros nem gera erros de console', async ({ page, baseURL }) => {
    const origin = new URL(baseURL ?? 'http://127.0.0.1:4321').origin;
    const external: string[] = [];
    const errors: string[] = [];
    page.on('request', (request) => {
      const url = request.url();
      if (!url.startsWith(origin) && !url.startsWith('data:')) external.push(url);
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('não há scripts inline executáveis nem manipuladores inline', async ({ page }) => {
    for (const path of ['/', '/loja', '/termos']) {
      await page.goto(path);
      const audit = await page.evaluate(() => {
        const scripts = Array.from(document.querySelectorAll('script'));
        const inlineExecutable = scripts.filter(
          (s) => !s.src && s.type !== 'application/ld+json'
        ).length;
        const inlineHandlers = Array.from(document.querySelectorAll('*')).filter((el) =>
          Array.from(el.attributes).some((a) => /^on/i.test(a.name))
        ).length;
        return { inlineExecutable, inlineHandlers };
      });
      expect(audit.inlineExecutable, path).toBe(0);
      expect(audit.inlineHandlers, path).toBe(0);
    }
  });

  test('JSON-LD da página inicial é um JSON válido', async ({ page }) => {
    await page.goto('/');
    const raw = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(raw ?? '{}');
    expect(data['@type']).toBe('WebSite');
    expect(data.name).toBe('Nova Era');
    expect(data.url).toBe('https://nova-era-site.pages.dev');
  });

  test('sitemap e robots.txt estão coerentes', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain('Sitemap: https://nova-era-site.pages.dev/sitemap-index.xml');

    const index = await request.get('/sitemap-index.xml');
    expect(index.status()).toBe(200);
    const sitemap = await request.get('/sitemap-0.xml');
    const xml = await sitemap.text();
    for (const route of routes) {
      expect(xml).toContain(`https://nova-era-site.pages.dev${route.path}`);
    }
    expect(xml).not.toContain('/404');
  });

  test('todos os links internos das páginas respondem 200', async ({ page, request }) => {
    const checked = new Set<string>();
    for (const route of [...routes.map((r) => r.path), '/404']) {
      await page.goto(route);
      const hrefs = await page.locator('a[href^="/"]').evaluateAll((links) =>
        links.map((a) => (a as HTMLAnchorElement).getAttribute('href') || '')
      );
      for (const href of hrefs) {
        const path = href.split('#')[0] || '/';
        if (checked.has(path)) continue;
        checked.add(path);
        const response = await request.get(path);
        expect(response.status(), `${path} (link em ${route})`).toBe(200);
      }
    }
    expect(checked.size).toBeGreaterThanOrEqual(8);
  });
});

test.describe('Desempenho (servidor local)', () => {
  test('página inicial carrega leve, sem requisições de terceiros e com fontes locais', async ({ page, baseURL }) => {
    const origin = new URL(baseURL ?? 'http://127.0.0.1:4321').origin;
    const resources: { url: string; size: number; type: string }[] = [];
    page.on('response', async (response) => {
      try {
        const body = await response.body();
        resources.push({
          url: response.url(),
          size: body.length,
          type: response.request().resourceType(),
        });
      } catch {
        /* ignora respostas sem corpo */
      }
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const totalBytes = resources.reduce((sum, r) => sum + r.size, 0);
    const jsBytes = resources.filter((r) => r.type === 'script').reduce((sum, r) => sum + r.size, 0);
    const fontRequests = resources.filter((r) => r.type === 'font');
    console.log(
      `[perf] home: ${resources.length} requisições, ${(totalBytes / 1024).toFixed(1)} KB no total, ${(jsBytes / 1024).toFixed(1)} KB de JS, ${fontRequests.length} fontes`
    );
    expect(totalBytes).toBeLessThan(700 * 1024);
    expect(jsBytes).toBeLessThan(20 * 1024);
    expect(fontRequests.length).toBeLessThanOrEqual(2);
    expect(resources.every((r) => r.url.startsWith(origin))).toBe(true);
  });
});
