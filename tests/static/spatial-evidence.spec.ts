import { expect, test } from '@playwright/test';

test('ordinary static root and subpath serve the exact motion/projection Workers without claiming Lean verification', async ({ page }) => {
  await page.goto('./#spatial'); const studio = page.getByRole('region', { name: '三维空间纽结建模实验室', exact: true });
  await studio.getByRole('button', { name: '验证局部变形', exact: true }).click();
  await studio.getByLabel('局部变形实验', { exact: true }).selectOption('safe');
  await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'certified');
  await expect(studio.getByTestId('motion-evidence-panel')).toContainText('不是任意拖动轨迹或 Lean 空间拓扑证书');
  await studio.getByRole('button', { name: '确认应用已认证的移动', exact: true }).click();
  await expect(studio.getByTestId('motion-applied')).toBeVisible();
  await studio.getByRole('button', { name: '关闭空间数学面板', exact: true }).click();
  await studio.getByLabel('空间纽结案例', { exact: true }).selectOption('trefoil');
  await studio.getByRole('button', { name: '投影证据', exact: true }).click();
  await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  await expect(studio.getByTestId('projection-evidence-decision')).toHaveAttribute('data-status', 'verified');
  await expect(studio.getByTestId('projection-evidence-decision')).toContainText('630');
  await studio.locator('.evidence-crossing-list summary').first().click();
  await expect(studio.locator('.evidence-crossing-list details').first().locator('code').first()).toBeVisible();
});
