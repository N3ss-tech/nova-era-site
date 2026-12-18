// Servidor estático local para o build em dist/, aplicando os mesmos
// cabeçalhos de public/_headers (incluindo CSP) usados no Cloudflare Pages.
// Uso: node scripts/serve-dist.mjs [porta]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(process.cwd(), 'dist');
const port = Number(process.argv[2] || 4321);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

// Cabeçalhos globais equivalentes a public/_headers
const GLOBAL_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy':
    "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; img-src 'self' data:; font-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; manifest-src 'self'; upgrade-insecure-requests",
};

async function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  const candidates = [];
  if (clean === '/' || clean === '\\') {
    candidates.push(join(root, 'index.html'));
  } else {
    candidates.push(join(root, clean));
    candidates.push(join(root, clean, 'index.html'));
    candidates.push(join(root, `${clean}.html`));
  }
  for (const candidate of candidates) {
    if (!candidate.startsWith(root)) continue;
    try {
      const info = await stat(candidate);
      if (info.isFile()) return candidate;
    } catch {
      /* tenta o próximo */
    }
  }
  return null;
}

createServer(async (req, res) => {
  try {
    const file = await resolveFile(req.url || '/');
    if (!file) {
      const notFound = await readFile(join(root, '404.html'));
      res.writeHead(404, { ...GLOBAL_HEADERS, 'Content-Type': MIME['.html'] });
      res.end(notFound);
      return;
    }
    const body = await readFile(file);
    const ext = extname(file);
    const headers = { ...GLOBAL_HEADERS, 'Content-Type': MIME[ext] || 'application/octet-stream' };
    if (file.includes('/_astro/') || file.includes('/fonts/')) {
      headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    }
    res.writeHead(200, headers);
    res.end(body);
  } catch (error) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Erro interno no servidor de pré-visualização.');
  }
}).listen(port, '0.0.0.0', () => {
  console.log(`Pré-visualização em http://localhost:${port}`);
});
