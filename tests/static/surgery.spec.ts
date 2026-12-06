import { expect, test } from '@playwright/test';

test('serves the surgery route, new course, actual Lean module and source-to-course map under the configured base path', async ({ page, baseURL }) => {
  const errors: string[] = [];
  const failed: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) failed.push(response.url()); });
  const leanModule = page.waitForResponse(response => /\/assets\/Surgery-[\w-]+\.js(?:\?|$)/.test(response.url()));
  const workerModule = page.waitForResponse(response => /\/assets\/surgery\.worker-[\w-]+\.js(?:\?|$)/.test(response.url()));

  await page.goto('./#surgery/dehn?p=5&q=2');
  const lab = page.getByRole('region', { name: 'Dehn 斜率实验', exact: true });
  await expect(lab.getByTestId('dehn-homology').locator('annotation').last())
    .toHaveText('H_1(M_{p/q}(K);\\mathbb Z)\\cong \\mathbb Z/5\\mathbb Z');
  await lab.locator('details.experiment-lean > summary').click();
  const proof = lab.getByRole('region', { name: 'KnotLab.Surgery.fillingQuotientEquiv', exact: true });
  await expect(proof.locator('.lean-source pre')).toContainText('def fillingQuotientEquiv');
  await expect(proof).toContainText('已编译并审计');
  const asset = await leanModule;
  expect(asset.ok()).toBe(true);
  expect(new URL(asset.url()).pathname.startsWith(new URL(baseURL!).pathname + 'assets/')).toBe(true);
  expect(await asset.text()).toContain('fillingQuotientEquiv');
  const workerAsset = await workerModule;
  expect(workerAsset.ok()).toBe(true);
  expect(new URL(workerAsset.url()).pathname.startsWith(new URL(baseURL!).pathname + 'assets/')).toBe(true);
  expect(await workerAsset.text()).toContain('手术计算请求无效');

  await page.goto('./#course/dehn-homology-examples');
  await page.reload();
  const course = page.getByRole('region', { name: '纽结入门课程', exact: true });
  await expect(course.getByRole('heading', { name: '手术后的 H₁：零、无穷、透镜空间', exact: true })).toBeVisible();
  await expect(lab.getByLabel('经线系数 p', { exact: true })).toHaveValue('0');
  await expect(lab.getByLabel('纬线系数 q', { exact: true })).toHaveValue('1');
  await expect(lab.getByTestId('dehn-homology').locator('annotation').last())
    .toHaveText('H_1(M_{p/q}(K);\\mathbb Z)\\cong \\mathbb Z');

  await page.goto('./#sources');
  const directory = page.getByRole('complementary', { name: '知识目录', exact: true });
  await directory.getByRole('searchbox', { name: '搜索文献' }).fill('calegari-three-manifolds-ch0-2024');
  const source = page.getByRole('region', { name: '课程文献索引', exact: true }).locator('.source-card');
  await expect(source).toHaveCount(1);
  await expect(source.getByRole('heading', { name: '3-Manifolds — Chapter 0: Constructions and Examples', exact: true })).toBeVisible();
  await source.locator('details.source-course-map > summary').click();
  const mappedLesson = source.locator('.source-map-row').filter({
    has: page.getByRole('heading', { name: '三叶结的群：从三条弧写到两个生成元', exact: true }),
  });
  await expect(mappedLesson).toContainText('§2.5，Example 2.11，pp.21–22');
  await mappedLesson.getByRole('button', { name: '打开课程与内嵌实验', exact: true }).click();
  await expect(page).toHaveURL(/#course\/wirtinger-trefoil$/);
  await expect(course.getByRole('heading', { name: '三叶结的群：从三条弧写到两个生成元', exact: true })).toBeVisible();
  await expect(course.getByRole('region', { name: 'Wirtinger 实验', exact: true })).toBeVisible();
  expect(new URL(page.url()).pathname).toBe(new URL(baseURL!).pathname);
  await expect(page.locator('.katex-error')).toHaveCount(0);
  expect(failed).toEqual([]);
  expect(errors).toEqual([]);
});
