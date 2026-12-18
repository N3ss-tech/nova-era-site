// Mede métricas reais de carregamento com Chromium (Playwright).
// Uso: node scripts/perf-measure.mjs [baseUrl]
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://127.0.0.1:4321';
const pages = ['/', '/loja', '/termos'];

const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage'] });
const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });

for (const path of pages) {
  const page = await context.newPage();
  const resources = [];
  page.on('response', async (response) => {
    try {
      const body = await response.body();
      resources.push({ url: response.url(), type: response.request().resourceType(), bytes: body.length });
    } catch {
      /* ignora */
    }
  });
  await page.addInitScript(() => {
    window.__perf = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__perf.lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__perf.cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const metrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const paint = performance.getEntriesByType('paint');
    const fcp = paint.find((p) => p.name === 'first-contentful-paint');
    return {
      ttfb: nav ? nav.responseStart : null,
      domContentLoaded: nav ? nav.domContentLoadedEventEnd : null,
      load: nav ? nav.loadEventEnd : null,
      fcp: fcp ? fcp.startTime : null,
      lcp: window.__perf.lcp,
      cls: window.__perf.cls,
    };
  });
  const total = resources.reduce((sum, r) => sum + r.bytes, 0);
  const js = resources.filter((r) => r.type === 'script').reduce((sum, r) => sum + r.bytes, 0);
  const css = resources.filter((r) => r.type === 'stylesheet').reduce((sum, r) => sum + r.bytes, 0);
  const fonts = resources.filter((r) => r.type === 'font').reduce((sum, r) => sum + r.bytes, 0);
  const img = resources.filter((r) => r.type === 'image').reduce((sum, r) => sum + r.bytes, 0);
  console.log(
    `${path}: ${resources.length} req | total ${(total / 1024).toFixed(1)} KB (JS ${(js / 1024).toFixed(1)}, CSS ${(css / 1024).toFixed(1)}, fontes ${(fonts / 1024).toFixed(1)}, img ${(img / 1024).toFixed(1)}) | TTFB ${metrics.ttfb?.toFixed(0)}ms FCP ${metrics.fcp?.toFixed(0)}ms LCP ${metrics.lcp?.toFixed(0)}ms CLS ${metrics.cls.toFixed(4)} load ${metrics.load?.toFixed(0)}ms`
  );
  await page.close();
}

await browser.close();
