import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import base from '../../../playwright.config';
const root = fileURLToPath(new URL('../../../', import.meta.url));
export default defineConfig({ ...base, testDir: fileURLToPath(new URL('../../../tests/e2e', import.meta.url)),
  use: { ...base.use, baseURL: 'http://127.0.0.1:4193' },
  webServer: { command: 'npm run dev -- --port 4193 --strictPort', cwd: root, url: 'http://127.0.0.1:4193', timeout: 30_000 } });
