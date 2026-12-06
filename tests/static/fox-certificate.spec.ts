import { expect, test } from '@playwright/test';
import { drawingAnnotation, drawingPanel, drawingStudio } from '../e2e/drawing-support';

test('ordinary static deployment computes Fox but honestly reports that the local Lean checker is unavailable', async ({ page }) => {
  await page.goto('./#draw?example=trefoil');
  await drawingStudio(page).getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await drawingPanel(page, 'Alexander');
  await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
  await page.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
  await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('本机 Fox 核验不可用');
  await expect(page.getByText('Lean 已核验当前 Fox 计算', { exact: true })).toHaveCount(0);
  await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
  await page.getByText('怎样启用本机 Lean 核验', { exact: true }).click();
  await expect(page.getByText(/静态站可以阅读已审计声明并精确计算多项式/)).toBeVisible();
});
