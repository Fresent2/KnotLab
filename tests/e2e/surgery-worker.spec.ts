import { expect, test, type Page } from '@playwright/test';
import type { SurgeryWorkerReply } from '../../apps/web/src/surgery.worker';

interface Receipt { key: string; kind: 'slope' | 'matrix' | 'error'; exactBigInts: boolean }
interface WorkerObservation { created: number; terminated: number; receipts: Receipt[]; delivered: number[] }
type BrowserHarness = { observation: WorkerObservation; flush: (index: number) => void };

/** Only delay delivery of real surgery Worker messages; no mathematical result is replaced. */
async function holdSurgeryMessages(page: Page) {
  await page.addInitScript(() => {
    const observation: WorkerObservation = { created: 0, terminated: 0, receipts: [], delivered: [] };
    const queued: Array<(() => void) | undefined> = [];
    const harness: BrowserHarness = { observation, flush: index => {
      const deliver = queued[index];
      if (!deliver) throw new Error(`No queued surgery reply ${index}`);
      queued[index] = undefined;
      observation.delivered.push(index);
      deliver();
    } };
    (window as unknown as { __surgeryWorker: BrowserHarness }).__surgeryWorker = harness;
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      private observed: boolean;
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        this.observed = String(url).includes('surgery.worker');
        if (!this.observed) return;
        observation.created++;
        let callback: ((this: Worker, event: MessageEvent) => unknown) | null = null;
        Object.defineProperty(this, 'onmessage', { configurable: true, get: () => callback,
          set: (next: typeof callback) => { callback = next; } });
        this.addEventListener('message', (event: MessageEvent<SurgeryWorkerReply>) => {
          const data = event.data;
          observation.receipts.push({ key: data.requestKey,
            kind: 'result' in data ? data.result.kind : 'error',
            exactBigInts: 'result' in data && (data.result.kind === 'slope'
              ? typeof data.result.slope.p === 'bigint' && typeof data.result.slope.gcd === 'bigint'
              : data.result.smith.diagonal.every(row => row.every(entry => typeof entry === 'bigint'))),
          });
          const captured = callback;
          queued.push(() => captured?.call(this, event));
        });
      }
      terminate() { if (this.observed) observation.terminated++; super.terminate(); }
    };
  });
}

const observation = (page: Page) => page.evaluate(() => (window as unknown as { __surgeryWorker: BrowserHarness }).__surgeryWorker.observation);
const flush = (page: Page, index: number) => page.evaluate(index => (window as unknown as { __surgeryWorker: BrowserHarness }).__surgeryWorker.flush(index), index);
async function receiptFor(page: Page, key: string) {
  await expect.poll(async () => (await observation(page)).receipts.findIndex(receipt => receipt.key === key)).toBeGreaterThanOrEqual(0);
  return (await observation(page)).receipts.findIndex(receipt => receipt.key === key);
}

test('slope Worker replies remain exact, cancel obsolete work and cannot restore a stale result after an input change', async ({ page }) => {
  await holdSurgeryMessages(page);
  await page.goto('/#surgery/dehn?p=5&q=2');
  const lab = page.getByRole('region', { name: 'Dehn 斜率实验', exact: true });
  const old = await receiptFor(page, 'slope:5,2');
  const before = await observation(page);
  await expect(lab.getByRole('status')).toContainText('计算');
  await expect(lab.getByTestId('dehn-homology')).toHaveCount(0);

  await lab.getByLabel('经线系数 p', { exact: true }).fill('7');
  const current = await receiptFor(page, 'slope:7,2');
  expect((await observation(page)).terminated).toBeGreaterThan(before.terminated);
  await flush(page, current);
  const result = lab.getByTestId('dehn-homology').locator('annotation').last();
  await expect(result).toHaveText('H_1(M_{p/q}(K);\\mathbb Z)\\cong \\mathbb Z/7\\mathbb Z');
  await flush(page, old);
  await expect(result).toHaveText('H_1(M_{p/q}(K);\\mathbb Z)\\cong \\mathbb Z/7\\mathbb Z');

  const idle = await observation(page);
  await lab.getByLabel('纬线系数 q', { exact: true }).fill('3');
  const reused = await receiptFor(page, 'slope:7,3');
  expect((await observation(page)).created).toBe(idle.created);
  await flush(page, reused);
  await expect(result).toHaveText('H_1(M_{p/q}(K);\\mathbb Z)\\cong \\mathbb Z/7\\mathbb Z');

  await lab.getByLabel('经线系数 p', { exact: true }).fill('11');
  const becomingInvalid = await receiptFor(page, 'slope:11,3');
  const computing = await observation(page);
  await lab.getByLabel('经线系数 p', { exact: true }).fill('1.5');
  await expect(lab.getByRole('alert')).toBeVisible();
  expect((await observation(page)).terminated).toBeGreaterThan(computing.terminated);
  await flush(page, becomingInvalid);
  await expect(lab.getByTestId('dehn-homology')).toHaveCount(0);
  await expect(lab.getByRole('alert')).toContainText('十进制整数');
  expect((await observation(page)).receipts.every(receipt => receipt.exactBigInts)).toBe(true);
});

test('Smith Worker transports BigInt matrices and a late Hopf reply cannot replace a newer singular computation', async ({ page }) => {
  await holdSurgeryMessages(page);
  await page.goto('/#surgery/surgery-matrix?preset=hopf&f=2,2');
  const lab = page.getByRole('region', { name: '手术矩阵实验', exact: true });
  const old = await receiptFor(page, 'matrix:2:2:2,1;2:1,2');
  await expect(lab.getByRole('status')).toContainText('计算');
  await expect(lab.getByTestId('surgery-matrix-result')).toHaveCount(0);
  await lab.getByRole('button', { name: '奇异 (1,1)', exact: true }).click();
  const current = await receiptFor(page, 'matrix:2:2:1,1;2:1,1');
  await flush(page, current);
  const result = lab.getByTestId('surgery-matrix-result');
  await expect(result.locator('annotation').nth(1)).toHaveText('H_1(M_L;\\mathbb Z)\\cong \\mathbb Z');
  await expect(result).toContainText('秩 1 · 自由秩 1');
  await flush(page, old);
  await expect(result.locator('annotation').nth(1)).toHaveText('H_1(M_L;\\mathbb Z)\\cong \\mathbb Z');
  const actual = await observation(page);
  expect(actual.receipts.every(receipt => receipt.kind === 'matrix' && receipt.exactBigInts)).toBe(true);
  expect(actual.terminated).toBeGreaterThan(0);
});

test('a surgery Worker startup failure is reported without retaining a mathematical result', async ({ page }) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      constructor(url: string | URL, options?: WorkerOptions) {
        if (String(url).includes('surgery.worker')) throw new Error('Intentional Worker startup failure for error-state verification');
        super(url, options);
      }
    };
  });
  await page.goto('/#surgery/dehn?p=5&q=2');
  const lab = page.getByRole('region', { name: 'Dehn 斜率实验', exact: true });
  await expect(lab.getByRole('alert')).toHaveText('无法启动手术计算线程。');
  await expect(lab.getByTestId('dehn-homology')).toHaveCount(0);
  await expect(lab.locator('.slope-square')).toHaveCount(0);
});
