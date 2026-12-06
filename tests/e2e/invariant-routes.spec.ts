import { expect, test } from '@playwright/test';

test('one original trefoil supplies eight clickable Jones states and exact term provenance', async ({ page }, testInfo) => {
  await page.goto('/#invariants');
  const app = page.getByTestId('invariant-routes');
  await expect(app.getByTestId('ir-jones-result')).toBeVisible();
  await expect(app.getByTestId('ir-alexander-result')).toBeVisible();
  await app.getByRole('navigation', { name: 'Jones步骤' }).getByRole('button', { name: /八个状态/ }).click();
  const states = app.getByRole('table', { name: '同图的全部八个平滑状态' });
  await expect(states.locator('tbody tr')).toHaveCount(8);
  await states.getByRole('button', { name: 'BBB', exact: true }).click();
  await expect(app.locator('.ir-smoothing-result h3')).toContainText('状态 BBB');
  await page.screenshot({ path: testInfo.outputPath('jones-states-desktop.png'), fullPage: true });
  await app.getByRole('navigation', { name: 'Jones步骤' }).getByRole('button', { name: /A \/ B 平滑/ }).click();
  await app.getByRole('button', { name: 'C1 · A 平滑', exact: true }).click();
  await expect(app.locator('.ir-smoothing-result h3')).toContainText('状态 ABB');
  await app.getByRole('navigation', { name: 'Jones步骤' }).getByRole('button', { name: /换成 Jones 的 t/ }).click();
  await app.getByRole('group', { name: 'Jones 逐项换元' }).getByRole('button').first().click();
  await expect(app.getByTestId('ir-jones-term-trace')).toContainText('bracket 系数');
  await app.getByTestId('ir-jones-term-trace').getByRole('button').first().click();
  await expect(states).toBeVisible();
  await expect(app.locator('.katex-error')).toHaveCount(0);
});

test('Fox words, negative prefixes and matrix/minor cells locate the same actual crossing and generator arc', async ({ page }, testInfo) => {
  await page.goto('/#invariants');
  const app = page.getByTestId('invariant-routes');
  await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: 'Alexander 路线', exact: true }).click();
  const steps = app.getByRole('navigation', { name: 'Alexander步骤' });
  const generators = app.getByRole('group', { name: '定位真实生成弧' });
  await expect(generators.getByRole('button', { name: '定位生成弧 x1', exact: true })).toBeVisible();
  await expect.poll(async () => (await generators.getByRole('button', { name: '定位生成弧 x1', exact: true }).locator('.math').boundingBox())?.width ?? 0).toBeGreaterThan(12);
  await steps.getByRole('button', { name: /Alexander 矩阵/ }).click();
  await app.getByRole('button', { name: '矩阵 C2 x3', exact: true }).click();
  await expect(app.getByTestId('ir-selection')).toContainText('C2 与生成弧 x3');
  await expect(app.locator('.wirtinger-arc-handle.is-selected')).toHaveAttribute('aria-label', /纽结弧 x3/);
  await expect(app.locator('.ir-shared-diagram .crossing-handle[aria-pressed="true"]')).toHaveCount(1);
  await page.screenshot({ path: testInfo.outputPath('fox-cell-desktop.png'), fullPage: true });
  await steps.getByRole('button', { name: /逐字 Fox 微分/ }).click();
  await app.locator('.ir-fox-prefix tbody tr').nth(2).getByRole('button').first().click();
  await expect(app.getByTestId('ir-fox-prefix-explanation')).toContainText('负字母');
  await steps.getByRole('button', { name: /取一个余子式/ }).click();
  await app.getByRole('button', { name: '余子式 C1 x1', exact: true }).click();
  await expect(app.getByTestId('ir-selection')).toContainText('C1 与生成弧 x1');
  await expect(app.getByRole('link', { name: /定理、证明与 Lean/ })).toHaveAttribute('href', '#theorem/alexander-cofactor-theorem');
  await steps.getByRole('button', { name: /核验这次计算/ }).click();
  await expect(app.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true })).toBeEnabled();
  await expect(app.getByTestId('drawing-fox-certificate-status')).toContainText('尚未提交');
  await expect(app.locator('.katex-error')).toHaveCount(0);
});

test('the four Kauffman panels preserve exact outside wiring and distinguish rule calculations from a general evaluator', async ({ page }, testInfo) => {
  await page.goto('/#invariants');
  const app = page.getByTestId('invariant-routes');
  await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: '二元 Kauffman', exact: true }).click();
  const panels = app.locator('.ir-four-diagrams svg');
  await expect(panels).toHaveCount(4);
  const outside = await panels.evaluateAll(nodes => nodes.map(node => [...node.querySelectorAll('.ir-outside path')].map(path => path.getAttribute('d'))));
  expect(outside.slice(1)).toEqual([outside[0], outside[0], outside[0]]);
  await expect(app).toContainText('无向局部关系');
  await app.getByRole('button', { name: '负卷曲', exact: true }).click();
  await expect(app.getByTestId('kauffman-curl-ledger')).toContainText('负');
  await expect(app.getByTestId('kauffman-curl-ledger').locator('li').last().locator('[data-math-source]')).toHaveAttribute('data-math-source', /\(a\)\(a\^\{-1\}\)=1$/);
  await page.screenshot({ path: testInfo.outputPath('kauffman-negative-curl-desktop.png'), fullPage: true });
  await app.getByRole('button', { name: '无卷曲单圆', exact: true }).click();
  await expect(app.getByRole('img', { name: '有向的无卷曲单圆', exact: true })).toBeVisible();
  await expect(app).toContainText('没有实现任意输入的二元 Kauffman 多项式');
  await expect(app.getByRole('link', { name: /定理、证明与 Lean/ })).toHaveAttribute('href', '#theorem/kauffman-ri-normalization');
  await expect(app.locator('.katex-error')).toHaveCount(0);
});

test('mobile routes contain their formulas and preserve the selected Fox cell across a proof visit', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#invariants');
  const app = page.getByTestId('invariant-routes');
  await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: 'Alexander 路线', exact: true }).click();
  await app.getByRole('navigation', { name: 'Alexander步骤' }).getByRole('button', { name: /Alexander 矩阵/ }).click();
  await app.getByRole('button', { name: '矩阵 C2 x3', exact: true }).click();
  const proof = app.getByRole('link', { name: /定理、证明与 Lean/ });
  await proof.click();
  await expect(page).toHaveURL(/#theorem\/fox-wirtinger-row$/);
  await page.goBack();
  await expect(app.getByTestId('ir-selection')).toContainText('C2 与生成弧 x3');
  const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth,
    overflowing: [...document.querySelectorAll('body *')].map(element => ({ tag: element.tagName, className: element.getAttribute('class'),
      right: element.getBoundingClientRect().right, left: element.getBoundingClientRect().left, width: element.getBoundingClientRect().width }))
      .filter(box => box.right > innerWidth + 1 && box.width > 0).slice(0, 12) }));
  expect(dimensions.document, JSON.stringify(dimensions)).toBeLessThanOrEqual(dimensions.viewport + 1);
  await page.screenshot({ path: testInfo.outputPath('fox-cell-mobile-390.png'), fullPage: true });
  await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: '二元 Kauffman', exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await expect(app.locator('.katex-error')).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('kauffman-mobile-390.png'), fullPage: true });
});
