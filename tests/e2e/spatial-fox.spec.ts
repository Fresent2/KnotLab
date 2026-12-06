import { expect, test, type Page } from '@playwright/test';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { foxCertificateTheorem, type DrawingFoxCertificate } from '../../packages/certificate-engine/fox';
import { spatialInputKey } from '../../packages/geometry-engine/spatial';
import { closeSpatialPanel, drawSpatialUnknot, savedSpatial, spatialStudio } from './spatial-support';

const binary = new URL(`../../formalization/.lake/build/bin/${process.platform === 'win32' ? 'knotcheck.exe' : 'knotcheck'}`, import.meta.url);
const evidenceDirectory = resolve(process.env.KNOTLAB_SPATIAL_FOX_EVIDENCE_DIR ?? 'evidence/iteration-06/fox');
async function submitCurrent(page: Page) {
  const studio = spatialStudio(page);
  const pending = page.waitForResponse(response => response.url().endsWith('/api/verify-fox') && response.request().method() === 'POST');
  await studio.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
  const response = await pending, submitted = response.request().postDataJSON() as DrawingFoxCertificate, reply = await response.json();
  expect(response.ok()).toBe(true);
  expect(reply).toMatchObject({ status: 'accepted', theorem: foxCertificateTheorem, inputKey: submitted.inputKey });
  await expect(studio.getByTestId('drawing-fox-certificate-status')).toHaveText('Lean 已核验当前 Fox 计算');
  return { submitted, reply };
}

test.describe('actual Lean certificates reached from xyz spatial curves', () => {
  test.skip(!existsSync(binary), 'Real fixed-toolchain knotcheck is absent. A skip does not count as actual acceptance.');
  test.beforeEach(() => {
    mkdirSync(evidenceDirectory, { recursive: true });
    test.info().annotations.push({ type: 'scope', description: 'Actual compiled Lean checker via local HTTP bridge. No intercepted or fabricated acceptance. Geometry remains numerical.' });
  });

  test('a mouse-built curve across XY and XZ reaches the real Lean empty-determinant checker', async ({ page }, info) => {
    const studio = await drawSpatialUnknot(page);
    await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
    await expect(studio.getByTestId('drawing-jones')).toBeVisible(); await closeSpatialPanel(studio);
    await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
    await expect(studio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('1');
    const receipt = await submitCurrent(page), model = await savedSpatial(page);
    expect(model.components[0].points.some((point: { z: number }) => point.z !== 0)).toBe(true);
    expect(receipt.submitted.diagram.isolatedCircles).toBe(1);
    expect(receipt.submitted.raw).toEqual([[0, '1']]);
    const report = { mocked: false, inputMethod: 'real mouse clicks from blank on XY and XZ work planes',
      spatialModel: model, spatialInputKey: spatialInputKey(model), ...receipt,
      scope: 'Lean checks extracted Fox algebra; the xyz embedding and projection are numerically checked, not formally proved.' };
    const body = JSON.stringify(report, null, 2) + '\n';
    writeFileSync(resolve(evidenceDirectory, 'spatial-mouse-unknot-receipt.json'), body);
    await info.attach('actual spatial mouse receipt', { body, contentType: 'application/json' });
  });

  test('depth-only edits withdraw actual Lean acceptance even when the exact planar claim stays identical', async ({ page }, info) => {
    await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
    const calculate = studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true });
    await calculate.click(); await expect(studio.getByTestId('drawing-jones')).toBeVisible(); await closeSpatialPanel(studio);
    await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
    await expect(studio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('t^{-1}-1+t');
    const first = await submitCurrent(page), before = await savedSpatial(page);
    // Keep the certificate panel mounted throughout this edit. Its key includes xyz.
    await studio.locator('.spatial-coordinate-editor>summary').click();
    await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
    await expect(studio.getByTestId('drawing-fox-certificate-status')).toHaveText('Lean 已核验当前 Fox 计算');
    const z = Number(await studio.getByLabel('控制点 Z 坐标', { exact: true }).inputValue()) + .01;
    await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill(String(z));
    await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
    await expect(studio.getByTestId('drawing-fox-certificate-status')).toHaveText('当前 Fox 计算尚未提交 Lean');
    await expect(studio.getByTestId('drawing-alexander')).toHaveCount(0);
    await expect.poll(async () => (await savedSpatial(page)).components[0].points[0].z).toBe(z);
    const after = await savedSpatial(page); expect(spatialInputKey(after)).not.toBe(spatialInputKey(before));
    await calculate.click(); await expect(studio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('t^{-1}-1+t');
    await expect(studio.getByTestId('drawing-fox-certificate-status')).toHaveText('当前 Fox 计算尚未提交 Lean');
    const second = await submitCurrent(page);
    expect(second.submitted.inputKey).toBe(first.submitted.inputKey);
    const body = JSON.stringify({ mocked: false, before, after, first, second,
      identicalPlanarClaim: true, distinctSpatialInput: true, scope: 'Each spatial input requires fresh computation and receipt, even when its extracted 2D claim is unchanged.' }, null, 2) + '\n';
    writeFileSync(resolve(evidenceDirectory, 'spatial-depth-only-receipts.json'), body);
    await info.attach('actual depth-only input binding', { body, contentType: 'application/json' });
  });
});
