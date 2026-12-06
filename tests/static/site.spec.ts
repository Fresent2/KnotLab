import { expect, test } from '@playwright/test';
import sources from '../../data/knowledge/sources.json' with { type: 'json' };

test('loads local Worker and fonts, computes AAA/ABA and traces the final Jones term', async ({ page }) => {
  const errors: string[] = [];
  const failed: string[] = [];
  const requests: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) failed.push(response.url()); });
  page.on('request', request => requests.push(request.url()));
  await page.goto('./');
  await page.getByRole('button', { name: '展开数学检查器', exact: true }).click();
  await expect(page.getByTestId('jones-polynomial').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  await page.getByRole('button', { name: '逐步推导', exact: true }).click();
  const guide = page.getByRole('region', { name: '逐步推导', exact: true });
  await expect(guide.getByTestId('smoothing-state')).toHaveText('AAA');
  await expect(guide.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('-A^{5}-A');
  await guide.getByRole('button', { name: 'B 平滑', exact: true }).click();
  await expect(guide.getByTestId('smoothing-state')).toHaveText('ABA');
  await expect(guide.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('A');
  await expect(page.getByLabel('当前平滑态', { exact: true }).getByTestId('smoothed-loop')).toHaveCount(1);
  for (let step = 0; step < 4; step++) await guide.getByRole('button', { name: '下一步', exact: true }).click();
  await guide.getByRole('group', { name: '逐项换元' }).getByRole('button')
    .filter({ has: page.locator('annotation', { hasText: '-t^{4}' }) }).click();
  await expect(guide.getByTestId('jones-term-trace').locator('annotation')).toHaveText(['A^{-7}', '-A^{-9}', '-A^{-16}', '-t^{4}']);
  await page.evaluate(() => document.fonts.ready);
  expect(requests.some(url => /math\.worker-.*\.js/.test(url))).toBe(true);
  expect(requests.some(url => /KaTeX_.*\.woff2/.test(url))).toBe(true);
  const noticesLink = page.getByRole('link', { name: '第三方许可', exact: true });
  const notices = await page.request.get((await noticesLink.getAttribute('href'))!);
  expect(notices.ok()).toBe(true);
  expect(notices.headers()['content-type']).toContain('text/plain');
  expect(await notices.text()).toContain('SIL OPEN FONT LICENSE');
  expect(failed).toEqual([]);
  expect(errors).toEqual([]);
});

test('refreshes old and new deep links, reads a proof and follows its named source into the catalog', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./#knowledge/r2-bracket/proof');
  const article = page.locator('.node-detail');
  await expect(article.getByRole('heading', { name: 'RII 的局部 Laurent 恒等式' })).toBeVisible();
  await page.reload();
  await expect(article.getByRole('region', { name: '详细证明' })).toBeVisible();
  await article.getByRole('region', { name: '条目原文出处' }).locator('summary').first().click();
  await expect(article.getByRole('link', { name: /打开原文/ }).first()).toHaveAttribute('href', /^https:\/\//);
  await page.goto('./#lean/KnotLab.TL.r2_laurent/source');
  await page.reload();
  await expect(article.locator('.lean-source pre')).toContainText('theorem r2_laurent');
  await page.goto('./#course/alex-minor');
  await page.reload();
  const course = page.getByRole('region', { name: '纽结入门课程' });
  await expect(course.getByRole('heading', { name: '删行列，再取行列式', exact: true })).toBeVisible();
  await expect(course.getByRole('region', { name: '完整手算例' })).toContainText('八字');
  await course.getByRole('region', { name: '本节练习与提示' }).locator('summary').first().click();
  await expect(course.locator('.course-exercise details[open]')).toHaveCount(1);
  await page.goto('./#sources');
  await page.reload();
  const catalog = page.getByRole('region', { name: '课程文献索引' });
  await expect(catalog.getByRole('heading', { name: '每一步，都能找到出处' })).toBeVisible();
  const directory = page.getByRole('complementary', { name: '知识目录', exact: true });
  await directory.getByRole('searchbox', { name: '搜索文献' }).fill('Roberts');
  await expect(catalog.locator('.source-card')).toHaveCount(1);
  await expect(catalog.locator('.source-card')).toContainText('Knots Knotes');
  await directory.getByRole('searchbox', { name: '搜索文献' }).fill('不存在的参考文献');
  await expect(catalog.getByText('没有找到这些条件下的文献。')).toBeVisible();
  await catalog.getByRole('button', { name: '清除文献筛选' }).click();
  await expect(catalog.locator('.source-card')).toHaveCount(sources.length);
  expect(errors).toEqual([]);
});

test('honestly reports offline Lean and preserves browser calculations', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: '逐步推导', exact: true }).click();
  const receipt = page.getByRole('region', { name: '当前平滑态 Lean 核验' });
  await receipt.getByRole('button', { name: '用 Lean 核验本态' }).click();
  await expect(receipt.getByRole('status')).toHaveText('本机 Lean 核验不可用');
  await receipt.locator('summary').click();
  await expect(receipt.locator('pre')).toContainText('npm run formal:verify');
  await page.getByRole('region', { name: '逐步推导', exact: true }).getByRole('button', { name: 'B 平滑', exact: true }).click();
  await expect(receipt.getByRole('status')).toHaveText('本态尚未提交 Lean');
  await expect(page.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('A');
  await expect(page.getByText('Lean 已核验当前平滑态', { exact: true })).toHaveCount(0);
});

test('works without WebGL and keeps the mobile plane and keyboard selection visible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      if (kind === 'webgl' || kind === 'webgl2' || kind === 'experimental-webgl') return null;
      return Reflect.apply(original, this, [kind, ...rest]);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto('./');
  await expect(page.getByText('当前浏览器无法启动 WebGL。平面图与代数实验仍可使用。')).toBeVisible();
  await expect(page.getByRole('navigation', { name: '标准纽结' })).toHaveCount(0);
  const diagram = page.getByRole('group', { name: '平面纽结图', exact: true });
  await expect(diagram).toBeInViewport({ ratio: .98 });
  const c1 = diagram.getByRole('button', { name: '交叉点 C1，正交叉' });
  const c2 = diagram.getByRole('button', { name: '交叉点 C2，正交叉' });
  await c1.focus();
  await c1.press('ArrowRight');
  await expect(c2).toBeFocused();
  await expect(c2).toHaveAttribute('aria-pressed', 'true');
  expect(await c2.evaluate(element => getComputedStyle(element).outlineStyle)).toBe('none');
  await c2.press('Enter');
  await page.getByRole('button', { name: '逐步推导', exact: true }).click();
  await expect(page.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('-A^{5}-A');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
