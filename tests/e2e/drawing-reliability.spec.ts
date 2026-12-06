import { expect, test, type Page } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { makeDrawingExample } from '../../packages/geometry-engine/drawing-examples';
import { analyzeDrawing, drawingFile, type KnotDrawing } from '../../packages/geometry-engine/drawing';
import { projectionCrossingRadii } from '../../packages/geometry-engine/crossing-neighborhood';
import { twelveCrossingDrawing, TWELVE_CROSSING_BRAID } from '../fixtures/twelve-crossing-drawing';
import { alexanderOfBraid } from '../../packages/polynomial-engine/alexander';
import { braidBracketByMatching } from '../../packages/polynomial-engine/tangle-bracket';
import { Laurent } from '../../packages/math-core/laurent';
import { drawByMouse, drawingAnnotation, drawingPanel, drawingStudio } from './drawing-support';

async function importDrawing(page: Page, drawing: KnotDrawing) {
  const chooser = page.waitForEvent('filechooser');
  await drawingStudio(page).getByRole('button', { name: '导入自定义纽结', exact: true }).click();
  await (await chooser).setFiles({ name: 'custom-knot.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(drawingFile(drawing))) });
  await expect(drawingStudio(page)).toContainText('导入完成');
}

test('reverses a real mouse-drawn open polyline without changing its undirected geometric edges', async ({ page }) => {
  await page.goto('/#draw');
  await drawByMouse(page, [{ x: -2, y: -1 }, { x: 2, y: 1 }, { x: -2, y: 1 }, { x: 2, y: -1 }], false);
  const studio = drawingStudio(page);
  const coordinates = () => studio.getByTestId('drawing-control').evaluateAll(elements => elements.map(element =>
    [Number(element.getAttribute('cx')), Number(element.getAttribute('cy'))]));
  const before = await coordinates();
  await studio.getByRole('button', { name: '反转方向', exact: true }).click();
  expect(await coordinates()).toEqual([...before].reverse());
  await expect(studio.getByTestId('drawing-validation')).toContainText('尚未闭合');
  await expect(studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true })).toBeDisabled();
  await studio.getByRole('button', { name: '反转方向', exact: true }).click();
  expect(await coordinates()).toEqual(before);
});

test('keeps tiny crossing glyphs inside their geometric neighborhoods and explains the display-resolution limit', async ({ page }, testInfo) => {
  const source = makeDrawingExample('trefoil');
  const drawing = { ...source, components: source.components.map(c => ({ ...c,
    points: c.points.map(p => ({ ...p, x: p.x * .05, y: p.y * .05 })) })) };
  const radii = projectionCrossingRadii(analyzeDrawing(drawing).projection!);
  await page.goto('/#draw');
  await importDrawing(page, drawing);
  const studio = drawingStudio(page);
  await expect(studio.getByTestId('drawing-resolution-warning')).toBeVisible();
  const extents = await studio.getByTestId('drawing-crossing-gap').evaluateAll(elements => elements.map(element => {
    const path = element as SVGPathElement;
    return Math.hypot(path.getTotalLength() / 2, Number(path.getAttribute('stroke-width')) / 2);
  }));
  expect(extents).toHaveLength(3);
  extents.forEach((extent, i) => expect(extent).toBeLessThanOrEqual(radii[i] + 1e-7));
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(drawingAnnotation(page, 'jones')).toHaveText('t+t^{3}-t^{4}');
  await drawingPanel(page, 'Alexander');
  await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
  await studio.getByRole('button', { name: '适合画布', exact: true }).click();
  for (let i = 0; i < 4; i++) await studio.getByRole('button', { name: '放大绘图', exact: true }).click();
  await expect(studio.getByTestId('drawing-resolution-warning')).toHaveCount(0);
  await expect.poll(async () => (await studio.getByTestId('drawing-control').first().boundingBox())?.width ?? Infinity)
    .toBeLessThanOrEqual(12);
  const strokePixels = await studio.getByTestId('drawing-curve').evaluate(element => {
    const path = element as SVGPathElement, matrix = path.getScreenCTM()!;
    return Number(path.getAttribute('stroke-width')) * Math.hypot(matrix.a, matrix.b);
  });
  expect(strokePixels).toBeLessThanOrEqual(3.01);
  await page.screenshot({ path: testInfo.outputPath('small-drawing-local-glyphs.png'), fullPage: true });
});

interface WorkerTiming { milliseconds: number; states: number; minor: number; resultBytes: number }

