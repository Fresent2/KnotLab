import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/firefox', outputDir: 'test-results/firefox', workers: 1, timeout: 45_000,
  use: { baseURL: 'http://127.0.0.1:4189', browserName: 'firefox', viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: { command: `npm run ${process.env.KNOTLAB_E2E_PREVIEW === '1' ? 'preview' : 'dev'} -- --port 4189 --strictPort`,
    url: 'http://127.0.0.1:4189', timeout: 30_000 },
});
