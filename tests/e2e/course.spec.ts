import { loadPreset, openKnowledgeDirectory } from './support';
import { expect, test, type Page } from '@playwright/test';
import { existsSync } from 'node:fs';
import chaptersData from '../../data/knowledge/curriculum.json' with { type: 'json' };
import type { CourseChapter } from '../../packages/knowledge-engine/curriculum';

const chapters = chaptersData as CourseChapter[];

const course = (page: Page) => page.getByRole('region', { name: '纽结入门课程' });
const work = (page: Page) => course(page).getByLabel('本节计算步骤', { exact: true });
const figure = (page: Page) => course(page).getByRole('region', { name: '本节原结图' });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const returnToLesson = (page: Page) => button(page, '返回本节讲解').click();
const contents = chapters.flatMap(chapter => chapter.lessons);
const destinations: Record<string, string> = {
  diagram: '沿当前图数分支', components: '沿当前图数分支', crossing: 'C3 的上下穿与方向', ports: 'C3 的四个端口',
  moves: '检查局部 RII 窗口', mirror: '当前图与镜像', smooth: '平滑与数圈', sum: '逐项相加', writhe: '交叉符号与 Writhe',
  normalize: '乘归一化因子', jones: '换成变量 t', origin: '沿辫词逐层右乘', layer: '沿辫词逐层右乘', cell: '沿辫词逐层右乘', product: '沿辫词逐层右乘',
  minor: '构造余子式', unit: '单位与归一化',
};
async function choose(page: Page, id: string) {
  const chapter = chapters.find(item => item.lessons.some(section => section.id === id))!;
  const lesson = chapter.lessons.find(section => section.id === id)!;
  const directory = await openKnowledgeDirectory(page);
  const picker = directory.getByLabel('选择课程小节');
  if (await picker.isVisible()) {
    await picker.selectOption(id);
  } else {
    await directory.getByRole('navigation', { name: '课程章节' }).getByRole('button', { name: chapter.title, exact: false }).click();
    await openKnowledgeDirectory(page);
    await directory.getByRole('navigation', { name: '本章小节' }).getByRole('button', { name: lesson.title, exact: false }).click();
  }
  await expect(course(page).getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
}
async function enter(page: Page, id: string) {
  await course(page).getByRole('button', { name: contents.find(section => section.id === id)!.action, exact: true }).click();
}
async function openCourse(page: Page) {
  await button(page, '课程学院').click();
  await expect(page.getByRole('region', { name: '七单元学习路线', exact: true })).toBeVisible();
  await button(page, '继续上次课程').click();
  await expect(course(page)).toBeVisible();
}

for (const chapter of chapters.filter(chapter => ['basics','bracket','jones','alexander'].includes(chapter.id))) test(`opens all six ${chapter.title} lessons on the selected mirror trefoil and resolves their exact Lean sources`, async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await loadPreset(page, '载入镜像三叶结');
  await page.getByRole('button', { name: '交叉点 C3，负交叉' }).press('Enter');
  await openCourse(page);
  // The six inherited practice lessons retain the selected knot and work state.
  // Newly inserted topology/Fox lectures have their own actual drawing entry and are exercised in academy/learning-paths.spec.ts.
  const inheritedPractice = chapter.lessons.filter(lesson => Object.hasOwn(destinations, lesson.target));
  expect(inheritedPractice).toHaveLength(6);
  for (const lesson of inheritedPractice) {
    await choose(page, lesson.id);
    const evidence = course(page).getByRole('region', { name: '本节数学依据' });
    await evidence.getByRole('button', { name: lesson.lean.length ? '本节公式与 Lean 依据' : '本节公式与文献依据' }).click();
    await expect(evidence.locator('annotation').first()).toHaveText(lesson.formula);
    await expect(evidence.locator('.katex-error')).toHaveCount(0);
    for (const name of lesson.lean) {
      const declaration = evidence.locator('.course-declaration').filter({ has: page.getByText(name, { exact: true }) });
      const snippet = declaration.locator('.lean-source pre');
      await expect(snippet).toBeVisible();
      expect((await snippet.innerText()).split('\n')[0]).toContain(name.split('.').at(-1));
    }
    await enter(page, lesson.id);
    await expect(work(page).getByRole('heading', { name: destinations[lesson.target], exact: true })).toBeVisible();
    await expect(figure(page)).toContainText('镜像三叶结');
    await expect(figure(page).getByRole('button', { name: '交叉点 C3，负交叉' })).toHaveAttribute('aria-pressed', 'true');
    if (lesson.target === 'writhe') await expect(work(page).getByTestId('guided-writhe').locator('annotation')).toContainText('=-3');
    if (lesson.target === 'origin') await expect(work(page).getByRole('table', { name: '单位矩阵 I' })).toBeVisible();
    if (['layer', 'cell', 'product'].includes(lesson.target)) {
      await expect(work(page).getByRole('button', { name: '第 3 层' })).toHaveAttribute('aria-pressed', 'true');
      await expect(work(page).getByRole('table', { name: '逆生成元块' }).locator('annotation')).toHaveText(['0', '1', 't^{-1}', '-t^{-1}+1']);
    }
    if (lesson.target === 'mirror') {
      const values = work(page).getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'Jones', exact: true }) });
      await expect(values.locator('annotation')).toHaveText(['-t^{-4}+t^{-3}+t^{-1}', 't+t^{3}-t^{4}']);
    }
    await expect(evidence.getByRole('button', { name: lesson.lean.length ? '本节公式与 Lean 依据' : '本节公式与文献依据' })).toHaveAttribute('aria-expanded', 'true');
    await returnToLesson(page);
    await expect(course(page).getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
    await expect(figure(page)).toContainText('已选 C3');
  }
  expect(errors).toEqual([]);
});

