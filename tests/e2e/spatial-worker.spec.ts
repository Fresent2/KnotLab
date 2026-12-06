import { expect, test, type Page } from '@playwright/test';
import type { SpatialWorkerReply } from '../../apps/web/src/spatial.worker';
import { closeSpatialPanel, spatialStudio } from './spatial-support';

interface Receipt { key: string; requestId: number; exactStrings: boolean; kind: 'result' | 'error' }
interface Observation { created: number; terminated: number; receipts: Receipt[] }
interface Harness { observation: Observation; flush: (index: number) => void }

/** Delay delivery of actual computed replies. No mathematical result is mocked. */
async function holdSpatialReplies(page: Page) {
  await page.addInitScript(() => {
    const observation: Observation = { created: 0, terminated: 0, receipts: [] };
    const queued: Array<(() => void) | undefined> = [];
    (window as unknown as { __spatialWorker: Harness }).__spatialWorker = { observation, flush: index => {
      const deliver = queued[index]; if (!deliver) throw new Error(`Missing real spatial reply ${index}`);
      queued[index] = undefined; deliver();
    } };
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      private observed: boolean;
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options); this.observed = String(url).includes('spatial.worker');
        if (!this.observed) return;
        observation.created++;
        let callback: ((this: Worker, event: MessageEvent) => unknown) | null = null;
        Object.defineProperty(this, 'onmessage', { configurable: true, get: () => callback, set: next => { callback = next; } });
        this.addEventListener('message', (event: MessageEvent<SpatialWorkerReply>) => {
          const data = event.data, result = 'result' in data ? data.result : undefined;
          const terms = result ? [...result.bracket.jones, ...result.bracket.bracket, ...(result.alexander?.normalized ?? [])] : [];
          observation.receipts.push({ key: data.requestKey, requestId: data.requestId,
            exactStrings: Boolean(result && terms.length && terms.every(([exponent, coefficient]) => Number.isSafeInteger(exponent) && typeof coefficient === 'string' && /^-?\d+$/.test(coefficient))),
            kind: result ? 'result' : 'error' });
          const captured = callback; queued.push(() => captured?.call(this, event));
        });
      }
      terminate() { if (this.observed) observation.terminated++; super.terminate(); }
    };
  });
}
const observation = (page: Page) => page.evaluate(() => (window as unknown as { __spatialWorker: Harness }).__spatialWorker.observation);
const flush = (page: Page, index: number) => page.evaluate(index => (window as unknown as { __spatialWorker: Harness }).__spatialWorker.flush(index), index);
const waitReceipts = async (page: Page, count: number) => expect.poll(async () => (await observation(page)).receipts.length).toBe(count);

test('a depth-only xyz edit isolates a late real Worker result from the current spatial input', async ({ page }) => {
  await holdSpatialReplies(page); await page.goto('/#spatial?example=trefoil');
  const studio = spatialStudio(page), calculate = studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true });
  await calculate.click(); await waitReceipts(page, 1); await closeSpatialPanel(studio);
  await studio.locator('.spatial-coordinate-editor>summary').click();
  await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
  const z = Number(await studio.getByLabel('控制点 Z 坐标', { exact: true }).inputValue()) + .05;
  await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill(String(z));
  await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  await expect(calculate).toBeEnabled(); await calculate.click(); await waitReceipts(page, 2);
  const actual = await observation(page); expect(actual.receipts[0].key).not.toBe(actual.receipts[1].key);
  await flush(page, 0); await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
  await flush(page, 1); await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  expect(actual.receipts.every(receipt => receipt.exactStrings && receipt.kind === 'result')).toBe(true);
  expect((await observation(page)).terminated).toBeGreaterThanOrEqual(2);
});

test('cancels a real spatial computation and requires an explicit fresh calculation', async ({ page }) => {
  await holdSpatialReplies(page); await page.goto('/#spatial?example=figure-eight');
  const studio = spatialStudio(page), calculate = studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true });
  await calculate.click(); await waitReceipts(page, 1);
  await studio.getByRole('button', { name: '取消计算', exact: true }).click(); await flush(page, 0);
  await expect(studio).toContainText('计算已取消'); await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
  await calculate.click(); await waitReceipts(page, 2); await flush(page, 1);
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t^{-2}-t^{-1}+1-t+t^{2}');
  expect((await observation(page)).receipts.every(receipt => receipt.exactStrings)).toBe(true);
});

test('a timed-out real reply cannot restore a spatial result after the 30 second limit', async ({ page }) => {
  await holdSpatialReplies(page); await page.clock.install(); await page.goto('/#spatial?example=trefoil');
  const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click(); await waitReceipts(page, 1);
  await page.clock.fastForward(30_100);
  await expect(studio.getByRole('alert')).toContainText('30 秒时限'); await flush(page, 0);
  await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
  expect((await observation(page)).terminated).toBeGreaterThanOrEqual(1);
});

test('reports a blocked spatial Worker without displaying invented results', async ({ page }) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      constructor(url: string | URL, options?: WorkerOptions) {
        if (String(url).includes('spatial.worker')) throw new Error('Intentional startup failure');
        super(url, options);
      }
    };
  });
  await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByRole('alert')).toHaveText('无法启动空间计算线程。');
  await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
});
