import { expect, test, type Locator, type Page } from '@playwright/test';

const dehnLab = (page: Page) => page.getByRole('region', { name: 'Dehn 斜率实验', exact: true });
const matrixLab = (page: Page) => page.getByRole('region', { name: '手术矩阵实验', exact: true });
const tex = (element: Locator) => element.locator('annotation[encoding="application/x-tex"]');
const matrix = (entries: number[][]) => `\\begin{pmatrix}${entries.map(row => row.join('&')).join('\\\\')}\\end{pmatrix}`;

async function expectDehnHomology(lab: Locator, group: string) {
  await expect(tex(lab.getByTestId('dehn-homology')).last()).toHaveText(`H_1(M_{p/q}(K);\\mathbb Z)\\cong ${group}`);
}

async function expectMatrixResult(lab: Locator, diagonal: number[][], group: string, rank: number, free: number) {
  const result = lab.getByTestId('surgery-matrix-result');
  await expect(tex(result).nth(0)).toHaveText(`D=${matrix(diagonal)}`);
  await expect(tex(result).nth(1)).toHaveText(`H_1(M_L;\\mathbb Z)\\cong ${group}`);
  await expect(result).toContainText(`秩 ${rank} · 自由秩 ${free}`);
}

async function expectActualLeanSources(lab: Locator, names: readonly string[]) {
  const panel = lab.locator('details.experiment-lean');
  await panel.locator('summary').click();
  await expect(panel).toHaveAttribute('open', '');
  await expect(panel.locator('.lean-source pre')).toHaveCount(names.length);
  for (const name of names) {
    const declaration = panel.getByRole('region', { name: `KnotLab.Surgery.${name}`, exact: true });
    await expect(declaration.locator('.lean-source pre')).toContainText(name);
    await expect(declaration).toContainText('已编译并审计');
  }
  await expect(panel).not.toContainText('源码位置不可用');
  await expect(panel).not.toContainText('源码载入失败');
}

