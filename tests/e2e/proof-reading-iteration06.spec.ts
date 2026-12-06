import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('reads the complete van Kampen proof with its construction diagram and in-page navigation', async ({ page }) => {
  await page.goto('/#theorem/van-kampen');
  const workspace = page.getByTestId('proof-workspace');
  await expect(workspace.locator('.proof-title .proof-badge')).toHaveText('C · 尚待形式化');
  await expect(workspace.getByRole('heading', { name: '为什么需要这个结论' })).toBeVisible();
  const diagram = workspace.locator('[data-figure-id="van-kampen-cover"] img');
  await diagram.scrollIntoViewIfNeeded();
  await expect.poll(() => diagram.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await workspace.getByRole('navigation', { name: '定理页内导航' }).getByRole('button', { name: '自然语言证明' }).click();
  await expect(workspace.locator('#proof-natural')).toBeFocused();
  await expect(page).toHaveURL(/#theorem\/van-kampen$/);
  await expect(workspace).toContainText('每个小格边界的目标字等于单位元');
  await expect(workspace).toContainText('存在、唯一及同构');
  await expect(workspace.locator('.proof-formal')).toHaveCount(0);
  await expect(workspace.locator('.katex-error')).toHaveCount(0);
});

test('keeps RIII Lean collapsed by default and downloads the actual partially formalized module', async ({ page }) => {
  await page.goto('/#theorem/bracket-r3-invariance');
  const workspace = page.getByTestId('proof-workspace');
  await expect(workspace.locator('.proof-title .proof-badge')).toHaveText('B · 部分形式化');
  await expect(workspace.locator('.proof-step-code details[open], .proof-formal[open]')).toHaveCount(0);
  await expect(workspace).toContainText('完整追踪三层回接的接线');
  const formal = workspace.locator('.proof-formal').filter({ has: page.locator('summary code', { hasText: 'KnotLab.LocalSkein.braid_relation' }) });
  await formal.locator('summary').click();
  await expect(formal.locator('pre').first()).toContainText('e * f * e = e');
  await expect(formal.locator('pre').first()).toContainText('f * e * f = f');
  await expect(formal.locator('pre').first()).toContainText('Algebra');
  await expect(formal).toContainText('import Mathlib.Tactic.Module');
  const pending = page.waitForEvent('download');
  await formal.getByRole('button', { name: '下载完整 Lean 模块', exact: true }).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe('LocalSkein.lean');
  expect(readFileSync((await file.path())!, 'utf8')).toBe(readFileSync('formalization/KnotLab/LocalSkein.lean', 'utf8'));
  await expect(workspace.locator('.proof-obligations')).toContainText('六端口');
});

test('shows the unproved Reidemeister input next to the complete conditional Jones derivation', async ({ page }) => {
  await page.goto('/#theorem/jones-topological-invariance');
  const workspace = page.getByTestId('proof-workspace');
  const dependency = workspace.getByLabel('尚未在项目内部闭合的证明依赖');
  await expect(dependency).toContainText('Reidemeister 定理');
  await expect(dependency.locator('.proof-badge')).toHaveText('D · 证明尚未完成');
  await dependency.getByRole('link', { name: 'Reidemeister 定理', exact: true }).click();
  await expect(workspace.locator('h1')).toHaveText('Reidemeister 定理');
  await expect(workspace.locator('#proof-natural')).toContainText('尚未完成');
});

test('restores a long proof reading position and keeps formulas inside the mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#theorem/mayer-vietoris-sequence');
  const workspace = page.getByTestId('proof-workspace');
  await expect(workspace.locator('h1')).toHaveText('奇异同调Mayer–Vietoris长正合列');
  await workspace.getByRole('heading', { name: '真正的短正合列', exact: false }).scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(600);
  const readingPosition = await page.evaluate(() => window.scrollY);
  // A route change leaves the current page without scrolling to a top link;
  // returning should restore the native document position saved by reading.
  await page.evaluate(() => { window.location.hash = '#theorem/abelianization-h-one'; });
  await expect(workspace.locator('h1')).toHaveText('第一同调与基本群的交换化');
  await page.evaluate(() => { window.location.hash = '#theorem/mayer-vietoris-sequence'; });
  await expect(workspace.locator('h1')).toHaveText('奇异同调Mayer–Vietoris长正合列');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(readingPosition - 100);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await expect(workspace.locator('.katex-error')).toHaveCount(0);
});
