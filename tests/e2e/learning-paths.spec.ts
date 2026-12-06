import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import type { CourseChapter } from '../../packages/knowledge-engine/curriculum';
import chapters from '../../data/knowledge/curriculum.json' with { type: 'json' };
import paths from '../../data/knowledge/learning-paths.json' with { type: 'json' };
import cases from '../../data/knowledge/case-studies.json' with { type: 'json' };

const lessons = (chapters as CourseChapter[]).flatMap(chapter => chapter.lessons);

test('opens the real seven-unit academy and follows every stage into its lesson', async ({ page }) => {
  for (const stage of paths.stages) {
    await page.goto('/#academy');
    const academy = page.getByRole('region', { name: '七单元学习路线', exact: true });
    await expect(academy.locator('.learning-stage')).toHaveCount(7);
    const row = academy.locator('.learning-stage').filter({ has: page.getByText(stage.title, { exact: true }) });
    if (await row.locator('.learning-stage-toggle').getAttribute('aria-expanded') !== 'true') await row.locator('.learning-stage-toggle').click();
    await expect(row.getByRole('navigation').getByRole('button')).toHaveCount(stage.lessons.length);
    const lesson = lessons.find(lesson => lesson.id === stage.lessons[0])!;
    await row.getByRole('navigation').getByRole('button').first().click();
    await expect(page).toHaveURL(new RegExp('#course/' + lesson.id + '$'));
    await expect(page.locator('.course-heading h2')).toHaveText(lesson.title);
    await expect(page.getByRole('link', { name: '七单元学习路线', exact: true })).toBeVisible();
  }
});

test('all 38 continuous course pages render their actual definitions, examples and marked proof limits', async ({ page }) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const lesson of lessons) {
    await page.goto('/#course/' + lesson.id);
    const article = page.locator('.course-article');
    await expect(article.locator('.course-heading h2')).toHaveText(lesson.title);
    await expect(article.locator('.lecture-section')).toHaveCount(lesson.sections!.length);
    await expect(article.locator('.worked-steps > li')).toHaveCount(lesson.workedExample!.steps.length);
    await expect(article.locator('.lesson-depth-tabs button')).toHaveCount(3);
    await expect(article.locator('.katex-error')).toHaveCount(0);
    await article.locator('.lesson-completion > summary').click();
    await expect(article.locator('.lesson-completion')).toContainText('不认证所有数学证明完整');
  }
  expect(errors).toEqual([]);
});

test('expands fixed case ledgers on demand and traces an actual Fox matrix entry', async ({ page }) => {
  await page.goto('/#academy');
  await expect(page.locator('.roadmap-case')).toHaveCount(5);
  await expect(page.locator('.case-ledger')).toHaveCount(0);
  for (const entry of cases.cases) {
    const card = page.locator('.roadmap-case').filter({ has: page.getByText(entry.title, { exact: true }) });
    await card.locator(':scope > summary').click();
    await expect(card.locator('.case-ledger')).toBeVisible();
    await expect(card.locator('.case-table-scroll').first().locator('tbody > tr')).toHaveCount(entry.states.length);
    await expect(card.locator('.katex-error')).toHaveCount(0);
    if (entry.id === 'trefoil') {
      await card.getByRole('button', { name: '案例 trefoil 矩阵 C1 x3', exact: true }).click();
      await expect(card.locator('.case-cell-trace')).toContainText('C1，x3');
      await expect(card.locator('.case-cell-trace')).toContainText('字母位置 1');
      await expect(card.locator('.case-cell-trace')).toContainText('字母位置 3');
      await expect(card.locator('.case-cell-trace p')).toHaveCount(2);
    }
    if (entry.id === 'figure-eight') {
      await expect(card).toContainText('pp.43–44');
      await expect(card).toContainText('未实现从任意手绘图自动构造');
    }
    await card.locator(':scope > summary').click();
    await expect(card.locator('.case-ledger')).toHaveCount(0);
  }
});

test('uses the three learning depths, current audited group proof, and a working drawing experiment link', async ({ page }) => {
  await page.goto('/#course/free-groups');
  const guide = page.getByRole('region', { name: '本课学习路径与三种深度', exact: true });
  await guide.getByRole('button', { name: '定义与证明', exact: true }).click();
  await expect(guide.getByRole('button', { name: '定义与证明', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await guide.getByRole('button', { name: '定位到这一阅读层次', exact: true }).click();
  await expect(page.getByRole('heading', { name: '命题：每个自由字恰有一个约化代表', exact: true })).toBeInViewport();
  const proof = page.locator('[data-lecture-section="free-normal-form-proof"]');
  await proof.locator('.lecture-lean > summary').click();
  await expect(proof.locator('.lean-source pre').first()).toContainText('reduced_representative_unique');
  await guide.getByRole('link', { name: '进入本课的可修改实验 →', exact: true }).click();
  await expect(page).toHaveURL(/#draw\?example=unknot$/);
  await expect(page.getByTestId('drawing-canvas')).toBeVisible();
  await expect(page.getByTestId('drawing-validation')).toContainText('图已通过检查');
});

test('routes a worked trefoil case to the editable confirmed diagram and continues into surgery courses', async ({ page }) => {
  await page.goto('/#academy');
  const card = page.locator('.roadmap-case').filter({ has: page.getByText(cases.cases.find(entry => entry.id === 'trefoil')!.title, { exact: true }) });
  await card.locator(':scope > summary').click();
  await card.getByRole('button', { name: '载入可修改的绘图案例', exact: true }).click();
  await expect(page).toHaveURL(/#draw\?example=trefoil$/);
  await expect(page.getByTestId('drawing-canvas')).toBeVisible();
  await expect(page.locator('[data-crossing]')).toHaveCount(3);
  await page.goto('/#academy');
  await page.getByRole('link', { name: 'Dehn 填充的群关系', exact: true }).click();
  await expect(page.locator('.course-heading h2')).toHaveText('Dehn 填充：粘进一个实心环面会杀死什么');
  await expect(page.locator('.lesson-theorem-links')).toContainText('本课的统一定理');
});

test('keeps the academy and wide case matrix usable in a dark mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#academy');
  const academy = page.getByRole('region', { name: '七单元学习路线', exact: true });
  const lightColor = await academy.evaluate(node => getComputedStyle(node).color);
  await page.getByRole('button', { name: '切换深色主题', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await academy.evaluate(node => getComputedStyle(node).color)).not.toBe(lightColor);
  const card = page.locator('.roadmap-case').filter({ has: page.getByText(cases.cases.find(entry => entry.id === 'figure-eight')!.title, { exact: true }) });
  await card.locator(':scope > summary').click();
  await expect(card.locator('.case-fox-matrix')).toBeVisible();
  await card.getByRole('button', { name: '案例 figure-eight 矩阵 C1 x4', exact: true }).click();
  await expect(card.locator('.case-cell-trace')).toContainText('C1，x4');
  const widths = await page.evaluate(() => ({ body: document.body.scrollWidth, viewport: innerWidth }));
  expect(widths.body).toBeLessThanOrEqual(widths.viewport + 1);
  await expect(page.locator('.katex-error')).toHaveCount(0);
  mkdirSync('evidence/iteration-05/academy', { recursive: true });
  await card.locator('.case-fox-matrix').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'evidence/iteration-05/academy/mobile-dark-fox-case.png' });
});
