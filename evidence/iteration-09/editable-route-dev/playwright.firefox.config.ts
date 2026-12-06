import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../../', import.meta.url));
export default defineConfig({ testDir: fileURLToPath(new URL('../../../tests/firefox', import.meta.url)), workers: 1, timeout: 45_000,
  use: { browserName: 'firefox', baseURL: 'http://127.0.0.1:4195', viewport: { width: 1440, height: 900 }, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: { command: 'npm run dev -- --port 4195 --strictPort', cwd: root, url: 'http://127.0.0.1:4195', timeout: 30_000 } });
