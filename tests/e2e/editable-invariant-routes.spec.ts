import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { makeDrawingExample } from '../../packages/geometry-engine/drawing-examples';
import { calculateDrawing } from '../../packages/polynomial-engine/drawing-calculation';
import { createInvariantDrawingInput } from '../../apps/web/src/components/drawing-invariant-input';
import { twelveCrossingDrawing } from '../fixtures/twelve-crossing-drawing';
import { drawTrefoilByMouse, drawingStudio } from './drawing-support';

const routes = (page: Page) => page.getByTestId('invariant-routes');
const source = (page: Page) => page.getByRole('region', { name: '同图推导输入来源', exact: true });
const send = (page: Page) => drawingStudio(page).getByRole('button', { name: '送入同图推导', exact: true }).click();
const edit = (page: Page) => source(page).getByRole('button', { name: '返回编辑当前绘图', exact: true }).click();
const alexander = async (page: Page) => routes(page).getByRole('button', { name: 'Alexander 路线', exact: true }).click();
const foxStep = async (page: Page, label: string) => routes(page).getByRole('navigation', { name: 'Alexander步骤' }).getByRole('button', { name: new RegExp(label) }).click();

test('a mouse-drawn knot supplies both current routes, and edit, undo, redo and a new same-geometry handoff revoke the old ledger', async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.goto('/#draw');
  await drawTrefoilByMouse(page);
  const curve = await drawingStudio(page).getByTestId('drawing-curve').getAttribute('d');
  await send(page);
  await expect(routes(page).getByTestId('ir-input-identity')).toContainText('发送 #1');
  await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await expect(routes(page).getByTestId('ir-alexander-result').locator('annotation')).toHaveText('t^{-1}-1+t');
  await routes(page).getByText('怎样确保两条路线真的使用同一图？', { exact: true }).click();
  await expect(routes(page).getByTestId('ir-shared-diagram-check')).toContainText('输入一致');
  const downloaded = page.waitForEvent('download');
  await routes(page).getByRole('button', { name: '下载输入与完整计算账本', exact: true }).click();
  const ledgerPath = info.outputPath('current-mouse-drawing-ledger.json');
  await (await downloaded).saveAs(ledgerPath);
  const ledger = JSON.parse(readFileSync(ledgerPath, 'utf8'));
  expect(ledger).toMatchObject({ format: 'KnotLab-invariant-route-ledger', version: 1 });
  expect(ledger.identity).toMatchObject({ source: 'current-drawing', intent: 1 });
  expect(ledger.result.comparison).toBeUndefined();
  expect(ledger.input.components[0].points).toHaveLength(12);
  const independentlyBound = createInvariantDrawingInput(ledger.input, 1, ledger.identity.sourceRevision);
  expect(ledger.diagram).toEqual(independentlyBound.diagram);
  expect(ledger.result).toEqual(calculateDrawing(independentlyBound.drawing, independentlyBound.inputKey));
  await info.attach('actual mouse drawing and same-Diagram ledger', { path: ledgerPath, contentType: 'application/json' });
  await alexander(page); await foxStep(page, 'Alexander 矩阵');
  await routes(page).getByRole('button', { name: '矩阵 C2 x3', exact: true }).click();
  await expect(routes(page).getByTestId('ir-selection')).toContainText('C2 与生成弧 x3');
  await routes(page).getByRole('link', { name: /定理、证明与 Lean/ }).click();
  await page.goBack();
  await expect(routes(page).getByTestId('ir-selection')).toContainText('C2 与生成弧 x3');
  await page.screenshot({ path: info.outputPath('mouse-current-fox-matrix.png'), fullPage: true });
  await edit(page);
  await expect(drawingStudio(page).getByTestId('drawing-curve')).toHaveAttribute('d', curve!);
  await drawingStudio(page).getByRole('button', { name: '镜像', exact: true }).click();
  await page.getByRole('button', { name: '不变量脉络', exact: true }).click();
  await expect(routes(page).getByTestId('ir-input-revoked')).toBeVisible();
  await expect(routes(page).getByTestId('ir-jones-result')).toHaveCount(0);
  await expect(routes(page).getByTestId('drawing-fox-certificate-status')).toHaveCount(0);
  await edit(page); await send(page);
  await expect(routes(page).getByTestId('ir-input-identity')).toContainText('发送 #2');
  await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('-t^{-4}+t^{-3}+t^{-1}');
  await edit(page); await drawingStudio(page).getByRole('button', { name: '撤销绘图', exact: true }).click(); await send(page);
  await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await edit(page); await drawingStudio(page).getByRole('button', { name: '重做绘图', exact: true }).click(); await send(page);
  await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('-t^{-4}+t^{-3}+t^{-1}');
  await edit(page); await send(page);
  await expect(routes(page).getByTestId('ir-input-identity')).toContainText('发送 #5');
  await routes(page).getByRole('button', { name: '二元 Kauffman', exact: true }).click();
  await expect(routes(page).getByTestId('ir-kauffman-reference-only')).toContainText('没有为这次自由绘图求二元 F');
  await source(page).getByRole('button', { name: '固定 12 点三叶参考', exact: true }).click();
  await expect(routes(page).getByTestId('ir-input-identity')).toHaveText(/固定 12 点三叶参考/);
  await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
});

