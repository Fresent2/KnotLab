import { expect, test } from '@playwright/test';
import { drawingAnnotation, drawingPanel, drawingStudio } from './drawing-support';

test('returns to an edited example URL without reloading the original knot', async ({ page }) => {
  await page.goto('/#draw?example=trefoil');
  const studio = drawingStudio(page);
  await expect(studio.getByTestId('drawing-control')).toHaveCount(12);
  await studio.getByRole('button', { name: '绘图交叉 C1，已确认', exact: true }).locator('circle').click();
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(drawingAnnotation(page, 'jones')).toHaveText('1');
  await drawingPanel(page, '课程与证明');
  await studio.getByRole('link', { name: '平滑、圈数和完整态和', exact: true }).click();
  await expect(page).toHaveURL(/#course\/state-sum$/);
  await page.goBack();
  await expect(page).toHaveURL(/#draw\?example=trefoil$/);
  await drawingPanel(page, 'Jones');
  // The original example has Jones t+t^3-t^4; preserving 1 proves the edit survived.
  await expect(drawingAnnotation(page, 'jones')).toHaveText('1');
  await expect(studio.locator('.drawing-comparison')).toHaveCount(0);
  await studio.getByRole('button', { name: '撤销绘图', exact: true }).click();
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(drawingAnnotation(page, 'jones')).toHaveText('t+t^{3}-t^{4}');
});

test('proof navigation keeps the original drawing as the return destination', async ({ page }) => {
  await page.goto('/#draw?example=trefoil');
  const studio = drawingStudio(page);
  await expect(studio.getByTestId('drawing-control')).toHaveCount(12);
  await drawingPanel(page, '课程与证明');
  await studio.getByRole('link', { name: '全库证明、Lean 源码与覆盖状态', exact: true }).click();
  await expect(page).toHaveURL(/#proofs$/);
  await page.getByLabel('检索定理与 Lean 声明').fill('fox-wirtinger-row');
  await page.locator('a.proof-record[href="#theorem/fox-wirtinger-row"]').click();
  await expect(page).toHaveURL(/#theorem\/fox-wirtinger-row$/);
  await page.locator('.proof-route-tools').getByRole('link', { name: '全库证明状态', exact: true }).click();
  await page.locator('.proof-route-tools').getByRole('button', { name: '返回工作台', exact: true }).click();
  await expect(studio).toBeVisible();
  await expect(studio.getByTestId('drawing-control')).toHaveCount(12);
  await expect(studio.getByRole('button', { name: /绘图交叉 C[123]，已确认/ })).toHaveCount(3);
});
