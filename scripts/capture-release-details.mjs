import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const stage = process.env.KNOTLAB_CAPTURE_STAGE || 'final';
if (!/^[a-z0-9-]+$/.test(stage)) throw Error('Invalid stage');
const output = join(root, 'evidence/iteration-01', stage, 'details');
mkdirSync(output, { recursive: true });
const origin = 'http://127.0.0.1:4184/';
const server = spawn(process.execPath, ['scripts/serve-static.mjs', '--port', '4184'], { cwd: root, stdio: 'pipe' });
const metrics = { capturedAt: new Date().toISOString(), mode: 'ordinary-static-http', screenshots: [], pageErrors: [], widths: [] };
let browser;
try {
  let ready = false;
  for (let retry = 0; retry < 100; retry++) {
    try { if ((await fetch(origin)).ok) { ready = true; break; } } catch { /* starting */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (!ready) throw Error('Static server did not start');
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  metrics.browser = browser.version();
  const page = await browser.newPage({ viewport: { width: 1536, height: 1050 } });
  page.on('pageerror', error => metrics.pageErrors.push(error.message));
  const shot = async (name, fullPage = false, currentPage = page) => {
    await currentPage.evaluate(() => document.fonts.ready);
    await currentPage.screenshot({ path: join(output, name + '.png'), fullPage });
    metrics.screenshots.push(name + '.png');
    metrics.widths.push(await currentPage.evaluate(name => ({ name, viewport: innerWidth, scrollWidth: document.documentElement.scrollWidth }), name));
  };
  const lesson = async id => {
    await page.goto(origin + '#course/' + id);
    await page.locator('.worked-example .teaching-panel').first().waitFor();
    await page.locator('.worked-example').evaluate(element => element.scrollIntoView({ block: 'start' }));
  };
  await lesson('read-diagram');
  await shot('12-pd-worked-example');
  await lesson('state-sum');
  const stateTreeLabels = await page.locator('.worked-example .teaching-panel').last().locator('svg text').allTextContents();
  metrics.eightStateTreeLeaves = ['AAA', 'AAB', 'ABA', 'ABB', 'BAA', 'BAB', 'BBA', 'BBB']
    .filter(state => stateTreeLabels.includes(state));
  if (metrics.eightStateTreeLeaves.length !== 8) throw Error('The course state tree must show all eight complete states');
  await shot('24-course-eight-state-tree');
  await page.goto(origin + '#course/follow-components');
  await page.getByRole('button', { name: '本节公式与文献依据' }).click();
  await page.locator('.course-heading').evaluate(element => element.scrollIntoView({ block: 'start' }));
  await shot('13-literature-only-course');
  await page.goto(origin + '#knowledge/trefoil-eight-states');
  await page.locator('.teaching-panel').first().waitFor();
  await page.locator('.node-detail').evaluate(element => element.scrollIntoView({ block: 'start' }));
  await shot('14-eight-state-proof', true);
  await lesson('curl-correction');
  await shot('15-positive-curl');
  await lesson('alex-minor');
  await shot('16-figure-eight-minor');
  await page.goto(origin + '#knowledge/seifert-matrix-check');
  await page.locator('.teaching-panel').first().waitFor();
  await page.locator('.node-detail').evaluate(element => element.scrollIntoView({ block: 'start' }));
  await shot('17-seifert-proof', true);
  await page.goto(origin + '#sources');
  await page.getByRole('searchbox', { name: '搜索文献' }).fill('Roberts');
  await page.getByLabel('文献所属章节').selectOption('jones');
  await shot('18-source-catalog');
  await page.setViewportSize({ width: 390, height: 844 });
  await lesson('ab-smoothing');
  await shot('19-mobile-course', true);
  await page.goto(origin + '#algebra');
  await page.getByRole('button', { name: '展开纽结库', exact: true }).click();
  await page.getByRole('navigation', { name: '标准纽结' }).getByRole('button', { name: '载入八字结', exact: true }).click();
  await page.getByRole('button', { name: 'Alexander 矩阵', exact: true }).click();
  await page.getByRole('button', { name: '第 4 层', exact: true }).click();
  const cell = page.getByRole('button', { name: '检查第 3 行第 2 列', exact: true });
  await cell.press('Enter');
  await page.getByTestId('alexander-entry-calculation').scrollIntoViewIfNeeded();
  await shot('20-mobile-matrix', true);
  await page.setViewportSize({ width: 1536, height: 1050 });
  await cell.focus();
  await page.keyboard.press('Enter');
  await shot('21-keyboard-matrix-cell');
  await page.goto(origin);
  await page.getByRole('button', { name: '逐步推导', exact: true }).click();
  const receipt = page.getByRole('region', { name: '当前平滑态 Lean 核验' });
  await receipt.getByRole('button', { name: '用 Lean 核验本态' }).click();
  await receipt.getByText('本机 Lean 核验不可用', { exact: true }).waitFor();
  await receipt.locator('summary').click();
  await receipt.scrollIntoViewIfNeeded();
  await shot('22-static-offline-lean');
  const fallback = await browser.newPage({ viewport: { width: 1536, height: 1050 } });
  fallback.on('pageerror', error => metrics.pageErrors.push(error.message));
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...options) {
      return /webgl/i.test(kind) ? null : Reflect.apply(original, this, [kind, ...options]);
    };
  });
  await fallback.goto(origin);
  await fallback.getByText('当前浏览器无法启动 WebGL。平面图与代数实验仍可使用。').waitFor();
  await shot('23-no-webgl', false, fallback);
  writeFileSync(join(output, 'metrics.json'), JSON.stringify(metrics, null, 2) + '\n');
  console.log(JSON.stringify(metrics, null, 2));
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
