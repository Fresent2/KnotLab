import { chromium, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const phase = process.argv[2] ?? 'production';
if (!['production', 'unpacked'].includes(phase)) throw new Error('Expected production or unpacked');
const output = resolve(`evidence/iteration-06/${phase}`), port = 4196;
await mkdir(resolve(output, 'screenshots'), { recursive: true });
// Both children share one executor network namespace. This is the locally
// built production site, with the actual optional Lean bridge, never a mock.
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', 'apps/web', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { stdio: 'pipe' });
let serverLog = ''; server.stdout.on('data', chunk => { serverLog += chunk; }); server.stderr.on('data', chunk => { serverLog += chunk; });
const report = { phase, rawHostTimestamp: new Date().toISOString(),
  timestampNote: 'ISO timestamps are UTC. Node local console times use the execution host GMT+08:00 timezone; user-facing release timing uses America/Los_Angeles.',
  source: 'built apps/web/dist through Vite preview; no HMR or fabricated responses', humanParticipants: 0,
  indexSha256: createHash('sha256').update(await readFile('apps/web/dist/index.html')).digest('hex'), cases: [] };
let browser;
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(`http://127.0.0.1:${port}/`)).ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (!ready) throw new Error('Production evidence server did not start');
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    ignoreDefaultArgs: ['--hide-scrollbars'], args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  report.browserVersion = browser.version();
  const base = `http://127.0.0.1:${port}/`;
  async function session(width = 1440, height = 960) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await context.newPage(), errors = [], httpErrors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) httpErrors.push({ status: response.status(), url: response.url() }); });
    return { context, page, width, height, errors, httpErrors };
  }
  async function capture(s, name, fullPage = false) {
    await s.page.evaluate(async () => { await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
    const metrics = await s.page.evaluate(() => ({ pageWidth: document.documentElement.scrollWidth, viewportWidth: innerWidth,
      katexErrors: document.querySelectorAll('.katex-error').length, hash: location.hash,
      title: document.title, scrollY }));
    await s.page.screenshot({ path: resolve(output, 'screenshots', name + '.png'), fullPage });
    const entry = { name, width: s.width, height: s.height, fullPage, ...metrics, errors: [...s.errors], httpErrors: [...s.httpErrors] };
    report.cases.push(entry);
    expect(entry.errors, name).toEqual([]); expect(entry.httpErrors, name).toEqual([]);
    expect(entry.pageWidth, name + ' page overflow').toBeLessThanOrEqual(s.width + 1);
    expect(entry.katexErrors, name + ' math rendering').toBe(0);
    console.log('Captured ' + name);
  }
  const studioOf = page => page.getByRole('region', { name: '三维空间纽结建模实验室', exact: true });
  async function closePanel(studio) {
    const close = studio.getByRole('button', { name: '关闭空间数学面板', exact: true });
    if (await close.isVisible()) await close.click();
  }
  async function mousePoint(page, x, y) {
    const canvas = page.getByTestId('spatial-canvas'); await canvas.scrollIntoViewIfNeeded();
    const box = await canvas.boundingBox(), unit = box.height / 8.4;
    await page.mouse.click(box.x + box.width / 2 + x * unit, box.y + box.height / 2 - y * unit);
  }
  const desk = await session();
  await desk.page.goto(base + '#spatial'); const studio = studioOf(desk.page);
  await studio.getByRole('button', { name: '新建空白空间模型', exact: true }).click();
  await capture(desk, 'desktop-spatial-blank');
  await studio.getByRole('button', { name: '对准工作平面', exact: true }).click();
  await studio.locator('.spatial-editors>details').nth(1).locator('summary').click();
  await studio.getByLabel('空间网格捕捉', { exact: true }).selectOption('0');
  await studio.locator('.spatial-editors>details').nth(1).locator('summary').click();
  const source = JSON.parse(await readFile('data/spatial/trefoil.json', 'utf8'));
  for (const p of source.components[0].points) {
    await studio.getByLabel('工作平面偏移', { exact: true }).fill(String(p.z));
    await mousePoint(desk.page, p.x, p.y);
  }
  await studio.getByRole('button', { name: '闭合分支', exact: true }).click();
  await expect(studio.getByTestId('spatial-crossing')).toHaveCount(3);
  await studio.getByRole('button', { name: '重置空间视角', exact: true }).click();
  await desk.page.evaluate(() => scrollTo(0, 0));
  await capture(desk, 'desktop-real-mouse-trefoil');
  await studio.getByTestId('spatial-crossing').first().click();
  await capture(desk, 'desktop-depth-crossing-highlight');
  await studio.locator('.spatial-coordinate-editor>summary').click();
  await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
  await expect(studio.locator('.spatial-canvas-host')).toHaveAttribute('data-gizmo', 'attached');
  await capture(desk, 'desktop-selected-xyz-gizmo');
  await studio.locator('.spatial-coordinate-editor>summary').click();
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await capture(desk, 'desktop-jones-eight-states');
  await closePanel(studio); await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('t^{-1}-1+t');
  await capture(desk, 'desktop-fox-alexander-ledger');
  const leanReply = desk.page.waitForResponse(response => response.url().endsWith('/api/verify-fox') && response.request().method() === 'POST');
  await studio.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
  const response = await leanReply, receipt = await response.json();
  expect(receipt.status).toBe('accepted');
  await expect(studio.getByTestId('drawing-fox-certificate-status')).toHaveText('Lean 已核验当前 Fox 计算');
  await studio.getByTestId('drawing-fox-certificate-status').scrollIntoViewIfNeeded();
  await capture(desk, 'desktop-actual-lean-spatial-receipt');
  await writeFile(resolve(output, 'actual-mouse-trefoil-receipt.json'), JSON.stringify({ mocked: false, request: response.request().postDataJSON(), receipt,
    model: await desk.page.evaluate(() => JSON.parse(localStorage.getItem('knotlab-spatial-v1'))) }, null, 2) + '\n');
  await closePanel(studio); await studio.getByRole('button', { name: 'Seifert', exact: true }).click();
  await expect(studio.getByTestId('seifert-circles')).toHaveText('2');
  await capture(desk, 'desktop-spatial-seifert');
  await closePanel(studio); await studio.getByRole('button', { name: '比较投影', exact: true }).click();
  await studio.getByRole('button', { name: '保存当前投影快照', exact: true }).click(); await closePanel(studio);
  await studio.getByLabel('投影方位角', { exact: true }).fill('23');
  await studio.getByLabel('投影仰角', { exact: true }).fill('55');
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones')).toBeVisible(); await closePanel(studio);
  await studio.getByRole('button', { name: '比较投影', exact: true }).click();
  await studio.getByRole('button', { name: '保存当前投影快照', exact: true }).click();
  await expect(studio.getByTestId('spatial-comparison-status')).toContainText('Jones 结果一致');
  await capture(desk, 'desktop-same-xyz-different-projections');
  await closePanel(studio); await studio.getByLabel('空间纽结案例', { exact: true }).selectOption('hopf');
  await desk.page.evaluate(() => scrollTo(0, 0));
  await expect(studio.getByTestId('spatial-crossing')).toHaveCount(2);
  await capture(desk, 'desktop-hopf-two-components');
  await desk.page.getByRole('button', { name: '切换深色主题', exact: true }).click();
  await capture(desk, 'desktop-spatial-dark');
  await desk.page.getByRole('button', { name: '切换明亮主题', exact: true }).click();
  await desk.page.goto(base + '#academy'); await expect(desk.page.locator('.learning-stage')).toHaveCount(7);
  await capture(desk, 'desktop-seven-unit-academy');
  await desk.page.getByRole('button', { name: /路线 B · 从问题出发/ }).click();
  await desk.page.getByLabel('选择数学学习目标').selectOption('calculate-jones');
  await capture(desk, 'desktop-question-prerequisite-route');
  await desk.page.goto(base + '#course/read-diagram');
  await expect(desk.page.locator('.course-heading h2')).toBeVisible();
  await capture(desk, 'desktop-spatial-textbook');
  const firstFigure = desk.page.locator('.textbook-figure').first(); await firstFigure.scrollIntoViewIfNeeded();
  await capture(desk, 'desktop-original-mathematical-figure');
  await desk.page.goto(base + '#theorem/van-kampen');
  await expect(desk.page.locator('.proof-title .proof-badge')).toHaveText('C · 尚待形式化');
  await capture(desk, 'desktop-complete-natural-proof');
  await desk.page.goto(base + '#theorem/bracket-r3-invariance');
  const formal = desk.page.locator('.proof-formal').filter({ has: desk.page.locator('summary code', { hasText: 'KnotLab.LocalSkein.braid_relation' }) });
  await formal.locator('summary').click(); await formal.locator('pre').first().scrollIntoViewIfNeeded();
  await capture(desk, 'desktop-actual-r3-lean-source');
  await desk.context.close();
  const mobile = await session(390, 844);
  await mobile.page.goto(base + '#spatial?example=trefoil'); const m = studioOf(mobile.page);
  await expect(m.getByTestId('spatial-canvas')).toBeVisible();
  await capture(mobile, 'mobile-spatial');
  await m.getByRole('tab', { name: '二维投影', exact: true }).click();
  await capture(mobile, 'mobile-projection');
  await m.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(m.getByTestId('drawing-jones')).toBeVisible(); await capture(mobile, 'mobile-exact-jones');
  await closePanel(m); await mobile.page.getByRole('button', { name: '切换深色主题', exact: true }).click();
  await capture(mobile, 'mobile-projection-dark');
  await mobile.page.goto(base + '#course/alex-unit');
  const fig = mobile.page.locator('[data-figure-id="seifert-cycle-basis"]'); await fig.scrollIntoViewIfNeeded();
  await capture(mobile, 'mobile-textbook-figure-dark');
  await mobile.page.goto(base + '#theorem/mayer-vietoris-sequence');
  await mobile.page.getByRole('heading', { name: '真正的短正合列', exact: false }).scrollIntoViewIfNeeded();
  await capture(mobile, 'mobile-long-natural-proof');
  await mobile.context.close();
  report.passed = true;
} finally {
  await browser?.close(); server.kill();
  await writeFile(resolve(output, 'capture-report.json'), JSON.stringify(report, null, 2) + '\n');
  await writeFile(resolve(output, 'capture-server.log'), serverLog);
}
console.log(JSON.stringify({ phase, passed: report.passed, captures: report.cases.length, browser: report.browserVersion }));
