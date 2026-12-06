import { defineConfig } from '@playwright/test';

const port = 4173;
const baseURL = process.env.KNOTLAB_E2E_URL || `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results/e2e',
  workers: 1,
  timeout: 45_000,
  use: {
    baseURL,
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    viewport: { width: 1440, height: 900 },
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: process.env.KNOTLAB_E2E_URL ? undefined : {
    command: `npm run ${process.env.KNOTLAB_E2E_PREVIEW === '1' ? 'preview' : 'dev'} -- --port ${port} --strictPort`,
    url: baseURL,
    timeout: 30_000,
  },
});
