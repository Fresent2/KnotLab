import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { closeSpatialPanel, spatialStudio } from '../e2e/spatial-support';

test('ordinary static root and subpath run xyz projections and exact Workers with honest Lean unavailability', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('./#spatial?example=trefoil'); const studio = spatialStudio(page);
  await expect(studio.getByTestId('spatial-canvas')).toBeVisible();
  await expect(studio.getByTestId('spatial-crossing')).toHaveCount(3);
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('t^{-1}-1+t');
  await studio.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
  await expect(studio.getByTestId('drawing-fox-certificate-status')).toHaveText('本机 Fox 核验不可用');
  await expect(studio.getByText('Lean 已核验当前 Fox 计算', { exact: true })).toHaveCount(0);
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '操作与课程', exact: true }).click();
  await studio.getByRole('link', { name: '完整平滑态和', exact: true }).click();
  await expect(page.locator('.course-heading h2')).toBeVisible(); await expect(page.locator('.katex-error')).toHaveCount(0);
  await page.goBack(); await expect(studio.getByTestId('spatial-crossing')).toHaveCount(3);
  expect(errors).toEqual([]);
});

test('static deployment round-trips all xyz components without accepting a saved result', async ({ page }) => {
  await page.goto('./#spatial?example=hopf'); const studio = spatialStudio(page);
  const pending = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出三维 JSON', exact: true }).click();
  const download = await pending, model = JSON.parse(await readFile((await download.path())!, 'utf8'));
  expect(model.components).toHaveLength(2); expect(model.components[1].points.some((point: { z: number }) => point.z !== 0)).toBe(true);
  await studio.getByRole('button', { name: '新建空白空间模型', exact: true }).click();
  await studio.getByLabel('导入空间纽结文件', { exact: true }).setInputFiles({ name: 'hopf.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...model, accepted: true, result: 'forged' })) });
  await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'valid');
  await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
  await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  await expect(studio.locator('.spatial-panel-body annotation').last()).toHaveText('\\operatorname{lk}(K_{1},K_{2})=1');
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '保存空间纽结', exact: true }).click();
  await page.goto('./#spatial'); await expect(studio.getByTestId('spatial-counts')).toContainText('2 分支');
});
