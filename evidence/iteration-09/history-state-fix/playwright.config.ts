import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export default defineConfig({
  testDir: resolve(root,'tests/e2e'), outputDir: resolve(root,'evidence/iteration-09/history-state-fix/browser-artifacts'),
  testMatch: 'proof-trace-acceptance.spec.ts', workers: 1, timeout: 90_000,
  use: {baseURL:'http://127.0.0.1:4193',browserName:'chromium',viewport:{width:1440,height:900},
    launchOptions:{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']},
    trace:'retain-on-failure',screenshot:'only-on-failure'},
  webServer:{command:'npm exec --yes --package=npm@11.13.0 -- npm run dev -- --port 4193 --strictPort',
    cwd:root,url:'http://127.0.0.1:4193',timeout:60_000},
});
