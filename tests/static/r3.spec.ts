import { expect, test } from '@playwright/test';

test('ordinary root/subpath RIII computes the current object, reports native unavailability and scrolls locally at 390px', async ({ page }, info) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'RIII 当前输入', exact: true }).click();
  await expect(page.getByRole('region', { name: '当前 RIII 证书', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '载入三股 RIII 示例', exact: true }).click();
  const panel = page.getByRole('region', { name: '当前 RIII 证书', exact: true });
  const verify = panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true });
  await expect(verify).toBeEnabled();
  await verify.click();
  await expect(panel.getByText('本机 RIII 核验不可用', { exact: true })).toBeVisible();
  await expect(panel.getByRole('button', { name: '应用已核验 RIII', exact: true })).toBeDisabled();
  await panel.getByText('真实 Lean 声明、类型、公理与证明正文', { exact: true }).click();
  await expect(panel.locator('.lean-source pre')).toContainText('theorem check_sound');
  await panel.getByText('当前证书 JSON 与输入身份', { exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: info.outputPath('r3-static-light-390.png'), fullPage: true });
  await page.getByRole('button', { name: '切换深色主题', exact: true }).click();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: info.outputPath('r3-static-dark-390.png'), fullPage: true });
  await panel.getByRole('button', { name: '重新绑定当前输入', exact: true }).click();
  await expect(panel.getByText('当前 RIII 证书尚未提交 Lean', { exact: true })).toBeVisible();
});
