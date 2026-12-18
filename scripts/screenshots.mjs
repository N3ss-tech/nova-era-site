// Captura telas do site em vários viewports e registra erros de console.
// Uso: node scripts/screenshots.mjs [baseUrl]
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://localhost:4321';
const outDir = resolve('.preview');
await mkdir(outDir, { recursive: true });

const shots = [
  { name: 'home-desktop', path: '/', width: 1366, height: 900, full: true },
  { name: 'home-desktop-fold', path: '/', width: 1366, height: 900, full: false },
  { name: 'home-mobile', path: '/', width: 390, height: 844, full: true },
  { name: 'home-mobile-fold', path: '/', width: 390, height: 844, full: false },
  { name: 'home-tablet', path: '/', width: 768, height: 1024, full: true },
  { name: 'loja-desktop', path: '/loja', width: 1366, height: 900, full: true },
  { name: 'loja-mobile', path: '/loja', width: 390, height: 844, full: true },
  { name: 'termos-desktop', path: '/termos', width: 1366, height: 900, full: true },
  { name: 'privacidade-mobile', path: '/privacidade', width: 390, height: 844, full: true },
  { name: 'contato-desktop', path: '/contato', width: 1366, height: 900, full: true },
  { name: 'regras-desktop', path: '/regras', width: 1366, height: 900, full: true },
  { name: '404-desktop', path: '/pagina-inexistente', width: 1366, height: 900, full: true },
];

const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage'] });
const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const issues = [];
let currentShot = '';
page.on('console', (msg) => {
  if (msg.type() === 'error' || msg.type() === 'warning') {
    issues.push(`[${currentShot}] console.${msg.type()}: ${msg.text()}`);
  }
});
page.on('pageerror', (err) => issues.push(`[${currentShot}] pageerror: ${err.message}`));

for (const shot of shots) {
  currentShot = shot.name;
  await page.setViewportSize({ width: shot.width, height: shot.height });
  await page.goto(base + shot.path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: resolve(outDir, `${shot.name}.png`), fullPage: shot.full });
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    height: document.documentElement.scrollHeight,
  }));
  console.log(`${shot.name}: ${metrics.clientWidth}x${metrics.height} (scrollWidth ${metrics.scrollWidth})`);
}

await browser.close();
if (issues.length) {
  console.log('\nAvisos/erros de console:');
  for (const issue of issues) console.log(' - ' + issue);
} else {
  console.log('\nNenhum erro ou aviso de console.');
}
