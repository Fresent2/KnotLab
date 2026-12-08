import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import chapters from '../../data/knowledge/curriculum.json' with { type: 'json' };
import registry from '../../data/knowledge/theorems.json' with { type: 'json' };
import type { CourseChapter } from '../../packages/knowledge-engine/curriculum';

const newChapters = new Set(['topology-bridge', 'knot-exteriors', 'dehn-surgery', 'framed-surgery']);
const additions = (chapters as CourseChapter[]).filter(chapter => newChapters.has(chapter.id)).flatMap(chapter => chapter.lessons);
const totalLessons = (chapters as CourseChapter[]).reduce((total, chapter) => total + chapter.lessons.length, 0);

for (const lesson of additions) test(`reads the complete new lesson ${lesson.id}, its exercises, original visual and exact Lean excerpts`, async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#course/' + lesson.id);
  const reader = page.getByTestId('knowledge-reader');
  const course = reader.getByRole('region', { name: '纽结入门课程' });
  await expect(course.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
  await expect(course.locator('.lecture-objectives li')).toHaveCount(lesson.objectives!.length);
  await expect(course.getByRole('navigation', { name: '本节前置知识' })).toHaveCount(lesson.prerequisites?.length ? 1 : 0);
  await expect(course.locator('.lecture-section')).toHaveCount(lesson.sections!.length);
  // These are real SVG figures in the lesson, not a promised future screenshot.
  if (lesson.experiment) {
    await expect(course.locator('.surgery-experiment svg[role="img"], .surgery-experiment .diagram-view > svg').first()).toBeAttached();
  } else {
    // Iteration07 starts the geometric Wirtinger lesson from the real xyz trefoil;
    // the other algebra lessons preserve their original drawing/Fox destinations.
    const destination = lesson.id === 'diagram-wirtinger' ? '#spatial?example=trefoil' : /^#draw\?example=/;
    await expect(course.getByRole('link', { name: '打开本课建模与计算', exact: true })).toHaveAttribute('href', destination);
    await expect(course.getByRole('link', { name: '进入本课的可修改实验 →', exact: true })).toHaveAttribute('href', destination);
  }
  const example = course.getByRole('region', { name: '完整手算例' });
  await expect(example.locator('.worked-steps > li')).toHaveCount(lesson.workedExample!.steps.length);
  const exercises = course.getByRole('region', { name: '本节练习与提示' });
  await expect(exercises.locator('.course-exercise')).toHaveCount(lesson.exercises!.length);
  for (const exercise of await exercises.locator('.course-exercise').all()) {
    await exercise.getByText('先看提示', { exact: true }).press('Enter');
    await exercise.getByText('核对答案与理由', { exact: true }).press('Enter');
    await expect(exercise.locator('details[open]')).toHaveCount(2);
  }
  for (const section of lesson.sections!) {
    const paragraph = course.getByRole('region', { name: section.title, exact: true });
    if (section.lean?.length) {
      await paragraph.locator('.lecture-lean > summary').click();
      for (const name of section.lean) {
        const declaration = paragraph.locator('.lecture-declaration').filter({ has: page.getByText(name, { exact: true }) });
        await expect(declaration.locator('.lean-source pre')).toBeVisible();
        expect((await declaration.locator('.lean-source pre').innerText()).split('\n')[0]).toContain(name.split('.').at(-1));
      }
    } else if (section.kind === 'proof') {
      if (section.theoremId) {
        const aliases = registry.aliases as Record<string, string>;
        expect(registry.records.some(record => record.id === (aliases[section.theoremId!] ?? section.theoremId)), section.theoremId).toBe(true);
        await expect(paragraph.locator('.lecture-proof-status')).toHaveText('本段未内嵌 Lean 代码；准确的形式化结论与范围见统一定理页。');
        const proofScope = {
          complete: '本段完整给出所述结论的论证；形式化范围另见定理页。',
          conditional: '以下推导依赖列明的经典拓扑输入；这些输入尚未全部形式化。',
          outline: '本课此段为证明提纲；完整论证及当前审阅状态见统一定理页。',
        };
        expect(section.proofStatus, `${lesson.id}/${section.id}`).toBeDefined();
        await expect(paragraph.locator('.lecture-proof-scope')).toContainText(proofScope[section.proofStatus!]);
        await expect(paragraph.getByRole('link', { name: '统一定理与 Lean 范围 →', exact: true })).toHaveAttribute('href', '#theorem/' + section.theoremId);
      } else {
        await expect(paragraph.locator('.lecture-proof-status')).toHaveText('中文论证；本段尚无覆盖其结论的 Lean 代码。');
        await expect(paragraph.getByRole('link', { name: '统一定理与 Lean 范围 →', exact: true })).toHaveCount(0);
      }
    }
  }
  const reference = course.getByRole('region', { name: '本节原文出处' }).locator('.source-reference').first();
  await reference.locator('summary').press('Enter');
  await expect(reference.getByRole('link', { name: /打开原文/ })).toHaveAttribute('href', /^https:\/\//);
  await expect(course.locator('.katex-error')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('persists explicit reading marks and bookmarks, then resumes the last opened lesson', async ({ page }) => {
  await page.goto('/#course/primitive-slopes');
  await page.getByRole('button', { name: '标记已读', exact: true }).click();
  await page.getByRole('button', { name: '收藏本节', exact: true }).click();
  await expect(page.locator('.lesson-record-tools')).toContainText(`已读 1 / ${totalLessons} 节`);
  await page.goto('/#course/framed-link-homology');
  await page.locator('.learning-bookmarks > summary').click();
  await page.getByRole('navigation', { name: '课程书签' }).getByRole('button', { name: '环面斜率：为什么必须互素', exact: true }).click();
  await expect(page.getByRole('button', { name: '本节已读', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: '已收藏', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/');
  await page.getByRole('button', { name: '课程学院', exact: true }).click();
  await expect(page.getByRole('region', { name: '七单元学习路线' })).toBeVisible();
  await page.getByRole('button', { name: '继续上次课程', exact: true }).click();
  await expect(page.locator('.course-heading h2')).toHaveText('环面斜率：为什么必须互素');
  await expect(page.locator('.lesson-record-tools')).toContainText(`已读 1 / ${totalLessons} 节`);
  await expect(page.locator('.learning-note')).toContainText('不代表已掌握证明');
});

test('downloads the complete compilable Lean module and returns from an exact declaration to the course position', async ({ page }) => {
  await page.goto('/#course/wirtinger-trefoil');
  const reader = page.getByTestId('knowledge-reader');
  const section = reader.getByRole('region', { name: '完整消元证明：从三元到二元', exact: true });
  await section.locator('.lecture-lean > summary').click();
  const declaration = section.locator('.lecture-declaration').first();
  await expect(declaration.locator('.lean-source pre')).toContainText('theorem');
  const downloaded = page.waitForEvent('download');
  await declaration.getByRole('button', { name: '下载完整 Lean 模块', exact: true }).click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toBe('Surgery.lean');
  const path = await download.path();
  expect(readFileSync(path!, 'utf8')).toBe(readFileSync(new URL('../../formalization/KnotLab/Surgery.lean', import.meta.url), 'utf8'));
  const link = declaration.getByRole('button', { name: '查看声明与依赖', exact: true });
  await link.scrollIntoViewIfNeeded();
  const departure = await reader.evaluate(node => ({ top: node.scrollTop, height: node.clientHeight }));
  await link.click();
  await expect(page).toHaveURL(/#lean\/KnotLab\.Surgery\.[^/]+\/source$/);
  await expect(reader.locator('.lean-source pre')).toContainText('theorem');
  await page.goBack();
  await expect(page).toHaveURL(/#course\/wirtinger-trefoil$/);
  await expect.poll(async () => Math.abs(await reader.evaluate(node => node.scrollTop) - departure.top)).toBeLessThan(Math.max(2, departure.height / 25));
  await expect(link).toBeInViewport();
});

test('shows typed local proof dependencies with source attribution and a keyboard-operable graph', async ({ page }) => {
  await page.goto('/#knowledge/surgery-homology');
  const graph = page.getByRole('region', { name: '概念关系子图' });
  await graph.getByRole('button', { name: '证明依赖', exact: true }).click();
  const peripheral = graph.locator('.local-relation').filter({ hasText: '经线生成外部' });
  await expect(peripheral).toContainText('用于证明 · 教学整理');
  await peripheral.getByRole('button', { name: /^参考文献 / }).first().click();
  const entry = page.getByRole('region', { name: '条目原文出处' }).locator('.bibliography-entry[open]');
  await expect(entry.getByRole('link', { name: '打开原文', exact: true })).toHaveAttribute('href', /^https:\/\//);
  await entry.getByRole('button', { name: '返回引用处' }).click();
  await graph.locator('.local-graph-disclosure > summary').click();
  const neighbor = graph.getByRole('button', { name: /^打开知识条目：/ }).first();
  await neighbor.focus();
  await neighbor.press('Enter');
  await expect(page).not.toHaveURL(/#knowledge\/surgery-homology$/);
  await expect(page.getByTestId('knowledge-reader').locator('.node-detail')).toBeVisible();
});

test('keeps an expanded source-to-course mapping and its reading position after following the lesson', async ({ page }) => {
  await page.goto('/#sources');
  const reader = page.getByTestId('knowledge-reader');
  const search = page.getByRole('searchbox', { name: '搜索文献', exact: true });
  await search.fill('Calegari');
  const source = reader.locator('.source-card').filter({ has: page.getByText('calegari-floer-2023', { exact: true }) });
  const mapping = source.locator('.source-course-map');
  await mapping.locator(':scope > summary').click();
  const row = mapping.locator('.source-map-row').first();
  const title = await row.locator('h4').innerText();
  const link = row.getByRole('button', { name: '打开课程与内嵌实验', exact: true });
  await link.scrollIntoViewIfNeeded();
  const departure = await reader.evaluate(node => ({ top: node.scrollTop, height: node.clientHeight }));
  await link.click();
  await expect(reader.locator('.course-heading h2')).toHaveText(title);
  await page.goBack();
  await expect(page).toHaveURL(/#sources$/);
  await expect(search).toHaveValue('Calegari');
  await expect(mapping).toHaveAttribute('open', '');
  await expect.poll(async () => Math.abs(await reader.evaluate(node => node.scrollTop) - departure.top)).toBeLessThan(Math.max(2, departure.height / 25));
  await expect(link).toBeInViewport();
});
