// Gera os ativos vetoriais da marca Nova Era:
// - public/brand/crown-mark.svg  (símbolo da coroa, transparente)
// - public/favicon.svg           (coroa sobre fundo escuro)
// - public/brand/crown-hero.svg  (ilustração voxel: coroa sobre ilha de blocos)
//
// Execute com: npm run brand
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { optimize } from 'svgo';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = resolve(root, 'public');

const GOLD = {
  light: '#F6D98A',
  mid: '#E2B455',
  deep: '#B9852F',
  shadow: '#8A5F1E',
  highlight: '#FFEFC2',
};

/* ------------------------------------------------------------------ */
/* 1. Símbolo da coroa (grade 32x32, leitura em 16px)                  */
/* ------------------------------------------------------------------ */
function crownMarkSvg({ background = false } = {}) {
  const bg = background
    ? `<rect width="32" height="32" rx="7" fill="#0C0C0E"/>
  <rect x="0.5" y="0.5" width="31" height="31" rx="6.5" fill="none" stroke="#2A2A2E"/>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" role="img" aria-label="Nova Era">
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${GOLD.light}"/>
      <stop offset="0.55" stop-color="${GOLD.mid}"/>
      <stop offset="1" stop-color="${GOLD.deep}"/>
    </linearGradient>
  </defs>
  ${bg}
  <!-- corpo da coroa: três pontas em degraus de voxel -->
  <path d="M5 26V8h4v6h4v1h1V5h4v10h1v-1h4V8h4v18Z" fill="url(#gold)"/>
  <!-- brilho nas arestas superiores -->
  <path d="M5 8h4v1.5H5zM14 5h4v1.5h-4zM23 8h4v1.5h-4z" fill="${GOLD.highlight}"/>
  <!-- faixa inferior -->
  <rect x="5" y="21" width="22" height="5" fill="${GOLD.shadow}"/>
  <rect x="5" y="21" width="22" height="1.2" fill="${GOLD.mid}"/>
  <!-- gemas -->
  <rect x="9" y="22.8" width="2.4" height="2.4" fill="#0C0C0E"/>
  <rect x="14.8" y="22.8" width="2.4" height="2.4" fill="#F7F3EA"/>
  <rect x="20.6" y="22.8" width="2.4" height="2.4" fill="#0C0C0E"/>
</svg>
`;
}

/* ------------------------------------------------------------------ */
/* 2. Ilustração isométrica em voxel                                   */
/* ------------------------------------------------------------------ */
const S = 30; // tamanho do cubo em px
const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;

function project(x, y, z) {
  return [((x - y) * COS * S), ((x + y) * SIN * S) - z * S];
}

function poly(points, fill, extra = '') {
  return `<polygon points="${points.map((p) => p.map((n) => n.toFixed(2)).join(',')).join(' ')}" fill="${fill}"${extra}/>`;
}

function cube(x, y, z, palette) {
  const p = (dx, dy, dz) => project(x + dx, y + dy, z + dz);
  const top = [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)];
  const right = [p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)];
  const left = [p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)];
  const edge = ' stroke="rgba(8,8,10,0.28)" stroke-width="0.9" stroke-linejoin="round"';
  return [
    poly(left, palette.left, edge),
    poly(right, palette.right, edge),
    poly(top, palette.top, edge),
  ].join('');
}

const PALETTES = {
  gold: { top: '#F4D27C', right: '#D9A441', left: '#A8762A' },
  goldBright: { top: '#FFE6A6', right: '#E9BC5C', left: '#BC8A34' },
  gemWhite: { top: '#FBF7EE', right: '#D9D2C2', left: '#A9A294' },
  gemDark: { top: '#3A3A40', right: '#242428', left: '#17171A' },
  grass: { top: '#7C9859', right: '#5B7442', left: '#435831' },
  grassDark: { top: '#6A844C', right: '#4E6538', left: '#3A4D2B' },
  dirt: { top: '#8A6E52', right: '#6D5540', left: '#544131' },
  stone: { top: '#8D8D88', right: '#6C6C68', left: '#51514E' },
  stoneDark: { top: '#777772', right: '#5A5A56', left: '#444441' },
};

