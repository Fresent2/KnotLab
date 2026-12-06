import { expect, test } from '@playwright/test';

test('ordinary static roots and subpaths compute a current drawing and report its native Fox checker unavailable', async ({ page }, info) => {
  await page.goto('./#draw?example=figure-eight');
  await page.getByRole('region', { name: '自由纽结绘制工作台', exact: true }).getByRole('button', { name: '送入同图推导', exact: true }).click();
  const app = page.getByTestId('invariant-routes');
  await expect(app.getByTestId('ir-input-identity')).toContainText('4 交叉');
  await expect(app.getByTestId('ir-jones-result').locator('annotation')).toHaveText('t^{-2}-t^{-1}+1-t+t^{2}');
  await expect(app.getByTestId('ir-alexander-result').locator('annotation')).toHaveText('-t^{-1}+3-t');
  await app.getByRole('button', { name: 'Alexander 路线', exact: true }).click();
  await app.getByRole('navigation', { name: 'Alexander步骤' }).getByRole('button', { name: /核验这次计算/ }).click();
  await app.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
  await expect(app.getByTestId('drawing-fox-certificate-status')).toHaveText('本机 Fox 核验不可用');
  await expect(app.getByRole('button', { name: '提交改动后的证书', exact: true })).toBeDisabled();
  await expect(app.getByText('Lean 已核验当前 Fox 计算', { exact: true })).toHaveCount(0);
  await page.screenshot({ path: info.outputPath('static-current-drawing-fox-unavailable.png'), fullPage: true });
  await app.getByRole('button', { name: '二元 Kauffman', exact: true }).click();
  await expect(app.getByTestId('ir-kauffman-reference-only')).toContainText('没有为这次自由绘图求二元 F');
  await page.screenshot({ path: info.outputPath('static-current-drawing-kauffman-scope.png'), fullPage: true });
  await expect(app.locator('.katex-error')).toHaveCount(0);
});
