import { expect, type Locator, type Page } from '@playwright/test';

export const spatialStudio = (page: Page) => page.getByRole('region', { name: '三维空间纽结建模实验室', exact: true });
/** An actual mouse click on the orthographic canvas. The test only reads its screen rectangle. */
export async function clickWorkPlane(page: Page, x: number, y: number) {
  const canvas = page.getByTestId('spatial-canvas'); await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox(); if (!box) throw new Error('No spatial canvas');
  const unit = box.height / 8.4;
  await page.mouse.click(box.x + box.width / 2 + x * unit, box.y + box.height / 2 - y * unit);
}
export async function spatialBlank(page: Page) {
  await page.goto('/#spatial'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '新建空白空间模型', exact: true }).click();
  await studio.getByRole('button', { name: '对准工作平面', exact: true }).click();
  return studio;
}
export async function drawSpatialUnknot(page: Page) {
  const studio = await spatialBlank(page);
  await clickWorkPlane(page, -1.5, -1); await clickWorkPlane(page, 1.5, -1);
  await studio.getByLabel('工作平面', { exact: true }).selectOption('xz');
  await studio.getByLabel('工作平面偏移', { exact: true }).fill('1');
  await studio.getByRole('button', { name: '对准工作平面', exact: true }).click();
  await clickWorkPlane(page, 1.5, .8); await clickWorkPlane(page, -1.5, .8);
  await studio.getByRole('button', { name: '闭合分支', exact: true }).click();
  await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'valid');
  await expect(studio.getByTestId('spatial-projection')).toHaveAttribute('data-valid', 'true');
  return studio;
}
export async function savedSpatial(page: Page) {
  await expect.poll(() => page.evaluate(() => localStorage.getItem('knotlab-spatial-v1'))).not.toBeNull();
  return page.evaluate(() => JSON.parse(localStorage.getItem('knotlab-spatial-v1')!));
}
export async function closeSpatialPanel(studio: Locator) {
  const close = studio.getByRole('button', { name: '关闭空间数学面板', exact: true });
  if (await close.isVisible()) await close.click();
}
