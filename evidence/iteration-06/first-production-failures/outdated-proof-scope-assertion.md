# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: academy.spec.ts >> reads the complete new lesson loops-and-gluing, its exercises, original visual and exact Lean excerpts
- Location: tests/e2e/academy.spec.ts:10:33

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).getByRole('region', { name: '证明机制：为什么是正规闭包', exact: true })
Expected substring: "本段尚无覆盖其结论的 Lean 代码"
Received string:    "证明 §7证明机制：为什么是正规闭包本课此段为证明提纲；完整论证及当前审阅状态见统一定理页。统一定理与 Lean 范围 →证明思路分两步。把任意闭路的参数区间细分到每段落在 UUU 或 VVV 中，再用交集内的路径把分段端点接回基点，便得到来自两部分的群元素之积，说明满射。若该积在 XXX 中零同伦，把同伦方形细分成小格，使每格落入 UUU 或 VVV。相邻格共享的边相消；改变所属部分时，只增加交集在两侧的像相等这一关系。通往基点的连接路径让这些关系以共轭形式出现，故核恰是正规闭包。这里解释了完整证明的机制；细分存在性与各次消去的严格组织采用 Hatcher 的原证明，不把这一段标成 Lean 中的拓扑定理。本段未内嵌 Lean 代码；准确的形式化结论与范围见统一定理页。来源 Algebraic Topology — Chapters 1 and 2§1.1，印刷 pp.25–28；§1.2，Theorem 1.20，pp.43–46基点闭路、同伦和 van Kampen 的假设及证明机制Allen Hatcher · 2002打开原文 · §1.1，印刷 pp.25–28；§1.2，Theorem 1.20，pp.43–46 已核读所列段落。2026-12-03 核读 Cornell 作者站独立 Chapter1/2 PDF 的所列段落，尤其实际检查 Theorem2A.1 的满射与核证明；不是通读整书。章节 PDF 未给本次修订日期，按原书2002年记录。 Iteration04实际补读作者Cornell ATch1.pdf §1.2印刷pp.40–42，核对自由积、约化字与自由群定义。 本轮形式化审阅方向实际补读§1.3的Theorem1.38（p.67，覆盖与基本群子群分类）及Proposition1.39（p.71，正规覆盖与Deck商）；只声明这两处核读，不声称通读§1.3。 Iteration06于2026-12-04补读作者Cornell ATch2.pdf的Proposition2.21印刷pp.119–123中小链定义、n/(n+1)直径估计、锥边界公式、支撑保持链同伦和迭代细分段落；复核pp.149–150的Mayer–Vietoris构造、Theorem2A.1及ATch1.pdf的Proposition1.39。仅声明这些段落核读，不声称通读章节。"
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).getByRole('region', { name: '证明机制：为什么是正规闭包', exact: true }) with timeout 5000ms
  - waiting for getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).getByRole('region', { name: '证明机制：为什么是正规闭包', exact: true })
    14 × locator resolved to <section aria-label="证明机制：为什么是正规闭包" class="lecture-section lecture-proof" data-lecture-section="van-kampen-proof">…</section>
       - unexpected value "证明 §7证明机制：为什么是正规闭包本课此段为证明提纲；完整论证及当前审阅状态见统一定理页。统一定理与 Lean 范围 →证明思路分两步。把任意闭路的参数区间细分到每段落在 UUU 或 VVV 中，再用交集内的路径把分段端点接回基点，便得到来自两部分的群元素之积，说明满射。若该积在 XXX 中零同伦，把同伦方形细分成小格，使每格落入 UUU 或 VVV。相邻格共享的边相消；改变所属部分时，只增加交集在两侧的像相等这一关系。通往基点的连接路径让这些关系以共轭形式出现，故核恰是正规闭包。这里解释了完整证明的机制；细分存在性与各次消去的严格组织采用 Hatcher 的原证明，不把这一段标成 Lean 中的拓扑定理。本段未内嵌 Lean 代码；准确的形式化结论与范围见统一定理页。来源 Algebraic Topology — Chapters 1 and 2§1.1，印刷 pp.25–28；§1.2，Theorem 1.20，pp.43–46基点闭路、同伦和 van Kampen 的假设及证明机制Allen Hatcher · 2002打开原文 · §1.1，印刷 pp.25–28；§1.2，Theorem 1.20，pp.43–46 已核读所列段落。2026-12-03 核读 Cornell 作者站独立 Chapter1/2 PDF 的所列段落，尤其实际检查 Theorem2A.1 的满射与核证明；不是通读整书。章节 PDF 未给本次修订日期，按原书2002年记录。 Iteration04实际补读作者Cornell ATch1.pdf §1.2印刷pp.40–42，核对自由积、约化字与自由群定义。 本轮形式化审阅方向实际补读§1.3的Theorem1.38（p.67，覆盖与基本群子群分类）及Proposition1.39（p.71，正规覆盖与Deck商）；只声明这两处核读，不声称通读§1.3。 Iteration06于2026-12-04补读作者Cornell ATch2.pdf的Proposition2.21印刷pp.119–123中小链定义、n/(n+1)直径估计、锥边界公式、支撑保持链同伦和迭代细分段落；复核pp.149–150的Mayer–Vietoris构造、Theorem2A.1及ATch1.pdf的Proposition1.39。仅声明这些段落核读，不声称通读章节。"

