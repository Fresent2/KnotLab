import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { makeSpatialExample } from '../../packages/geometry-engine/spatial-examples';
import { spatialBlank, drawSpatialUnknot, clickWorkPlane, savedSpatial, spatialStudio, closeSpatialPanel } from './spatial-support';

test('real mouse creates a closed xyz curve across two work planes and computes the unknot', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  const studio = await drawSpatialUnknot(page);
  await expect(studio.getByTestId('spatial-counts')).toContainText('4 点');
  await expect.poll(async () => (await savedSpatial(page)).components[0].closed).toBe(true);
  const model = await savedSpatial(page);
  expect(model.components[0].points.map((p: any) => [p.x, p.y, p.z])).toEqual([[-1.5, -1, 0], [1.5, -1, 0], [1.5, 1, .8], [-1.5, 1, .8]]);
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('1');
  await closeSpatialPanel(studio);
  await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('1');
  expect(errors).toEqual([]);
});

test('xyz coordinate editing, selection linkage, deletion and history retain actual geometry', async ({ page }) => {
  const studio = await drawSpatialUnknot(page);
  await studio.locator('.spatial-coordinate-editor>summary').click();
  await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
  await expect(studio.getByTestId('spatial-projected-selection')).toBeVisible();
  await expect(studio.locator('.spatial-canvas-host')).toHaveAttribute('data-gizmo', 'attached');
  for (const [axis, value] of [['X', '-1.7'], ['Y', '-1.2'], ['Z', '.4']]) {
    await studio.getByLabel(`控制点 ${axis} 坐标`, { exact: true }).fill(value);
    await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  }
  await expect.poll(async () => (await savedSpatial(page)).components[0].points[0].z).toBe(.4);
  const point = (await savedSpatial(page)).components[0].points[0];
  expect([point.x, point.y, point.z]).toEqual([-1.7, -1.2, .4]);
  await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click();
  await expect.poll(async () => (await savedSpatial(page)).components[0].points[0].z).toBe(0);
  await studio.getByRole('button', { name: '重做空间编辑', exact: true }).click();
  await expect.poll(async () => (await savedSpatial(page)).components[0].points[0].z).toBe(.4);
  await studio.getByLabel('活动控制点', { exact: true }).selectOption('3');
  await studio.getByRole('button', { name: '删除选中点', exact: true }).click();
  await expect(studio.getByTestId('spatial-counts')).toContainText('3 点');
  await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click();
  await expect(studio.getByTestId('spatial-counts')).toContainText('4 点');
});

test('a collision edit is refused while an edge-on projection preserves the spatial model', async ({ page }) => {
  const studio = await drawSpatialUnknot(page);
  await studio.locator('.spatial-coordinate-editor>summary').click();
  await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
  await studio.getByLabel('控制点 X 坐标', { exact: true }).fill('1.5');
  await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  await expect(studio.getByTestId('spatial-notice')).toContainText('未应用这次编辑');
  expect((await savedSpatial(page)).components[0].points[0].x).toBe(-1.5);
  await studio.getByLabel('投影方位角', { exact: true }).fill('90');
  await studio.getByLabel('投影仰角', { exact: true }).fill('0');
  await expect(studio.getByTestId('spatial-status')).toContainText('空间曲线有效');
  await expect(studio.getByTestId('spatial-projection')).toHaveAttribute('data-valid', 'false');
  await expect(studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true })).toBeDisabled();
  await studio.getByRole('button', { name: '寻找邻近正则投影', exact: true }).click();
  await expect(studio.getByTestId('spatial-projection')).toHaveAttribute('data-valid', 'true');
  // Saving is debounced; the immediate geometric result above is independent
  // of the previous persisted snapshot. Observe the actual four-point save.
  await expect.poll(async () => (await savedSpatial(page)).components[0].points.length).toBe(4);
});

test('real mouse adds an independent second component and computes a two-component unlink', async ({ page }) => {
  const studio = await drawSpatialUnknot(page);
  await studio.getByRole('button', { name: '新建分支', exact: true }).click();
  await studio.getByLabel('工作平面', { exact: true }).selectOption('xy');
  await studio.getByLabel('工作平面偏移', { exact: true }).fill('1.8');
  await studio.getByRole('button', { name: '对准工作平面', exact: true }).click();
  for (const p of [[2.2, -1], [3.5, -1], [3.5, 1], [2.2, 1]]) await clickWorkPlane(page, p[0], p[1]);
  await studio.getByRole('button', { name: '闭合分支', exact: true }).click();
  await expect(studio.getByTestId('spatial-counts')).toContainText('2 分支');
  await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'valid');
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('-t^{-\\frac{1}{2}}-t^{\\frac{1}{2}}');
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  await expect(studio.locator('.spatial-panel-body')).toContainText('分支间链接数');
  await expect(studio.locator('.spatial-panel-body annotation').last()).toHaveText('\\operatorname{lk}(K_{1},K_{2})=0');
});