test('keeps C2, the smoothed contour, a running sum and an open proof across lessons, index and workspaces', async ({ page }, info) => {
  await page.goto('/');
  await openCourse(page);
  await choose(page, 'ab-smoothing');
  await button(page, '查看解答').click();
  await enter(page, 'ab-smoothing');
  await button(page, 'B 平滑').click();
  await expect(work(page).getByTestId('smoothing-state')).toHaveText('ABA');
  await expect(course(page).getByTestId('smoothed-loop')).toHaveCount(1);
  await button(page, '本节公式与 Lean 依据').click();
  await course(page).getByRole('button', { name: /查阅知识节点/ }).click();
  await expect(page.getByRole('navigation', { name: '知识节点' })).toBeVisible();
  await button(page, '入门课程').click();
  await expect(work(page).getByTestId('smoothing-state')).toHaveText('ABA');
  await expect(figure(page)).toContainText('已选 C2');
  const evidence = course(page).getByLabel('本节数学依据');
  await expect(evidence.getByText('KnotLab.PortDiagram.localSmoothing_partner', { exact: true })).toBeVisible();
  await evidence.locator('.lean-source pre').last().scrollIntoViewIfNeeded();
  await expect(figure(page)).toBeInViewport({ ratio: .95 });
  await figure(page).getByRole('button', { name: /^交叉点 C3，/ }).locator('circle').click();
  await figure(page).getByRole('button', { name: /^交叉点 C2，/ }).locator('circle').click();
  await expect(work(page).getByTestId('smoothing-state')).toHaveText('ABA');
  await course(page).getByRole('heading', { name: 'A/B 平滑怎样选' }).scrollIntoViewIfNeeded();
  const image = info.outputPath('course-trefoil-c2.png');
  await page.screenshot({ path: image });
  await info.attach('三叶结 C₂ 的 B 平滑', { path: image, contentType: 'image/png' });
  await returnToLesson(page);
  await expect(button(page, '收起解答')).toHaveAttribute('aria-expanded', 'true');
  await choose(page, 'state-sum');
  await enter(page, 'state-sum');
  await work(page).getByRole('button', { name: '下一项' }).click();
  await expect(work(page).getByTestId('bracket-running-sum').locator('annotation')).toHaveText('-A^{5}');
  if (!await button(page, '多项式').isVisible()) await button(page, '图与几何').click();
  await button(page, '多项式').click();
  await openCourse(page);
  await expect(work(page).getByTestId('bracket-running-sum').locator('annotation')).toHaveText('-A^{5}');
  await returnToLesson(page);
  await enter(page, 'state-sum');
  await expect(work(page).getByTestId('bracket-running-sum').locator('annotation')).toHaveText('-A^{5}');
  await returnToLesson(page);
  await choose(page, 'ab-smoothing');
  await enter(page, 'ab-smoothing');
  await expect(work(page).getByTestId('smoothing-state')).toHaveText('ABA');
});

