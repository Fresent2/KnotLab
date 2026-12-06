import { loadPreset, openInspector } from './support';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import type { R2Certificate } from '../../packages/certificate-engine/r2';

const binary = new URL(`../../formalization/.lake/build/bin/${process.platform === 'win32' ? 'knotcheck.exe' : 'knotcheck'}`, import.meta.url);
const trefoilJones = 't+t^{3}-t^{4}';

test('rotates actual Three.js geometry, selects a numerical crossing and inspects state contributions', async ({ page }, info) => {
  const uncaught: string[] = [];
  page.on('pageerror', error => uncaught.push(error.message));
  await page.goto('/');
  await openInspector(page);
  await page.getByRole('navigation', { name: '标准纽结' }).getByRole('button', { name: '载入三叶结', exact: true }).click();
  await expect(page.getByRole('heading', { name: '三叶结', exact: true })).toBeVisible();
  await expect(page.getByTestId('crossing-count')).toHaveText('3');
  const canvas = page.getByTestId('knot-canvas');
  const drawing = canvas.locator('canvas');
  await expect(drawing).toBeVisible();
  const camera = await canvas.getAttribute('data-camera');
  const pdBefore = await page.getByTestId('pd-code').innerText();
  const bounds = await drawing.boundingBox();
  expect(bounds).not.toBeNull();
  await page.mouse.move(bounds!.x + bounds!.width * 0.5, bounds!.y + bounds!.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(bounds!.x + bounds!.width * 0.68, bounds!.y + bounds!.height * 0.60, { steps: 9 });
  await page.mouse.up();
  await expect(canvas).not.toHaveAttribute('data-camera', camera!);
  await expect(page.getByTestId('pd-code')).toHaveText(pdBefore, { useInnerText: true });
  await page.getByRole('button', { name: '交叉点 C2，正交叉' }).locator('circle').click();
  await expect(page.getByText('C2 · 正交叉', { exact: true })).toBeVisible();
  await expect(page.getByTestId('jones-polynomial').locator('annotation')).toHaveText(trefoilJones);
  await page.getByRole('button', { name: '复位相机' }).click();
  const screenshot = info.outputPath('workbench.png');
  await page.screenshot({ path: screenshot });
  await info.attach('工作台', { path: screenshot, contentType: 'image/png' });
  await page.getByRole('button', { name: '多项式', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Kauffman 态求和' })).toBeVisible();
  await expect(page.getByText('8 / 8 个状态')).toBeVisible();
  await page.getByLabel('表内平滑筛选').selectOption('A');
  await expect(page.getByText('4 / 8 个状态')).toBeVisible();
  await page.getByRole('button', { name: 'Alexander 矩阵', exact: true }).click();
  await expect(page.getByRole('table', { name: 'Burau 矩阵 B(β)' })).toBeVisible();
  expect(uncaught).toEqual([]);
});

test('follows C2 smoothing through all eight bracket sums and computes Jones beside the original diagram', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await openInspector(page);
  const original = page.getByRole('group', { name: '平面纽结图', exact: true });
  const originalNode = await original.elementHandle();
  const crossing = original.getByRole('button', { name: '交叉点 C2，正交叉' });
  await crossing.locator('circle').click();
  await page.getByRole('button', { name: '查看推导与状态' }).click();
  const guide = page.getByRole('region', { name: '逐步推导' });
  const nextStep = guide.getByRole('button', { name: '下一步', exact: true });
  const svg = page.getByLabel('当前平滑态', { exact: true });
  const loops = svg.getByTestId('smoothed-loop');
  const sources = guide.getByText('公式与 Lean 依据', { exact: true });
  const leanLinks = guide.locator('.derivation-declaration');

  await expect(guide.getByRole('heading', { name: '平滑与数圈' })).toBeVisible();
  await expect(crossing).toHaveAttribute('aria-pressed', 'true');
  const optionA = guide.getByRole('button', { name: 'A 平滑', exact: true });
  const optionB = guide.getByRole('button', { name: 'B 平滑', exact: true });
  await optionA.click();
  await expect(optionA).toHaveAttribute('aria-pressed', 'true');
  await expect(guide.getByTestId('smoothing-state')).toContainText('AAA');
  await expect(guide.getByTestId('smoothing-circle-count')).toContainText(/\b2\b/);
  await expect(guide.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('-A^{5}-A');
  await expect(loops).toHaveCount(2);
  const pathsA = await loops.evaluateAll(paths => paths.map(path => path.getAttribute('d')));
  expect(pathsA).toHaveLength(2);
  expect(pathsA.every(path => path?.endsWith('Z'))).toBe(true);
  await optionB.click();
  await expect(optionB).toHaveAttribute('aria-pressed', 'true');
  await expect(guide.getByTestId('smoothing-state')).toContainText('ABA');
  await expect(guide.getByTestId('smoothing-circle-count')).toContainText(/\b1\b/);
  await expect(guide.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('A');
  await expect(loops).toHaveCount(1);
  const pathB = await loops.getAttribute('d');
  expect(pathB?.endsWith('Z')).toBe(true);
  expect(pathsA).not.toContain(pathB);
  await optionA.click();
  await expect(loops).toHaveCount(2);
  expect(await loops.evaluateAll(paths => paths.map(path => path.getAttribute('d')))).toEqual(pathsA);
  await optionB.click();
  await expect(original).toBeInViewport();
  await expect(svg).toBeInViewport();
  await sources.click();
  await expect(guide.getByText(/平滑与逐项相加可将当前一项提交 Lean/)).toBeVisible();
  const portProof = guide.locator('.derivation-declaration').filter({ hasText: 'KnotLab.PortDiagram.localSmoothing_partner' });
  await expect(portProof.getByRole('button', { name: '在知识图谱查看声明' })).toBeVisible();
  await expect(portProof.getByText('已编译 · 公理审计通过', { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
  const screenshot = info.outputPath('trefoil-classroom.png');
  await page.screenshot({ path: screenshot });
  await info.attach('C₂ 平滑与闭环', { path: screenshot, contentType: 'image/png' });
  await sources.click();

  await nextStep.click();
  await expect(guide.getByRole('heading', { name: '逐项相加' })).toBeVisible();
  const nextTerm = guide.getByRole('button', { name: '下一项', exact: true });
  const runningSum = guide.getByTestId('bracket-running-sum').locator('annotation');
  const expectedSums = [
    '-A^{5}-A', '-A^{5}', '-A^{5}+A', '-A^{5}-A^{-3}',
    '-A^{5}+A-A^{-3}', '-A^{5}-2A^{-3}', '-A^{5}-A-3A^{-3}', '-A^{5}-A^{-3}+A^{-7}',
  ];
  for (const [index, sum] of expectedSums.entries()) {
    if (index > 0) await nextTerm.click();
    await expect(runningSum).toHaveText(sum);
    if (index === 1) {
      const coefficients = guide.getByText('核对同次幂的系数', { exact: true });
      await coefficients.click();
      const row = guide.getByRole('table', { name: '同次幂的系数相加' }).getByRole('row').nth(1);
      await expect(row.getByRole('rowheader').locator('annotation')).toHaveText('A');
      await expect(row.getByRole('cell')).toHaveText(['−1', '1', '0']);
      await coefficients.click();
    }
  }
  await expect(nextTerm).toBeDisabled();
  await guide.getByRole('button', { name: '上一项', exact: true }).click();
  await expect(runningSum).toHaveText(expectedSums[6]);
  await nextTerm.click();
  await sources.click();
  await expect(leanLinks.filter({ hasText: 'KnotLab.StateWiring.wiredBracket' })).toBeVisible();
  await sources.click();

  await nextStep.click();
  await expect(guide.getByRole('heading', { name: '交叉符号与 Writhe' })).toBeVisible();
  await expect(guide.getByTestId('guided-writhe').locator('annotation')).toHaveText('w(D)=1+1+1=3');
  await guide.getByRole('button', { name: 'C1 +1', exact: true }).click();
  await expect(original.getByRole('button', { name: '交叉点 C1，正交叉' })).toHaveAttribute('aria-pressed', 'true');
  await sources.click();
  await expect(leanLinks.filter({ hasText: 'KnotLab.TwoStrand.writhe' })).toBeVisible();
  await sources.click();

  await nextStep.click();
  await expect(guide.getByRole('heading', { name: '乘归一化因子' })).toBeVisible();
  await expect(guide.getByTestId('normalization-factor').locator('annotation')).toHaveText('-A^{-9}');
  await expect(guide.getByTestId('normalized-jones-a').locator('annotation')).toHaveText('A^{-4}+A^{-12}-A^{-16}');
  await sources.click();
  await expect(leanLinks.filter({ hasText: 'KnotLab.TwoStrand.normalization' })).toBeVisible();
  await sources.click();

  await nextStep.click();
  await expect(guide.getByRole('heading', { name: '换成变量 t' })).toBeVisible();
  await expect(guide.getByTestId('guided-jones').locator('annotation')).toHaveText(trefoilJones);
  await expect(guide.getByLabel('逐项换元').locator('annotation')).toHaveText(['-A^{-16}', '-t^{4}', 'A^{-12}', 't^{3}', 'A^{-4}', 't']);
  await sources.click();
  await expect(leanLinks.filter({ hasText: 'KnotLab.AnnularBraid.jones' })).toBeVisible();
  await expect(original).toBeVisible();
  expect(await original.evaluate((element, initial) => element === initial, originalNode)).toBe(true);
  expect(errors).toEqual([]);
});

test('keeps the original diagram and smoothing controls in view on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await openInspector(page);
  await page.getByRole('button', { name: '逐步推导', exact: true }).click();
  const original = page.getByRole('group', { name: '平面纽结图', exact: true });
  await original.getByRole('button', { name: '交叉点 C2，正交叉' }).locator('circle').click();
  const guide = page.getByRole('region', { name: '逐步推导' });
  const optionB = guide.getByRole('button', { name: 'B 平滑', exact: true });
  await optionB.click();
  await expect(guide.getByTestId('smoothing-state')).toContainText('ABA');
  await expect(original).toBeInViewport({ ratio: 0.25 });
  await expect(optionB).toBeInViewport({ ratio: 0.9 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await loadPreset(page, '载入平凡纽结');
  await expect(guide.getByTestId('smoothing-state')).toHaveText('空状态');
  await expect(guide.getByTestId('smoothing-circle-count')).toHaveText('1');
  await expect(page.getByLabel('当前平滑态').getByTestId('smoothed-loop')).toHaveCount(1);
  await page.getByLabel('数学投影').selectOption('edge');
  await expect(guide.getByRole('status')).toContainText('投影退化');
  await expect(guide.getByTestId('smoothing-contribution')).toHaveCount(0);
  await expect(page.getByLabel('当前平滑态')).toHaveCount(0);
});

test('keeps every trefoil curve and crossing label inside its plot through all five lessons', async ({ page }) => {
  for (const viewport of [{ width: 1792, height: 800 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
  await openInspector(page);
    await page.getByRole('button', { name: '逐步推导', exact: true }).click();
    const lesson = page.getByRole('region', { name: '逐步推导' });
    const original = page.getByRole('group', { name: '平面纽结图', exact: true });
    const plots = page.locator('.guided-drawings .diagram-view > svg');

    for (const [step, title] of ['平滑与数圈', '逐项相加', '交叉符号与 Writhe', '乘归一化因子', '换成变量 t'].entries()) {
      await expect(lesson.getByRole('heading', { name: title, exact: true })).toBeVisible();
      await expect(plots).toHaveCount(step < 2 ? 2 : 1);
      await expect.poll(() => plots.evaluateAll(figures => figures.flatMap(figure => {
        const plot = figure.parentElement!.getBoundingClientRect();
        return [...figure.querySelectorAll('path, .crossing-chip, .arc-label')].filter(mark => {
          const box = mark.getBoundingClientRect();
          return box.left < plot.left || box.right > plot.right || box.top < plot.top || box.bottom > plot.bottom;
        }).map(mark => `${figure.getAttribute('aria-label')} / ${mark.tagName}`);
      })), { message: `${viewport.width} × ${viewport.height}，${title}` }).toEqual([]);

      if (step === 2) {
        await lesson.getByText('公式与 Lean 依据', { exact: true }).click();
        for (const crossing of ['C2', 'C3']) {
          await original.getByRole('button', { name: `交叉点 ${crossing}，正交叉` }).locator('rect').click();
          await expect(lesson.getByRole('button', { name: `${crossing} +1` })).toHaveAttribute('aria-pressed', 'true');
        }
        await lesson.getByText('公式与 Lean 依据', { exact: true }).click();
      }
      if (step < 4) await lesson.getByRole('button', { name: '下一步', exact: true }).click();
    }
  }
});

async function dragRiiGrip(page: Page, timeline: Locator, duringDrag: () => Promise<void>) {
  const grip = page.getByTestId('rii-grip');
  const localPosition = () => grip.evaluate(element => {
    const transform = (element as unknown as SVGGElement).transform.baseVal.getItem(0).matrix;
    return [transform.e, transform.f] as const;
  });
  await timeline.getByRole('button', { name: '跳到终点' }).click();
  const destination = await localPosition();
  await timeline.getByRole('button', { name: '回到起点' }).click();
  const origin = await localPosition();
  await grip.scrollIntoViewIfNeeded();
  const [from, to] = await grip.evaluate((element, points) => {
    const matrix = (element as unknown as SVGGElement).ownerSVGElement!.getScreenCTM()!;
    return points.map(([x, y]) => {
      const position = new DOMPoint(x, y).matrixTransform(matrix);
      return { x: position.x, y: position.y };
    });
  }, [origin, destination]);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  expect(Math.hypot(dx, dy)).toBeGreaterThan(10);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + dx * .74, from.y + dy * .74, { steps: 6 });
  await duringDrag();
  await page.mouse.move(to.x + dx * .12, to.y + dy * .12, { steps: 6 });
  await page.mouse.up();
}

test('drags the actual RII window, verifies its certificate in place and replays the move', async ({ page }, info) => {
  await page.goto('/');
  await openInspector(page);
  const planar = page.getByRole('group', { name: '平面纽结图', exact: true });
  const originalCurve = await planar.locator('path[stroke-width=".095"]').getAttribute('d');
  const camera = await page.getByTestId('knot-canvas').getAttribute('data-camera');
  const committedPd = page.getByTestId('pd-code');
  const originalPd = await committedPd.innerText();
  await planar.getByRole('button', { name: '交叉点 C2，正交叉' }).locator('circle').click();
  await page.getByRole('button', { name: 'RII 变换' }).click();
  await page.getByRole('button', { name: '拖动插入' }).click();
  const preview = page.getByRole('region', { name: 'RII 形变预览' });
  await expect(preview).toBeVisible();
  const slider = preview.getByRole('slider', { name: '变换进度' });
  const curve = page.getByTestId('rii-curve');
  await expect(curve).toHaveAttribute('d', originalCurve!);
  await preview.getByRole('button', { name: '看相切帧' }).click();
  await expect(preview.getByRole('status').filter({ hasText: '相切' })).toBeVisible();
  await expect(committedPd).toHaveText(originalPd, { useInnerText: true });
  await expect(page.getByTestId('crossing-count')).toHaveText('3');
  await expect(preview.getByRole('button', { name: '提交当前变换' })).toBeDisabled();
  await dragRiiGrip(page, preview, async () => {
    await expect(slider).toHaveAttribute('aria-valuetext', /^(7[0-8])%$/);
    await expect(curve).not.toHaveAttribute('d', originalCurve!);
    await expect(preview.getByRole('status').filter({ hasText: '预览交叉数 5' })).toBeVisible();
    await expect(committedPd).toHaveText(originalPd, { useInnerText: true });
    await expect(page.getByTestId('knot-canvas')).toHaveAttribute('data-camera', camera!);
  });
  await expect(preview).toHaveCount(0);
  await expect(page.getByTestId('crossing-count')).toHaveText('5');
  await expect(page.getByTestId('jones-polynomial').locator('annotation')).toHaveText(trefoilJones);
  await expect(planar.getByRole('button', { name: '交叉点 C4，正交叉' })).toHaveAttribute('aria-pressed', 'true');
  const changedCurve = await planar.locator('path[stroke-width=".095"]').getAttribute('d');
  expect(changedCurve).not.toBe(originalCurve);
  const receipt = page.getByRole('region', { name: '当前 RII 证书' });
  await receipt.getByRole('button', { name: '用 Lean 核验当前证书' }).click();
  await expect(receipt.getByRole('status')).toHaveText(existsSync(binary) ? 'Lean 已验证当前证书' : 'Lean 验证器不可用');

  await page.getByRole('button', { name: '撤销', exact: true }).click();
  await expect(planar.getByRole('button', { name: '交叉点 C2，正交叉' })).toHaveAttribute('aria-pressed', 'true');
  await expect(planar.locator('path[stroke-width=".095"]')).toHaveAttribute('d', originalCurve!);
  await page.getByRole('button', { name: '恢复', exact: true }).click();
  await expect(planar.locator('path[stroke-width=".095"]')).toHaveAttribute('d', changedCurve!);
  await page.getByRole('button', { name: '回放变换', exact: true }).click();
  const replay = page.getByRole('region', { name: 'RII 历史回放' });
  await expect(curve).toHaveAttribute('d', originalCurve!);
  await expect(page.getByTestId('crossing-count')).toHaveText('5');
  await replay.getByRole('button', { name: '正向播放' }).click();
  await expect(replay.getByRole('slider', { name: '变换进度' })).toHaveAttribute('aria-valuetext', '100%');
  await expect(curve).toHaveAttribute('d', changedCurve!);
  await replay.getByRole('button', { name: '逆向播放' }).click();
  await expect(replay.getByRole('slider', { name: '变换进度' })).toHaveAttribute('aria-valuetext', '0%');
  await expect(curve).toHaveAttribute('d', originalCurve!);
  await replay.getByRole('button', { name: '退出回放' }).click();
  await expect(planar.locator('path[stroke-width=".095"]')).toHaveAttribute('d', changedCurve!);

  await page.getByRole('button', { name: 'RII 变换' }).click();
  await page.getByRole('button', { name: '拖动消去' }).click();
  await expect(curve).toHaveAttribute('d', changedCurve!);
  const screenshot = info.outputPath('rii-drag-preview.png');
  await page.screenshot({ path: screenshot });
  await info.attach('实际结图上的 RII 手柄', { path: screenshot, contentType: 'image/png' });
  await dragRiiGrip(page, preview, async () => {
    await expect(curve).not.toHaveAttribute('d', changedCurve!);
    await expect(preview.getByRole('status').filter({ hasText: '预览交叉数 3' })).toBeVisible();
    await expect(page.getByTestId('crossing-count')).toHaveText('5');
  });
  await expect(page.getByTestId('crossing-count')).toHaveText('3');
  await expect(committedPd).toHaveText(originalPd, { useInnerText: true });
  await expect(planar.locator('path[stroke-width=".095"]')).toHaveAttribute('d', originalCurve!);
  await expect(receipt.getByRole('status')).toHaveText('当前证书尚未提交 Lean');
});

test('shows each Burau layer and distinguishes knot normalization from the Hopf unit class', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await openInspector(page);
  await page.getByRole('button', { name: '多项式', exact: true }).click();
  const alexander = page.getByRole('region', { name: 'Alexander 矩阵', exact: true });
  await page.getByRole('button', { name: 'Alexander 矩阵', exact: true }).click();
  const steps = alexander.getByRole('region', { name: 'Alexander 逐层推导' });
  await expect(steps.getByRole('img', { name: '闭辫的展开辫图' })).toBeVisible();
  await expect(steps.getByRole('table', { name: '单位矩阵 I' })).toBeVisible();
  await steps.getByRole('button', { name: '下一层' }).click();
  await expect(steps.getByRole('table', { name: '正生成元块' }).locator('annotation')).toHaveText(['1-t', 't', '1', '0']);
  await steps.getByRole('button', { name: '下一层' }).click();
  const entry = steps.getByTestId('alexander-entry-calculation');
  const product = steps.getByRole('table', { name: '乘后矩阵' });
  await expect(steps.getByRole('button', { name: '第 2 层' })).toHaveAttribute('aria-pressed', 'true');
  await expect(entry.locator('annotation').last()).toHaveText('1-t+t^{2}');
  await product.getByRole('button', { name: '检查第 1 行第 2 列' }).click();
  await expect(entry.locator('annotation').last()).toHaveText('t-t^{2}');
  await steps.getByRole('button', { name: '第 3 层' }).click();
  await expect(steps.getByRole('button', { name: '下一层' })).toBeDisabled();
  await alexander.getByRole('button', { name: '划去首行首列' }).click();
  await expect(alexander.getByRole('table', { name: 'I − B(β)' }).locator('.alexander-deleted')).toHaveCount(3);
  await expect(alexander.getByTestId('alexander-determinant').locator('annotation')).toHaveText('1-t+t^{2}');
  await expect(alexander.getByTestId('alexander-normalized').locator('annotation')).toContainText(['t^{-1}-1+t']);

  await loadPreset(page, '载入Hopf 链环');
  await openInspector(page);
  await expect(page.getByTestId('braid-word')).toHaveText('[1, 1]');
  const cut = alexander.getByRole('button', { name: '划去首行首列' });
  await expect(cut).toBeVisible();
  if (await cut.getAttribute('aria-pressed') === 'false') await cut.click();
  await expect(alexander.getByTestId('alexander-determinant').locator('annotation')).toHaveText('1-t');
  await expect(alexander.getByTestId('alexander-unit-class')).toContainText('2 个分支');
  await expect(alexander.getByTestId('alexander-normalized')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('applies, undoes and redoes RII, exports the certificate and navigates to audited math', async ({ page }) => {
  await page.goto('/');
  await openInspector(page);
  await page.getByRole('button', { name: 'RII 变换' }).click();
  await page.getByRole('button', { name: '插入逆交叉对' }).click();
  await expect(page.getByTestId('crossing-count')).toHaveText('5');
  await expect(page.getByTestId('jones-polynomial').locator('annotation')).toHaveText(trefoilJones);
  await page.getByRole('button', { name: '撤销', exact: true }).click();
  await expect(page.getByTestId('crossing-count')).toHaveText('3');
  await page.getByRole('button', { name: '恢复', exact: true }).click();
  await expect(page.getByTestId('crossing-count')).toHaveText('5');
  await page.getByRole('button', { name: '查看证书' }).click();
  await expect(page.getByRole('navigation', { name: '工作区' }).getByRole('button', { name: '证明', exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'RII 证书可靠性', exact: true })).toBeVisible();
  await expect(page.getByText('组合算法检查通过', { exact: true })).toBeVisible();
  await expect(page.getByText('当前证书尚未提交 Lean', { exact: true })).toBeVisible();
  await expect(page.getByText('计算比较：两个多项式均一致。')).toBeVisible();
  await expect(page.getByText('算法交叉核对通过。', { exact: false })).toBeVisible();
  await page.getByText('四端局部窗口的闭包计算', { exact: true }).click();
  const closure = page.getByRole('table', { name: '四端窗口的闭包值' });
  const through = closure.getByRole('row', { name: /贯通配对 I/ }).locator('annotation');
  const inverse = closure.getByRole('row', { name: /逆交叉对/ }).locator('annotation');
  await expect(closure).toBeVisible();
  await expect(through).toHaveCount(1);
  await expect(inverse).toHaveCount(1);
  expect(await inverse.textContent()).toEqual(await through.textContent());
  await expect(page.getByText('窗外分解与整图态求和分别一致。')).toBeVisible();
  if (existsSync(binary)) {
    await page.getByRole('button', { name: '用 Lean 核验当前证书' }).click();
    await expect(page.getByText('Lean 已验证当前证书', { exact: true })).toBeVisible();
    await expect(page.getByText('当前 2 股证书已通过 Lean 检查，满足环带闭包定理的条件。')).toBeVisible();
  } else {
    await page.getByRole('button', { name: '用 Lean 核验当前证书' }).click();
    await expect(page.getByText('Lean 验证器不可用', { exact: true })).toBeVisible();
  }
  const exported = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出证书' }).click();
  const output = JSON.parse(await readFile((await (await exported).path())!, 'utf8'));
  expect(output.move.kind).toBe('r2.insert');
  expect(output.after.word).toEqual([1, -1, 1, 1, 1]);
  await page.getByText('查看 Lean 源码', { exact: true }).click();
  await expect(page.getByText('theorem check_sound', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'RII 证书可靠性', exact: true })).toBeVisible();
  await expect(page.getByText('概念前置', { exact: true })).toBeVisible();
  const index = page.getByRole('navigation', { name: '知识节点' });
  await index.getByRole('button', { name: '带圆环计数的拼接结合律' }).click();
  await expect(page.getByRole('heading', { name: '带圆环计数的拼接结合律' })).toBeVisible();
  await expect(page.getByText('已编译 · 公理审计通过', { exact: true })).toBeVisible();
  await page.getByText('查看 Lean 源码', { exact: true }).click();
  await expect(page.getByText('theorem LoopMatching.stack_assoc', { exact: false })).toBeVisible();
  await page.getByLabel('概念关系子图').getByRole('button', { name: '垂直拼接保持平面配对' }).click();
  await expect(page.getByRole('heading', { name: '垂直拼接保持平面配对' })).toBeVisible();
  await page.getByRole('button', { name: '图与几何', exact: true }).click();
  await page.getByRole('button', { name: 'RII 变换' }).click();
  await page.getByRole('button', { name: '消去逆交叉对' }).click();
  await expect(page.getByTestId('crossing-count')).toHaveText('3');
});

test('handles valid and invalid import, a corrupted certificate and a degenerate projection', async ({ page }) => {
  await page.goto('/');
  await openInspector(page);
  const file = page.getByLabel('导入 JSON 文件');
  await file.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"strands":2,"word":[2]}') });
  await expect(page.getByRole('alert')).toContainText('导入失败');
  await file.setInputFiles({ name: 'braid.json', mimeType: 'application/json', buffer: Buffer.from('{"strands":3,"word":[1,-2,1,-2]}') });
  await expect(page.getByRole('heading', { name: '自定义闭辫' })).toBeVisible();
  await expect(page.getByTestId('crossing-count')).toHaveText('4');
  const certificateCases: { accepted: boolean; certificate: R2Certificate }[] = JSON.parse(
    await readFile(new URL('../fixtures/r2-cases.json', import.meta.url), 'utf8'),
  );
  const wider = certificateCases.find(({ accepted, certificate }) => accepted && certificate.before.strands === 3)!;
  await file.setInputFiles({ name: 'wider.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(wider.certificate)) });
  const annularVerdict = page.getByText('当前 3 股证书已通过 Lean 检查，满足环带闭包定理的条件。');
  await expect(annularVerdict).toHaveCount(0);
  if (existsSync(binary)) {
    await page.getByRole('button', { name: '用 Lean 核验当前证书' }).click();
    await expect(page.getByText('Lean 已验证当前证书', { exact: true })).toBeVisible();
    await expect(annularVerdict).toBeVisible();
    await page.getByRole('region', { name: '本次证书' }).getByRole('button', { name: '读闭辫的 RII 多项式不变性', exact: true }).click();
    await expect(page.getByRole('heading', { name: '闭辫的 RII 多项式不变性' })).toBeVisible();
    await page.getByText('查看 Lean 源码', { exact: true }).click();
    await expect(page.getByText('theorem invariants_of_check', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: '查看本次 RII 证书' }).click();
    await expect(annularVerdict).toBeVisible();
    await page.route('**/api/verify-certificate', route => route.fulfill({ status: 503,
      json: { status: 'unavailable', reason: '本机验证器不可用' } }));
    await page.getByRole('button', { name: '用 Lean 核验当前证书' }).click();
    await expect(page.getByText('Lean 验证器不可用', { exact: true })).toBeVisible();
    await expect(annularVerdict).toHaveCount(0);
    await page.unroute('**/api/verify-certificate');
    await page.getByRole('region', { name: '本次证书' }).getByRole('button', { name: '读闭辫的 RII 多项式不变性', exact: true }).click();
    await page.getByLabel('概念关系子图').getByRole('button', { name: '闭辫线性求值等于平滑态和' }).click();
    await expect(page.getByRole('heading', { name: '闭辫线性求值等于平滑态和' })).toBeVisible();
    await page.getByText('查看 Lean 源码', { exact: true }).click();
    await expect(page.getByText('theorem bracket_eq_wiredBracket', { exact: false })).toBeVisible();
  }
  const malformed = { version: 1, before: { strands: 2, word: [1] }, after: { strands: 2, word: [1, 1, 1] },
    move: { kind: 'r2.insert', offset: 0, generator: 1, boundary: { inner: 1, outer: 2, orientation: 'forward' } } };
  await file.setInputFiles({ name: 'tampered.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(malformed)) });
  await expect(page.getByText('组合算法验证失败', { exact: true })).toBeVisible();
  if (existsSync(binary)) {
    await page.getByRole('button', { name: '用 Lean 核验当前证书' }).click();
    await expect(page.getByText('Lean 验证失败', { exact: true })).toBeVisible();
    await expect(annularVerdict).toHaveCount(0);
  }
  await page.getByRole('button', { name: '图与几何', exact: true }).click();
  await loadPreset(page, '载入平凡纽结');
  await page.getByLabel('数学投影').selectOption('edge');
  await expect(page.locator('.empty-view')).toContainText('投影退化');
  await expect(page.getByTestId('crossing-count')).toHaveText('—');
  await page.getByLabel('数学投影').selectOption('xy');
  await expect(page.getByText('数值检查通过', { exact: true })).toBeVisible();
  await expect(page.getByTestId('jones-polynomial').locator('annotation')).toHaveText('1');
});

test('fits a narrow viewport and preserves independent view and theme controls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await openInspector(page);
  await loadPreset(page, '载入八字结');
  await openInspector(page);
  await expect(page.getByTestId('crossing-count')).toHaveText('4');
  await page.getByRole('button', { name: '切换深色主题' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: '显示设置' }).click();
  await page.getByLabel('视图布局').selectOption('planar');
  await expect(page.getByTestId('knot-canvas')).toHaveCount(0);
  await page.getByLabel('弧段编号').check();
  await expect(page.locator('.arc-label')).toHaveCount(8);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