test('current zero-crossing and one-crossing diagrams expose their actual empty minors, while a link keeps only Jones', async ({ page }, info) => {
  await page.goto('/#draw?example=unknot'); await send(page);
  await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('1');
  await expect(routes(page).getByRole('group', { name: '定位原图交叉' }).getByRole('button')).toHaveCount(0);
  await expect(routes(page).getByText('空选择', { exact: false }).first()).toBeVisible();
  await alexander(page);
  await routes(page).getByRole('group', { name: '定位真实生成弧' }).getByRole('button', { name: '定位生成弧 x1', exact: true }).click();
  await expect(routes(page).locator('.wirtinger-arc-handle.is-selected')).toHaveCount(1);
  await foxStep(page, 'Alexander 矩阵'); await expect(routes(page).getByTestId('ir-zero-crossing-fox')).toContainText('0×1');
  const chainFormula = await routes(page).getByTestId('ir-zero-crossing-fox').locator('[data-math-source^="C_2="]').getAttribute('data-math-source');
  expect(chainFormula).toContain(String.fromCharCode(92) + 'quad');
  expect(chainFormula).toContain(String.fromCharCode(92) + 'qquad');
  await page.screenshot({ path: info.outputPath('current-zero-crossing-cover-chain.png'), fullPage: true });
  await foxStep(page, '取一个余子式'); await expect(routes(page).getByTestId('ir-zero-crossing-fox')).toContainText('deletedRow 为 null');
  await foxStep(page, '行列式与单位'); await expect(routes(page).getByTestId('ir-zero-crossing-fox')).toContainText('空方阵行列式定义为 1');
  await foxStep(page, '核验这次计算'); await expect(routes(page).getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true })).toBeEnabled();
  await page.screenshot({ path: info.outputPath('current-zero-crossing-boundary.png'), fullPage: true });
  await edit(page); await drawingStudio(page).getByLabel('绘图教学案例').selectOption('ri-unknot'); await send(page); await alexander(page);
  await foxStep(page, '取一个余子式'); await expect(routes(page)).toContainText('本次删行列后是 0×0 空方阵');
  await foxStep(page, '行列式与单位'); await expect(routes(page)).toContainText('没有首行展开项');
  await expect(routes(page).getByRole('table', { name: '余子式行列式展开' })).toHaveCount(0);
  await edit(page); await drawingStudio(page).getByLabel('绘图教学案例').selectOption('hopf');
  await expect(drawingStudio(page).getByTestId('drawing-invariant-availability')).toContainText('多分支');
  await send(page); await expect(routes(page).getByTestId('ir-jones-result')).toBeVisible(); await alexander(page);
  await expect(routes(page).getByRole('alert')).toContainText('只支持单分支');
  await expect(routes(page).getByTestId('ir-alexander-result')).toHaveCount(0);
  await expect(routes(page).getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true })).toHaveCount(0);
});