test('Hopf depth crossings, direction reversal and linking number come from spatial components', async ({ page }) => {
  await page.goto('/#spatial?example=hopf'); const studio = spatialStudio(page);
  await expect(studio.getByTestId('spatial-crossing')).toHaveCount(2);
  await studio.getByTestId('spatial-crossing').first().click();
  await expect(studio.getByTestId('spatial-crossing-detail')).toContainText('深度差');
  await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  await expect(studio.locator('.spatial-panel-body annotation').last()).toHaveText('\\operatorname{lk}(K_{1},K_{2})=1');
  await closeSpatialPanel(studio); await studio.locator('.spatial-editors>details').nth(1).locator('summary').click();
  await studio.getByRole('button', { name: '反转活动分支方向', exact: true }).click();
  await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  await expect(studio.locator('.spatial-panel-body annotation').last()).toHaveText('\\operatorname{lk}(K_{1},K_{2})=-1');
  await closeSpatialPanel(studio);
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones')).toBeVisible();
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
  await expect(studio.locator('.spatial-panel-body')).toContainText('单分支');
});

test('different regular projections retain geometry and recompute invariant snapshots', async ({ page }) => {
  await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  await expect(studio.getByTestId('spatial-crossing')).toHaveCount(3);
  const before = (await savedSpatial(page)).components;
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '比较投影', exact: true }).click();
  await studio.getByRole('button', { name: '保存当前投影快照', exact: true }).click(); await closeSpatialPanel(studio);
  await studio.getByLabel('投影方位角', { exact: true }).fill('23'); await studio.getByLabel('投影仰角', { exact: true }).fill('55');
  await studio.getByRole('button', { name: 'Jones', exact: true }).click(); await expect(studio.getByTestId('drawing-jones')).toHaveCount(0); await closeSpatialPanel(studio);
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click(); await expect(studio.getByTestId('drawing-jones')).toBeVisible(); await closeSpatialPanel(studio);
  await studio.getByRole('button', { name: '比较投影', exact: true }).click(); await studio.getByRole('button', { name: '保存当前投影快照', exact: true }).click();
  await expect(studio.getByTestId('spatial-comparison-status')).toContainText('Jones 结果一致');
  await expect(studio.getByTestId('spatial-comparison-status')).toContainText('Alexander 结果也一致');
  expect((await savedSpatial(page)).components).toEqual(before);
});

test('camera rotation follows the view only when the mathematical projection is unlocked', async ({ page }) => {
  await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '旋转观察', exact: true }).click();
  const canvas = studio.getByTestId('spatial-canvas'); await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!; const originalCamera = await studio.locator('.spatial-canvas-host').getAttribute('data-camera');
  await page.mouse.move(box.x + box.width * .45, box.y + box.height * .45); await page.mouse.down(); await page.mouse.move(box.x + box.width * .6, box.y + box.height * .5, { steps: 10 }); await page.mouse.up();
  await expect(studio.locator('.spatial-canvas-host')).not.toHaveAttribute('data-camera', originalCamera!);
  await expect(studio.getByLabel('投影仰角', { exact: true })).toHaveValue('90');
  await studio.getByLabel('锁定数学投影方向', { exact: true }).uncheck();
  await expect(studio.getByLabel('投影仰角', { exact: true })).not.toHaveValue('90');
  const first = await studio.getByLabel('投影方位角', { exact: true }).inputValue();
  await page.mouse.move(box.x + box.width * .45, box.y + box.height * .45); await page.mouse.down(); await page.mouse.move(box.x + box.width * .55, box.y + box.height * .45, { steps: 10 }); await page.mouse.up();
  await expect(studio.getByLabel('投影方位角', { exact: true })).not.toHaveValue(first);
});