function buildHeroSvg() {
  const cubes = [];
  const add = (x, y, z, palette) => cubes.push({ x, y, z, palette });

  // Ilha flutuante: camada de grama (9x9 com cantos recortados)
  const island = [];
  for (let x = 0; x < 9; x++) {
    for (let y = 0; y < 9; y++) {
      const corner = (x === 0 || x === 8) && (y === 0 || y === 8);
      const nearCorner = (x === 0 || x === 8) && (y === 1 || y === 7);
      if (corner || nearCorner) continue;
      island.push([x, y]);
    }
  }
  for (const [x, y] of island) {
    const edge = x === 0 || y === 0 || x === 8 || y === 8;
    add(x, y, 0, edge ? PALETTES.grassDark : PALETTES.grass);
  }
  // Camada de terra logo abaixo (menor)
  const dirt = [];
  for (let x = 1; x < 8; x++) {
    for (let y = 1; y < 8; y++) {
      if ((x === 1 || x === 7) && (y === 1 || y === 7)) continue;
      dirt.push([x, y]);
    }
  }
  for (const [x, y] of dirt) add(x, y, -1, PALETTES.dirt);
  // Base de pedra afunilada
  const stone = [[3, 3], [4, 3], [5, 3], [3, 4], [4, 4], [5, 4], [3, 5], [4, 5], [5, 5], [4, 2], [4, 6], [2, 4], [6, 4]];
  for (const [x, y] of stone) add(x, y, -2, PALETTES.stone);
  for (const [x, y] of [[3, 4], [4, 4], [4, 3], [4, 5], [5, 4], [3, 3]]) add(x, y, -3, PALETTES.stoneDark);
  add(4, 4, -4, PALETTES.stoneDark);

  // Coroa: anel 5x5 (coordenadas 0..4), assentado sobre a grama (z=1..)
  const cx = 2;
  const cy = 2;
  const ring = [];
  for (let x = 0; x < 5; x++) {
    for (let y = 0; y < 5; y++) {
      if (x === 0 || y === 0 || x === 4 || y === 4) ring.push([x, y]);
    }
  }
  // faixa base: duas camadas de ouro
  for (const [x, y] of ring) {
    add(cx + x, cy + y, 1, PALETTES.gold);
    add(cx + x, cy + y, 2, PALETTES.gold);
  }
  // gemas na faixa (meio de cada lado), camada z=2
  const gems = [[2, 0], [0, 2], [4, 2], [2, 4]];
  for (const [x, y] of gems) {
    cubes.splice(cubes.findIndex((c) => c.x === cx + x && c.y === cy + y && c.z === 2), 1);
    add(cx + x, cy + y, 2, PALETTES.gemWhite);
  }
  // torres dos cantos: 2 camadas extras
  for (const [x, y] of [[0, 0], [4, 0], [0, 4], [4, 4]]) {
    add(cx + x, cy + y, 3, PALETTES.goldBright);
    add(cx + x, cy + y, 4, PALETTES.gold);
  }
  // torres do meio: 1 camada extra
  for (const [x, y] of [[2, 0], [0, 2], [4, 2], [2, 4]]) {
    add(cx + x, cy + y, 3, PALETTES.goldBright);
  }
  // pedra central escura no topo da coroa (detalhe)
  add(cx + 2, cy + 2, 1, PALETTES.gemDark);

  // cubos flutuantes ao redor, separados da coroa
  add(-2, 7, 5, PALETTES.gold);
  add(10, 1, 6, PALETTES.goldBright);
  add(9, 8, 2, PALETTES.gemWhite);
  add(-2, 9, 6, PALETTES.grass);
  add(10, 5, 0, PALETTES.gold);

  // ordena do fundo para a frente (pintor)
  cubes.sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z) || a.z - b.z);

  // calcula limites
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const c of cubes) {
    for (const dz of [0, 1]) {
      for (const [dx, dy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const [px, py] = project(c.x + dx, c.y + dy, c.z + dz);
        minX = Math.min(minX, px); maxX = Math.max(maxX, px);
        minY = Math.min(minY, py); maxY = Math.max(maxY, py);
      }
    }
  }
  const pad = 46;
  const width = Math.ceil(maxX - minX + pad * 2);
  const height = Math.ceil(maxY - minY + pad * 2);
  const tx = -minX + pad;
  const ty = -minY + pad;

  const body = cubes.map((c) => cube(c.x, c.y, c.z, c.palette)).join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="crownHeroTitle crownHeroDesc">
  <title id="crownHeroTitle">Coroa da Nova Era em blocos</title>
  <desc id="crownHeroDesc">Uma coroa dourada feita de cubos, apoiada sobre uma pequena ilha flutuante de grama e pedra.</desc>
  <defs>
    <radialGradient id="glow" cx="50%" cy="42%" r="52%">
      <stop offset="0" stop-color="#E2B455" stop-opacity="0.34"/>
      <stop offset="0.55" stop-color="#C9963A" stop-opacity="0.10"/>
      <stop offset="1" stop-color="#C9963A" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#000" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <ellipse cx="${(width / 2).toFixed(1)}" cy="${(height * 0.46).toFixed(1)}" rx="${(width * 0.46).toFixed(1)}" ry="${(height * 0.44).toFixed(1)}" fill="url(#glow)"/>
  <ellipse cx="${(width / 2).toFixed(1)}" cy="${(height * 0.9).toFixed(1)}" rx="${(width * 0.3).toFixed(1)}" ry="${(height * 0.05).toFixed(1)}" fill="url(#shadow)"/>
  <g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)})">
    ${body}
  </g>
</svg>
`;
}

/* ------------------------------------------------------------------ */
/* Escrita dos arquivos                                                */
/* ------------------------------------------------------------------ */
await mkdir(resolve(publicDir, 'brand'), { recursive: true });
await writeFile(resolve(publicDir, 'brand/crown-mark.svg'), crownMarkSvg());
await writeFile(resolve(publicDir, 'favicon.svg'), crownMarkSvg({ background: true }));
// A ilustração tem centenas de polígonos: o SVGO reduz o arquivo sem perda visível.
const heroSvg = optimize(buildHeroSvg(), {
  multipass: true,
  floatPrecision: 1,
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          cleanupNumericValues: { floatPrecision: 1 },
          convertPathData: { floatPrecision: 1 },
        },
      },
    },
  ],
}).data;
await writeFile(resolve(publicDir, 'brand/crown-hero.svg'), heroSvg);

console.log('Ativos de marca gerados em public/.');