test('links figure-eight crossings and Burau layers in XY and restores the selected cell on return', async ({ page }, info) => {
  await page.goto('/');
  await loadPreset(page, '载入八字结');
  await page.getByRole('button', { name: /^交叉点 C2，/ }).press('Enter');
  await openCourse(page);
  await choose(page, 'row-column');
  await enter(page, 'row-column');
  await expect(work(page).getByRole('button', { name: '第 2 层' })).toHaveAttribute('aria-pressed', 'true');
  await work(page).getByRole('button', { name: '第 3 层' }).click();
  await expect(figure(page)).toContainText('已选 C3');
  await figure(page).getByRole('button', { name: /^交叉点 C4，/ }).press('Space');
  await expect(work(page).getByRole('button', { name: '第 4 层' })).toHaveAttribute('aria-pressed', 'true');
  const cell = work(page).getByRole('button', { name: '检查第 2 行第 3 列' });
  await cell.click();
  const entry = await work(page).getByTestId('alexander-entry-calculation').innerText();
  await returnToLesson(page);
  await expect(figure(page)).toContainText('已选 C4');
  await enter(page, 'row-column');
  await expect(cell).toHaveAttribute('aria-pressed', 'true');
  await expect(work(page).getByTestId('alexander-entry-calculation')).toHaveText(entry, { useInnerText: true });
  await work(page).getByTestId('alexander-entry-calculation').scrollIntoViewIfNeeded();
  await expect(figure(page)).toBeInViewport();
  const image = info.outputPath('course-figure-eight-cell.png');
  await page.screenshot({ path: image });
  await info.attach('八字结原图与 Burau 乘加', { path: image, contentType: 'image/png' });
  await work(page).getByRole('button', { name: '起点 I' }).click();
  await returnToLesson(page);
  await enter(page, 'row-column');
  await expect(work(page).getByRole('button', { name: '起点 I' })).toHaveAttribute('aria-pressed', 'true');
  await expect(figure(page)).toContainText('已选 C4');
});

test('follows a research node back to its course and opens the selected RII window on the same knot', async ({ page }) => {
  await page.goto('/');
  await loadPreset(page, '载入八字结');
  await page.getByRole('button', { name: /^交叉点 C3，/ }).press('Enter');
  await openCourse(page);
  await choose(page, 'local-moves');
  await button(page, '本节公式与 Lean 依据').click();
  await course(page).getByRole('button', { name: /查阅知识节点/ }).click();
  await page.getByRole('navigation', { name: '相关入门小节' }).getByRole('button', { name: '同痕与三种局部变换' }).click();
  await enter(page, 'local-moves');
  await button(page, '在原图打开 RII 窗口').click();
  await expect(page.getByLabel('窗口前生成元数')).toHaveValue('2');
  await expect(page.getByRole('heading', { name: '八字结', exact: true })).toBeVisible();
  await button(page, '关闭 RII 窗口').click();
  await button(page, '返回局部变换讲解').click();
  await expect(figure(page)).toContainText('已选 C3');
  await expect(course(page).getByRole('heading', { name: '同痕与三种局部变换' })).toBeVisible();
});

test('returns to the exact external Jones step and Burau cell that opened a lesson', async ({ page }) => {
  await page.goto('/');
  await button(page, '逐步推导').click();
  const guide = page.getByLabel('逐步推导', { exact: true });
  await guide.getByRole('button', { name: '下一步' }).click();
  await guide.getByRole('button', { name: '下一项' }).click();
  await guide.getByRole('button', { name: '读这一步的中文讲解' }).click();
  await expect(course(page).getByRole('heading', { name: '逐态相加与系数抵消' })).toBeVisible();
  await enter(page, 'state-sum');
  await expect(work(page).getByTestId('bracket-running-sum').locator('annotation')).toHaveText('-A^{5}');
  await returnToLesson(page);
  await button(page, '返回刚才的推导').click();
  await expect(guide.getByTestId('bracket-running-sum').locator('annotation')).toHaveText('-A^{5}');
  if (!await button(page, '多项式').isVisible()) await button(page, '图与几何').click();
  await button(page, '多项式').click();
  await button(page, 'Alexander 矩阵').click();
  await button(page, '第 2 层').click();
  await button(page, '检查第 1 行第 2 列').click();
  await button(page, '读当前辫层的讲解').click();
  await enter(page, 'row-column');
  await expect(work(page).getByTestId('alexander-entry-calculation').locator('annotation').last()).toHaveText('t-t^{2}');
  await returnToLesson(page);
  await button(page, '返回刚才的推导').click();
  await expect(button(page, '检查第 1 行第 2 列')).toHaveAttribute('aria-pressed', 'true');
});

