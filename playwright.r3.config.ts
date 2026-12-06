import { defineConfig } from '@playwright/test';

const port = Number(process.env.KNOTLAB_R3_PORT ?? 4194);
export default defineConfig({
  testDir: 'tests/e2e', testMatch: 'r3.spec.ts', outputDir: 'test-results/r3',
  workers: 1, timeout: 60_000,
  use: { baseURL: `http://127.0.0.1:${port}`, viewport: { width: 1440, height: 1000 },
    browserName: 'chromium', screenshot: 'only-on-failure', trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } },
  webServer: { command: `npm run ${process.env.KNOTLAB_E2E_PREVIEW === '1' ? 'preview' : 'dev'} -- --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}`, timeout: 30_000, reuseExistingServer: true },
});
