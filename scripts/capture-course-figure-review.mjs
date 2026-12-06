/** Development SVG review only; final production-page acceptance uses the release browser suite. */
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
const out = 'evidence/iteration-10/curriculum/figure-review';
const source = 'apps/web/public/figures/iteration-10';
mkdirSync(out, { recursive: true });
const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined;
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const records = [];
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1200 }, deviceScaleFactor: 1 });
  for (const file of readdirSync(source).filter(name => name.endsWith('.svg')).sort()) {
    await page.goto('file://' + resolve(source, file));
    const screenshot = out + '/' + file.replace(/\.svg$/, '.png');
    await page.locator('svg').screenshot({ path: screenshot });
    records.push({ file, sourceSha256: createHash('sha256').update(readFileSync(resolve(source, file))).digest('hex'),
      screenshot, browser: browser.version(), executablePath: executablePath ?? 'Playwright default',
      recordedUtc: new Date().toISOString(), width: await page.locator('svg').evaluate(element => element.getBoundingClientRect().width) });
  }
  writeFileSync(out + '/render.json', JSON.stringify({ mode: 'development-figure-review', candidate: false,
    command: 'PLAYWRIGHT_EXECUTABLE_PATH=<actual Chromium binary> node scripts/capture-course-figure-review.mjs', records }, null, 2) + '\n');
  console.log(JSON.stringify({ mode: 'development-figure-review', candidate: false, screenshots: records.length, browser: browser.version(), output: out }));
} finally { await browser.close(); }