test('Dehn presets preserve their exact coefficients, reject nonprimitive slopes and identify simultaneous reversal', async ({ page }) => {
  await page.goto('/#surgery/dehn');
  const lab = dehnLab(page);
  const cases = [
    { label: '∞', p: '1', q: '0', group: '0' },
    { label: '0', p: '0', q: '1', group: '\\mathbb Z' },
    { label: '1/1', p: '1', q: '1', group: '0' },
    { label: '5/2', p: '5', q: '2', group: '\\mathbb Z/5\\mathbb Z' },
  ];
  for (const example of cases) {
    await lab.getByRole('button', { name: example.label, exact: true }).click();
    await expect(lab.getByLabel('经线系数 p', { exact: true })).toHaveValue(example.p);
    await expect(lab.getByLabel('纬线系数 q', { exact: true })).toHaveValue(example.q);
    await expect(lab.locator('.slope-validation')).toContainText('本原斜率');
    await expectDehnHomology(lab, example.group);
    await expect(lab.getByRole('img', { name: `环面基本多边形：经线绕行 ${example.p} 次，纬线绕行 ${example.q} 次`, exact: true })).toBeVisible();
  }
  await lab.getByRole('button', { name: '2/4 · 检查本原性', exact: true }).click();
  await expect(lab.getByLabel('经线系数 p', { exact: true })).toHaveValue('2');
  await expect(lab.getByLabel('纬线系数 q', { exact: true })).toHaveValue('4');
  await expect(lab.locator('.slope-validation')).toContainText('不能直接作为填充斜率');
  await expect(lab.locator('.slope-validation')).toContainText('gcd(|p|,|q|) = 2');
  await expect(lab.getByTestId('dehn-homology')).toHaveCount(0);
  await expect(lab).toContainText('多重绕行示意');

  await lab.getByRole('button', { name: '5/2', exact: true }).click();
  await lab.getByRole('button', { name: '同时反转方向 (p,q) ↔ (−p,−q)', exact: true }).click();
  await expect(lab.getByLabel('经线系数 p', { exact: true })).toHaveValue('-5');
  await expect(lab.getByLabel('纬线系数 q', { exact: true })).toHaveValue('-2');
  await expectDehnHomology(lab, '\\mathbb Z/5\\mathbb Z');
  await expect(page).toHaveURL(/#surgery\/dehn\?p=-5&q=-2$/);
  await page.reload();
  await expect(lab.getByLabel('经线系数 p', { exact: true })).toHaveValue('-5');
  await expect(lab.getByLabel('纬线系数 q', { exact: true })).toHaveValue('-2');
  await expectDehnHomology(lab, '\\mathbb Z/5\\mathbb Z');
});

test('Dehn invalid drafts clear prior results, while drawing limits preserve valid exact algebra', async ({ page }) => {
  await page.goto('/#surgery/dehn?p=5&q=2');
  const lab = dehnLab(page), p = lab.getByLabel('经线系数 p', { exact: true }), q = lab.getByLabel('纬线系数 q', { exact: true });
  for (const value of ['1.5', '1e3', '', '1000001']) {
    await p.fill(value);
    await expect(lab.getByRole('alert')).toBeVisible();
    await expect(lab.getByTestId('dehn-homology')).toHaveCount(0);
  }
  await p.fill('0'); await q.fill('0');
  await expect(lab.locator('.slope-validation')).toContainText('(0,0) 不代表环面上的本原斜率');
  await expect(lab.getByTestId('dehn-homology')).toHaveCount(0);
  await p.fill('1000000'); await q.fill('1');
  await expectDehnHomology(lab, '\\mathbb Z/1000000\\mathbb Z');
  await expect(lab.locator('.slope-square')).toHaveCount(0);
  await expect(lab).toContainText('为保持图形可读，仅绘制 |p|、|q| ≤ 24');
  await expect(lab.locator('.katex-error')).toHaveCount(0);
});

test('Dehn drawing progress changes the lifted curve without changing H1 and exposes compiled proofs', async ({ page }) => {
  await page.goto('/#surgery/dehn?p=5&q=2');
  const lab = dehnLab(page), progress = lab.getByRole('slider', { name: '斜率曲线绘制进度', exact: true });
  const segments = lab.locator('.slope-square line[stroke-width="3"]');
  // The lift (5t,2t) meets interior grid lines at 1/5,2/5,1/2,3/5,4/5.
  await expect(segments).toHaveCount(6);
  await progress.focus(); await progress.press('Home');
  await expect(progress).toHaveValue('0'); await expect(segments).toHaveCount(0);
  await expectDehnHomology(lab, '\\mathbb Z/5\\mathbb Z');
  await progress.press('ArrowRight');
  await expect(progress).toHaveValue('1'); await expect(segments).toHaveCount(1);
  expect(Number(await segments.first().getAttribute('x2'))).toBeCloseTo(90.8, 8);
  expect(Number(await segments.first().getAttribute('y2'))).toBeCloseTo(310.88, 8);
  await progress.press('End');
  await expect(progress).toHaveValue('100'); await expect(segments).toHaveCount(6);
  const endpoint = segments.last();
  expect(Number(await endpoint.getAttribute('x2'))).toBeCloseTo(334, 8);
  expect(Number(await endpoint.getAttribute('y2'))).toBeCloseTo(60, 8);
  await lab.getByRole('button', { name: /交换化求 H₁/ }).click();
  await expect(lab.locator('.surgery-step-explanation')).toContainText('p=0 时仍为 ℤ');
  await expectActualLeanSources(lab, ['bezout_completion', 'primitive_neg_iff', 'filling_relation', 'fillingQuotientEquiv', 'zeroFillingEquiv']);
  await expect(lab.locator('.katex-error')).toHaveCount(0);
});

test('framed-link presets distinguish torsion structure and free rank, and reject inexact drafts', async ({ page }) => {
  await page.goto('/#surgery/surgery-matrix');
  const lab = matrixLab(page);
  await expectMatrixResult(lab, [[1, 0], [0, 3]], '\\mathbb Z/3\\mathbb Z', 2, 0);
  await lab.getByRole('button', { name: '奇异 (1,1)', exact: true }).click();
  await expectMatrixResult(lab, [[1, 0], [0, 0]], '\\mathbb Z', 1, 1);
  await lab.getByRole('button', { name: 'ℤ/2 ⊕ ℤ/2', exact: true }).click();
  await expect(lab.getByLabel('手术链环预设', { exact: true })).toHaveValue('unlink');
  await expectMatrixResult(lab, [[2, 0], [0, 2]], '\\mathbb Z/2\\mathbb Z\\oplus\\mathbb Z/2\\mathbb Z', 2, 0);
  await lab.getByRole('button', { name: '自由 ℤ²', exact: true }).click();
  await expectMatrixResult(lab, [[0, 0], [0, 0]], '\\mathbb Z^{2}', 0, 2);
  await lab.getByLabel('手术链环预设', { exact: true }).selectOption('unknot');
  await expectMatrixResult(lab, [[0]], '\\mathbb Z', 0, 1);
  await expect(lab.getByLabel('分支 2 标架', { exact: true })).toHaveCount(0);
  await lab.getByLabel('分支 1 标架', { exact: true }).fill('2.5');
  await expect(lab.getByRole('alert')).toBeVisible();
  await expect(lab.getByTestId('surgery-matrix-result')).toHaveCount(0);
  await lab.getByLabel('分支 1 标架', { exact: true }).fill('-7');
  await expectMatrixResult(lab, [[7]], '\\mathbb Z/7\\mathbb Z', 1, 0);
  await expect(lab.locator('.katex-error')).toHaveCount(0);
});

test('a one-component framing link supplies and persists the second framing, with exact numeric boundaries and invalid figure labels', async ({ page }) => {
  await page.goto('/#surgery/surgery-matrix?preset=unknot&f=-7');
  const lab = matrixLab(page);
  await expectMatrixResult(lab, [[7]], '\\mathbb Z/7\\mathbb Z', 1, 0);
  await lab.getByLabel('手术链环预设', { exact: true }).selectOption('hopf');
  await expect(lab.getByLabel('分支 1 标架', { exact: true })).toHaveValue('-7');
  await expect(lab.getByLabel('分支 2 标架', { exact: true })).toHaveValue('2');
  await expect(lab.locator('.framed-link-figure')).toContainText('K₂ · 标架 2');
  await expect(page).toHaveURL(/#surgery\/surgery-matrix\?preset=hopf&f=-7%2C2$/);
  await expectMatrixResult(lab, [[1, 0], [0, 15]], '\\mathbb Z/15\\mathbb Z', 2, 0);
  await page.reload();
  await expect(lab.getByLabel('分支 2 标架', { exact: true })).toHaveValue('2');
  await expect(lab.locator('.framed-link-figure')).toContainText('K₂ · 标架 2');
  await expectMatrixResult(lab, [[1, 0], [0, 15]], '\\mathbb Z/15\\mathbb Z', 2, 0);

  const second = lab.getByLabel('分支 2 标架', { exact: true });
  for (const value of ['', '2.5', '1e3', '1000001', '-1000001']) {
    await second.fill(value);
    await expect(second).toHaveValue(value);
    await expect(lab.getByRole('alert')).toBeVisible();
    await expect(lab.getByTestId('surgery-matrix-result')).toHaveCount(0);
    await expect(lab.locator('.smith-trace')).toHaveCount(0);
    await expect(lab.locator('.framed-link-figure')).toContainText('K₂ · 标架 待校正');
    await expect(lab.locator('.diagram-note')).toContainText('当前标架输入无效');
  }
  await second.fill('1000000');
  await lab.getByLabel('分支 1 标架', { exact: true }).fill('-1000000');
  // det([[-10^6,1],[1,10^6]]) = -(10^12+1), and an off-diagonal entry is 1.
  await expectMatrixResult(lab, [[1, 0], [0, 1000000000001]], '\\mathbb Z/1000000000001\\mathbb Z', 2, 0);
  await expect(page).toHaveURL(/#surgery\/surgery-matrix\?preset=hopf&f=-1000000%2C1000000$/);
  await expect(lab.locator('.katex-error')).toHaveCount(0);
});

test('Hopf Smith trace displays actual integer operations and source-backed Lean quotient proofs', async ({ page }) => {
  await page.goto('/#surgery/surgery-matrix?preset=hopf&f=2,2');
  const lab = matrixLab(page), trace = lab.locator('.smith-trace');
  const display = trace.locator(':scope > .math-block annotation[encoding="application/x-tex"]');
  await expect(display).toHaveText(`A=${matrix([[2, 1], [1, 2]])}`);
  const expectedSteps = [
    { value: [[1, 2], [2, 1]], operation: 'C1 ↔ C2' },
    { value: [[1, 2], [0, -3]], operation: 'R2 ← R2 − 2R1' },
    { value: [[1, 0], [0, -3]], operation: 'C2 ← C2 − 2C1' },
    { value: [[1, 0], [0, 3]], operation: 'R2 ← −R2' },
  ];
  for (const [index, step] of expectedSteps.entries()) {
    await trace.getByRole('button', { name: '下一步', exact: true }).click();
    await expect(display).toHaveText(`A_{${index + 1}}=${matrix(step.value)}`);
    await expect(trace.locator('p[aria-live="polite"]')).toHaveText(step.operation);
  }
  await expect(trace.getByRole('button', { name: '下一步', exact: true })).toBeDisabled();
  await trace.getByText('检查完整变换证据 U A V = D', { exact: true }).click();
  await expect(trace).toContainText('当前整数矩阵恒等式检查通过');
  await expect(tex(trace.locator('details'))).toHaveText(`U=${matrix([[1, 0], [2, -1]])},\\quad V=${matrix([[0, 1], [1, -2]])}`);
  await trace.getByRole('button', { name: '重置 Smith 步骤', exact: true }).click();
  await expect(display).toHaveText(`A=${matrix([[2, 1], [1, 2]])}`);
  await expectActualLeanSources(lab, ['hopf_smith_factorization', 'hopf_unimodular', 'hopfCokernelEquiv', 'singularHopfCokernelEquiv', 'slide_congruence']);
  await expect(lab.locator('.katex-error')).toHaveCount(0);
});

test('a Dehn course transfers edited parameters to the laboratory and restores its reading position', async ({ page }) => {
  await page.goto('/#course/primitive-slopes');
  const reader = page.getByTestId('knowledge-reader'), courseLab = dehnLab(page);
  await expect(reader).toBeVisible();
  await courseLab.getByLabel('经线系数 p', { exact: true }).fill('7');
  await courseLab.getByLabel('纬线系数 q', { exact: true }).fill('3');
  await expectDehnHomology(courseLab, '\\mathbb Z/7\\mathbb Z');
  const enter = courseLab.getByRole('button', { name: '带着当前斜率进入实验室', exact: true });
  await enter.scrollIntoViewIfNeeded();
  const before = await reader.evaluate(element => ({ top: element.scrollTop, height: element.clientHeight }));
  expect(before.top).toBeGreaterThan(200);
  await enter.click();
  await expect(page).toHaveURL(/#surgery\/dehn\?p=7&q=3$/);
  const lab = dehnLab(page);
  await expect(lab.getByLabel('经线系数 p', { exact: true })).toHaveValue('7');
  await expect(lab.getByLabel('纬线系数 q', { exact: true })).toHaveValue('3');
  await expectDehnHomology(lab, '\\mathbb Z/7\\mathbb Z');
  await page.getByRole('button', { name: '返回进入实验室前的课程', exact: true }).click();
  await expect(page).toHaveURL(/#course\/primitive-slopes$/);
  await expect.poll(() => reader.evaluate((element, target) => Math.abs(element.scrollTop - target), before.top)).toBeLessThan(Math.max(2, before.height / 25));
  await expect(courseLab.getByLabel('经线系数 p', { exact: true })).toHaveValue('7');
  await expect(courseLab.getByLabel('纬线系数 q', { exact: true })).toHaveValue('3');
  expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY');
});

test('a framed-link course carries the actual framing and returns to its saved document', async ({ page }) => {
  await page.goto('/#course/framed-link-homology');
  const reader = page.getByTestId('knowledge-reader'), courseLab = matrixLab(page);
  await courseLab.getByLabel('分支 1 标架', { exact: true }).fill('3');
  await courseLab.getByLabel('分支 2 标架', { exact: true }).fill('4');
  await expectMatrixResult(courseLab, [[1, 0], [0, 11]], '\\mathbb Z/11\\mathbb Z', 2, 0);
  const enter = courseLab.getByRole('button', { name: '带着当前标架进入实验室', exact: true });
  await enter.scrollIntoViewIfNeeded();
  const before = await reader.evaluate(element => ({ top: element.scrollTop, height: element.clientHeight }));
  expect(before.top).toBeGreaterThan(200);
  await enter.click();
  await expect(page).toHaveURL(/#surgery\/surgery-matrix\?preset=hopf&f=3%2C4$/);
  await expect(matrixLab(page).getByLabel('分支 1 标架', { exact: true })).toHaveValue('3');
  await expect(matrixLab(page).getByLabel('分支 2 标架', { exact: true })).toHaveValue('4');
  await expectMatrixResult(matrixLab(page), [[1, 0], [0, 11]], '\\mathbb Z/11\\mathbb Z', 2, 0);
  await page.getByRole('button', { name: '返回进入实验室前的课程', exact: true }).click();
  await expect(page).toHaveURL(/#course\/framed-link-homology$/);
  await expect.poll(() => reader.evaluate((element, target) => Math.abs(element.scrollTop - target), before.top)).toBeLessThan(Math.max(2, before.height / 25));
  await expect(courseLab.getByLabel('分支 1 标架', { exact: true })).toHaveValue('3');
  await expect(courseLab.getByLabel('分支 2 标架', { exact: true })).toHaveValue('4');
});

test('Dehn and framed-link proof panels remain readable without page overflow on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/#surgery/dehn?p=5&q=2', '/#surgery/surgery-matrix?preset=hopf&f=2,2']) {
    await page.goto(route);
    const lab = route.includes('surgery-matrix') ? matrixLab(page) : dehnLab(page);
    await lab.locator('details.experiment-lean > summary').click();
    await expect(lab.locator('details.experiment-lean .lean-source pre')).toHaveCount(5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    const codeMetrics = await lab.locator('details.experiment-lean .lean-source pre').evaluateAll(elements =>
      elements.map(element => ({ scroll: element.scrollHeight, client: element.clientHeight })));
    for (const metrics of codeMetrics) expect(metrics.scroll - metrics.client).toBeLessThanOrEqual(1);
    await expect(lab.locator('.katex-error')).toHaveCount(0);
  }
});
