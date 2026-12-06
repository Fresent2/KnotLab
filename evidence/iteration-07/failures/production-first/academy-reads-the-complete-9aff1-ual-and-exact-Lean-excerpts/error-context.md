# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: academy.spec.ts >> reads the complete new lesson diagram-wirtinger, its exercises, original visual and exact Lean excerpts
- Location: tests/e2e/academy.spec.ts:11:33

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).getByRole('link', { name: '打开自由绘图与本课计算', exact: true })
Expected pattern: /^#draw\?example=/
Received string:  "#spatial?example=trefoil"
Timeout: 5000ms

Call log:
  - Expect "toHaveAttribute" getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).getByRole('link', { name: '打开自由绘图与本课计算', exact: true }) with timeout 5000ms
  - waiting for getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).getByRole('link', { name: '打开自由绘图与本课计算', exact: true })
    13 × locator resolved to <a class="primary" href="#spatial?example=trefoil">…</a>
       - unexpected value "#spatial?example=trefoil"

```

```yaml
- link "打开自由绘图与本课计算":
  - /url: "#spatial?example=trefoil"
```

# Test source

```ts
  1   | import { readFileSync } from 'node:fs';
  2   | import { expect, test } from '@playwright/test';
  3   | import chapters from '../../data/knowledge/curriculum.json' with { type: 'json' };
  4   | import registry from '../../data/knowledge/theorems.json' with { type: 'json' };
  5   | import type { CourseChapter } from '../../packages/knowledge-engine/curriculum';
  6   | 
  7   | const newChapters = new Set(['topology-bridge', 'knot-exteriors', 'dehn-surgery', 'framed-surgery']);
  8   | const additions = (chapters as CourseChapter[]).filter(chapter => newChapters.has(chapter.id)).flatMap(chapter => chapter.lessons);
  9   | const totalLessons = (chapters as CourseChapter[]).reduce((total, chapter) => total + chapter.lessons.length, 0);
  10  | 
  11  | for (const lesson of additions) test(`reads the complete new lesson ${lesson.id}, its exercises, original visual and exact Lean excerpts`, async ({ page }) => {
  12  |   const errors: string[] = [];
  13  |   page.on('pageerror', error => errors.push(error.message));
  14  |   await page.goto('/#course/' + lesson.id);
  15  |   const reader = page.getByTestId('knowledge-reader');
  16  |   const course = reader.getByRole('region', { name: '纽结入门课程' });
  17  |   await expect(course.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
  18  |   await expect(course.locator('.lecture-objectives li')).toHaveCount(lesson.objectives!.length);
  19  |   await expect(course.getByRole('navigation', { name: '本节前置知识' })).toHaveCount(lesson.prerequisites?.length ? 1 : 0);
  20  |   await expect(course.locator('.lecture-section')).toHaveCount(lesson.sections!.length);
  21  |   // These are real SVG figures in the lesson, not a promised future screenshot.
  22  |   if (lesson.experiment) {
  23  |     await expect(course.locator('.surgery-experiment svg[role="img"], .surgery-experiment .diagram-view > svg').first()).toBeAttached();
  24  |   } else {
  25  |     // New algebra lectures link to the real drawing/Fox workbench instead of an unrelated surgery illustration.
> 26  |     await expect(course.getByRole('link', { name: '打开自由绘图与本课计算', exact: true })).toHaveAttribute('href', /^#draw\?example=/);
      |                                                                                  ^ Error: expect(locator).toHaveAttribute(expected) failed
  27  |     await expect(course.getByRole('link', { name: '进入本课的可修改实验 →', exact: true })).toHaveAttribute('href', /^#draw\?example=/);
  28  |   }
  29  |   const example = course.getByRole('region', { name: '完整手算例' });
  30  |   await expect(example.locator('.worked-steps > li')).toHaveCount(lesson.workedExample!.steps.length);
  31  |   const exercises = course.getByRole('region', { name: '本节练习与提示' });
  32  |   await expect(exercises.locator('.course-exercise')).toHaveCount(lesson.exercises!.length);
  33  |   for (const exercise of await exercises.locator('.course-exercise').all()) {
  34  |     await exercise.getByText('先看提示', { exact: true }).press('Enter');
  35  |     await exercise.getByText('核对答案与理由', { exact: true }).press('Enter');
  36  |     await expect(exercise.locator('details[open]')).toHaveCount(2);
  37  |   }
  38  |   for (const section of lesson.sections!) {
  39  |     const paragraph = course.getByRole('region', { name: section.title, exact: true });
  40  |     if (section.lean?.length) {
  41  |       await paragraph.locator('.lecture-lean > summary').click();
  42  |       for (const name of section.lean) {
  43  |         const declaration = paragraph.locator('.lecture-declaration').filter({ has: page.getByText(name, { exact: true }) });
  44  |         await expect(declaration.locator('.lean-source pre')).toBeVisible();
  45  |         expect((await declaration.locator('.lean-source pre').innerText()).split('\n')[0]).toContain(name.split('.').at(-1));
  46  |       }
  47  |     } else if (section.kind === 'proof') {
  48  |       if (section.theoremId) {
  49  |         const aliases = registry.aliases as Record<string, string>;
  50  |         expect(registry.records.some(record => record.id === (aliases[section.theoremId!] ?? section.theoremId)), section.theoremId).toBe(true);
  51  |         await expect(paragraph.locator('.lecture-proof-status')).toHaveText('本段未内嵌 Lean 代码；准确的形式化结论与范围见统一定理页。');
  52  |         const proofScope = {
  53  |           complete: '本段完整给出所述结论的论证；形式化范围另见定理页。',
  54  |           conditional: '以下推导依赖列明的经典拓扑输入；这些输入尚未全部形式化。',
  55  |           outline: '本课此段为证明提纲；完整论证及当前审阅状态见统一定理页。',
  56  |         };
  57  |         expect(section.proofStatus, `${lesson.id}/${section.id}`).toBeDefined();
  58  |         await expect(paragraph.locator('.lecture-proof-scope')).toContainText(proofScope[section.proofStatus!]);
  59  |         await expect(paragraph.getByRole('link', { name: '统一定理与 Lean 范围 →', exact: true })).toHaveAttribute('href', '#theorem/' + section.theoremId);
  60  |       } else {
  61  |         await expect(paragraph.locator('.lecture-proof-status')).toHaveText('中文论证；本段尚无覆盖其结论的 Lean 代码。');
  62  |         await expect(paragraph.getByRole('link', { name: '统一定理与 Lean 范围 →', exact: true })).toHaveCount(0);
  63  |       }
  64  |     }
  65  |   }
  66  |   const reference = course.getByRole('region', { name: '本节原文出处' }).locator('.source-reference').first();
  67  |   await reference.locator('summary').press('Enter');
  68  |   await expect(reference.getByRole('link', { name: /打开原文/ })).toHaveAttribute('href', /^https:\/\//);
  69  |   await expect(course.locator('.katex-error')).toHaveCount(0);
  70  |   expect(errors).toEqual([]);
  71  | });
  72  | 
  73  | test('persists explicit reading marks and bookmarks, then resumes the last opened lesson', async ({ page }) => {
  74  |   await page.goto('/#course/primitive-slopes');
  75  |   await page.getByRole('button', { name: '标记已读', exact: true }).click();
  76  |   await page.getByRole('button', { name: '收藏本节', exact: true }).click();
  77  |   await expect(page.locator('.lesson-record-tools')).toContainText(`已读 1 / ${totalLessons} 节`);
  78  |   await page.goto('/#course/framed-link-homology');
  79  |   await page.locator('.learning-bookmarks > summary').click();
  80  |   await page.getByRole('navigation', { name: '课程书签' }).getByRole('button', { name: '环面斜率：为什么必须互素', exact: true }).click();
  81  |   await expect(page.getByRole('button', { name: '本节已读', exact: true })).toHaveAttribute('aria-pressed', 'true');
  82  |   await expect(page.getByRole('button', { name: '已收藏', exact: true })).toHaveAttribute('aria-pressed', 'true');
  83  |   await page.goto('/');
  84  |   await page.getByRole('button', { name: '课程学院', exact: true }).click();
  85  |   await expect(page.getByRole('region', { name: '七单元学习路线' })).toBeVisible();
  86  |   await page.getByRole('button', { name: '继续上次课程', exact: true }).click();
  87  |   await expect(page.locator('.course-heading h2')).toHaveText('环面斜率：为什么必须互素');
  88  |   await expect(page.locator('.lesson-record-tools')).toContainText(`已读 1 / ${totalLessons} 节`);
  89  |   await expect(page.locator('.learning-note')).toContainText('不代表已掌握证明');
  90  | });
  91  | 
  92  | test('downloads the complete compilable Lean module and returns from an exact declaration to the course position', async ({ page }) => {
  93  |   await page.goto('/#course/wirtinger-trefoil');
  94  |   const reader = page.getByTestId('knowledge-reader');
  95  |   const section = reader.getByRole('region', { name: '完整消元证明：从三元到二元', exact: true });
  96  |   await section.locator('.lecture-lean > summary').click();
  97  |   const declaration = section.locator('.lecture-declaration').first();
  98  |   await expect(declaration.locator('.lean-source pre')).toContainText('theorem');
  99  |   const downloaded = page.waitForEvent('download');
  100 |   await declaration.getByRole('button', { name: '下载完整 Lean 模块', exact: true }).click();
  101 |   const download = await downloaded;
  102 |   expect(download.suggestedFilename()).toBe('Surgery.lean');
  103 |   const path = await download.path();
  104 |   expect(readFileSync(path!, 'utf8')).toBe(readFileSync(new URL('../../formalization/KnotLab/Surgery.lean', import.meta.url), 'utf8'));
  105 |   const link = declaration.getByRole('button', { name: '查看声明与依赖', exact: true });
  106 |   await link.scrollIntoViewIfNeeded();
  107 |   const departure = await reader.evaluate(node => ({ top: node.scrollTop, height: node.clientHeight }));
  108 |   await link.click();
  109 |   await expect(page).toHaveURL(/#lean\/KnotLab\.Surgery\.[^/]+\/source$/);
  110 |   await expect(reader.locator('.lean-source pre')).toContainText('theorem');
  111 |   await page.goBack();
  112 |   await expect(page).toHaveURL(/#course\/wirtinger-trefoil$/);
  113 |   await expect.poll(async () => Math.abs(await reader.evaluate(node => node.scrollTop) - departure.top)).toBeLessThan(Math.max(2, departure.height / 25));
  114 |   await expect(link).toBeInViewport();
  115 | });
  116 | 
  117 | test('shows typed local proof dependencies with source attribution and a keyboard-operable graph', async ({ page }) => {
  118 |   await page.goto('/#knowledge/surgery-homology');
  119 |   const graph = page.getByRole('region', { name: '概念关系子图' });
  120 |   await graph.getByRole('button', { name: '证明依赖', exact: true }).click();
  121 |   const peripheral = graph.locator('.local-relation').filter({ hasText: '经线生成外部' });
  122 |   await expect(peripheral).toContainText('用于证明 · 教学整理');
  123 |   await peripheral.locator('.source-reference > summary').click();
  124 |   await expect(peripheral.getByRole('link', { name: /打开原文/ })).toHaveAttribute('href', /^https:\/\//);
  125 |   await graph.locator('.local-graph-disclosure > summary').click();
  126 |   const neighbor = graph.getByRole('button', { name: /^打开知识条目：/ }).first();
```