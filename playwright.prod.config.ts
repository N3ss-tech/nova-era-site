import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Executa a mesma suíte contra a URL pública de produção.
// Uso: PROD_URL=https://nova-era-site.pages.dev npx playwright test --config=playwright.prod.config.ts
const depsLib = resolve('.deps/root/usr/lib/x86_64-linux-gnu');
if (existsSync(depsLib)) {
  process.env.LD_LIBRARY_PATH = [
    depsLib,
    resolve('.deps/root/lib/x86_64-linux-gnu'),
    process.env.LD_LIBRARY_PATH,
  ]
    .filter(Boolean)
    .join(':');
}

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 7_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: process.env.PROD_URL || 'https://nova-era-site.pages.dev',
    trace: 'off',
    launchOptions: { args: ['--disable-gpu', '--disable-dev-shm-usage'] },
  },
});
