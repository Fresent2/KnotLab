import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';
import { closeSpatialPanel, savedSpatial, spatialStudio } from '../e2e/spatial-support';

test('real Firefox reports its actual WebGL capability and still calculates current xyz and projection', async ({ page, browser }) => {
  await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  const webgl2 = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  await fs.mkdir('evidence/iteration-07/firefox', { recursive: true });
  await fs.writeFile('evidence/iteration-07/firefox/runtime.json', JSON.stringify({ browser: 'Firefox', version: browser.version(), webgl2,
    scope: webgl2 ? 'Observed WebGL availability; this subset exercises numeric edits and evidence' : 'No native WebGL in this execution environment; real numeric/projection/Worker/fallback/reading paths tested, 3D mouse rendering untested' }, null, 2) + '\n');
  if (!webgl2) await expect(studio.locator('.spatial-webgl-error')).toBeVisible();
  await studio.locator('.spatial-coordinate-editor>summary').click(); await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
  const z = Number(await studio.getByLabel('控制点 Z 坐标', { exact: true }).inputValue()) + .05;
  await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill(String(z)); await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  await expect.poll(async () => (await savedSpatial(page)).components[0].points[0].z).toBe(z);
  await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await page.screenshot({ path: 'evidence/iteration-07/firefox/fallback-and-real-jones.png', fullPage: true });
});

test('Firefox exact motion Worker distinguishes safe, blocked and uncertain and keeps undo history', async ({ page }) => {
  await page.goto('/#spatial'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '验证局部变形', exact: true }).click();
  for (const [id, expected] of [['safe', 'certified'], ['blocked', 'blocked'], ['uncertain', 'uncertain']] as const) {
    await studio.getByLabel('局部变形实验', { exact: true }).selectOption(id);
    await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
    await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', expected);
    if (id === 'safe') {
      await studio.getByRole('button', { name: '确认应用已认证的移动', exact: true }).click();
      await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(1);
      await closeSpatialPanel(studio); await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click();
      await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(0);
    } else {
      await expect(studio.getByRole('button', { name: '确认应用已认证的移动', exact: true })).toHaveCount(0);
      if (id === 'blocked') await expect(studio.getByTestId('motion-collision')).toContainText('t = 1/2');
      await closeSpatialPanel(studio);
    }
  }
});

test('Firefox independently enumerates and rechecks exported projection evidence', async ({ page }) => {
  await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '投影证据', exact: true }).click();
  await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  await expect(studio.getByTestId('projection-evidence-decision')).toHaveAttribute('data-status', 'verified');
  const waiting = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出投影证据', exact: true }).click();
  const body = await fs.readFile((await (await waiting).path())!, 'utf8');
  expect(JSON.parse(body).enumeration.totalPairs).toBe(630);
  await studio.getByLabel('导入投影证据文件', { exact: true }).setInputFiles({ name: 'projection.json', mimeType: 'application/json', buffer: Buffer.from(body) });
  await expect(studio.getByTestId('projection-recheck-status')).toContainText('一致');
});

test('Firefox keeps old exact surgery controls and course deep links functional', async ({ page }) => {
  await page.goto('/#surgery/dehn?p=5&q=2');
  const lab = page.getByRole('region', { name: 'Dehn 斜率实验', exact: true });
  await expect(lab.getByTestId('dehn-homology').locator('annotation')).toContainText(['H_1(M_{p/q}(K);\\mathbb Z)\\cong \\mathbb Z/5\\mathbb Z']);
  await lab.getByRole('button', { name: '2/4 · 检查本原性', exact: true }).click();
  await expect(lab.getByTestId('dehn-homology')).toHaveCount(0);
  await page.goto('/#course/fox-calculus'); await expect(page.locator('.course-article')).toBeVisible();
  await expect(page.locator('.course-article .katex-error')).toHaveCount(0);
  await expect(page.locator('.course-article')).toContainText('前缀');
});

test('Firefox at 390px in dark mode preserves new mathematical figures and evidence without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.addInitScript(() => localStorage.setItem('knotlab-theme', 'dark'));
  await page.goto('/#course/local-moves'); await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.course-article .katex-error')).toHaveCount(0);
  await expect(page.locator('.course-article img[src*="motion-swept-safe"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await fs.mkdir('evidence/iteration-07/firefox', { recursive: true });
  await page.screenshot({ path: 'evidence/iteration-07/firefox/course-mobile-dark.png', fullPage: true });
  await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  await expect(studio.getByTestId('projection-evidence-decision')).toHaveAttribute('data-status', 'verified');
  await studio.locator('.evidence-crossing-list summary').first().click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'evidence/iteration-07/firefox/evidence-mobile-dark.png', fullPage: true });
});
