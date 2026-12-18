// Copia as fontes variáveis (subset latino, woff2) dos pacotes npm para
// public/fonts/, de onde o site as serve. Roda automaticamente antes de
// `npm run build` e `npm run dev` (scripts prebuild e predev).
import { copyFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'public/fonts');
await mkdir(outDir, { recursive: true });

const fonts = [
  {
    from: 'node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2',
    to: 'bricolage-grotesque-latin-wght-normal.woff2',
  },
  {
    from: 'node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
    to: 'instrument-sans-latin-wght-normal.woff2',
  },
];

for (const font of fonts) {
  const source = resolve(root, font.from);
  if (!existsSync(source)) {
    console.error(`Fonte não encontrada: ${font.from}. Rode "npm install" antes.`);
    process.exit(1);
  }
  await copyFile(source, resolve(outDir, font.to));
}

console.log('Fontes copiadas para public/fonts/.');
