import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const phase = process.argv[2] ?? 'release';
if (!['baseline', 'release', 'unpacked'].includes(phase)) throw new Error('Unknown evidence phase');
const output = resolve(`evidence/iteration-03/${phase}`);
await mkdir(output, { recursive: true });
const port = 4187;
const server = spawn(process.execPath, ['scripts/serve-static.mjs', '--port', String(port)], { stdio: 'pipe' });
let browser;
const audit = JSON.parse(await readFile('data/knowledge/lean-audit.json', 'utf8'));
const report = { phase, capturedAt: new Date().toISOString(), humanParticipants: 0,
  indexSha256: createHash('sha256').update(await readFile('apps/web/dist/index.html')).digest('hex'),
  auditedDeclarations: audit.declarations.length, cases: [] };
try {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(`http://127.0.0.1:${port}/`)).ok) break; } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    ignoreDefaultArgs: ['--hide-scrollbars'], args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const scenarios = [
    ['course', '#course/read-diagram', '.course-heading h2'],
    ['knowledge', '#knowledge/trefoil-eight-states', '.node-detail h2'],
    ['geometry', '#geometry', '.diagram-view'],
    ...(phase === 'baseline' ? [] : [
      ['dehn-course', '#course/dehn-homology-examples', '.course-heading h2'],
      ['dehn-lab', '#surgery/dehn', '[aria-label="Dehn 斜率实验"]'],
      ['wirtinger', '#surgery/wirtinger', '[aria-label="Wirtinger 实验"]'],
      ['framed-link', '#surgery/surgery-matrix', '[aria-label="手术矩阵实验"]'],
      ['new-proof', '#knowledge/surgery-homology/proof', '.node-detail h2'],
    ]),
  ];
  for (const [device, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    for (const [name, hash, selector] of scenarios) {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = [];
      const httpErrors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (response.status() >= 400) httpErrors.push({ url: response.url(), status: response.status() }); });
      await page.goto(`http://127.0.0.1:${port}/${hash}`);
      await page.locator(selector).first().waitFor();
      if (name === 'knowledge' || name === 'new-proof') await page.locator('.teaching-steps > li').first().waitFor();
      if (name === 'dehn-lab' || name === 'dehn-course') await page.getByTestId('dehn-homology').waitFor();
      if (name === 'framed-link') await page.getByTestId('surgery-matrix-result').waitFor();
      await page.waitForFunction(() => !document.querySelector('[data-reader-pending="true"]'));
      await page.evaluate(async () => { await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
      if (name === 'new-proof') await page.getByRole('heading', { name: '详细证明', exact: true }).evaluate(node => node.scrollIntoView({ block: 'start' }));
      await page.screenshot({ path: resolve(output, `${device}-${name}.png`) });
      const metrics = await page.evaluate(() => ({ viewportWidth: innerWidth, pageWidth: document.documentElement.scrollWidth,
        readerWidth: document.querySelector('[data-reader-scroll]')?.clientWidth,
        readerContentWidth: document.querySelector('[data-reader-scroll]')?.scrollWidth,
        heading: document.querySelector('.course-heading h2, .node-detail h2, .surgery-workspace h1')?.textContent,
      }));
      report.cases.push({ device, width, height, name, hash, errors, httpErrors, ...metrics });
      await context.close();
    }
  }
  report.browserVersion = browser.version();
  await writeFile(resolve(output, 'ui-report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ phase, cases: report.cases.length, errors: report.cases.flatMap(item => item.errors), httpErrors: report.cases.flatMap(item => item.httpErrors), overflows: report.cases.filter(item => item.pageWidth > item.width + 1) }));
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
