// Garante que os ativos gerados existam antes do build:
// - public/brand/crown-hero.svg (SVG da marca, gerado sem navegador)
// - public/og-image.jpg e public/apple-touch-icon.png (gerados com Playwright/Chromium)
// Roda automaticamente em prebuild e predev.
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Em ambientes sem root, as bibliotecas do Chromium ficam em .deps/root.
const env = { ...process.env };
const depsLib = resolve(root, '.deps/root/usr/lib/x86_64-linux-gnu');
if (existsSync(depsLib)) {
  env.LD_LIBRARY_PATH = [depsLib, resolve(root, '.deps/root/lib/x86_64-linux-gnu'), env.LD_LIBRARY_PATH]
    .filter(Boolean)
    .join(':');
}

const run = (script) =>
  spawnSync(process.execPath, [resolve(root, 'scripts', script)], { stdio: 'inherit', cwd: root, env });

if (!existsSync(resolve(root, 'public/brand/crown-hero.svg'))) {
  console.log('Ilustração do hero ausente; gerando ativos da marca...');
  const result = run('generate-brand-assets.mjs');
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const images = ['public/og-image.jpg', 'public/apple-touch-icon.png'];
if (!images.every((file) => existsSync(resolve(root, file)))) {
  console.log('Imagens de compartilhamento ausentes; gerando com Playwright...');
  const result = run('generate-og.mjs');
  if (result.status !== 0) {
    console.warn(
      'Aviso: não foi possível gerar og-image.jpg/apple-touch-icon.png. Rode "npx playwright install chromium" e depois "node scripts/generate-og.mjs".'
    );
  }
}