test('save export reimport revalidates xyz and drops forged historical results', async ({ page }) => {
  const studio = await drawSpatialUnknot(page);
  const downloadPromise = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出三维 JSON', exact: true }).click();
  const download = await downloadPromise; const body = await readFile((await download.path())!, 'utf8'); const saved = JSON.parse(body);
  expect(saved.format).toBe('knotlab-spatial'); expect(saved.components[0].points.some((p: any) => p.z !== 0)).toBe(true);
  await studio.getByRole('button', { name: '新建空白空间模型', exact: true }).click();
  await studio.getByLabel('导入空间纽结文件', { exact: true }).setInputFiles({ name: 'custom-spatial.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...saved, accepted: true, jones: 'fake' })) });
  await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'valid');
  await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
  await expect.poll(async () => (await savedSpatial(page)).components[0].closed).toBe(true);
  expect((await savedSpatial(page)).accepted).toBeUndefined();
  await page.goto('/#spatial'); await expect(studio.getByTestId('spatial-counts')).toContainText('4 点');
});

test('SVG and compatible planar Diagram exports preserve current depth-derived crossings', async ({ page }) => {
  await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  const jsonDownload = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出当前二维图', exact: true }).click();
  const drawing = JSON.parse(await readFile((await (await jsonDownload).path())!, 'utf8'));
  expect(drawing.format).toBe('knotlab-drawing'); expect(drawing.diagram.crossings).toHaveLength(3); expect(Object.keys(drawing.choices)).toHaveLength(3);
  const svgDownload = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出二维 SVG', exact: true }).click();
  const svg = await readFile((await (await svgDownload).path())!, 'utf8'); expect(svg).toContain('http://www.w3.org/2000/svg'); expect(svg).toContain('C1+');
});

test('space editor survives proof/course navigation without restoring the preset over edits', async ({ page }) => {
  await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  await studio.locator('.spatial-coordinate-editor>summary').click(); await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
  const z = Number(await studio.getByLabel('控制点 Z 坐标', { exact: true }).inputValue()) + .1;
  await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill(String(z)); await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  await expect.poll(async () => (await savedSpatial(page)).components[0].points[0].z).toBe(z);
  await studio.getByRole('button', { name: '操作与课程', exact: true }).click(); await studio.getByRole('link', { name: '完整平滑态和', exact: true }).click();
  await expect(page.locator('.course-heading h2')).toBeVisible(); await page.goBack();
  await expect(studio).toBeVisible(); await expect(studio.getByLabel('控制点 Z 坐标', { exact: true })).toHaveValue(String(z));
});

test('390px space and projection tabs keep editing available without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/#spatial?example=hopf'); const studio = spatialStudio(page);
  await expect(studio.getByTestId('spatial-canvas')).toBeVisible();
  await studio.getByRole('tab', { name: '二维投影', exact: true }).click(); await expect(studio.getByTestId('spatial-projection')).toBeVisible();
  await expect(studio.getByTestId('spatial-canvas')).not.toBeVisible();
  await studio.getByRole('tab', { name: '三维空间', exact: true }).click(); await expect(studio.getByTestId('spatial-canvas')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click(); await expect(studio.getByTestId('drawing-jones')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
  await expect(studio.locator('.katex-error')).toHaveCount(0);
});

test('draws a genuine three-dimensional trefoil from blank with mouse clicks and explicit depth', async ({ page }) => {
  const studio = await spatialBlank(page);
  await studio.locator('.spatial-editors>details').nth(1).locator('summary').click();
  await studio.getByLabel('空间网格捕捉', { exact: true }).selectOption('0');
  // Coordinates supply targets for real pointer events, never an injected model.
  for (const point of makeSpatialExample('trefoil').components[0].points) {
    await studio.getByLabel('工作平面偏移', { exact: true }).fill(String(point.z));
    await clickWorkPlane(page, point.x, point.y);
  }
  await studio.getByRole('button', { name: '闭合分支', exact: true }).click();
  await expect(studio.getByTestId('spatial-counts')).toContainText('36 点');
  await expect(studio.getByTestId('spatial-crossing')).toHaveCount(3);
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('t^{-1}-1+t');
});

test('draws two spatial circles by mouse in different planes to form an actual Hopf link', async ({ page }) => {
  const studio = await spatialBlank(page);
  await studio.locator('.spatial-editors>details').nth(1).locator('summary').click(); await studio.getByLabel('空间网格捕捉', { exact: true }).selectOption('0');
  for (let i = 0; i < 16; i++) { const t = 2 * Math.PI * (i + .137) / 16; await clickWorkPlane(page, -.7 + 1.2 * Math.cos(t), 1.2 * Math.sin(t)); }
  await studio.getByRole('button', { name: '闭合分支', exact: true }).click();
  await studio.getByRole('button', { name: '新建分支', exact: true }).click();
  await studio.getByLabel('工作平面', { exact: true }).selectOption('xz'); await studio.getByRole('button', { name: '对准工作平面', exact: true }).click();
  for (let i = 0; i < 16; i++) { const t = 2 * Math.PI * (i + .137) / 16; await clickWorkPlane(page, .7 + 1.2 * Math.cos(t), -1.2 * Math.sin(t)); }
  await studio.getByRole('button', { name: '闭合分支', exact: true }).click();
  await studio.getByLabel('投影方位角', { exact: true }).fill('13'); await studio.getByLabel('投影仰角', { exact: true }).fill('57');
  await expect(studio.getByTestId('spatial-crossing')).toHaveCount(2);
  await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  await expect(studio.locator('.spatial-panel-body annotation').last()).toHaveText('\\operatorname{lk}(K_{1},K_{2})=1');
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('-t^{\\frac{1}{2}}-t^{\\frac{5}{2}}');
});

test('inserts a point on the actual 3D segment using the mouse, then undoes exactly', async ({ page }) => {
  const studio = await drawSpatialUnknot(page); await studio.getByRole('button', { name: '空间俯视图', exact: true }).click();
  await studio.getByRole('button', { name: '插入点', exact: true }).click();
  await clickWorkPlane(page, 0, -1);
  await expect(studio.getByTestId('spatial-counts')).toContainText('5 点');
  await expect.poll(async () => (await savedSpatial(page)).components[0].points.length).toBe(5);
  const p = (await savedSpatial(page)).components[0].points[1]; expect(Math.abs(p.x)).toBeLessThan(.01); expect(p.y).toBe(-1); expect(p.z).toBe(0);
  await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click(); await expect(studio.getByTestId('spatial-counts')).toContainText('4 点');
});

test('actual mouse drags each world axis and an XY plane handle without changing untouched coordinates', async ({ page }) => {
  await page.goto('/#spatial?example=unknot'); const studio = spatialStudio(page);
  await studio.locator('.spatial-coordinate-editor>summary').click();
  await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
  const canvas = studio.getByTestId('spatial-canvas'); await canvas.scrollIntoViewIfNeeded();
  for (const axes of ['x', 'y', 'z', 'xy']) {
    const model = await savedSpatial(page), point = model.components[0].points[0];
    const box = (await canvas.boundingBox())!;
    const a = model.view.azimuth * Math.PI / 180, e = model.view.elevation * Math.PI / 180;
    const u = [Math.cos(a), Math.sin(a), 0], v = [-Math.sin(a) * Math.sin(e), Math.cos(a) * Math.sin(e), Math.cos(e)];
    const unit = box.height / 8.4 * model.view.zoom;
    const project = (p: { x: number; y: number; z: number }) => {
      const d = [p.x - model.view.target[0], p.y - model.view.target[1], p.z - model.view.target[2]];
      return { x: box.x + box.width / 2 + d.reduce((sum, x, i) => sum + x * u[i], 0) * unit,
        y: box.y + box.height / 2 - d.reduce((sum, x, i) => sum + x * v[i], 0) * unit };
    };
    const start = { ...point }, end = { ...point };
    for (const axis of axes) {
      start[axis] += axes.length === 2 ? .26775 : .85;
      end[axis] = start[axis] + .4;
    }
    const from = project(start), to = project(end);
    await page.mouse.move(from.x, from.y);
    await expect(studio.locator('.spatial-canvas-host')).toHaveAttribute('data-gizmo-axis', axes.toUpperCase());
    await page.mouse.down(); await page.mouse.move(to.x, to.y, { steps: 12 }); await page.mouse.up();
    const expected = { ...point };
    for (const axis of axes) expected[axis] = +(Math.round((point[axis] + .4) * 10) / 10).toFixed(6);
    await expect.poll(async () => (await savedSpatial(page)).components[0].points[0]).toEqual(expected);
    await expect(studio.getByTestId('spatial-projected-selection')).toBeVisible();
  }
});

test('an imported invalid draft can be repaired one defect at a time without enabling calculations early', async ({ page }) => {
  const model = makeSpatialExample('unknot'), points = model.components[0].points;
  points[1] = { ...points[0], id: points[1].id }; points[5] = { ...points[4], id: points[5].id };
  await page.goto('/#spatial'); const studio = spatialStudio(page);
  await studio.getByLabel('导入空间纽结文件', { exact: true }).setInputFiles({ name: 'two-defects.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(model)) });
  await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'invalid');
  await studio.locator('.spatial-coordinate-editor>summary').click();
  await studio.getByLabel('活动控制点', { exact: true }).selectOption('1');
  await studio.getByRole('button', { name: '删除选中点', exact: true }).click();
  await expect(studio.getByTestId('spatial-counts')).toContainText('15 点');
  await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'invalid');
  await expect(studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true })).toBeDisabled();
  await studio.getByLabel('活动控制点', { exact: true }).selectOption('4');
  await studio.getByRole('button', { name: '删除选中点', exact: true }).click();
  await expect(studio.getByTestId('spatial-counts')).toContainText('14 点');
  await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'valid');
  await expect(studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true })).toBeEnabled();
});