test('a real 12-crossing upload renders bounded pages, all original labels and a certificate limit at 390px in both themes', async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#draw');
  await drawingStudio(page).getByLabel('导入自定义纽结文件').setInputFiles({ name: 'twelve-crossings.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(twelveCrossingDrawing())) });
  await expect(drawingStudio(page).getByTestId('drawing-validation')).toContainText('图已通过检查');
  await page.evaluate(() => performance.mark('editable-route-before-send'));
  await send(page);
  await expect(routes(page).getByTestId('ir-jones-result')).toBeVisible();
  const elapsed = await page.evaluate(() => performance.measure('editable-route-visible-result', 'editable-route-before-send').duration);
  const observationPath = info.outputPath('12-crossing-responsive-observation.json');
  writeFileSync(observationPath, JSON.stringify({ observedAt: new Date().toISOString(), measuredMilliseconds: elapsed, scope: 'Real browser elapsed time from before the mouse handoff click until both-route workspace exposes the computed Jones value; includes automation wait and rendering, not a kernel-only benchmark.', points: twelveCrossingDrawing().components[0].points.length, crossings: 12, completeStates: 4096, pageSize: 32, viewport: { width: 390, height: 844 } }, null, 2) + '\n');
  await info.attach('12-crossing route responsiveness observation', { contentType: 'application/json', path: observationPath });
  await expect(routes(page).getByTestId('ir-input-identity')).toContainText('12 交叉');
  await routes(page).getByRole('navigation', { name: 'Jones步骤' }).getByRole('button', { name: /全部平滑状态/ }).click();
  const table = routes(page).getByRole('table', { name: '当前图的全部平滑状态' });
  await expect(table.locator('tbody tr')).toHaveCount(32); await expect(table.locator('thead')).toContainText('C12');
  await routes(page).getByLabel('状态分页页码').selectOption({ value: '127' });
  await expect(routes(page).getByRole('navigation', { name: '状态分页', exact: true })).toContainText('4065–4096 / 4096');
  await table.getByRole('button', { name: 'BBBBBBBBBBBB', exact: true }).click();
  await expect(routes(page).locator('.ir-smoothing-result h3')).toContainText('BBBBBBBBBBBB');
  await expect(routes(page).locator('.katex-error')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: info.outputPath('current-12-crossing-page128-light-390.png'), fullPage: true });
  await page.getByRole('button', { name: '切换深色主题', exact: true }).click();
  await alexander(page); await foxStep(page, 'Alexander 矩阵');
  await routes(page).getByRole('button', { name: '矩阵 C12 x12', exact: true }).click();
  await expect(routes(page).getByTestId('ir-selection')).toContainText('C12 与生成弧 x12');
  const scroll = routes(page).locator('.ir-table-scroll');
  expect(await scroll.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  const originalIdentity = await routes(page).getByTestId('ir-input-identity').textContent();
  await routes(page).getByRole('button', { name: '放大图面', exact: true }).click();
  await routes(page).getByRole('button', { name: '放大图面', exact: true }).click();
  expect(await routes(page).locator('.ir-diagram-scroll').evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  await expect(routes(page).getByTestId('ir-input-identity')).toHaveText(originalIdentity!);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: info.outputPath('current-12-crossing-matrix-dark-390.png'), fullPage: true });
  await foxStep(page, '核验这次计算');
  await expect(routes(page).getByTestId('drawing-fox-certificate-limit')).toContainText('6');
  await expect(routes(page).getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true })).toBeDisabled();
  await routes(page).getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: '历史与关系', exact: true }).click();
  await expect(routes(page)).toContainText('与当前编辑输入无关');
  await expect(routes(page)).toContainText('固定12点正三叶参考图');
});

