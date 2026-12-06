import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import type { CourseChapter } from '../../packages/knowledge-engine/curriculum';
import { loadPreset } from './support';

const chapters = JSON.parse(readFileSync(new URL('../../data/knowledge/curriculum.json', import.meta.url), 'utf8')) as CourseChapter[];
const lessons = chapters.flatMap(chapter => chapter.lessons);
const cases = ['read-diagram', 'state-sum', 'jones-normalize', 'alex-minor'];

for (const id of cases) test(`reads the complete ${id} example, checks an exercise, loads its input and returns from practice`, async ({ page }) => {
  const lesson = lessons.find(item => item.id === id)!;
  await page.goto('/');
  await loadPreset(page, '载入镜像三叶结');
  await page.evaluate(hash => { location.hash = hash; }, '#course/' + id);
  const course = page.getByRole('region', { name: '纽结入门课程' });
  await expect(course.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
  await expect(course.getByRole('region', { name: '本节原结图' })).toContainText('镜像三叶结');
  const example = course.getByRole('region', { name: '完整手算例' });
  await expect(example.locator('.worked-steps > li')).toHaveCount(lesson.workedExample!.steps.length);
  await expect(example.getByRole('figure', { name: '数学图解' })).toBeVisible();
  const exercise = course.getByRole('region', { name: '本节练习与提示' }).locator('.course-exercise').first();
  await exercise.getByText('先看提示', { exact: true }).press('Enter');
  await expect(exercise.locator('details').first()).toHaveAttribute('open', '');
  await exercise.getByText('核对答案与理由', { exact: true }).press('Enter');
  await expect(exercise.locator('details').last()).toHaveAttribute('open', '');
  const source = course.getByRole('region', { name: '本节原文出处' }).locator('.source-reference').first();
  await source.locator('summary').press('Enter');
  await expect(source.getByRole('link', { name: /打开原文/ })).toHaveAttribute('href', /^https:\/\//);
  await example.getByRole('button', { name: '在工作台载入本例' }).click();
  await expect(course.getByRole('region', { name: '本节原结图' })).toContainText(id === 'alex-minor' ? '八字结' : '三叶结');
  await course.getByRole('button', { name: lesson.action, exact: true }).click();
  await expect(course.getByLabel('本节计算步骤', { exact: true })).toBeVisible();
  await course.getByRole('button', { name: '返回本节讲解', exact: true }).press('Enter');
  await expect(example).toBeVisible();
  await expect(course.locator('.katex-error')).toHaveCount(0);
});

test('preserves source filters through page history and returns to the real geometry home', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { location.hash = '#course/alex-minor'; });
  await expect(page.getByRole('heading', { name: '删行列，再取行列式', exact: true })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('button', { name: '图与几何', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: '知识图谱', exact: true }).click();
  await page.getByRole('button', { name: '文献索引', exact: true }).click();
  const catalog = page.getByRole('region', { name: '课程文献索引' });
  const directory = page.getByRole('complementary', { name: '知识目录', exact: true });
  const query = directory.getByRole('searchbox', { name: '搜索文献' });
  await query.fill('Roberts');
  await directory.getByLabel('文献所属章节').selectOption('jones');
  await expect(catalog.locator('.source-card')).toHaveCount(1);
  await catalog.locator('.source-card').getByRole('button', { name: /^课程 ·/ }).first().click();
  await expect(page.locator('.course-heading h2')).toBeFocused();
  await expect(page.locator('.course-heading h2')).toBeInViewport();
  await page.goBack();
  await expect(query).toHaveValue('Roberts');
  await expect(directory.getByLabel('文献所属章节')).toHaveValue('jones');
  await expect(catalog.locator('.source-card')).toHaveCount(1);
  await page.goForward();
  await expect(page.getByRole('region', { name: '纽结入门课程' })).toBeVisible();
  await page.getByRole('button', { name: '文献索引', exact: true }).click();
  await expect(query).toHaveValue('Roberts');
});

test('resets another lesson’s exercise disclosures and scrolls its title into view', async ({ page }) => {
  await page.goto('/#course/read-diagram');
  const course = page.getByRole('region', { name: '纽结入门课程' });
  await course.locator('.course-exercise').first().getByText('核对答案与理由', { exact: true }).click();
  await expect(course.locator('.course-exercise details[open]')).toHaveCount(1);
  await course.getByRole('button', { name: /下一节/ }).click();
  await expect(course.getByRole('heading', { name: '沿绳子数分支', exact: true })).toBeInViewport();
  await expect(course.locator('.course-exercise details[open]')).toHaveCount(0);
  await course.getByRole('button', { name: '本节公式与文献依据', exact: true }).click();
  await expect(course.locator('.course-declaration')).toHaveCount(0);
  await expect(course.getByLabel('本节证据范围')).toContainText('文献依据');
});

test('moves keyboard focus with the mobile library and inspector instead of losing it to the page body', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const libraryToggle = page.getByRole('button', { name: '展开纽结库', exact: true });
  await libraryToggle.press('Enter');
  await expect(page.getByRole('searchbox', { name: '搜索纽结库' })).toBeFocused();
  await page.getByRole('navigation', { name: '标准纽结' }).getByRole('button', { name: '载入八字结', exact: true }).press('Enter');
  await expect(libraryToggle).toBeFocused();
  const inspectorToggle = page.getByRole('button', { name: '展开数学检查器', exact: true });
  await inspectorToggle.press('Enter');
  const close = page.getByRole('button', { name: '折叠数学检查器', exact: true });
  await expect(close).toBeFocused();
  await expect(close).toBeInViewport();
  await close.press('Enter');
  await expect(inspectorToggle).toBeFocused();
  await expect(inspectorToggle).toBeInViewport();
});

test.describe('touch input at 390 CSS pixels', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('selects C2, changes its smoothing and loads another knot using touch events', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '交叉点 C2，正交叉', exact: true }).locator('.crossing-hit').tap();
    await page.getByRole('button', { name: '逐步推导', exact: true }).tap();
    const guide = page.getByRole('region', { name: '逐步推导', exact: true });
    await guide.getByRole('button', { name: 'B 平滑', exact: true }).tap();
    await expect(guide.getByTestId('smoothing-state')).toHaveText('ABA');
    await expect(guide.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('A');
    await page.getByRole('button', { name: '展开纽结库', exact: true }).tap();
    await page.getByRole('navigation', { name: '标准纽结' }).getByRole('button', { name: '载入Hopf 链环', exact: true }).tap();
    await expect(page.getByRole('heading', { name: 'Hopf 链环', exact: true })).toBeVisible();
    await expect(guide.getByTestId('smoothing-state')).toHaveText('AA');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});
