import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('serves the seven-unit academy and audited proof module from an ordinary static subpath', async ({ page }) => {
  const failures: string[] = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('response', response => { if (response.status() >= 400) failures.push(String(response.status()) + ' ' + response.url()); });
  await page.goto('./#academy');
  const academy = page.getByRole('region', { name: '七单元学习路线' });
  await expect(academy.locator('.learning-stage')).toHaveCount(7);
  await expect(academy.getByRole('heading', { name: '从一条曲线，走进低维拓扑', exact: true })).toBeVisible();
  await academy.getByRole('link', { name: '全库证明完成情况', exact: true }).click();
  await page.getByLabel('检索定理与 Lean 声明').fill('fox-wirtinger-row');
  await page.locator('a.proof-record[href="#theorem/fox-wirtinger-row"]').click();
  const workspace = page.getByTestId('proof-workspace');
  await expect(workspace.locator('.proof-title .proof-badge')).toHaveText('A · 完整双重证明');
  const formal = workspace.locator('.proof-formal').first();
  await formal.locator('summary').click();
  await expect(formal.locator('.lean-source pre')).toContainText('theorem');
  const pending = page.waitForEvent('download');
  await formal.getByRole('button', { name: '下载完整 Lean 模块', exact: true }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('FoxDerivative.lean');
  expect(readFileSync((await download.path())!, 'utf8')).toBe(readFileSync('formalization/KnotLab/FoxDerivative.lean', 'utf8'));
  await page.reload();
  await expect(workspace.locator('.proof-title .proof-badge')).toHaveText('A · 完整双重证明');
  expect(failures).toEqual([]);
});
