import { expect, test } from '@playwright/test';
import { foxCertificateTheorem } from '../../packages/certificate-engine/fox';
import { drawingAnnotation, drawingPanel, drawingStudio } from './drawing-support';

/** These deliberately isolated transport tests are NOT evidence that Lean accepted anything. */
test.describe('Fox receipt lifecycle with controlled transport only', () => {
  test.beforeEach(() => test.info().annotations.push({ type: 'scope', description: 'Simulated HTTP transport for cancellation/stale-response isolation only; actual checker tests are in real-fox.spec.ts.' }));

  test('never accepts a response carrying another complete input key', async ({ page }) => {
    await page.route('**/api/verify-fox', route => route.fulfill({ json: {
      status: 'accepted', theorem: foxCertificateTheorem, inputKey: 'a different full input',
    } }));
    await page.goto('/#draw?example=trefoil');
    await drawingStudio(page).getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
    await drawingPanel(page, 'Alexander');
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
    await page.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
    await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('本机 Fox 核验不可用');
    await expect(page.getByText('Lean 已核验当前 Fox 计算', { exact: true })).toHaveCount(0);
  });

  test('cancels an in-flight request and ignores its delayed acceptance-shaped response', async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/api/verify-fox', async route => {
      const { inputKey } = route.request().postDataJSON();
      await held;
      await route.fulfill({ json: { status: 'accepted', theorem: foxCertificateTheorem, inputKey } }).catch(() => undefined);
    });
    await page.goto('/#draw?example=trefoil');
    await drawingStudio(page).getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
    await drawingPanel(page, 'Alexander');
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
    await page.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
    await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('Lean 正在核验当前 Fox 计算');
    await page.getByRole('button', { name: '取消 Fox 证书核验', exact: true }).click();
    release();
    await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('已取消 Fox 核验');
    await expect(page.getByText('Lean 已核验当前 Fox 计算', { exact: true })).toHaveCount(0);
  });

  test('withdraws the claim during an actual crossing edit and cannot write a late receipt into the next calculation', async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/api/verify-fox', async route => {
      const { inputKey } = route.request().postDataJSON();
      await held;
      await route.fulfill({ json: { status: 'accepted', theorem: foxCertificateTheorem, inputKey } }).catch(() => undefined);
    });
    await page.goto('/#draw?example=trefoil');
    const studio = drawingStudio(page), calculate = studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true });
    await calculate.click();
    await drawingPanel(page, 'Alexander');
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
    await page.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
    await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('Lean 正在核验当前 Fox 计算');
    await studio.getByRole('button', { name: '绘图交叉 C1，已确认', exact: true }).locator('circle').click();
    release();
    await expect(page.getByText('Lean 已核验当前 Fox 计算', { exact: true })).toHaveCount(0);
    await calculate.click();
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('1');
    await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('当前 Fox 计算尚未提交 Lean');
  });
});
