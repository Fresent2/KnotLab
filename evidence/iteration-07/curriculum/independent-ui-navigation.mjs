/** Independent development usability review. No application/data mutation. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';
import { chromium, expect } from '@playwright/test';

const directory = 'evidence/iteration-07/curriculum';
mkdirSync(directory, { recursive: true });
const server = await createServer({ root: 'apps/web', server: { host: '127.0.0.1', port: 4196, strictPort: true } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
const report = { timeUTC: new Date().toISOString(), kind: 'independent-development-usability-review', browser: browser.version(), humanParticipants: 0, observations: [], pageErrors: [], findings: [] };
page.on('pageerror', error => report.pageErrors.push(error.message));
const studio = page.getByRole('region', { name: '三维空间纽结建模实验室', exact: true });
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('knotlab-spatial-v1')));
const sameComponents = async expected => expect.poll(async () => (await saved())?.components).toEqual(expected);
const closePanel = async () => { const close = studio.getByRole('button', { name: '关闭空间数学面板', exact: true }); if (await close.isVisible()) await close.click(); };
const download = async (button, expectedName) => {
  const promise = page.waitForEvent('download'); await button.click(); const item = await promise;
  expect(item.suggestedFilename()).toBe(expectedName);
  const bytes = readFileSync(await item.path());
  report.observations.push({ check: 'actual download', filename: item.suggestedFilename(), bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
  return bytes;
};
const fileEntry = async (button, inputLabel) => {
  const promise = page.waitForEvent('filechooser'); await button.click(); const chooser = await promise;
  expect(await chooser.element().getAttribute('aria-label')).toBe(inputLabel);
  expect(await chooser.element().getAttribute('accept')).toBe('application/json,.json');
  await chooser.setFiles([]);
  report.observations.push({ check: 'actual file chooser', inputLabel });
};
try {
  await page.goto('http://127.0.0.1:4196/#spatial?example=trefoil');
  await expect(studio.getByTestId('spatial-counts')).toContainText('3 交叉');
  await expect.poll(async () => (await saved())?.components[0].points.length).toBe(36);
  const original = await saved();
  await studio.locator('.spatial-coordinate-editor summary').click();
  await studio.getByLabel('活动控制点', { exact: true }).selectOption('3');
  await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill(String(original.components[0].points[3].z + .05));
  await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  await expect.poll(async () => (await saved()).components[0].points[3].z).toBe(original.components[0].points[3].z + .05);
  const edited = await saved();
  await studio.getByRole('button', { name: '投影证据', exact: true }).click();
  await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  const evidence = studio.getByTestId('projection-evidence-decision');
  await expect(evidence).toHaveAttribute('data-status', 'verified');
  await studio.locator('.evidence-crossing-list summary').first().click();
  await expect(studio.locator('.evidence-crossing-list details').first()).toHaveAttribute('open', '');
  await studio.getByTestId('spatial-canvas').scrollIntoViewIfNeeded();
  await page.screenshot({ path: directory + '/independent-projection-highlight-desktop.png' });
  const projectionBytes = await download(studio.getByRole('button', { name: '导出投影证据', exact: true }), 'KnotLab-projection-evidence.json');
  const projection = JSON.parse(projectionBytes.toString());
  expect(projection.crossings.length).toBe(3);
  expect(projection.enumeration.totalPairs).toBe(630);
  report.observations.push({ check: 'selected crossing data', firstCrossing: projection.crossings[0].key, overEdge: projection.crossings[0].overEdge, underEdge: projection.crossings[0].underEdge, totalPairs: projection.enumeration.totalPairs });
  await fileEntry(studio.getByRole('button', { name: '导入并复核投影证据', exact: true }), '导入投影证据文件');

  await studio.getByRole('link', { name: '阅读投影参数、深度与四端口', exact: true }).click();
  await expect(page).toHaveURL(/#course\/crossing-arrows$/);
  const lecture = page.locator('[data-lecture-section="iteration07-projection-local-hand-calculation"]');
  await lecture.scrollIntoViewIfNeeded();
  const figure = lecture.locator('[data-figure-id="projection-evidence-ports"]');
  await figure.locator('summary').click();
  await figure.scrollIntoViewIfNeeded();
  const reader = page.getByTestId('knowledge-reader');
  const readingPosition = await reader.evaluate(element => element.scrollTop);
  await page.screenshot({ path: directory + '/independent-course-reading-position.png' });
  await page.getByRole('button', { name: '返回工作台', exact: true }).click();
  await expect(studio).toBeVisible();
  await sameComponents(edited.components);
  await expect(studio.getByLabel('活动控制点', { exact: true })).toHaveValue('3');
  await expect(evidence).toHaveAttribute('data-current', 'true');
  await expect(studio.locator('.evidence-crossing-list details').first()).toHaveAttribute('open', '');
  await studio.getByRole('link', { name: '阅读投影参数、深度与四端口', exact: true }).click();
  await expect.poll(async () => Math.abs(await reader.evaluate(element => element.scrollTop) - readingPosition)).toBeLessThan(3);
  const disclosureRestored = await figure.locator('details').evaluate(element => element.open);
  if (!disclosureRestored) { report.findings.push('Textbook figure source disclosure closed after leaving and returning to the course.'); await figure.locator('summary').click(); }
  report.observations.push({ check: 'course round trip', readingPosition, restoredPosition: await reader.evaluate(element => element.scrollTop), selectedPoint: 3, disclosureRestored, editedModelPreserved: true, evidenceSelectionPreserved: true });
  const svg = await download(figure.locator('a[download]'), 'projection-evidence-ports.svg');
  expect(svg.toString()).toContain('PD 读取端口顺序');
  expect(svg.equals(readFileSync('apps/web/public/figures/iteration-07/projection-evidence-ports.svg'))).toBe(true);
  await page.getByRole('button', { name: '返回工作台', exact: true }).click();
  await closePanel();
  await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click();
  await sameComponents(original.components);
  await studio.getByRole('button', { name: '重做空间编辑', exact: true }).click();
  await sameComponents(edited.components);
  report.observations.push({ check: 'history after reading', undoRestoresOriginal: true, redoRestoresEdited: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await studio.getByRole('button', { name: '投影证据', exact: true }).click();
  await expect(evidence).toHaveAttribute('data-current', 'true');
  if (!await studio.locator('.evidence-crossing-list details').first().evaluate(element => element.open)) await studio.locator('.evidence-crossing-list summary').first().click();
  const fraction = studio.locator('.evidence-crossing-list details[open] code').first();
  await fraction.scrollIntoViewIfNeeded();
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.getByRole('button', { name: '切换深色主题', exact: true }).click();
    await fraction.hover(); await page.mouse.wheel(250, 0);
    const layout = await fraction.evaluate(element => ({
      viewport: innerWidth, body: document.documentElement.scrollWidth,
      width: element.clientWidth, content: element.scrollWidth, offset: element.scrollLeft,
      foreground: getComputedStyle(element).color, panel: getComputedStyle(element.closest('.spatial-floating-panel')).backgroundColor,
    }));
    expect(layout.body).toBeLessThanOrEqual(390);
    if (layout.content > layout.width) { await expect.poll(() => fraction.evaluate(element => element.scrollLeft)).toBeGreaterThan(0); layout.offset = await fraction.evaluate(element => element.scrollLeft); }
    else report.findings.push('The ' + theme + ' mobile exact fraction wraps at arbitrary digits instead of providing a local horizontal scroll area.');
    await page.screenshot({ path: directory + '/independent-fraction-mobile-' + theme + '.png' });
    report.observations.push({ check: 'mobile exact fraction local scroll', theme, ...layout });
  }
  await studio.getByRole('button', { name: '在空间中查看这两条边', exact: true }).click();
  const panelStillOpen = await studio.getByRole('button', { name: '关闭空间数学面板', exact: true }).isVisible();
  if (panelStillOpen) report.findings.push('The mobile locate-crossing button keeps the full evidence panel open over the space canvas.');
  await expect(studio.locator('.spatial-canvas-host')).toHaveAttribute('data-evidence-edge-count', '2');
  await expect(studio.getByTestId('spatial-canvas')).toBeInViewport({ ratio: .3 });
  report.observations.push({ check: 'mobile locate crossing', panelStillOpen, highlightedEdges: 2, canvasVisibleInViewport: true });
  await page.screenshot({ path: directory + '/independent-projection-highlight-mobile.png' });
  await closePanel();
  await fileEntry(studio.getByRole('button', { name: '导入三维 JSON', exact: true }), '导入空间纽结文件');
  const modelBytes = await download(studio.getByRole('button', { name: '导出三维 JSON', exact: true }), 'KnotLab-spatial-knot.json');
  expect(JSON.parse(modelBytes.toString()).components).toEqual(edited.components);
  await studio.getByRole('button', { name: '验证局部变形', exact: true }).click();
  await studio.getByLabel('局部变形实验', { exact: true }).selectOption('safe');
  await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'certified');
  const motionBytes = await download(studio.getByRole('button', { name: '导出运动见证', exact: true }), 'KnotLab-vertex-motion-witness.json');
  expect(JSON.parse(motionBytes.toString()).status).toBe('certified');
  await fileEntry(studio.getByRole('button', { name: '导入并复核运动见证', exact: true }), '导入运动见证文件');
  await expect(page.locator('.katex-error')).toHaveCount(0);
  expect(report.pageErrors).toEqual([]);
  report.passed = report.findings.length === 0;
} catch (error) {
  report.passed = false; report.failure = error.message;
  await page.screenshot({ path: directory + '/independent-ui-navigation-failure.png' }).catch(() => {});
  throw error;
} finally {
  writeFileSync(directory + '/independent-ui-navigation.json', JSON.stringify(report, null, 2) + '\n');
  await browser.close(); await server.close();
}
