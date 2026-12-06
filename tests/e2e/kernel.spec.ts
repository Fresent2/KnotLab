import { expect, test, type Page } from '@playwright/test';
import { openInspector } from './support';

type WorkerStats = { created: number; completed: number; delivered: number; terminated: number };

/** Observe real browser Workers. The optional delay affects message delivery only;
 * every polynomial still comes from the actual production worker. */
async function observeWorkers(page: Page, delay = 0) {
  await page.addInitScript(({ delay }) => {
    const stats = { created: 0, completed: 0, delivered: 0, terminated: 0 };
    (window as unknown as { __knotKernel: typeof stats }).__knotKernel = stats;
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        stats.created++;
        this.addEventListener('message', () => { stats.completed++; });
        if (delay > 0) {
          let callback: ((this: Worker, event: MessageEvent) => unknown) | null = null;
          Object.defineProperty(this, 'onmessage', {
            configurable: true,
            get: () => callback,
            set: (next: typeof callback) => { callback = next; },
          });
          this.addEventListener('message', event => {
            const captured = callback;
            setTimeout(() => {
              stats.delivered++;
              captured?.call(this, event);
            }, delay);
          });
        } else this.addEventListener('message', () => { stats.delivered++; });
      }
      terminate() {
        stats.terminated++;
        super.terminate();
      }
    };
  }, { delay });
}

const workerStats = (page: Page) => page.evaluate(() => (window as unknown as { __knotKernel: WorkerStats }).__knotKernel);

test('reuses an idle math worker across projections and recalculates the current diagram', async ({ page }) => {
  await observeWorkers(page);
  await page.goto('/');
  await openInspector(page);
  const jones = page.getByTestId('jones-polynomial').locator('annotation');
  await expect(jones).toHaveText('t+t^{3}-t^{4}');
  const initial = await workerStats(page);
  for (const projection of ['tilt', 'xy']) {
    const before = await workerStats(page);
    await page.getByLabel('数学投影').selectOption(projection);
    await expect.poll(async () => (await workerStats(page)).completed).toBe(before.completed + 1);
    await expect(jones).toHaveText('t+t^{3}-t^{4}');
    expect((await workerStats(page)).created).toBe(initial.created);
  }
  await page.getByRole('button', { name: '载入八字结', exact: true }).click();
  await expect(jones).toHaveText('t^{-2}-t^{-1}+1-t+t^{2}');
  await expect(page.getByTestId('crossing-count')).toHaveText('4');
  await page.getByRole('button', { name: '载入平凡纽结', exact: true }).click();
  await expect(jones).toHaveText('1');
  await page.getByLabel('数学投影').selectOption('edge');
  await expect(page.getByTestId('crossing-count')).toHaveText('—');
  await expect(jones).toHaveCount(0);
  await page.getByRole('button', { name: '多项式', exact: true }).click();
  await page.getByRole('button', { name: 'Alexander 矩阵', exact: true }).click();
  await page.getByRole('button', { name: '划去首行首列', exact: true }).click();
  await expect(page.getByTestId('alexander-determinant').locator('annotation')).toHaveText('1');
});

test('ignores a queued old worker message after cancellation and then resumes on the current input', async ({ page }) => {
  await observeWorkers(page, 2500);
  await page.goto('/');
  await openInspector(page);
  await expect.poll(async () => (await workerStats(page)).completed).toBeGreaterThanOrEqual(1);
  await page.getByRole('button', { name: '多项式', exact: true }).click();
  await page.getByRole('button', { name: '取消计算', exact: true }).click();
  await expect(page.getByText('计算已取消。', { exact: true })).toBeVisible();
  await expect.poll(async () => (await workerStats(page)).delivered).toBeGreaterThanOrEqual(1);
  await expect(page.getByText('计算已取消。', { exact: true })).toBeVisible();
  await expect(page.getByTestId('jones-polynomial')).toHaveCount(0);
  await page.getByRole('button', { name: '重新计算', exact: true }).click();
  await expect(page.getByTestId('jones-polynomial').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await page.getByRole('button', { name: '载入八字结', exact: true }).click();
  await page.getByRole('button', { name: '载入镜像三叶结', exact: true }).click();
  await expect(page.getByTestId('jones-polynomial').locator('annotation')).toHaveText('-t^{-4}+t^{-3}+t^{-1}');
  await expect(page.getByRole('heading', { name: '镜像三叶结', exact: true })).toBeVisible();
  await expect(page.getByTestId('crossing-count')).toHaveText('3');
});

test('aborts an obsolete RII verification request and never restores its old receipt', async ({ page }) => {
  test.info().annotations.push({ type: 'scope', description: 'Mocked HTTP latency and response; this is receipt invalidation evidence, not a real Lean acceptance test.' });
  let received = false;
  let aborted = false;
  let release: () => void = () => {};
  const gate = new Promise<void>(resolve => { release = resolve; });
  page.on('requestfailed', request => {
    if (request.url().includes('/api/verify-certificate')) aborted = true;
  });
  await page.route('**/api/verify-certificate', async route => {
    received = true;
    await gate;
    await route.fulfill({ status: 200, json: { status: 'accepted', theorem: 'KnotLab.Certificate.check_sound', strands: 2 } }).catch(() => {});
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'RII 变换', exact: true }).click();
  await page.getByRole('button', { name: '插入逆交叉对', exact: true }).click();
  const receipt = page.getByRole('region', { name: '当前 RII 证书', exact: true });
  await receipt.getByRole('button', { name: '用 Lean 核验当前证书', exact: true }).click();
  await expect.poll(() => received).toBe(true);
  await expect(receipt.getByRole('status')).toHaveText('Lean 正在验证');
  await page.getByRole('button', { name: '撤销', exact: true }).click();
  await expect.poll(() => aborted).toBe(true);
  release();
  await page.getByRole('button', { name: '恢复', exact: true }).click();
  await expect(receipt.getByRole('status')).toHaveText('当前证书尚未提交 Lean');
  await expect(page.getByText('Lean 已验证当前证书', { exact: true })).toHaveCount(0);
});