test('computes a twelve-crossing drawing in the real Worker and opens the paged state/Fox ledgers', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      private started = 0;
      private observed: boolean;
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        this.observed = String(url).includes('drawing.worker');
        if (this.observed) this.addEventListener('message', event => {
          const result = event.data?.result;
          if (!result) return;
          (window as unknown as { __drawingTiming: WorkerTiming }).__drawingTiming = {
            milliseconds: performance.now() - this.started, states: result.bracket.states.length,
            minor: result.alexander?.minor.length ?? 0, resultBytes: new TextEncoder().encode(JSON.stringify(result)).length,
          };
        });
      }
      postMessage(message: unknown, options?: Transferable[] | StructuredSerializeOptions) {
        if (this.observed) this.started = performance.now();
        if (Array.isArray(options)) super.postMessage(message, options);
        else super.postMessage(message, options);
      }
    };
  });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const drawing = twelveCrossingDrawing();
  const expectedAlexander = Laurent.fromJSON(alexanderOfBraid(TWELVE_CROSSING_BRAID).normalized!).toLatex('t');
  const expectedJones = Laurent.fromJSON(braidBracketByMatching(TWELVE_CROSSING_BRAID))
    .shift(-36).toLatex('t', -1, 4);
  await page.goto('/#draw');
  await importDrawing(page, drawing);
  const studio = drawingStudio(page);
  await expect(studio.getByTestId('drawing-control')).toHaveCount(376);
  await expect(studio.getByTestId('drawing-validation')).toContainText('图已通过检查');
  const start = await page.evaluate(() => performance.now());
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(drawingAnnotation(page, 'jones')).toHaveText(expectedJones);
  const jonesVisible = await page.evaluate(() => performance.now());
  await expect(studio.getByLabel('完整平滑状态编号')).toHaveAttribute('max', '4096');
  const ledger = studio.getByRole('article', { name: 'Jones 计算账本', exact: true });
  const details = ledger.locator('details').filter({ has: page.locator('summary').filter({ hasText: '逐态贡献和部分和' }) });
  const stateStart = await page.evaluate(() => performance.now());
  await details.locator('summary').click();
  await expect(details.locator('tbody tr')).toHaveCount(32);
  await details.getByRole('button', { name: '下一页', exact: true }).click();
  await expect(details).toContainText('第 2 / 128 页');
  const statePagesReady = await page.evaluate(() => performance.now());
  await studio.getByLabel('完整平滑状态编号').fill('4096');
  await details.getByRole('button', { name: '定位当前状态', exact: true }).click();
  await expect(details).toContainText('第 128 / 128 页');
  await expect(details.locator('tbody tr.selected')).toContainText('BBBBBBBBBBBB');
  const circleCount = Number(await studio.getByTestId('drawing-state-circles').textContent());
  await expect(studio.getByTestId('smoothed-loop')).toHaveCount(circleCount);
  await ledger.locator('.drawing-term-controls button').first().click();
  await expect(ledger.getByTestId('drawing-term-trace')).toBeVisible();
  expect(await ledger.getByTestId('drawing-term-trace').locator(':scope > button').count()).toBeLessThanOrEqual(32);
  const foxStart = await page.evaluate(() => performance.now());
  await drawingPanel(page, 'Alexander');
  await expect(drawingAnnotation(page, 'alexander')).toHaveText(expectedAlexander);
  await expect(studio.getByRole('table', { name: 'Alexander 矩阵', exact: true }).locator('tbody tr')).toHaveCount(12);
  await expect(studio.getByRole('table', { name: 'Alexander 余子式', exact: true }).locator('tbody tr')).toHaveCount(11);
  await expect(studio).toContainText('2048 个子集');
  await studio.getByText('按第一行展开的每个带符号项', { exact: true }).click();
  const foxReady = await page.evaluate(() => performance.now());
  const worker = await page.evaluate(() => (window as unknown as { __drawingTiming: WorkerTiming }).__drawingTiming);
  expect(worker.states).toBe(4096); expect(worker.minor).toBe(11);
  const report = { scope: 'One real Chromium run; Worker startup/serialization included. UI timings include automation waits, not a device-independent guarantee.',
    browser: await page.evaluate(() => navigator.userAgent), input: { crossings: 12, points: 376, components: 1, braid: TWELVE_CROSSING_BRAID },
    worker, clickToJonesVisibleMilliseconds: jonesVisible - start,
    openAndTurnStatePageMilliseconds: statePagesReady - stateStart, openFoxAndDeterminantLedgerMilliseconds: foxReady - foxStart,
    statePageRows: 32, statePages: 128, independentBurauAndMatchingAgree: true };
  await writeFile(testInfo.outputPath('twelve-crossing-browser.json'), JSON.stringify(report, null, 2) + '\n');
  await studio.locator('.drawing-panel-body').evaluate(element => { element.scrollTop = 0; });
  await page.screenshot({ path: testInfo.outputPath('twelve-crossing-fox-ledger.png'), fullPage: true });
  expect(errors).toEqual([]);
});