test('a thirteen-crossing spatial knot still exports PD while the twelve-crossing exact limit remains enforced', async ({ page }) => {
  const model = makeSpatialExample('unknot');
  model.components[0].points = Array.from({ length: 96 }, (_, i) => {
    const t = 2 * Math.PI * (i + .137) / 96;
    return { id: `p${i}`, x: (2 + .55 * Math.cos(13 * t)) * Math.cos(2 * t),
      y: (2 + .55 * Math.cos(13 * t)) * Math.sin(2 * t), z: .55 * Math.sin(13 * t) };
  });
  await page.goto('/#spatial'); const studio = spatialStudio(page);
  await studio.getByLabel('导入空间纽结文件', { exact: true }).setInputFiles({ name: 'thirteen-crossings.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(model)) });
  await expect(studio.getByTestId('spatial-counts')).toContainText('13 交叉');
  await expect(studio.getByTestId('spatial-projection')).toHaveAttribute('data-valid', 'true');
  await expect(studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true })).toBeDisabled();
  await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  const pending = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出当前二维图', exact: true }).click();
  const file = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(file.format).toBe('knotlab-spatial-diagram'); expect(file.pd).toHaveLength(13);
  await closeSpatialPanel(studio); await studio.getByRole('button', { name: 'Seifert', exact: true }).click();
  await expect(studio.getByTestId('seifert-circles')).toBeVisible();
});

