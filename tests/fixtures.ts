import { test as base, expect, type BrowserContext, type Page } from '@playwright/test';

/**
 * Fixture compartilhada: neste ambiente de execução, fechar um BrowserContext
 * derruba o Chromium headless. Reutilizamos um contexto por worker e abrimos
 * uma página nova para cada teste (fechar página é seguro).
 */
export const test = base.extend<
  { page: Page; context: BrowserContext },
  { sharedContext: BrowserContext }
>({
  sharedContext: [
    async ({ browser }, use) => {
      const context = await browser.newContext({
        viewport: { width: 1366, height: 900 },
        locale: 'pt-BR',
      });
      await use(context);
      // Não fecha o contexto de propósito (ver comentário acima).
    },
    { scope: 'worker' },
  ],
  context: async ({ sharedContext }, use) => {
    await use(sharedContext);
  },
  page: async ({ sharedContext }, use) => {
    const page = await sharedContext.newPage();
    await use(page);
    await page.close().catch(() => {});
  },
});

export { expect };