```

```yaml
- region "证明机制：为什么是正规闭包":
  - text: 证明 §7
  - heading "证明机制：为什么是正规闭包" [level=3]
  - paragraph:
    - text: 本课此段为证明提纲；完整论证及当前审阅状态见统一定理页。
    - link "统一定理与 Lean 范围 →":
      - /url: "#theorem/van-kampen"
  - paragraph:
    - text: 证明思路分两步。把任意闭路的参数区间细分到每段落在
    - math: U
    - text: 或
    - math: V
    - text: 中，再用交集内的路径把分段端点接回基点，便得到来自两部分的群元素之积，说明满射。若该积在
    - math: X
    - text: 中零同伦，把同伦方形细分成小格，使每格落入
    - math: U
    - text: 或
    - math: V
    - text: 。相邻格共享的边相消；改变所属部分时，只增加交集在两侧的像相等这一关系。通往基点的连接路径让这些关系以共轭形式出现，故核恰是正规闭包。这里解释了完整证明的机制；细分存在性与各次消去的严格组织采用 Hatcher 的原证明，不把这一段标成 Lean 中的拓扑定理。
  - paragraph: 本段未内嵌 Lean 代码；准确的形式化结论与范围见统一定理页。
  - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.1，印刷 pp.25–28；§1.2，Theorem 1.20，pp.43–46
