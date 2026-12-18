// Gera a imagem de compartilhamento (Open Graph, 1200x630) e o ícone
// para iOS (apple-touch-icon, 180x180) a partir dos ativos vetoriais.
// Requer Playwright com Chromium instalado. Uso: node scripts/generate-og.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = resolve(root, 'public');
const previewDir = resolve(root, '.preview');
await mkdir(previewDir, { recursive: true });

const fileUrl = (path) => pathToFileURL(resolve(publicDir, path)).href;

const ogHtml = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: 'Bricolage';
    font-weight: 200 800;
    src: url('${fileUrl('fonts/bricolage-grotesque-latin-wght-normal.woff2')}') format('woff2-variations');
  }
  @font-face {
    font-family: 'Instrument';
    font-weight: 400 700;
    src: url('${fileUrl('fonts/instrument-sans-latin-wght-normal.woff2')}') format('woff2-variations');
  }
  * { box-sizing: border-box; margin: 0; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    background: #0b0b0d; color: #f7f3ea; font-family: 'Instrument', sans-serif;
    position: relative;
  }
  .glow {
    position: absolute; inset: 0;
    background:
      radial-gradient(46% 62% at 78% 46%, rgba(227,184,92,0.26), transparent 72%),
      radial-gradient(30% 40% at 4% 100%, rgba(227,184,92,0.08), transparent 70%);
  }
  .grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(to right, rgba(247,243,234,0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(247,243,234,0.05) 1px, transparent 1px);
    background-size: 64px 64px;
    -webkit-mask-image: radial-gradient(60% 80% at 74% 50%, #000, transparent 80%);
  }
  .frame {
    position: absolute; inset: 28px; border: 1px solid rgba(247,243,234,0.12); border-radius: 18px;
  }
  .content {
    position: absolute; inset: 0; padding: 72px 76px;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .brand { display: flex; align-items: center; gap: 14px; }
  .brand img { width: 46px; height: 46px; }
  .brand span { font-family: 'Bricolage'; font-weight: 700; font-size: 30px; letter-spacing: 0.02em; }
  .brand em { font-style: normal; color: #e3b85c; }
  h1 {
    font-family: 'Bricolage'; font-weight: 700; font-size: 82px; line-height: 0.98;
    letter-spacing: -0.035em; max-width: 760px;
  }
  h1 .dot { color: #e3b85c; }
  .bottom { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
  .tag { font-size: 22px; color: #d6d0c2; }
  .url { font-size: 19px; color: #9a9487; letter-spacing: 0.01em; }
  .crown {
    position: absolute; right: 44px; top: 50%; transform: translateY(-50%);
    width: 430px; height: auto;
  }
</style>
</head>
<body>
  <div class="glow"></div>
  <div class="grid"></div>
  <div class="frame"></div>
  <img class="crown" src="${fileUrl('brand/crown-hero.svg')}" alt="">
  <div class="content">
    <div class="brand">
      <img src="${fileUrl('brand/crown-mark.svg')}" alt="">
      <span>NOVA <em>ERA</em></span>
    </div>
    <div>
      <h1>A história é escrita por quem joga<span class="dot">.</span></h1>
    </div>
    <div class="bottom">
      <span class="tag">Servidor de Minecraft Java semi-anárquico</span>
      <span class="url">nova-era-site.pages.dev</span>
    </div>
  </div>
</body>
</html>`;

const iconHtml = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { margin: 0; }
  body { width: 180px; height: 180px; background: #0b0b0d; display: grid; place-items: center; }
  img { width: 132px; height: 132px; }
</style></head>
<body><img src="${fileUrl('brand/crown-mark.svg')}" alt=""></body></html>`;

const ogPath = resolve(previewDir, 'og.html');
const iconPath = resolve(previewDir, 'icon.html');
await writeFile(ogPath, ogHtml);
await writeFile(iconPath, iconHtml);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(ogPath).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: resolve(publicDir, 'og-image.jpg'), type: 'jpeg', quality: 62 });

const iconPage = await browser.newPage({ viewport: { width: 180, height: 180 }, deviceScaleFactor: 1 });
await iconPage.goto(pathToFileURL(iconPath).href);
await iconPage.waitForTimeout(200);
await iconPage.screenshot({ path: resolve(publicDir, 'apple-touch-icon.png') });

await browser.close();
console.log('og-image.jpg e apple-touch-icon.png gerados em public/.');
