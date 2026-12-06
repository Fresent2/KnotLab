import { chromium, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const phase = process.argv[2] ?? 'release';
if (!['release', 'unpacked'].includes(phase)) throw new Error('Expected release or unpacked');
const output = resolve(`evidence/iteration-05/${phase}`), port = 4193;
await mkdir(output, { recursive: true });
// Server and browser are children of this one process, also working in isolated
// executor network namespaces. No external site or logged-in browser is used.
const server = spawn(process.execPath, ['scripts/serve-static.mjs', '--port', String(port)], { stdio: 'pipe' });
const report = { phase, capturedAt: new Date().toISOString(), source: 'ordinary static apps/web/dist', humanParticipants: 0,
  indexSha256: createHash('sha256').update(await readFile('apps/web/dist/index.html')).digest('hex'), cases: [] };
let browser;
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(`http://127.0.0.1:${port}/`)).ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (!ready) throw new Error('Static evidence server did not start');
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    ignoreDefaultArgs: ['--hide-scrollbars'], args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  report.browserVersion = browser.version();
  async function session(width = 1440, height = 960) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await context.newPage(), errors = [], httpErrors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) httpErrors.push({ status: response.status(), url: response.url() }); });
    return { context, page, width, height, errors, httpErrors };
  }
  async function capture(s, name, fullPage = false) {
    await s.page.evaluate(async () => { await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
    const metrics = await s.page.evaluate(() => ({ pageWidth: document.documentElement.scrollWidth,
      viewportWidth: innerWidth, katexErrors: document.querySelectorAll('.katex-error').length,
      hash: location.hash, heading: [...document.querySelectorAll('h1,.roadmap-heading h2,.course-heading h2')]
        .find(element => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden')?.textContent }));
    await s.page.screenshot({ path: resolve(output, name + '.png'), fullPage });
    const entry = { name, width: s.width, height: s.height, fullPage, ...metrics, errors: [...s.errors], httpErrors: [...s.httpErrors] };
    report.cases.push(entry);
    expect(entry.errors, name).toEqual([]); expect(entry.httpErrors, name).toEqual([]);
    expect(entry.pageWidth, name + ' page overflow').toBeLessThanOrEqual(s.width + 1);
    expect(entry.katexErrors, name + ' math rendering').toBe(0);
  }
  const desk = await session();
  await desk.page.goto(`http://127.0.0.1:${port}/#academy`);
  await expect(desk.page.locator('.learning-stage')).toHaveCount(6);
  await capture(desk, 'desktop-academy');
  await desk.page.goto(`http://127.0.0.1:${port}/#course/fox-calculus`);
  await expect(desk.page.locator('.course-heading h2')).toBeVisible();
  await capture(desk, 'desktop-fox-course');
  await desk.page.goto(`http://127.0.0.1:${port}/#draw`);
  const studio = desk.page.getByRole('region', { name: '自由纽结绘制工作台', exact: true });
  const canvas = studio.getByTestId('drawing-canvas');
  await studio.getByRole('button', { name: '清空绘图', exact: true }).click();
  await capture(desk, 'desktop-blank-canvas');
  const drawing = JSON.parse(await readFile('data/drawings/trefoil.json', 'utf8'));
  for (const point of drawing.components[0].points) {
    await canvas.scrollIntoViewIfNeeded();
    const position = await canvas.evaluate((svg, p) => {
      const screen = new DOMPoint(p.x, -p.y).matrixTransform(svg.getScreenCTM());
      return { x: screen.x, y: screen.y };
    }, point);
    await desk.page.mouse.click(position.x, position.y);
  }
  await studio.getByRole('button', { name: '闭合曲线', exact: true }).click();
  await expect(studio.getByTestId('drawing-validation')).toContainText('3 个交叉等待确认');
  await capture(desk, 'desktop-mouse-trefoil-pending');
  await studio.getByRole('button', { name: '确认当前上下穿选择', exact: true }).click();
  for (let i = 1; i <= 3; i++) {
    const crossing = studio.getByRole('button', { name: `绘图交叉 C${i}，已确认`, exact: true });
    if (!(await crossing.locator('text').textContent())?.includes('+')) await crossing.locator('circle').click();
  }
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await capture(desk, 'desktop-mouse-trefoil-jones');
  await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('t^{-1}-1+t');
  await capture(desk, 'desktop-mouse-trefoil-fox');
  await studio.getByRole('button', { name: 'Fox 矩阵第 2 行第 3 列', exact: true }).click();
  await capture(desk, 'desktop-mouse-trefoil-matrix');
  await studio.getByRole('button', { name: 'Seifert', exact: true }).click();
  await expect(studio.getByTestId('seifert-circles')).toHaveText('2');
  await expect(studio.getByTestId('seifert-band')).toHaveCount(3);
  await capture(desk, 'desktop-mouse-trefoil-seifert');
  await studio.getByRole('button', { name: 'RI 局部变换', exact: true }).click();
  const a = drawing.components[0].points[0], b = drawing.components[0].points[1];
  await canvas.scrollIntoViewIfNeeded();
  const riPoint = await canvas.evaluate((svg, p) => {
    const q = new DOMPoint(p.x, -p.y).matrixTransform(svg.getScreenCTM());
    return { x: q.x, y: q.y };
  }, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  await desk.page.mouse.click(riPoint.x, riPoint.y);
  await expect(studio.getByTestId('ri-window-status')).toContainText('空圆盘检查通过');
  await capture(desk, 'desktop-ri-empty-disk');
  await studio.getByRole('button', { name: '插入负 RI 卷曲', exact: true }).click();
  await studio.getByRole('button', { name: '核对 RI 前后不变量', exact: true }).click();
  await expect(studio.getByTestId('ri-comparison')).toContainText('精确核对通过');
  await capture(desk, 'desktop-ri-inserted');
  await studio.getByTestId('ri-comparison').scrollIntoViewIfNeeded();
  await capture(desk, 'desktop-ri-exact-compensation');
  await desk.page.getByRole('button', { name: '切换深色主题', exact: true }).click();
  await capture(desk, 'desktop-drawing-dark');
  await desk.page.getByRole('button', { name: '切换明亮主题', exact: true }).click();
  await desk.page.goto(`http://127.0.0.1:${port}/#proofs`);
  await expect(desk.page.getByTestId('proof-workspace')).toBeVisible();
  await capture(desk, 'desktop-proof-coverage');
  await desk.page.goto(`http://127.0.0.1:${port}/#theorem/fox-wirtinger-row`);
  await expect(desk.page.locator('.proof-title .proof-badge')).toHaveText('A · 完整双重证明');
  await capture(desk, 'desktop-fox-proof');
  const formal = desk.page.locator('.proof-formal').first();
  await formal.locator('summary').click();
  await formal.locator('.lean-source pre').scrollIntoViewIfNeeded();
  await capture(desk, 'desktop-fox-lean');
  await desk.page.goto(`http://127.0.0.1:${port}/#theorem/fox-certificate-soundness`);
  await expect(desk.page.locator('.proof-title .proof-badge')).toHaveText('A · 完整双重证明');
  await capture(desk, 'desktop-executable-fox-proof');
  await desk.page.goto(`http://127.0.0.1:${port}/#knowledge/trefoil-group`);
  await expect(desk.page.locator('[data-reader-scroll] .katex').first()).toBeVisible();
  await capture(desk, 'desktop-knowledge-latex');
  await desk.page.goto(`http://127.0.0.1:${port}/#surgery/surgery-matrix?preset=hopf&f=2,2`);
  await expect(desk.page.getByTestId('surgery-matrix-result')).toBeVisible();
  await capture(desk, 'desktop-hopf-surgery');
  await desk.context.close();
  const mobile = await session(390, 844);
  await mobile.page.goto(`http://127.0.0.1:${port}/#academy`);
  await expect(mobile.page.locator('.learning-stage')).toHaveCount(6);
  await capture(mobile, 'mobile-academy');
  await mobile.page.goto(`http://127.0.0.1:${port}/#draw?example=trefoil`);
  const mobileStudio = mobile.page.getByRole('region', { name: '自由纽结绘制工作台', exact: true });
  await mobileStudio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(mobileStudio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await capture(mobile, 'mobile-drawing', true);
  await mobileStudio.getByRole('button', { name: 'Alexander', exact: true }).click();
  await expect(mobileStudio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('t^{-1}-1+t');
  await mobileStudio.getByRole('button', { name: 'Fox 矩阵第 3 行第 3 列', exact: true }).click();
  await capture(mobile, 'mobile-fox-matrix', true);
  await mobileStudio.getByRole('button', { name: 'Seifert', exact: true }).click();
  await expect(mobileStudio.getByTestId('seifert-genus')).toContainText('总亏格：1');
  await mobileStudio.getByTestId('seifert-circles').scrollIntoViewIfNeeded();
  await capture(mobile, 'mobile-seifert', true);
  await mobile.page.goto(`http://127.0.0.1:${port}/#theorem/abelianized-fox-product-rule`);
  await expect(mobile.page.locator('.proof-title .proof-badge')).toHaveText('A · 完整双重证明');
  await capture(mobile, 'mobile-fox-proof');
  await mobile.context.close();
  report.status = 'passed';
} catch (error) {
  report.status = 'failed'; report.error = String(error); process.exitCode = 1;
} finally {
  await writeFile(resolve(output, 'ui-report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ phase, status: report.status, cases: report.cases.length, error: report.error }));
  await browser?.close(); server.kill('SIGTERM');
}
