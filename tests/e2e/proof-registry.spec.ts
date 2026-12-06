import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import registry from '../../data/knowledge/theorems.json' with { type: 'json' };

test('filters proof coverage honestly and opens a missing topology theorem', async ({ page }) => {
  await page.goto('/#proofs');
  const workspace=page.getByTestId('proof-workspace');
  await expect(workspace.getByRole('heading',{name:'每一条结论，都有清楚的证明边界。'})).toBeVisible();
  await expect(workspace.locator('.proof-record')).toHaveCount(registry.records.length);
  await workspace.getByLabel('筛选证明完成状态').selectOption('D');
  await expect(workspace.locator('.proof-record')).toHaveCount(registry.summary.byStatus.D);
  await workspace.getByLabel('检索定理与 Lean 声明').fill('Reidemeister');
  await workspace.locator('.proof-record').filter({has:page.getByRole('heading',{name:'Reidemeister 定理',exact:true})}).click();
  await expect(workspace.locator('h1')).toHaveText('Reidemeister 定理');
  await expect(workspace.locator('.proof-title .proof-badge')).toHaveText('D · 证明尚未完成');
  await expect(workspace.getByRole('heading',{name:'尚未完成的证明义务'})).toBeVisible();
  await expect(workspace.locator('.proof-formal')).toHaveCount(0);
});

test('shows exact free-group Fox statement and downloads the real complete audited module', async ({ page }) => {
  await page.goto('/#theorem/abelianized-fox-product-rule');
  const workspace=page.getByTestId('proof-workspace');
  await expect(workspace.locator('h1')).toHaveText('交换化 Fox 乘积规则（自由群级）');
  await expect(workspace.locator('.proof-title .proof-badge')).toHaveText('A · 完整双重证明');
  await expect(workspace).toContainText('R 为交换环');
  const formal=workspace.locator('.proof-formal').filter({has:page.locator('summary code',{hasText:'KnotLab.FoxDerivative.groupDerivative_mul'})});
  await formal.locator('summary').click();
  await expect(formal.locator('pre').first()).toContainText('FreeGroup');
  await expect(formal).toContainText('import Mathlib.GroupTheory.FreeGroup.Basic');
  await expect(formal.locator('.lean-source pre')).toContainText('theorem groupDerivative_mul');
  const download=page.waitForEvent('download');
  await formal.getByRole('button',{name:'下载完整 Lean 模块',exact:true}).click();
  const file=await download;
  expect(file.suggestedFilename()).toBe('FoxDerivative.lean');
  expect(readFileSync((await file.path())!,'utf8')).toBe(readFileSync('formalization/KnotLab/FoxDerivative.lean','utf8'));
  await workspace.locator('.proof-audit summary').click();
  await expect(workspace.locator('.proof-audit')).toContainText(registry.audit.sourceHash);
  await workspace.getByRole('link',{name:'交换化 Fox 导数下降到自由群',exact:true}).click();
  await expect(workspace.locator('h1')).toHaveText('交换化 Fox 导数下降到自由群');
});

test('distinguishes the full noncommutative theorem from its formalized specialization', async ({ page }) => {
  await page.goto('/#theorem/fox-product-rule');
  const workspace=page.getByTestId('proof-workspace');
  await expect(workspace.locator('.proof-title .proof-badge')).toHaveText('B · 部分形式化');
  await expect(workspace.locator('#proof-statement').locator('..')).toContainText('非交换群环版本');
  await expect(workspace.locator('.proof-obligations')).toContainText('非交换群环');
  await page.goto('/#theorem/fox-wirtinger-row');
  await expect(workspace.locator('.proof-title .proof-badge')).toHaveText('A · 完整双重证明');
  await expect(workspace.getByRole('heading',{name:'正交叉的四个前缀贡献',exact:true})).toBeVisible();
  await workspace.getByRole('heading',{name:'负交叉使用相反的共轭指数',exact:true}).scrollIntoViewIfNeeded();
  await expect(workspace.getByRole('heading',{name:'负交叉使用相反的共轭指数',exact:true})).toBeVisible();
  await expect(workspace.locator('.katex-error')).toHaveCount(0);
});

test('supports native reading scroll, long code, mobile layout and the existing dark theme', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/#theorem/abelianized-fox-fundamental-identity');
  const workspace=page.getByTestId('proof-workspace');
  await expect(workspace.locator('h1')).toBeVisible();
  const scrollPosition=()=>workspace.evaluate(e=>e.scrollTop+(document.scrollingElement?.scrollTop??0));
  const before=await scrollPosition();
  await page.mouse.move(195,400);await page.mouse.wheel(0,700);
  await expect.poll(scrollPosition).toBeGreaterThan(before+200);
  const formal=workspace.locator('.proof-formal').last();
  await formal.locator('summary').click();
  await expect(formal.locator('.lean-source pre')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
  await page.evaluate(()=>document.documentElement.dataset.theme='dark');
  const colors=await workspace.evaluate(e=>({bg:getComputedStyle(e).backgroundColor,fg:getComputedStyle(e).color}));
  expect(colors.bg).toBe('rgb(25, 26, 42)');expect(colors.fg).toBe('rgb(238, 238, 250)');
  await expect(workspace.locator('.katex-error')).toHaveCount(0);
});
