import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import paths from '../../data/knowledge/learning-paths.json' with { type: 'json' };
import curriculum from '../../data/knowledge/curriculum.json' with { type: 'json' };
import type { CourseChapter } from '../../packages/knowledge-engine/curriculum';

const lessons = (curriculum as CourseChapter[]).flatMap(chapter => chapter.lessons);
const prerequisites = paths.lessonPrerequisites as Record<string, string[]>;
function goalLessons(targets: string[]) {
  const needed = new Set<string>();
  const visit = (id: string) => { if (needed.has(id)) return; needed.add(id); prerequisites[id].forEach(visit); };
  targets.forEach(visit);
  return paths.stages.flatMap(stage => stage.lessons).filter(id => needed.has(id));
}

test('each question goal displays its actual prerequisite route and opens the target lecture', async ({ page }) => {
  for (const goal of paths.goals) {
    await page.goto('/#academy');
    await page.getByRole('button', { name: /路线 B · 从问题出发/ }).click();
    await page.getByLabel('选择数学学习目标').selectOption(goal.id);
    const route = page.locator('.academy-prerequisite-route');
    const expected = goalLessons(goal.targets);
    await expect(route.locator('li')).toHaveCount(expected.length);
    await expect(route.locator('button')).toHaveText(expected.map(id => lessons.find(lesson => lesson.id === id)!.title));
    const target = goal.targets.at(-1)!;
    await route.getByRole('button', { name: lessons.find(lesson => lesson.id === target)!.title, exact: true }).click();
    await expect(page).toHaveURL(new RegExp('#course/' + target + '$'));
    await expect(page.locator('.course-article .katex-error')).toHaveCount(0);
  }
});

test('six spatial research cases expose complete current trefoil and figure-eight ledgers and ten real projections', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#academy');
  const cases = page.getByRole('region', { name: '六个空间数学研究案例', exact: true });
  await expect(cases.locator('.spatial-learning-case')).toHaveCount(6);
  for (const [id, count] of [['trefoil', 8], ['figure-eight', 16]] as const) {
    const section = cases.locator(`[data-case="${id}"]`);
    await section.locator(':scope > summary').click();
    const ledger = section.locator(`[data-ledger="${id}"]`);
    await ledger.locator(':scope > summary').click();
    await expect(ledger.locator('tbody > tr')).toHaveCount(count);
    await expect(ledger).toContainText('单位');
    await ledger.locator('.spatial-case-subdetail').first().locator('summary').click();
    await expect(ledger).toContainText('前缀层号');
    await expect(ledger.locator('.katex-error')).toHaveCount(0);
  }
  const projections = cases.locator('[data-case="projections"]');
  await projections.locator(':scope > summary').click();
  await expect(projections.locator('tbody > tr')).toHaveCount(10);
  await expect(projections).toContainText('有限次吻合');
  await expect(cases.locator('.katex-error')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('original diagrams and long mathematical answers remain usable at 390px in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#course/alex-unit');
  await page.getByRole('button', { name: '切换深色主题', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const figure = page.locator('[data-figure-id="seifert-cycle-basis"]');
  await figure.scrollIntoViewIfNeeded();
  await expect(figure.locator('img')).toBeVisible();
  expect(await figure.locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await figure.locator('summary').click();
  await expect(figure).toContainText('交叉正负号与链的计算方向分别记录');
  await figure.getByRole('button', { name: '放大图形', exact: true }).click();
  const enlarged = await figure.locator('.textbook-figure-paper').evaluate(paper => ({ scroll: paper.scrollWidth, own: paper.clientWidth }));
  expect(enlarged.scroll).toBeGreaterThan(enlarged.own);
  await figure.getByRole('button', { name: '适合页面', exact: true }).click();
  const width = await page.evaluate(() => ({ body: document.body.scrollWidth, viewport: innerWidth }));
  expect(width.body).toBeLessThanOrEqual(width.viewport + 1);
  await expect(page.locator('.katex-error')).toHaveCount(0);
  mkdirSync('evidence/iteration-06/curriculum', { recursive: true });
  await page.screenshot({ path: 'evidence/iteration-06/curriculum/seifert-mobile-dark.png' });
  await page.goto('/#academy');
  const projections = page.locator('[data-case="projections"]');
  await projections.locator(':scope > summary').click();
  await projections.locator('table').scrollIntoViewIfNeeded();
  const sizes = await projections.locator('.spatial-case-table').evaluate(table => ({ scroll: table.scrollWidth, own: table.clientWidth, body: document.body.scrollWidth, viewport: innerWidth }));
  expect(sizes.scroll).toBeGreaterThan(sizes.own);
  expect(sizes.body).toBeLessThanOrEqual(sizes.viewport + 1);
  await page.screenshot({ path: 'evidence/iteration-06/curriculum/projection-comparison-mobile-dark.png' });
});

test('a conceptual node can enter its actual spatial experiment through the new independent navigation', async ({ page }) => {
  await page.goto('/#knowledge/projection');
  const activity = page.getByRole('region', { name: '当前概念的真实实验', exact: true });
  await expect(activity).toContainText('数学证明依赖和 Lean 实际依赖');
  await activity.getByRole('link', { name: '固定三叶，比较观察方向', exact: true }).click();
  await expect(page).toHaveURL(/#spatial\?example=trefoil$/);
  await expect(page.getByRole('region', { name: '三维空间纽结建模实验室', exact: true })).toBeVisible();
  await expect(page.getByTestId('spatial-counts')).toContainText('3 交叉');
});