test('uses the current projection and distinguishes independent links and the empty braid on mobile', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await loadPreset(page, '载入Hopf 链环');
  await openCourse(page);
  await choose(page, 'follow-components');
  await enter(page, 'follow-components');
  await button(page, '分支 2').click();
  await expect(figure(page).locator('svg g[opacity="0.2"]')).toHaveCount(1);
  await returnToLesson(page);
  await choose(page, 'alex-unit');
  await enter(page, 'alex-unit');
  await expect(work(page).getByTestId('alexander-unit-class')).toContainText('2 个分支');
  await loadPreset(page, '载入平凡纽结');
  await expect(work(page).getByTestId('alexander-normalized').locator('annotation').last()).toHaveText('\\Delta(1)=1');
  await returnToLesson(page);
  await choose(page, 'ab-smoothing');
  await enter(page, 'ab-smoothing');
  await expect(work(page).getByTestId('smoothing-state')).toHaveText('空状态');
  await expect(course(page).getByTestId('smoothed-loop')).toHaveCount(1);
  await expect(work(page).getByRole('button', { name: 'B 平滑' })).toHaveCount(0);
  await returnToLesson(page);
  await choose(page, 'alex-minor');
  await button(page, '本节公式与 Lean 依据').click();
  await course(page).getByLabel('本节数学依据').locator('.lean-source pre').last().scrollIntoViewIfNeeded();
  await expect(figure(page)).toBeInViewport({ ratio: .95 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const image = info.outputPath('course-mobile-reader.png');
  await course(page).getByRole('heading', { name: '删行列，再取行列式' }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: image });
  await info.attach('手机课程阅读', { path: image, contentType: 'image/png' });
});

test('continues from the braid after a degenerate projection and has no fabricated layer link on a tilt', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('数学投影').selectOption('tilt');
  await page.getByRole('button', { name: /^交叉点 C2，/ }).press('Enter');
  await openCourse(page);
  await choose(page, 'row-column');
  await enter(page, 'row-column');
  await expect(work(page)).toContainText('此投影未与辫层建立交叉对应');
  await button(page, '第 3 层').click();
  await expect(figure(page)).toContainText('已选 C2');
  await button(page, '图与几何').click();
  await page.getByLabel('数学投影').selectOption('edge');
  await openCourse(page);
  await expect(figure(page)).toContainText('投影不可用');
  await expect(work(page).getByRole('table', { name: '乘后矩阵' })).toBeVisible();
  await returnToLesson(page);
  await choose(page, 'writhe-sum');
  await enter(page, 'writhe-sum');
  await expect(work(page).getByRole('status')).toBeVisible();
  await expect(work(page).getByTestId('guided-writhe')).toHaveCount(0);
});

