import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

const pages = ['/', '/loja', '/termos', '/privacidade', '/cookies', '/reembolso', '/contato', '/regras', '/404'];

for (const viewport of [
  { name: 'desktop', width: 1366, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  test.describe(`Acessibilidade axe — ${viewport.name}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
    });

    for (const path of pages) {
      test(`${path} sem violações críticas ou sérias`, async ({ page }) => {
        await page.goto(path, { waitUntil: 'networkidle' });
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
          .analyze();
        const relevant = results.violations.filter(
          (v) => v.impact === 'critical' || v.impact === 'serious'
        );
        const summary = relevant.map((v) => ({
          id: v.id,
          impact: v.impact,
          help: v.help,
          nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
        }));
        expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
      });
    }
  });
}
