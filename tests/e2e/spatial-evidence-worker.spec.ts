import { expect, test, type Page } from '@playwright/test';
import type { SpatialEvidenceReply } from '../../apps/web/src/spatial-evidence.worker';
import { closeSpatialPanel, savedSpatial, spatialStudio } from './spatial-support';
import fs from 'node:fs/promises';

interface Observation { created: number; terminated: number; receipts: { key: string; requestId: number; kind: string; status?: string }[] }
interface Harness { observation: Observation; flush: (index: number) => void }
/** Only holds actual Worker replies. It never fabricates a geometric decision. */
async function holdEvidenceReplies(page: Page) {
  await page.addInitScript(() => {
    const observation: Observation = { created: 0, terminated: 0, receipts: [] }, queued: (() => void)[] = [];
    (window as unknown as { __evidenceWorker: Harness }).__evidenceWorker = { observation, flush: index => {
      if (!queued[index]) throw new Error('Missing real evidence reply'); queued[index]();
    } };
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      private observed: boolean;
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options); this.observed = String(url).includes('spatial-evidence.worker');
        if (!this.observed) return; observation.created++;
        let callback: ((this: Worker, event: MessageEvent) => unknown) | null = null;
        Object.defineProperty(this, 'onmessage', { configurable: true, get: () => callback, set: next => { callback = next; } });
        this.addEventListener('message', (event: MessageEvent<SpatialEvidenceReply>) => {
          const data = event.data, output = 'output' in data ? data.output : undefined;
          observation.receipts.push({ key: data.bindingKey, requestId: data.requestId, kind: output?.kind ?? 'error', status: output?.value.status });
          const captured = callback; queued.push(() => captured?.call(this, event));
        });
      }
      terminate() { if (this.observed) observation.terminated++; super.terminate(); }
    };
  });
}
const observation = (page: Page) => page.evaluate(() => (window as unknown as { __evidenceWorker: Harness }).__evidenceWorker.observation);
const flush = (page: Page, index: number) => page.evaluate(index => (window as unknown as { __evidenceWorker: Harness }).__evidenceWorker.flush(index), index);
const waitReceipts = (page: Page, count: number) => expect.poll(async () => (await observation(page)).receipts.length).toBe(count);
async function start(page: Page) {
  await page.goto('/#spatial'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '验证局部变形', exact: true }).click();
  await studio.getByLabel('局部变形实验', { exact: true }).selectOption('safe');
  // The actual autosave is debounced by 180ms. Observe the loaded fixture before
  // taking the persistence baseline, especially when this test installs a clock.
  await expect.poll(async () => (await savedSpatial(page)).components[0].points.length).toBe(5);
  await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  await waitReceipts(page, 1); return studio;
}

test('a newer target on the same geometry cannot receive the old target’s actual certification', async ({ page }) => {
  await holdEvidenceReplies(page); const studio = await start(page); await closeSpatialPanel(studio);
  await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill('.4');
  await studio.getByRole('button', { name: '应用坐标', exact: true }).click(); await waitReceipts(page, 2);
  const receipt = (await observation(page)).receipts;
  expect(receipt[0].key).toBe(receipt[1].key); expect(receipt[0].requestId).not.toBe(receipt[1].requestId);
  expect(receipt.every(item => item.status === 'certified')).toBe(true);
  await flush(page, 0); await expect(studio.getByTestId('motion-decision')).toHaveCount(0);
  await flush(page, 1); await expect(studio.getByTestId('motion-decision')).toContainText('(0, 2, 0.4)');
  await studio.getByRole('button', { name: '确认应用已认证的移动', exact: true }).click();
  await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(.4);
});

test('switching fixtures with identical xyz cancels the previous intent and rejects its delayed result', async ({ page }) => {
  await holdEvidenceReplies(page); const studio = await start(page); await closeSpatialPanel(studio);
  await studio.getByLabel('局部变形实验', { exact: true }).selectOption('uncertain');
  await flush(page, 0); await studio.getByRole('button', { name: '查看运动见证', exact: true }).click();
  await expect(studio.getByTestId('motion-decision')).toHaveCount(0);
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '检查示例目标', exact: true }).click(); await waitReceipts(page, 2);
  await flush(page, 1); await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'uncertain');
  const receipt = (await observation(page)).receipts; expect(receipt[0].key).toBe(receipt[1].key);
});