test('highlights a real loop and binds the Lean receipt to one exact bracket state', async ({ page }, info) => {
  await page.goto('/');
  await openCourse(page);
  await choose(page, 'ab-smoothing');
  await enter(page, 'ab-smoothing');
  const drawing = course(page).getByLabel('当前平滑态', { exact: true });
  const loops = drawing.getByTestId('smoothed-loop');
  await expect(loops).toHaveCount(2);
  const circle = drawing.getByRole('button', { name: '第 2 圈' });
  await circle.press('Enter');
  await expect(circle).toHaveAttribute('aria-pressed', 'true');
  await expect(loops.nth(0)).toHaveAttribute('opacity', '0.23');
  await expect.poll(async () => Number(await loops.nth(1).getAttribute('stroke-width'))).toBe(0.12);
  await circle.locator('circle').click();
  await expect(circle).toHaveAttribute('aria-pressed', 'false');

  const receipt = work(page).getByRole('region', { name: '当前平滑态 Lean 核验' });
  const trigger = receipt.getByRole('button', { name: '用 Lean 核验本态' });
  const binary = new URL(`../../formalization/.lake/build/bin/${process.platform === 'win32' ? 'knotcheck.exe' : 'knotcheck'}`, import.meta.url);
  const first = page.waitForResponse(response => response.url().endsWith('/api/verify-smoothing'));
  await trigger.click();
  const reply = await first;
  if (!existsSync(binary)) {
    await expect(receipt.getByRole('status')).toHaveText('本机 Lean 核验不可用');
    return;
  }
  expect(await reply.json()).toMatchObject({
    status: 'accepted', theorem: 'KnotLab.SmoothingCheck.check_sound', circles: 2,
  });
  const aaa = reply.request().postDataJSON();
  expect(aaa).toMatchObject({
    kind: 'bracket.state', version: 1, choices: ['A', 'A', 'A'], circles: 2, contribution: [[1, '-1'], [5, '-1']],
  });
  await expect(receipt.getByRole('status')).toHaveText('Lean 已核验当前平滑态');
  await button(page, 'B 平滑').click();
  await expect(receipt.getByRole('status')).toHaveText('本态尚未提交 Lean');
  await expect(loops).toHaveCount(1);
  await expect(drawing.getByRole('button', { name: '第 1 圈' })).toHaveAttribute('aria-pressed', 'false');

  const second = page.waitForResponse(response => response.url().endsWith('/api/verify-smoothing'));
  await trigger.click();
  const aba = await second;
  expect(await aba.json()).toMatchObject({ status: 'accepted', circles: 1 });
  expect(aba.request().postDataJSON()).toMatchObject({ choices: ['A', 'B', 'A'], contribution: [[1, '1']] });
  await expect(receipt.getByRole('status')).toHaveText('Lean 已核验当前平滑态');
  await expect(figure(page)).toContainText('已选 C2');
  await receipt.scrollIntoViewIfNeeded();
  await expect(figure(page)).toBeInViewport();
  const image = info.outputPath('smoothing-receipt.png');
  await page.screenshot({ path: image });
  await info.attach('三叶结 ABA 的真实 Lean 单态回执', { path: image, contentType: 'image/png' });
  await receipt.getByRole('button', { name: '查看本态回执的 Lean 证明' }).click();
  await expect(page.getByRole('heading', { name: '当前平滑态的 Lean 核验' })).toBeVisible();
  await page.getByText('查看 Lean 源码', { exact: true }).click();
  const proof = page.getByRole('article').locator('.lean-source pre');
  await expect(proof).toContainText('theorem check_sound');
  await page.setViewportSize({ width: 390, height: 844 });
  await proof.scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await proof.evaluate(pre => pre.scrollWidth > pre.clientWidth)).toBe(true);
  await page.setViewportSize({ width: 1440, height: 900 });
  await button(page, '入门课程').click();
  await expect(work(page).getByTestId('smoothing-state')).toHaveText('ABA');
  await expect(figure(page)).toContainText('已选 C2');

  const wrongArc = structuredClone(aaa);
  const [firstArc, secondArc] = wrongArc.diagram.arcs;
  [firstArc.to, secondArc.to] = [secondArc.to, firstArc.to];
  for (const data of [{ ...aaa, circles: 1 }, { ...aaa, contribution: [[1, '4']] }, wrongArc]) {
    const rejected = await page.request.post('/api/verify-smoothing', { data });
    expect(await rejected.json()).toMatchObject({ status: 'rejected' });
  }
  await work(page).getByRole('button', { name: '下一步', exact: true }).click();
  await expect(receipt.getByRole('status')).toHaveText('本态尚未提交 Lean');
  await work(page).getByRole('button', { name: '下一项', exact: true }).click();
  await trigger.click();
  await expect(receipt.getByRole('status')).toHaveText('Lean 已核验当前平滑态');
  await figure(page).getByRole('button', { name: /^交叉点 C3，/ }).press('Enter');
  await expect(receipt.getByRole('status')).toHaveText('Lean 已核验当前平滑态');
  await button(page, '图与几何').click();
  await page.getByLabel('数学投影').selectOption('tilt');
  await openCourse(page);
  await expect(receipt).toHaveCount(0);
  await expect(work(page).getByText(/选用已逐端口核对的 XY 图/)).toBeVisible();
});
