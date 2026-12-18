// Baixa e extrai localmente as bibliotecas de sistema exigidas pelo Chromium
// (Playwright) em ambientes sem root. Uso: node scripts/fetch-browser-deps.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const depsDir = resolve(root, '.deps');
const rootDir = resolve(depsDir, 'root');
const cacheDir = resolve(depsDir, 'debs');
mkdirSync(cacheDir, { recursive: true });

const MIRROR = 'http://archive.ubuntu.com/ubuntu';
const SUITES = ['noble', 'noble-updates'];
const COMPONENTS = ['main', 'universe'];

const wanted = [
  'libx11-6', 'libxcomposite1', 'libxdamage1', 'libxext6', 'libxfixes3',
  'libxrandr2', 'libasound2t64', 'libatk1.0-0t64', 'libatk-bridge2.0-0t64',
  'libatspi2.0-0t64', 'libdbus-1-3', 'libgbm1', 'libglib2.0-0t64', 'libnspr4',
  'libnss3', 'libxcb1', 'libxkbcommon0', 'libcairo2', 'libcups2t64', 'libpango-1.0-0',
];

async function fetchBuffer(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

const index = new Map(); // nome -> { filename, depends, provides }
for (const suite of SUITES) {
  for (const comp of COMPONENTS) {
    const url = `${MIRROR}/dists/${suite}/${comp}/binary-amd64/Packages.gz`;
    let buf;
    try {
      buf = await fetchBuffer(url);
    } catch (err) {
      console.warn('Índice indisponível:', url, String(err));
      continue;
    }
    const text = gunzipSync(buf).toString('utf8');
    for (const block of text.split('\n\n')) {
      if (!block.trim()) continue;
      const fields = {};
      let key = '';
      for (const line of block.split('\n')) {
        if (line.startsWith(' ')) {
          fields[key] += '\n' + line.trim();
        } else {
          const i = line.indexOf(':');
          if (i > 0) {
            key = line.slice(0, i);
            fields[key] = line.slice(i + 1).trim();
          }
        }
      }
      if (!fields.Package || !fields.Filename) continue;
      const entry = {
        filename: fields.Filename,
        depends: fields.Depends || '',
        provides: fields.Provides || '',
      };
      // suites posteriores (updates) sobrescrevem as anteriores
      index.set(fields.Package, entry);
    }
  }
}

const resolved = new Map();
const queue = [...wanted];
while (queue.length) {
  const name = queue.shift();
  if (resolved.has(name)) continue;
  const entry = index.get(name);
  if (!entry) {
    console.warn('Pacote não encontrado no índice:', name);
    continue;
  }
  resolved.set(name, entry);
  for (const dep of entry.depends.split(',')) {
    const clean = dep.trim().split('|')[0].trim();
    const depName = clean.split(' ')[0].replace(/:any$/, '');
    if (!depName || depName.startsWith('${')) continue;
    if (resolved.has(depName)) continue;
    if (index.has(depName)) queue.push(depName);
  }
}

console.log(`Pacotes resolvidos: ${resolved.size}`);
for (const [name, entry] of resolved) {
  const debPath = resolve(cacheDir, `${name}.deb`);
  if (!existsSync(debPath)) {
    const buf = await fetchBuffer(`${MIRROR}/${entry.filename}`);
    writeFileSync(debPath, buf);
  }
  execFileSync('dpkg-deb', ['-x', debPath, rootDir], { stdio: 'inherit' });
}
console.log('Bibliotecas extraídas em .deps/root');
