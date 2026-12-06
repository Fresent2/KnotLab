import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs/promises';
import { closeSpatialPanel, savedSpatial, spatialStudio } from './spatial-support';

async function fixture(page: Page, id: 'safe' | 'blocked' | 'uncertain') {
  await page.goto('/#spatial'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '验证局部变形', exact: true }).click();
  await studio.getByLabel('局部变形实验', { exact: true }).selectOption(id);
  await expect.poll(async () => (await savedSpatial(page)).components[0].points.length).toBe(5);
  return studio;
}

/** Real point selection and TransformControls mouse gestures; only world-to-screen arithmetic is read. */
async function dragPoint(page: Page, axes: 'z' | 'xy', distance: number) {
  const studio = spatialStudio(page), canvas = studio.getByTestId('spatial-canvas');
  if (axes === 'xy') {
    await studio.getByRole('button', { name: '空间俯视图', exact: true }).click();
    await expect.poll(async () => (await savedSpatial(page)).view.elevation).toBe(90);
  }
  await canvas.scrollIntoViewIfNeeded(); await canvas.focus(); await page.keyboard.press('Escape');
  const model = await savedSpatial(page), point = model.components[0].points[1];
  const box = (await canvas.boundingBox())!;
  const a = model.view.azimuth * Math.PI / 180, e = model.view.elevation * Math.PI / 180;
  const u = [Math.cos(a), Math.sin(a), 0], v = [-Math.sin(a) * Math.sin(e), Math.cos(a) * Math.sin(e), Math.cos(e)];
  const unit = box.height / 8.4 * model.view.zoom;
  const project = (p: { x: number; y: number; z: number }) => {
    const d = [p.x - model.view.target[0], p.y - model.view.target[1], p.z - model.view.target[2]];
    return { x: box.x + box.width / 2 + d.reduce((s, x, i) => s + x * u[i], 0) * unit,
      y: box.y + box.height / 2 - d.reduce((s, x, i) => s + x * v[i], 0) * unit };
  };
  const picked = project(point); await page.mouse.click(picked.x, picked.y);
  await expect(studio.getByLabel('活动控制点', { exact: true })).toHaveValue('1');
  const start = { ...point }, end = { ...point };
  for (const axis of axes as Iterable<'x' | 'y' | 'z'>) { start[axis] += axes.length === 2 ? .26775 : .85; end[axis] = start[axis] + distance; }
  const from = project(start), to = project(end);
  await page.mouse.move(from.x, from.y);
  await expect(studio.locator('.spatial-canvas-host')).toHaveAttribute('data-gizmo-axis', axes.toUpperCase());
  await page.mouse.down(); await page.mouse.move(to.x, to.y, { steps: 16 }); await page.mouse.up();
  return model;
}

async function screenshot(page: Page, name: string) {
  await fs.mkdir('evidence/iteration-07/screenshots', { recursive: true });
  await page.screenshot({ path: `evidence/iteration-07/screenshots/${name}.png`, fullPage: true });
}

test('real mouse certified motion requires confirmation and keeps its witness through camera changes, undo and redo', async ({ page }) => {
  const studio = await fixture(page, 'safe'), before = await dragPoint(page, 'z', 1);
  const decision = studio.getByTestId('motion-decision'); await expect(decision).toHaveAttribute('data-status', 'certified');
  expect((await savedSpatial(page)).components).toEqual(before.components);
  await screenshot(page, 'motion-safe-before-confirmation');
  await studio.getByRole('button', { name: '确认应用已认证的移动', exact: true }).click();
  await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(1);
  await expect(studio.getByTestId('motion-applied')).toBeVisible(); await closeSpatialPanel(studio);
  await studio.getByRole('button', { name: '空间正视图', exact: true }).click();
  await studio.getByLabel('投影方位角', { exact: true }).fill('40');
  await studio.getByRole('button', { name: '查看运动见证', exact: true }).click();
  await expect(decision).toHaveAttribute('data-current', 'true'); await expect(studio.getByTestId('motion-applied')).toBeVisible();
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click();
  await expect.poll(async () => (await savedSpatial(page)).components).toEqual(before.components);
  await studio.getByRole('button', { name: '查看运动见证', exact: true }).click();
  await expect(studio.getByRole('button', { name: '确认应用已认证的移动', exact: true })).toBeEnabled();
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '重做空间编辑', exact: true }).click();
  await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(1);
  await studio.getByRole('button', { name: '查看运动见证', exact: true }).click(); await expect(studio.getByTestId('motion-applied')).toBeVisible();
});

