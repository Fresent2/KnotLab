# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: spatial-and-reading.spec.ts >> real Firefox reports its actual WebGL capability and still calculates current xyz and projection
- Location: tests/firefox/spatial-and-reading.spec.ts:5:1

# Error details

```
Error: page.goto: Navigation to "http://127.0.0.1:4190/#spatial?example=trefoil" is interrupted by another navigation to "http://127.0.0.1:4190/#spatial?example=trefoil"
Call log:
  - navigating to "http://127.0.0.1:4190/#spatial?example=trefoil", waiting until "load"

```

# Page snapshot

```yaml
- article [ref=e3]:
  - generic [ref=e6]:
    - heading "This address is restricted" [level=1] [ref=e7]
    - paragraph [ref=e8]: This address uses a network port which is normally used for purposes other than Web browsing. Nightly has canceled the request for your protection.
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | import fs from 'node:fs/promises';
  3  | import { closeSpatialPanel, savedSpatial, spatialStudio } from '../e2e/spatial-support';
  4  | 
  5  | test('real Firefox reports its actual WebGL capability and still calculates current xyz and projection', async ({ page, browser }) => {
> 6  |   await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
     |              ^ Error: page.goto: Navigation to "http://127.0.0.1:4190/#spatial?example=trefoil" is interrupted by another navigation to "http://127.0.0.1:4190/#spatial?example=trefoil"
  7  |   const webgl2 = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  8  |   await fs.mkdir('evidence/iteration-07/firefox', { recursive: true });
  9  |   await fs.writeFile('evidence/iteration-07/firefox/runtime.json', JSON.stringify({ browser: 'Firefox', version: browser.version(), webgl2,
  10 |     scope: webgl2 ? 'Observed WebGL availability; this subset exercises numeric edits and evidence' : 'No native WebGL in this execution environment; real numeric/projection/Worker/fallback/reading paths tested, 3D mouse rendering untested' }, null, 2) + '\n');
  11 |   if (!webgl2) await expect(studio.locator('.spatial-webgl-error')).toBeVisible();
  12 |   await studio.locator('.spatial-coordinate-editor>summary').click(); await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
  13 |   const z = Number(await studio.getByLabel('控制点 Z 坐标', { exact: true }).inputValue()) + .05;
  14 |   await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill(String(z)); await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  15 |   await expect.poll(async () => (await savedSpatial(page)).components[0].points[0].z).toBe(z);
  16 |   await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  17 |   await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  18 |   await page.screenshot({ path: 'evidence/iteration-07/firefox/fallback-and-real-jones.png', fullPage: true });
  19 | });
  20 | 
  21 | test('Firefox exact motion Worker distinguishes safe, blocked and uncertain and keeps undo history', async ({ page }) => {
  22 |   await page.goto('/#spatial'); const studio = spatialStudio(page);
  23 |   await studio.getByRole('button', { name: '验证局部变形', exact: true }).click();
  24 |   for (const [id, expected] of [['safe', 'certified'], ['blocked', 'blocked'], ['uncertain', 'uncertain']] as const) {
  25 |     await studio.getByLabel('局部变形实验', { exact: true }).selectOption(id);
  26 |     await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  27 |     await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', expected);
  28 |     if (id === 'safe') {
  29 |       await studio.getByRole('button', { name: '确认应用已认证的移动', exact: true }).click();
  30 |       await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(1);
  31 |       await closeSpatialPanel(studio); await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click();
  32 |       await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(0);
  33 |     } else {
  34 |       await expect(studio.getByRole('button', { name: '确认应用已认证的移动', exact: true })).toHaveCount(0);
  35 |       if (id === 'blocked') await expect(studio.getByTestId('motion-collision')).toContainText('t = 1/2');
  36 |       await closeSpatialPanel(studio);
  37 |     }
  38 |   }
  39 | });
  40 | 
  41 | test('Firefox independently enumerates and rechecks exported projection evidence', async ({ page }) => {
  42 |   await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  43 |   await studio.getByRole('button', { name: '投影证据', exact: true }).click();
  44 |   await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  45 |   await expect(studio.getByTestId('projection-evidence-decision')).toHaveAttribute('data-status', 'verified');
  46 |   const waiting = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出投影证据', exact: true }).click();
  47 |   const body = await fs.readFile((await (await waiting).path())!, 'utf8');
  48 |   expect(JSON.parse(body).enumeration.totalPairs).toBe(630);
  49 |   await studio.getByLabel('导入投影证据文件', { exact: true }).setInputFiles({ name: 'projection.json', mimeType: 'application/json', buffer: Buffer.from(body) });
  50 |   await expect(studio.getByTestId('projection-recheck-status')).toContainText('一致');
  51 | });
  52 | 
  53 | test('Firefox keeps old exact surgery controls and course deep links functional', async ({ page }) => {
  54 |   await page.goto('/#surgery/dehn?p=5&q=2');
  55 |   const lab = page.getByRole('region', { name: 'Dehn 斜率实验', exact: true });
  56 |   await expect(lab.getByTestId('dehn-homology').locator('annotation')).toContainText(['H_1(M_{p/q}(K);\\mathbb Z)\\cong \\mathbb Z/5\\mathbb Z']);
  57 |   await lab.getByRole('button', { name: '2/4 · 检查本原性', exact: true }).click();
  58 |   await expect(lab.getByTestId('dehn-homology')).toHaveCount(0);
  59 |   await page.goto('/#course/fox-calculus'); await expect(page.locator('.course-article')).toBeVisible();
  60 |   await expect(page.locator('.course-article .katex-error')).toHaveCount(0);
  61 |   await expect(page.locator('.course-article')).toContainText('前缀');
  62 | });
  63 | 
  64 | test('Firefox at 390px in dark mode preserves new mathematical figures and evidence without page overflow', async ({ page }) => {
  65 |   await page.setViewportSize({ width: 390, height: 844 }); await page.addInitScript(() => localStorage.setItem('knotlab-theme', 'dark'));
  66 |   await page.goto('/#course/local-moves'); await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  67 |   await expect(page.locator('.course-article .katex-error')).toHaveCount(0);
  68 |   await expect(page.locator('.course-article img[src*="motion-safe-sweep"]')).toBeVisible();
  69 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  70 |   await fs.mkdir('evidence/iteration-07/firefox', { recursive: true });
  71 |   await page.screenshot({ path: 'evidence/iteration-07/firefox/course-mobile-dark.png', fullPage: true });
  72 |   await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  73 |   await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  74 |   await expect(studio.getByTestId('projection-evidence-decision')).toHaveAttribute('data-status', 'verified');
  75 |   await studio.locator('.evidence-crossing-list summary').first().click();
  76 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  77 |   await page.screenshot({ path: 'evidence/iteration-07/firefox/evidence-mobile-dark.png', fullPage: true });
  78 | });
  79 | 
```