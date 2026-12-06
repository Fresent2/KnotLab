import { expect, test, type Locator, type Page } from '@playwright/test';

const region = (page: Page) => page.getByRole('region', { name: 'Wirtinger 实验', exact: true });

async function clickArcPath(page: Page, arc: Locator) {
  const point = await arc.locator('path').first().evaluate(element => {
    const path = element as SVGPathElement;
    const local = path.getPointAtLength(path.getTotalLength() * .37);
    const matrix = path.getScreenCTM();
    if (!matrix) throw new Error('Missing SVG transform');
    return { x: matrix.a * local.x + matrix.c * local.y + matrix.e,
      y: matrix.b * local.x + matrix.d * local.y + matrix.f };
  });
  await page.mouse.click(point.x, point.y);
}

test('Wirtinger colors actual arcs and links arc/crossing choices to group relations', async ({ page }) => {
  await page.goto('/#surgery/wirtinger');
  const lab = region(page);
  await expect(lab).toBeVisible();
  const z = lab.getByRole('button', { name: '纽结弧 z，对应经线生成元 z', exact: true });
  await z.scrollIntoViewIfNeeded();
  await clickArcPath(page, z);
  await expect(z).toHaveAttribute('aria-pressed', 'true');
  await expect(lab.getByRole('button', { name: '交叉关系 C3', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(lab.getByLabel('当前 Wirtinger 关系')).toContainText('上穿 z；下穿入弧 x → 出弧 y');

  await lab.getByRole('button', { name: '交叉关系 C1', exact: true }).click();
  await expect(lab.getByRole('button', { name: '纽结弧 y，对应经线生成元 y', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(lab.getByLabel('当前 Wirtinger 关系')).toContainText('上穿 y；下穿入弧 z → 出弧 x');
  await lab.getByText('展开消元：为什么得到 xyx = yxy？', { exact: true }).click();
  await expect(lab.locator('.surgery-elimination')).toHaveAttribute('open', '');
  await expect(lab.locator('.katex-error')).toHaveCount(0);
  await expect(lab).toContainText('一阶同调：ℤ');
  await lab.getByText('Lean 代码：共轭、消元与交换化的证明', { exact: true }).click();
  const proofs = lab.locator('.surgery-lean-proof');
  await expect(proofs.locator('.lean-source pre')).toHaveCount(4);
  await expect(proofs).toContainText('theorem trefoil_wirtinger_iff');
  await expect(proofs).toContainText('def trefoilAbelianEquiv');
  await expect(proofs).not.toContainText('尚无此声明的编译审计记录');
});

test('Wirtinger supports keyboard arc navigation and the crossing-free unknot', async ({ page }) => {
  await page.goto('/#surgery/wirtinger');
  const lab = region(page);
  const x = lab.getByRole('button', { name: '纽结弧 x，对应经线生成元 x', exact: true });
  const y = lab.getByRole('button', { name: '纽结弧 y，对应经线生成元 y', exact: true });
  await x.focus();
  await x.press('ArrowRight');
  await expect(y).toBeFocused();
  await expect(y).toHaveAttribute('aria-pressed', 'true');
  await expect(lab.getByRole('button', { name: '交叉关系 C1', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await lab.getByRole('button', { name: '平凡结', exact: true }).click();
  await expect(lab.getByRole('button', { name: /^纽结弧 / })).toHaveCount(1);
  await expect(lab.getByRole('button', { name: /^交叉关系 C/ })).toHaveCount(0);
  await expect(lab).toContainText('平凡结图没有交叉');
  await expect(lab).toContainText('一阶同调：ℤ');
  await expect(lab.locator('.katex-error')).toHaveCount(0);
  await lab.getByRole('button', { name: '正三叶结', exact: true }).click();
  await expect(lab.getByRole('button', { name: /^纽结弧 / })).toHaveCount(3);
});

test('Wirtinger formulas and controls remain usable at a 390px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#surgery/wirtinger');
  const lab = region(page);
  await expect(lab).toBeVisible();
  await lab.getByRole('group', { name: '经线生成元', exact: true }).getByRole('button', { name: /生成元 z/ }).click();
  await expect(lab.getByRole('button', { name: '交叉关系 C3', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await lab.getByText('展开消元：为什么得到 xyx = yxy？', { exact: true }).click();
  await lab.getByText('Lean 代码：共轭、消元与交换化的证明', { exact: true }).click();
  await expect(lab.locator('.surgery-lean-proof .lean-source pre')).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await expect(lab.locator('.katex-error')).toHaveCount(0);
  const svg = lab.getByRole('group', { name: '平面纽结图' });
  const box = await svg.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThan(200);
  // A caption over the lower arc creates a false break in this knot diagram.
  const captionBox = await lab.locator('.diagram-caption').boundingBox();
  expect(captionBox).not.toBeNull();
  expect(captionBox!.y).toBeGreaterThanOrEqual(box!.y + box!.height);
});
