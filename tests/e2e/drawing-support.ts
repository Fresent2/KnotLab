import { expect, type Page } from '@playwright/test';
import { trefoilDrawingShadow } from '../../packages/geometry-engine/drawing-examples';

export const drawingStudio = (page: Page) => page.getByRole('region', { name: '自由纽结绘制工作台', exact: true });
export const drawingAnnotation = (page: Page, invariant: 'jones' | 'alexander') => drawingStudio(page).getByTestId(`drawing-${invariant}`).locator('annotation');
export async function drawingPanel(page: Page, name: 'Jones' | 'Alexander' | 'PD 编码' | '课程与证明') {
  const button = drawingStudio(page).getByRole('button', { name, exact: true });
  if (await button.getAttribute('aria-expanded') !== 'true') await button.click();
}

/** All vertices are placed by real mouse events after applying the rendered SVG CTM. */
export async function drawByMouse(page: Page, points: readonly { x: number; y: number }[], close = true) {
  const studio = drawingStudio(page), canvas = studio.getByTestId('drawing-canvas');
  await studio.getByRole('button', { name: '清空绘图', exact: true }).click();
  await expect(studio.getByTestId('drawing-control')).toHaveCount(0);
  for (let i = 0; i < points.length; i++) {
    await canvas.scrollIntoViewIfNeeded();
    const client = await canvas.evaluate((element, p) => {
      const matrix = (element as SVGSVGElement).getScreenCTM();
      if (!matrix) throw new Error('No SVG screen CTM');
      const screen = new DOMPoint(p.x, -p.y).matrixTransform(matrix);
      return { x: screen.x, y: screen.y };
    }, points[i]);
    await page.mouse.click(client.x, client.y);
    await expect(studio.getByTestId('drawing-control')).toHaveCount(i + 1);
  }
  if (close) await studio.getByRole('button', { name: '闭合曲线', exact: true }).click();
}

export async function drawTrefoilByMouse(page: Page) {
  await drawByMouse(page, trefoilDrawingShadow().components[0].points);
  const studio = drawingStudio(page);
  await expect(studio.getByTestId('drawing-validation')).toContainText('3 个交叉等待确认');
  await expect(studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true })).toBeDisabled();
  await studio.getByRole('button', { name: '确认当前上下穿选择', exact: true }).click();
  // Actual labels display signs computed from the submitted screen-to-math coordinates.
  // Change any negative crossing by a real click; no geometry or choice state is injected.
  for (let index = 1; index <= 3; index++) {
    const crossing = studio.getByRole('button', { name: `绘图交叉 C${index}，已确认`, exact: true });
    if (!(await crossing.locator('text').textContent())?.includes('+')) await crossing.locator('circle').click();
    await expect(crossing.locator('text')).toContainText('+');
  }
  await expect(studio.getByTestId('drawing-validation')).toContainText('图已通过检查');
}