test('real mouse crossing has valid endpoints but exact t=1/2 collision and cannot replace the model', async ({ page }) => {
  const studio = await fixture(page, 'blocked'), before = await dragPoint(page, 'z', 2);
  await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'blocked');
  await expect(studio.getByTestId('motion-collision')).toContainText('t = 1/2');
  await expect(studio.locator('.spatial-canvas-host')).toHaveAttribute('data-motion-witness', 'blocked');
  await expect(studio.getByRole('button', { name: '确认应用已认证的移动', exact: true })).toHaveCount(0);
  expect((await savedSpatial(page)).components).toEqual(before.components);
  await screenshot(page, 'motion-intermediate-collision');
  // The user may explicitly return to ordinary endpoint-only editing; its scope stays separate.
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '移动点', exact: true }).click();
  await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill('1');
  await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(1);
  await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'valid');
  await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click();
  await expect.poll(async () => (await savedSpatial(page)).components).toEqual(before.components);
});

test('real mouse degenerate sweep and the near-boundary exact fixture are uncertain rather than false collisions', async ({ page }) => {
  const studio = await fixture(page, 'uncertain'), before = await dragPoint(page, 'xy', .5);
  await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'uncertain');
  await expect(studio.getByTestId('motion-evidence-panel')).toContainText('不等于已经证明');
  expect((await savedSpatial(page)).components).toEqual(before.components);
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'uncertain');
  await expect(studio.getByTestId('motion-decision')).toContainText('接近退化');
  await screenshot(page, 'motion-near-degenerate');
});