test('unknown crossings never create a current route input, and later real file reads cannot overwrite a newer import', async ({ page }) => {
  await page.addInitScript(() => {
    const actual = File.prototype.text;
    const queued: Array<(() => void) | undefined> = [];
    (window as unknown as { __fileReads: { count: () => number; release: (index: number) => void } }).__fileReads = {
      count: () => queued.length, release: index => { const resolve = queued[index]; queued[index] = undefined; resolve?.(); },
    };
    File.prototype.text = async function () { const text = await actual.call(this); await new Promise<void>(resolve => queued.push(resolve)); return text; };
  });
  await page.goto('/#draw?example=trefoil'); await send(page);
  await expect(routes(page).getByTestId('ir-jones-result')).toBeVisible(); await edit(page);
  const input = drawingStudio(page).getByLabel('导入自定义纽结文件');
  const unknown = { ...makeDrawingExample('trefoil'), choices: {} };
  await input.setInputFiles({ name: 'unknown.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(unknown)) });
  await expect.poll(() => page.evaluate(() => (window as unknown as { __fileReads: { count: () => number } }).__fileReads.count())).toBe(1);
  await expect(drawingStudio(page).getByRole('button', { name: '送入同图推导', exact: true })).toBeDisabled();
  await page.evaluate(() => (window as unknown as { __fileReads: { release: (index: number) => void } }).__fileReads.release(0));
  await expect(drawingStudio(page).getByTestId('drawing-invariant-availability')).toContainText('交叉等待确认');
  await expect(drawingStudio(page).getByRole('button', { name: '送入同图推导', exact: true })).toBeDisabled();
  await input.setInputFiles({ name: 'old-trefoil.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(makeDrawingExample('trefoil'))) });
  await expect.poll(() => page.evaluate(() => (window as unknown as { __fileReads: { count: () => number } }).__fileReads.count())).toBe(2);
  await input.setInputFiles({ name: 'new-eight.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(makeDrawingExample('figure-eight'))) });
  await expect.poll(() => page.evaluate(() => (window as unknown as { __fileReads: { count: () => number } }).__fileReads.count())).toBe(3);
  await page.evaluate(() => (window as unknown as { __fileReads: { release: (index: number) => void } }).__fileReads.release(2));
  await expect(drawingStudio(page).locator('[data-crossing]')).toHaveCount(4);
  await page.evaluate(() => (window as unknown as { __fileReads: { release: (index: number) => void } }).__fileReads.release(1));
  await expect(drawingStudio(page).locator('[data-crossing]')).toHaveCount(4);
  await send(page); await expect(routes(page).getByTestId('ir-input-identity')).toContainText('八字结');
  await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('t^{-2}-t^{-1}+1-t+t^{2}');
  await alexander(page); await foxStep(page, '逐字 Fox 微分');
  await routes(page).getByRole('group', { name: '定位原图交叉' }).getByRole('button', { name: /C4/ }).click();
  const negative = routes(page).locator('.ir-fox-prefix tbody tr').filter({ has: page.locator('[data-math-source$="^{-1}"]') }).first();
  await negative.getByRole('button').first().click();
  await expect(routes(page).getByTestId('ir-fox-prefix-explanation')).toContainText('负字母');
  await foxStep(page, '取一个余子式'); await expect(routes(page).getByRole('button', { name: '余子式 C3 x3', exact: true })).toBeVisible();
  await edit(page);
  await input.setInputFiles({ name: 'cancelled-trefoil.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(makeDrawingExample('trefoil'))) });
  await expect.poll(() => page.evaluate(() => (window as unknown as { __fileReads: { count: () => number } }).__fileReads.count())).toBe(4);
  await drawingStudio(page).getByRole('button', { name: '取消绘图文件导入', exact: true }).click();
  await page.evaluate(() => (window as unknown as { __fileReads: { release: (index: number) => void } }).__fileReads.release(3));
  await expect(drawingStudio(page).locator('[data-crossing]')).toHaveCount(4);
  await send(page); await expect(routes(page).getByTestId('ir-input-identity')).toContainText('八字结');
});

test('cancellation and a new equal-geometry intent cannot receive a held old real Worker result', async ({ page }) => {
  await page.addInitScript(() => {
    const Native = Worker, queued: Array<(() => void) | undefined> = [], keys: string[] = [];
    (window as unknown as { __routeWorkers: { keys: string[]; release: (index: number) => void } }).__routeWorkers = {
      keys, release: index => { const callback = queued[index]; queued[index] = undefined; callback?.(); },
    };
    window.Worker = class extends Native {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options); if (!String(url).includes('drawing.worker')) return;
        let callback: ((this: Worker, event: MessageEvent) => unknown) | null = null;
        Object.defineProperty(this, 'onmessage', { configurable: true, get: () => callback, set: value => { callback = value; } });
        this.addEventListener('message', event => { keys.push(event.data.requestKey); const saved = callback; queued.push(() => saved?.call(this, event)); });
      }
    };
  });
  const count = () => page.evaluate(() => (window as unknown as { __routeWorkers: { keys: string[] } }).__routeWorkers.keys.length);
  const release = (index: number) => page.evaluate(index => (window as unknown as { __routeWorkers: { release: (index: number) => void } }).__routeWorkers.release(index), index);
  await page.goto('/#draw?example=trefoil'); await send(page); await expect.poll(count).toBe(1);
  await routes(page).getByRole('button', { name: '取消计算', exact: true }).click(); await release(0);
  await expect(routes(page)).toContainText('计算已取消'); await expect(routes(page).getByTestId('ir-jones-result')).toHaveCount(0);
  await routes(page).getByRole('button', { name: '重新计算', exact: true }).click(); await expect.poll(count).toBe(2);
  await edit(page); await send(page); await expect.poll(count).toBe(3);
  await expect(routes(page).getByTestId('ir-input-identity')).toContainText('发送 #2');
  await release(1); await expect(routes(page).getByTestId('ir-jones-result')).toHaveCount(0);
  await release(2); await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  const keys = await page.evaluate(() => (window as unknown as { __routeWorkers: { keys: string[] } }).__routeWorkers.keys);
  expect(new Set(keys).size).toBe(1);
  // The retained drawing workspace also must not reuse nonce 1 after cancel →
  // same-key reload. These are still actual Worker values held by timing only.
  await edit(page);
  await drawingStudio(page).getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect.poll(count).toBe(4); await release(3);
  await expect(drawingStudio(page).getByTestId('drawing-jones')).toBeVisible();
  await drawingStudio(page).getByLabel('绘图教学案例').selectOption('trefoil');
  await drawingStudio(page).getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect.poll(count).toBe(5);
  await expect(drawingStudio(page).getByTestId('drawing-jones')).toHaveCount(0);
  await expect(drawingStudio(page).getByText('正在 Worker 中进行精确整数运算…', { exact: true })).toBeVisible();
  await release(4); await expect(drawingStudio(page).getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
});