```

# Test source

```ts
  1   | import { readFileSync } from 'node:fs';
  2   | import { expect, test } from '@playwright/test';
  3   | import chapters from '../../data/knowledge/curriculum.json' with { type: 'json' };
  4   | import type { CourseChapter } from '../../packages/knowledge-engine/curriculum';
  5   | 
  6   | const newChapters = new Set(['topology-bridge', 'knot-exteriors', 'dehn-surgery', 'framed-surgery']);
  7   | const additions = (chapters as CourseChapter[]).filter(chapter => newChapters.has(chapter.id)).flatMap(chapter => chapter.lessons);
  8   | const totalLessons = (chapters as CourseChapter[]).reduce((total, chapter) => total + chapter.lessons.length, 0);
  9   | 
  10  | for (const lesson of additions) test(`reads the complete new lesson ${lesson.id}, its exercises, original visual and exact Lean excerpts`, async ({ page }) => {
  11  |   const errors: string[] = [];
  12  |   page.on('pageerror', error => errors.push(error.message));
  13  |   await page.goto('/#course/' + lesson.id);
  14  |   const reader = page.getByTestId('knowledge-reader');
  15  |   const course = reader.getByRole('region', { name: '纽结入门课程' });
  16  |   await expect(course.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
  17  |   await expect(course.locator('.lecture-objectives li')).toHaveCount(lesson.objectives!.length);
  18  |   await expect(course.getByRole('navigation', { name: '本节前置知识' })).toHaveCount(lesson.prerequisites?.length ? 1 : 0);
  19  |   await expect(course.locator('.lecture-section')).toHaveCount(lesson.sections!.length);
  20  |   // These are real SVG figures in the lesson, not a promised future screenshot.
  21  |   if (lesson.experiment) {
  22  |     await expect(course.locator('.surgery-experiment svg[role="img"], .surgery-experiment .diagram-view > svg').first()).toBeAttached();
  23  |   } else {
  24  |     // New algebra lectures link to the real drawing/Fox workbench instead of an unrelated surgery illustration.
  25  |     await expect(course.getByRole('link', { name: '打开自由绘图与本课计算', exact: true })).toHaveAttribute('href', /^#draw\?example=/);
  26  |     await expect(course.getByRole('link', { name: '进入本课的可修改实验 →', exact: true })).toHaveAttribute('href', /^#draw\?example=/);
  27  |   }
  28  |   const example = course.getByRole('region', { name: '完整手算例' });
  29  |   await expect(example.locator('.worked-steps > li')).toHaveCount(lesson.workedExample!.steps.length);
  30  |   const exercises = course.getByRole('region', { name: '本节练习与提示' });
  31  |   await expect(exercises.locator('.course-exercise')).toHaveCount(lesson.exercises!.length);
  32  |   for (const exercise of await exercises.locator('.course-exercise').all()) {
  33  |     await exercise.getByText('先看提示', { exact: true }).press('Enter');
  34  |     await exercise.getByText('核对答案与理由', { exact: true }).press('Enter');
  35  |     await expect(exercise.locator('details[open]')).toHaveCount(2);
  36  |   }
  37  |   for (const section of lesson.sections!) {
  38  |     const paragraph = course.getByRole('region', { name: section.title, exact: true });
  39  |     if (section.lean?.length) {
  40  |       await paragraph.locator('.lecture-lean > summary').click();
  41  |       for (const name of section.lean) {
  42  |         const declaration = paragraph.locator('.lecture-declaration').filter({ has: page.getByText(name, { exact: true }) });
  43  |         await expect(declaration.locator('.lean-source pre')).toBeVisible();
  44  |         expect((await declaration.locator('.lean-source pre').innerText()).split('\n')[0]).toContain(name.split('.').at(-1));
  45  |       }
  46  |     } else if (section.kind === 'proof') {
> 47  |       await expect(paragraph).toContainText('本段尚无覆盖其结论的 Lean 代码');
      |                               ^ Error: expect(locator).toContainText(expected) failed
  48  |     }
  49  |   }
  50  |   const reference = course.getByRole('region', { name: '本节原文出处' }).locator('.source-reference').first();
  51  |   await reference.locator('summary').press('Enter');
  52  |   await expect(reference.getByRole('link', { name: /打开原文/ })).toHaveAttribute('href', /^https:\/\//);
  53  |   await expect(course.locator('.katex-error')).toHaveCount(0);
  54  |   expect(errors).toEqual([]);
  55  | });
  56  | 
  57  | test('persists explicit reading marks and bookmarks, then resumes the last opened lesson', async ({ page }) => {
  58  |   await page.goto('/#course/primitive-slopes');
  59  |   await page.getByRole('button', { name: '标记已读', exact: true }).click();
  60  |   await page.getByRole('button', { name: '收藏本节', exact: true }).click();
  61  |   await expect(page.locator('.lesson-record-tools')).toContainText(`已读 1 / ${totalLessons} 节`);
  62  |   await page.goto('/#course/framed-link-homology');
  63  |   await page.locator('.learning-bookmarks > summary').click();
  64  |   await page.getByRole('navigation', { name: '课程书签' }).getByRole('button', { name: '环面斜率：为什么必须互素', exact: true }).click();
  65  |   await expect(page.getByRole('button', { name: '本节已读', exact: true })).toHaveAttribute('aria-pressed', 'true');
  66  |   await expect(page.getByRole('button', { name: '已收藏', exact: true })).toHaveAttribute('aria-pressed', 'true');
  67  |   await page.goto('/');
  68  |   await page.getByRole('button', { name: '课程学院', exact: true }).click();
  69  |   await expect(page.getByRole('region', { name: '七单元学习路线' })).toBeVisible();
  70  |   await page.getByRole('button', { name: '继续上次课程', exact: true }).click();
  71  |   await expect(page.locator('.course-heading h2')).toHaveText('环面斜率：为什么必须互素');
  72  |   await expect(page.locator('.lesson-record-tools')).toContainText(`已读 1 / ${totalLessons} 节`);
  73  |   await expect(page.locator('.learning-note')).toContainText('不代表已掌握证明');
  74  | });
  75  | 
  76  | test('downloads the complete compilable Lean module and returns from an exact declaration to the course position', async ({ page }) => {
  77  |   await page.goto('/#course/wirtinger-trefoil');
  78  |   const reader = page.getByTestId('knowledge-reader');
  79  |   const section = reader.getByRole('region', { name: '完整消元证明：从三元到二元', exact: true });
  80  |   await section.locator('.lecture-lean > summary').click();
  81  |   const declaration = section.locator('.lecture-declaration').first();
  82  |   await expect(declaration.locator('.lean-source pre')).toContainText('theorem');
  83  |   const downloaded = page.waitForEvent('download');
  84  |   await declaration.getByRole('button', { name: '下载完整 Lean 模块', exact: true }).click();
  85  |   const download = await downloaded;
  86  |   expect(download.suggestedFilename()).toBe('Surgery.lean');
  87  |   const path = await download.path();
  88  |   expect(readFileSync(path!, 'utf8')).toBe(readFileSync(new URL('../../formalization/KnotLab/Surgery.lean', import.meta.url), 'utf8'));
  89  |   const link = declaration.getByRole('button', { name: '查看声明与依赖', exact: true });
  90  |   await link.scrollIntoViewIfNeeded();
  91  |   const departure = await reader.evaluate(node => ({ top: node.scrollTop, height: node.clientHeight }));
  92  |   await link.click();
  93  |   await expect(page).toHaveURL(/#lean\/KnotLab\.Surgery\.[^/]+\/source$/);
  94  |   await expect(reader.locator('.lean-source pre')).toContainText('theorem');
  95  |   await page.goBack();
  96  |   await expect(page).toHaveURL(/#course\/wirtinger-trefoil$/);
  97  |   await expect.poll(async () => Math.abs(await reader.evaluate(node => node.scrollTop) - departure.top)).toBeLessThan(Math.max(2, departure.height / 25));
  98  |   await expect(link).toBeInViewport();
  99  | });
  100 | 
  101 | test('shows typed local proof dependencies with source attribution and a keyboard-operable graph', async ({ page }) => {
  102 |   await page.goto('/#knowledge/surgery-homology');
  103 |   const graph = page.getByRole('region', { name: '概念关系子图' });
  104 |   await graph.getByRole('button', { name: '证明依赖', exact: true }).click();
  105 |   const peripheral = graph.locator('.local-relation').filter({ hasText: '经线生成外部' });
  106 |   await expect(peripheral).toContainText('用于证明 · 教学整理');
  107 |   await peripheral.locator('.source-reference > summary').click();
  108 |   await expect(peripheral.getByRole('link', { name: /打开原文/ })).toHaveAttribute('href', /^https:\/\//);
  109 |   await graph.locator('.local-graph-disclosure > summary').click();
  110 |   const neighbor = graph.getByRole('button', { name: /^打开知识条目：/ }).first();
  111 |   await neighbor.focus();
  112 |   await neighbor.press('Enter');
  113 |   await expect(page).not.toHaveURL(/#knowledge\/surgery-homology$/);
  114 |   await expect(page.getByTestId('knowledge-reader').locator('.node-detail')).toBeVisible();
  115 | });
  116 | 
  117 | test('keeps an expanded source-to-course mapping and its reading position after following the lesson', async ({ page }) => {
  118 |   await page.goto('/#sources');
  119 |   const reader = page.getByTestId('knowledge-reader');
  120 |   const search = page.getByRole('searchbox', { name: '搜索文献', exact: true });
  121 |   await search.fill('Calegari');
  122 |   const source = reader.locator('.source-card').filter({ has: page.getByText('calegari-floer-2023', { exact: true }) });
  123 |   const mapping = source.locator('.source-course-map');
  124 |   await mapping.locator(':scope > summary').click();
  125 |   const row = mapping.locator('.source-map-row').first();
  126 |   const title = await row.locator('h4').innerText();
  127 |   const link = row.getByRole('button', { name: '打开课程与内嵌实验', exact: true });
  128 |   await link.scrollIntoViewIfNeeded();
  129 |   const departure = await reader.evaluate(node => ({ top: node.scrollTop, height: node.clientHeight }));
  130 |   await link.click();
  131 |   await expect(reader.locator('.course-heading h2')).toHaveText(title);
  132 |   await page.goBack();
  133 |   await expect(page).toHaveURL(/#sources$/);
  134 |   await expect(search).toHaveValue('Calegari');
  135 |   await expect(mapping).toHaveAttribute('open', '');
  136 |   await expect.poll(async () => Math.abs(await reader.evaluate(node => node.scrollTop) - departure.top)).toBeLessThan(Math.max(2, departure.height / 25));
  137 |   await expect(link).toBeInViewport();
  138 | });
  139 | 
```