test('exported motion record is recomputed on import; forged accepted status is rejected', async ({ page }) => {
  const studio = await fixture(page, 'blocked'); await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'blocked');
  const waiting = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出运动见证', exact: true }).click();
  const download = await waiting, body = JSON.parse(await fs.readFile((await download.path())!, 'utf8'));
  await studio.getByLabel('导入运动见证文件', { exact: true }).setInputFiles({ name: 'real-motion.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(body)) });
  await expect(studio.getByTestId('motion-recheck-status')).toContainText('一致');
  expect(body.collision.timeExact).toBe('1/2');
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '移动点', exact: true }).click();
  await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill('1'); await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(1);
  await studio.getByLabel('导入运动见证文件', { exact: true }).setInputFiles({ name: 'blocked-at-target.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(body)) });
  await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-current', 'true');
  await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'blocked');
  await expect(studio.getByTestId('motion-applied')).toHaveCount(0);
  body.status = 'certified'; delete body.collision;
  await studio.getByLabel('导入运动见证文件', { exact: true }).setInputFiles({ name: 'forged-motion.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(body)) });
  await expect(studio.getByTestId('motion-recheck-status')).toContainText('被拒绝');
  await expect(studio.getByTestId('motion-decision')).toHaveCount(0);
});

test('projection evidence re-enumerates all 630 trefoil edge pairs and rejects an omitted crossing', async ({ page }) => {
  await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '投影证据', exact: true }).click();
  await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  await expect(studio.getByTestId('projection-evidence-decision')).toHaveAttribute('data-status', 'verified');
  await expect(studio.getByTestId('projection-evidence-decision')).toContainText('630');
  await studio.locator('.evidence-crossing-list summary').first().click();
  await screenshot(page, 'projection-complete-evidence');
  const waiting = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出投影证据', exact: true }).click();
  const download = await waiting, body = JSON.parse(await fs.readFile((await download.path())!, 'utf8'));
  expect(body.crossings.length).toBe(3); expect(body.enumeration).toEqual({ totalPairs: 630, adjacentPairs: 36, disjointPairs: 591, crossingPairs: 3 });
  await studio.getByLabel('导入投影证据文件', { exact: true }).setInputFiles({ name: 'real-projection.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(body)) });
  await expect(studio.getByTestId('projection-recheck-status')).toContainText('一致');
  body.crossings.pop(); body.enumeration.crossingPairs--;
  await studio.getByLabel('导入投影证据文件', { exact: true }).setInputFiles({ name: 'omitted-projection.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(body)) });
  await expect(studio.getByTestId('projection-recheck-status')).toContainText('被拒绝');
  await expect(studio.getByTestId('projection-evidence-decision')).toHaveCount(0);
});

test('changing a mathematical projection withdraws current evidence while observation alone preserves it', async ({ page }) => {
  await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  const decision = studio.getByTestId('projection-evidence-decision'); await expect(decision).toHaveAttribute('data-current', 'true');
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '空间侧视图', exact: true }).click();
  await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await expect(decision).toHaveAttribute('data-current', 'true');
  await closeSpatialPanel(studio); await studio.getByLabel('投影方位角', { exact: true }).fill('18');
  await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await expect(decision).toHaveAttribute('data-current', 'false');
});

test('390px dark evidence panels and long exact fractions stay within the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem('knotlab-theme', 'dark'));
  const studio = await fixture(page, 'safe'); await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'certified');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await screenshot(page, 'motion-mobile-390'); await closeSpatialPanel(studio);
  await studio.getByLabel('空间纽结案例', { exact: true }).selectOption('trefoil');
  await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  await expect(studio.getByTestId('projection-evidence-decision')).toHaveAttribute('data-status', 'verified');
  await studio.locator('.evidence-crossing-list summary').first().click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await screenshot(page, 'projection-mobile-390');
  const fraction = studio.locator('.evidence-crossing-list details[open] code').first();
  expect(await fraction.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(await fraction.evaluate(element => { element.scrollLeft = 40; return element.scrollLeft; })).toBeGreaterThan(0);
  await studio.getByRole('button', { name: '在空间中查看这两条边', exact: true }).click();
  await expect(studio.getByTestId('projection-evidence-panel')).toHaveCount(0);
  await expect(studio.getByRole('tab', { name: '三维空间', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(studio.locator('.spatial-canvas-host')).toHaveAttribute('data-evidence-edge-count', '2');
  await expect(studio.getByTestId('spatial-canvas')).toBeVisible();
});

test('keyboard coordinate submit, confirmation and history shortcuts retain the certified result', async ({ page }) => {
  const studio = await fixture(page, 'safe');
  await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill('.3');
  await studio.getByLabel('控制点 Z 坐标', { exact: true }).press('Enter');
  await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'certified');
  const confirm = studio.getByRole('button', { name: '确认应用已认证的移动', exact: true });
  await confirm.focus(); await page.keyboard.press('Enter'); await expect(studio.getByTestId('motion-applied')).toBeVisible();
  await studio.getByRole('button', { name: '关闭空间数学面板', exact: true }).focus(); await page.keyboard.press('Enter');
  await expect(studio.getByLabel('活动控制点', { exact: true })).toHaveValue('1');
  await studio.getByTestId('spatial-canvas').focus(); await page.keyboard.press('Control+z');
  await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(0);
  await page.keyboard.press('Control+Shift+z'); await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(.3);
  await studio.getByRole('button', { name: '查看运动见证', exact: true }).focus(); await page.keyboard.press('Enter');
  await expect(studio.getByTestId('motion-applied')).toBeVisible();
});
