# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: invariant-routes.spec.ts >> the four Kauffman panels preserve exact outside wiring and distinguish rule calculations from a general evaluator
- Location: tests/e2e/invariant-routes.spec.ts:52:1

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4193/#invariants
Call log:
  - navigating to "http://127.0.0.1:4193/#invariants", waiting until "load"

```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | 
  3  | test('one original trefoil supplies eight clickable Jones states and exact term provenance', async ({ page }, testInfo) => {
  4  |   await page.goto('/#invariants');
  5  |   const app = page.getByTestId('invariant-routes');
  6  |   await expect(app.getByTestId('ir-jones-result')).toBeVisible();
  7  |   await expect(app.getByTestId('ir-alexander-result')).toBeVisible();
  8  |   await app.getByRole('navigation', { name: 'Jones步骤' }).getByRole('button', { name: /八个状态/ }).click();
  9  |   const states = app.getByRole('table', { name: '同图的全部八个平滑状态' });
  10 |   await expect(states.locator('tbody tr')).toHaveCount(8);
  11 |   await states.getByRole('button', { name: 'BBB', exact: true }).click();
  12 |   await expect(app.locator('.ir-smoothing-result h3')).toContainText('状态 BBB');
  13 |   await page.screenshot({ path: testInfo.outputPath('jones-states-desktop.png'), fullPage: true });
  14 |   await app.getByRole('navigation', { name: 'Jones步骤' }).getByRole('button', { name: /A \/ B 平滑/ }).click();
  15 |   await app.getByRole('button', { name: 'C1 · A 平滑', exact: true }).click();
  16 |   await expect(app.locator('.ir-smoothing-result h3')).toContainText('状态 ABB');
  17 |   await app.getByRole('navigation', { name: 'Jones步骤' }).getByRole('button', { name: /换成 Jones 的 t/ }).click();
  18 |   await app.getByRole('group', { name: 'Jones 逐项换元' }).getByRole('button').first().click();
  19 |   await expect(app.getByTestId('ir-jones-term-trace')).toContainText('bracket 系数');
  20 |   await app.getByTestId('ir-jones-term-trace').getByRole('button').first().click();
  21 |   await expect(states).toBeVisible();
  22 |   await expect(app.locator('.katex-error')).toHaveCount(0);
  23 | });
  24 | 
  25 | test('Fox words, negative prefixes and matrix/minor cells locate the same actual crossing and generator arc', async ({ page }, testInfo) => {
  26 |   await page.goto('/#invariants');
  27 |   const app = page.getByTestId('invariant-routes');
  28 |   await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: 'Alexander 路线', exact: true }).click();
  29 |   const steps = app.getByRole('navigation', { name: 'Alexander步骤' });
  30 |   const generators = app.getByRole('group', { name: '定位真实生成弧' });
  31 |   await expect(generators.getByRole('button', { name: '定位生成弧 x1', exact: true })).toBeVisible();
  32 |   await expect.poll(async () => (await generators.getByRole('button', { name: '定位生成弧 x1', exact: true }).locator('.math').boundingBox())?.width ?? 0).toBeGreaterThan(12);
  33 |   await steps.getByRole('button', { name: /Alexander 矩阵/ }).click();
  34 |   await app.getByRole('button', { name: '矩阵 C2 x3', exact: true }).click();
  35 |   await expect(app.getByTestId('ir-selection')).toContainText('C2 与生成弧 x3');
  36 |   await expect(app.locator('.wirtinger-arc-handle.is-selected')).toHaveAttribute('aria-label', /纽结弧 x3/);
  37 |   await expect(app.locator('.ir-shared-diagram .crossing-handle[aria-pressed="true"]')).toHaveCount(1);
  38 |   await page.screenshot({ path: testInfo.outputPath('fox-cell-desktop.png'), fullPage: true });
  39 |   await steps.getByRole('button', { name: /逐字 Fox 微分/ }).click();
  40 |   await app.locator('.ir-fox-prefix tbody tr').nth(2).getByRole('button').first().click();
  41 |   await expect(app.getByTestId('ir-fox-prefix-explanation')).toContainText('负字母');
  42 |   await steps.getByRole('button', { name: /取一个余子式/ }).click();
  43 |   await app.getByRole('button', { name: '余子式 C1 x1', exact: true }).click();
  44 |   await expect(app.getByTestId('ir-selection')).toContainText('C1 与生成弧 x1');
  45 |   await expect(app.getByRole('link', { name: /定理、证明与 Lean/ })).toHaveAttribute('href', '#theorem/alexander-cofactor-theorem');
  46 |   await steps.getByRole('button', { name: /核验这次计算/ }).click();
  47 |   await expect(app.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true })).toBeEnabled();
  48 |   await expect(app.getByTestId('drawing-fox-certificate-status')).toContainText('尚未提交');
  49 |   await expect(app.locator('.katex-error')).toHaveCount(0);
  50 | });
  51 | 
  52 | test('the four Kauffman panels preserve exact outside wiring and distinguish rule calculations from a general evaluator', async ({ page }, testInfo) => {
> 53 |   await page.goto('/#invariants');
     |              ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4193/#invariants
  54 |   const app = page.getByTestId('invariant-routes');
  55 |   await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: '二元 Kauffman', exact: true }).click();
  56 |   const panels = app.locator('.ir-four-diagrams svg');
  57 |   await expect(panels).toHaveCount(4);
  58 |   const outside = await panels.evaluateAll(nodes => nodes.map(node => [...node.querySelectorAll('.ir-outside path')].map(path => path.getAttribute('d'))));
  59 |   expect(outside.slice(1)).toEqual([outside[0], outside[0], outside[0]]);
  60 |   await expect(app).toContainText('无向局部关系');
  61 |   await app.getByRole('button', { name: '负卷曲', exact: true }).click();
  62 |   await expect(app.getByTestId('kauffman-curl-ledger')).toContainText('负');
  63 |   await expect(app.getByTestId('kauffman-curl-ledger').locator('li').last().locator('[data-math-source]')).toHaveAttribute('data-math-source', /\(a\)\(a\^\{-1\}\)=1$/);
  64 |   await page.screenshot({ path: testInfo.outputPath('kauffman-negative-curl-desktop.png'), fullPage: true });
  65 |   await app.getByRole('button', { name: '无卷曲单圆', exact: true }).click();
  66 |   await expect(app.getByRole('img', { name: '有向的无卷曲单圆', exact: true })).toBeVisible();
  67 |   await expect(app).toContainText('没有实现任意输入的二元 Kauffman 多项式');
  68 |   await expect(app.getByRole('link', { name: /定理、证明与 Lean/ })).toHaveAttribute('href', '#theorem/kauffman-ri-normalization');
  69 |   await expect(app.locator('.katex-error')).toHaveCount(0);
  70 | });
  71 | 
  72 | test('mobile routes contain their formulas and preserve the selected Fox cell across a proof visit', async ({ page }, testInfo) => {
  73 |   await page.setViewportSize({ width: 390, height: 844 });
  74 |   await page.goto('/#invariants');
  75 |   const app = page.getByTestId('invariant-routes');
  76 |   await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: 'Alexander 路线', exact: true }).click();
  77 |   await app.getByRole('navigation', { name: 'Alexander步骤' }).getByRole('button', { name: /Alexander 矩阵/ }).click();
  78 |   await app.getByRole('button', { name: '矩阵 C2 x3', exact: true }).click();
  79 |   const proof = app.getByRole('link', { name: /定理、证明与 Lean/ });
  80 |   await proof.click();
  81 |   await expect(page).toHaveURL(/#theorem\/fox-wirtinger-row$/);
  82 |   await page.goBack();
  83 |   await expect(app.getByTestId('ir-selection')).toContainText('C2 与生成弧 x3');
  84 |   const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth,
  85 |     overflowing: [...document.querySelectorAll('body *')].map(element => ({ tag: element.tagName, className: element.getAttribute('class'),
  86 |       right: element.getBoundingClientRect().right, left: element.getBoundingClientRect().left, width: element.getBoundingClientRect().width }))
  87 |       .filter(box => box.right > innerWidth + 1 && box.width > 0).slice(0, 12) }));
  88 |   expect(dimensions.document, JSON.stringify(dimensions)).toBeLessThanOrEqual(dimensions.viewport + 1);
  89 |   await page.screenshot({ path: testInfo.outputPath('fox-cell-mobile-390.png'), fullPage: true });
  90 |   await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: '二元 Kauffman', exact: true }).click();
  91 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  92 |   await expect(app.locator('.katex-error')).toHaveCount(0);
  93 |   await page.screenshot({ path: testInfo.outputPath('kauffman-mobile-390.png'), fullPage: true });
  94 | });
  95 | 
```