test('a browser without WebGL can still edit xyz numerically and calculate its projection', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type.startsWith('webgl') || type === 'experimental-webgl') return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto('/#spatial'); const studio = spatialStudio(page);
  await expect(studio.locator('.spatial-webgl-error')).toContainText('无法启动 WebGL');
  await studio.getByRole('button', { name: '新建空白空间模型', exact: true }).click();
  await studio.locator('.spatial-coordinate-editor>summary').click();
  for (const point of [[-1, -1, 0], [1, -1, 0], [1, 1, .8], [-1, 1, .8]]) {
    for (const [i, axis] of ['X', 'Y', 'Z'].entries()) await studio.getByLabel(`控制点 ${axis} 坐标`, { exact: true }).fill(String(point[i]));
    await studio.getByRole('button', { name: '添加坐标点', exact: true }).click();
  }
  await studio.getByRole('button', { name: '闭合分支', exact: true }).click();
  await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'valid');
  await expect.poll(async () => (await savedSpatial(page)).components[0].points.map((p: any) => p.z)).toEqual([0, 0, .8, .8]);
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('1');
});

test('extreme camera panning keeps a valid saved view without moving the spatial knot', async ({ page }) => {
  const model = makeSpatialExample('trefoil');
  model.view = { azimuth: 0, elevation: 90, zoom: .05, target: [499, 0, 0] };
  await page.goto('/#spatial'); const studio = spatialStudio(page);
  await studio.getByLabel('导入空间纽结文件', { exact: true }).setInputFiles({ name: 'far-view.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(model)) });
  await expect.poll(async () => (await savedSpatial(page)).view.target[0]).toBe(499);
  const canvas = studio.getByTestId('spatial-canvas'); await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width * .7, box.y + box.height * .5);
  await page.mouse.down({ button: 'middle' });
  await page.mouse.move(box.x + box.width * .3, box.y + box.height * .5, { steps: 5 });
  await page.mouse.up({ button: 'middle' });
  await expect.poll(async () => (await savedSpatial(page)).view.target[0]).toBe(500);
  expect((await savedSpatial(page)).components).toEqual(model.components);
  await studio.getByRole('button', { name: '保存空间纽结', exact: true }).click();
  await expect(studio.getByTestId('spatial-notice')).toContainText('已保存');
  await page.reload();
  await expect.poll(async () => (await savedSpatial(page)).view.target[0]).toBe(500);
  await expect(studio.getByTestId('spatial-crossing')).toHaveCount(3);
});
