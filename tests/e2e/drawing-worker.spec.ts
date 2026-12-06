import { expect, test, type Page } from '@playwright/test';
import type { DrawingWorkerReply } from '../../apps/web/src/drawing.worker';
import { drawingAnnotation, drawingPanel, drawingStudio } from './drawing-support';

interface Receipt { key: string; requestId: number; exactStrings: boolean; kind: 'result' | 'error' }
interface Observation { created: number; terminated: number; receipts: Receipt[]; delivered: number[] }
interface Harness { observation: Observation; flush: (index: number) => void }

/** Hold actual Worker replies; no mathematical value is invented or replaced. */
async function holdDrawingReplies(page: Page) {
  await page.addInitScript(() => {
    const observation: Observation = { created: 0, terminated: 0, receipts: [], delivered: [] };
    const queued: Array<(() => void) | undefined> = [];
    (window as unknown as { __drawingWorker: Harness }).__drawingWorker = { observation, flush: index => {
      const deliver = queued[index];
      if (!deliver) throw new Error(`No queued real drawing reply ${index}`);
      queued[index] = undefined;
      observation.delivered.push(index);
      deliver();
    } };
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      private observed: boolean;
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        this.observed = String(url).includes('drawing.worker');
        if (!this.observed) return;
        observation.created++;
        let callback: ((this: Worker, event: MessageEvent) => unknown) | null = null;
        Object.defineProperty(this, 'onmessage', { configurable: true, get: () => callback, set: next => { callback = next; } });
        this.addEventListener('message', (event: MessageEvent<DrawingWorkerReply>) => {
          const data = event.data;
          const result = 'result' in data ? data.result : undefined;
          const terms = result ? [...result.bracket.jones, ...result.bracket.bracket, ...(result.alexander?.normalized ?? [])] : [];
          observation.receipts.push({ key: data.requestKey, requestId: data.requestId,
            exactStrings: Boolean(result && terms.length && terms.every(([exponent, coefficient]) => Number.isSafeInteger(exponent) && typeof coefficient === 'string' && /^-?\d+$/.test(coefficient))),
            kind: result ? 'result' : 'error' });
          const captured = callback;
          queued.push(() => captured?.call(this, event));
        });
      }
      terminate() { if (this.observed) observation.terminated++; super.terminate(); }
    };
  });
}
const observation = (page: Page) => page.evaluate(() => (window as unknown as { __drawingWorker: Harness }).__drawingWorker.observation);
const flush = (page: Page, index: number) => page.evaluate(index => (window as unknown as { __drawingWorker: Harness }).__drawingWorker.flush(index), index);
const waitReceipts = async (page: Page, count: number) => expect.poll(async () => (await observation(page)).receipts.length).toBe(count);

test('binds real Worker results to the current crossing choices and ignores a late older trefoil reply', async ({ page }) => {
  await holdDrawingReplies(page);
  await page.goto('/#draw?example=trefoil');
  const studio = drawingStudio(page), calculate = studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true });
  await calculate.click();
  await waitReceipts(page, 1);
  await expect(studio.getByText('正在 Worker 中进行精确整数运算…')).toBeVisible();
  await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
  await studio.getByRole('button', { name: '镜像', exact: true }).click();
  await expect(calculate).toBeEnabled();
  await calculate.click();
  await waitReceipts(page, 2);
  const pending = await observation(page);
  expect(pending.receipts[0].key).not.toBe(pending.receipts[1].key);
  expect(pending.terminated).toBeGreaterThan(0);
  await flush(page, 1);
  await expect(drawingAnnotation(page, 'jones')).toHaveText('-t^{-4}+t^{-3}+t^{-1}');
  await flush(page, 0);
  await expect(drawingAnnotation(page, 'jones')).toHaveText('-t^{-4}+t^{-3}+t^{-1}');
  await drawingPanel(page, 'Alexander');
  await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
  await calculate.click();
  await waitReceipts(page, 3);
  await studio.getByRole('button', { name: '清空绘图', exact: true }).click();
  await flush(page, 2);
  await expect(studio.getByTestId('drawing-alexander')).toHaveCount(0);
  await expect(calculate).toBeDisabled();
  expect((await observation(page)).receipts.every(receipt => receipt.exactStrings && receipt.kind === 'result')).toBe(true);
});

test('cancels a held real calculation and only accepts a later explicit recomputation', async ({ page }) => {
  await holdDrawingReplies(page);
  await page.goto('/#draw?example=figure-eight');
  const studio = drawingStudio(page), calculate = studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true });
  await calculate.click();
  await waitReceipts(page, 1);
  await studio.getByRole('button', { name: '取消计算', exact: true }).click();
  await flush(page, 0);
  await expect(studio).toContainText('计算已取消');
  await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
  await calculate.click();
  await waitReceipts(page, 2);
  await flush(page, 1);
  await expect(drawingAnnotation(page, 'jones')).toHaveText('t^{-2}-t^{-1}+1-t+t^{2}');
  await drawingPanel(page, 'Alexander');
  await expect(drawingAnnotation(page, 'alexander')).toHaveText('-t^{-1}+3-t');
  const actual = await observation(page);
  expect(actual.created).toBe(2);
  expect(actual.terminated).toBeGreaterThanOrEqual(2);
  expect(actual.receipts.every(receipt => receipt.exactStrings)).toBe(true);
});

test('reports Worker startup failure without fabricating either polynomial', async ({ page }) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      constructor(url: string | URL, options?: WorkerOptions) {
        if (String(url).includes('drawing.worker')) throw new Error('Intentional drawing Worker startup failure');
        super(url, options);
      }
    };
  });
  await page.goto('/#draw?example=trefoil');
  const studio = drawingStudio(page);
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByRole('alert')).toHaveText('无法启动绘图计算 Worker。');
  await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
  await drawingPanel(page, 'Alexander');
  await expect(studio.getByTestId('drawing-alexander')).toHaveCount(0);
});
