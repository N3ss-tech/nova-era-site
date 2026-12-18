import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Em ambientes sem root, as bibliotecas do Chromium ficam em .deps/root.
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
    baseURL: 'http://127.0.0.1:4321',
    trace: 'off',
    launchOptions: { args: ['--disable-gpu', '--disable-dev-shm-usage'] },
  },
  webServer: {
    command: 'node scripts/serve-dist.mjs 4321',
    url: 'http://127.0.0.1:4321',
    reuseExistingServer: true,
    timeout: 20_000,
  },
});