test('cancellation, timeout and delayed actual replies leave the original model unchanged', async ({ page }) => {
  await holdEvidenceReplies(page); await page.clock.install(); const studio = await start(page);
  const before = (await savedSpatial(page)).components;
  await studio.getByRole('button', { name: '取消证据检查', exact: true }).click(); await flush(page, 0);
  await expect(studio.getByTestId('motion-decision')).toHaveCount(0); await expect(studio).toContainText('检查已取消');
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '检查示例目标', exact: true }).click(); await waitReceipts(page, 2);
  await page.clock.fastForward(30_100); await expect(studio.getByRole('alert')).toContainText('30 秒时限'); await flush(page, 1);
  await expect(studio.getByTestId('motion-decision')).toHaveCount(0); expect((await savedSpatial(page)).components).toEqual(before);
  expect((await observation(page)).terminated).toBeGreaterThanOrEqual(2);
});

test('a changed projection rejects a delayed complete scan and accepts only its own new result', async ({ page }) => {
  await holdEvidenceReplies(page); await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click(); await waitReceipts(page, 1);
  await closeSpatialPanel(studio); await studio.getByLabel('投影方位角', { exact: true }).fill('18');
  await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click(); await waitReceipts(page, 2);
  await flush(page, 0); await expect(studio.getByTestId('projection-evidence-decision')).toHaveCount(0);
  await flush(page, 1); await expect(studio.getByTestId('projection-evidence-decision')).toHaveAttribute('data-current', 'true');
  const receipt = (await observation(page)).receipts; expect(receipt[0].key).not.toBe(receipt[1].key); expect(receipt.every(item => item.status === 'verified')).toBe(true);
});

test('startup failure reports the unavailable checker without displaying a certificate', async ({ page }) => {
  await page.addInitScript(() => { const NativeWorker = window.Worker; window.Worker = class extends NativeWorker {
    constructor(url: string | URL, options?: WorkerOptions) {
      if (String(url).includes('spatial-evidence.worker')) throw new Error('Deliberate startup failure for lifecycle test'); super(url, options);
    }
  }; });
  await page.goto('/#spatial'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '验证局部变形', exact: true }).click(); await studio.getByLabel('局部变形实验', { exact: true }).selectOption('safe');
  await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  await expect(studio.getByRole('alert')).toHaveText('无法启动证据检查线程。'); await expect(studio.getByTestId('motion-decision')).toHaveCount(0);
});

test('a delayed real File.text read cannot restart an obsolete import after a same-geometry fixture change', async ({ page }) => {
  await page.addInitScript(() => {
    const state = { ready: false, workers: 0, release: () => {} };
    (window as unknown as { __heldEvidenceFile: typeof state }).__heldEvidenceFile = state;
    const nativeText = File.prototype.text;
    File.prototype.text = async function () {
      const actual = await nativeText.call(this);
      if (this.name !== 'held-motion.json') return actual;
      return new Promise<string>(resolve => { state.ready = true; state.release = () => resolve(actual); });
    };
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      constructor(url: string | URL, options?: WorkerOptions) { super(url, options); if (String(url).includes('spatial-evidence.worker')) state.workers++; }
    };
  });
  await page.goto('/#spatial'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '验证局部变形', exact: true }).click(); await studio.getByLabel('局部变形实验', { exact: true }).selectOption('safe');
  const body = await fs.readFile('data/spatial/iteration-07/motion-safe.json');
  await studio.getByLabel('导入运动见证文件', { exact: true }).setInputFiles({ name: 'held-motion.json', mimeType: 'application/json', buffer: body });
  await expect.poll(() => page.evaluate(() => (window as unknown as { __heldEvidenceFile: { ready: boolean } }).__heldEvidenceFile.ready)).toBe(true);
  await closeSpatialPanel(studio); await studio.getByLabel('局部变形实验', { exact: true }).selectOption('uncertain');
  await page.evaluate(async () => {
    (window as unknown as { __heldEvidenceFile: { release: () => void } }).__heldEvidenceFile.release();
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  expect(await page.evaluate(() => (window as unknown as { __heldEvidenceFile: { workers: number } }).__heldEvidenceFile.workers)).toBe(0);
  await studio.getByRole('button', { name: '查看运动见证', exact: true }).click(); await expect(studio.getByTestId('motion-decision')).toHaveCount(0);
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'uncertain');
});
