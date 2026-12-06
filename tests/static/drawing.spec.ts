import { expect, test } from '@playwright/test';

const studioOf = (page: import('@playwright/test').Page) => page.getByRole('region', { name: '自由纽结绘制工作台', exact: true });

test('refreshes the drawing deep link and computes real Fox/Jones with relative static Worker assets', async ({ page }) => {
  const errors: string[] = [], failed: string[] = [], requests: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) failed.push(response.url()); });
  page.on('request', request => requests.push(request.url()));
  await page.goto('./#draw?example=figure-eight');
  const studio = studioOf(page);
  await expect(studio.getByTestId('drawing-validation')).toContainText('图已通过检查');
  await page.reload();
  await expect(studio.getByTestId('drawing-validation')).toContainText('图已通过检查');
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t^{-2}-t^{-1}+1-t+t^{2}');
  await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('-t^{-1}+3-t');
  await studio.locator('.drawing-comparison summary').click();
  await expect(studio.locator('.drawing-comparison')).toContainText('Fox／Burau：一致');
  expect(requests.some(url => /drawing\.worker-.*\.js/.test(url))).toBe(true);
  expect(failed).toEqual([]);
  expect(errors).toEqual([]);
});

test('keeps the mobile canvas and long Fox matrix inside the viewport with independent panel scrolling', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#draw?example=trefoil');
  const studio = studioOf(page);
  await expect(studio.getByTestId('drawing-canvas')).toBeVisible();
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('t^{-1}-1+t');
  await studio.getByRole('button', { name: 'Fox 矩阵第 3 行第 3 列', exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const panel = studio.locator('.drawing-panel-body');
  const before = await panel.evaluate(element => element.scrollTop);
  await panel.hover();
  await page.mouse.wheel(0, 380);
  await expect.poll(() => panel.evaluate(element => element.scrollTop)).toBeGreaterThan(before);
  await page.screenshot({ path: testInfo.outputPath('mobile-drawing-fox.png'), fullPage: true });
  await studio.getByRole('button', { name: '关闭计算面板', exact: true }).click();
  await expect(studio.getByTestId('drawing-control')).toHaveCount(12);
  await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  expect(JSON.parse((await studio.getByTestId('drawing-pd').textContent())!)).toHaveLength(3);
});
