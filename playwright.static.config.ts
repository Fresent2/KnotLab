import { defineConfig } from '@playwright/test';

/** Two ordinary file servers: neither includes Vite's local Lean bridge. */
export default defineConfig({
  testDir: 'tests/static',
  outputDir: 'test-results/static',
  workers: 1,
  timeout: 45_000,
  use: {
    browserName: 'chromium',
    viewport: { width: 1440, height: 900 },
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
    trace: 'retain-on-failure', screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'static-root', use: { baseURL: 'http://127.0.0.1:4187/' } },
    { name: 'static-subpath', use: { baseURL: 'http://127.0.0.1:4188/knotlab/' } },
  ],
  webServer: [
    { command: 'node scripts/serve-static.mjs --port 4187', url: 'http://127.0.0.1:4187/', timeout: 20_000 },
    { command: 'node scripts/serve-static.mjs --port 4188 --base /knotlab/', url: 'http://127.0.0.1:4188/knotlab/', timeout: 20_000 },
  ],
});
