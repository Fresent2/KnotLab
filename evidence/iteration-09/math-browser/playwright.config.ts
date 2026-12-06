import { defineConfig } from '@playwright/test';
import base from '../../../playwright.config';

const port = 4195;
const baseURL = 'http://127.0.0.1:' + port;

export default defineConfig({
  ...base,
  testDir: '../../../tests/e2e',
  testMatch: 'cofactor-proof-iteration09.spec.ts',
  outputDir: './run',
  use: { ...base.use, baseURL },
  webServer: {
    command: 'npm run ' + (process.env.KNOTLAB_E2E_PREVIEW === '1' ? 'preview' : 'dev') + ' -- --port ' + port + ' --strictPort',
    cwd: process.cwd(),
    url: baseURL,
    timeout: 30_000,
  },
});
