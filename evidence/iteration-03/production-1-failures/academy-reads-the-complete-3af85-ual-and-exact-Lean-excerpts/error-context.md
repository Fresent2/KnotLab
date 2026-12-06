# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: academy.spec.ts >> reads the complete new lesson loops-and-gluing, its exercises, original visual and exact Lean excerpts
- Location: tests/e2e/academy.spec.ts:9:33

# Error details

```
Error: expect(locator).toBeAttached() failed

Locator: getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).getByRole('navigation', { name: '本节前置知识' })
Expected: attached
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeAttached" getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).getByRole('navigation', { name: '本节前置知识' }) with timeout 5000ms
  - waiting for getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).getByRole('navigation', { name: '本节前置知识' })

```

```yaml
- banner:
  - strong: KnotLab
  - text: 纽结理论实验室
  - navigation "工作区":
    - button "课程学院"
    - button "图与几何"
    - button "知识图谱"
    - button "文献图书馆"
  - button "导入工作文件": 导入
  - button "导出当前闭辫": 导出
  - button "显示设置"
  - button "切换深色主题"
- main:
  - region "知识阅读工作区":
    - complementary "知识目录":
      - text: KNOTLAB
      - heading "知识目录" [level=2]
      - navigation "知识图谱视图":
        - button "入门课程" [pressed]
        - button "查定理"
        - button "文献索引"
      - navigation "课程章节":
        - button "第零章 代数拓扑预备" [pressed]:
          - text: 第零章
          - strong: 代数拓扑预备
        - button "第一章 纽结基础":
          - text: 第一章
          - strong: 纽结基础
        - button "第二章 Kauffman bracket":
          - text: 第二章
          - strong: Kauffman bracket
        - button "第三章 Jones 多项式":
          - text: 第三章
          - strong: Jones 多项式
        - button "第四章 Alexander 多项式":
          - text: 第四章
          - strong: Alexander 多项式
        - button "第五章 纽结外部与纽结群":
          - text: 第五章
          - strong: 纽结外部与纽结群
        - button "第六章 三维流形与 Dehn 手术":
          - text: 第六章
          - strong: 三维流形与 Dehn 手术
        - button "第七章 带标架链环与 Kirby 入门":
          - text: 第七章
          - strong: 带标架链环与 Kirby 入门
      - navigation "本章小节":
        - heading "代数拓扑预备" [level=3]
        - button "1 闭路、同伦与粘合：环面从哪里来"
        - button "2 从群表示到第一同调：保留多少信息"
      - text: 选择一节课程或一个条目，继续阅读。
    - button "收起知识目录" [expanded]
    - text: 知识阅读
    - strong: 入门课程
    - button "展开纽结库":
      - text: 当前结
      - strong: 三叶结
    - button "返回工作台": 工作台
    - button "本页目录"
    - region "知识正文":
      - region "纽结入门课程":
        - article:
          - paragraph: 代数拓扑预备 · 第 1 / 2 节
          - heading "闭路、同伦与粘合：环面从哪里来" [level=2]
          - link "本节链接":
            - /url: "#course/loops-and-gluing"
          - button "标记已读"
          - button "收藏本节"
          - text: 已读 0 / 32 节
          - paragraph: 阅读标记只记录你的选择，不代表已掌握证明。记录保存在当前浏览器。
          - paragraph: 从结图走向手术，首先要分清研究的是哪条曲线、它能在哪里运动，以及粘合允许添加什么关系。本课以“正方形粘成环面”为贯穿例，把基本群的几何定义接到可实际计算的群表示。
          - button "打开本课实验"
          - heading "完成这一节，你能做什么" [level=3]
          - list:
            - listitem: 区分路径同伦、结的同痕和空间同胚
            - listitem: 说出 van Kampen 定理在二开集情形的完整假设
            - listitem: 从环面的二维胞腔读出交换子关系，并解释实心环面只留一个生成元
          - region "先分清三种“变形”":
            - text: 定义
            - heading "先分清三种“变形”" [level=3]
            - paragraph: 基点闭路是连续映射 α:[0,1]→X，满足 α(0)=α(1)=x₀。路径同伦要求变形全过程固定两个端点，却允许闭路穿过自身；它始终不能穿过被排除的纽结 K。结的同痕要求每一时刻仍是嵌入圆；环境同痕进一步由整个环境空间的一族同胚推动。单个同胚只描述两空间的对应，不自动给出连接它与恒等映射的变形。因此，把三叶结当作 S³ 中的普通闭路缩成一点，不能证明它作为嵌入圆是平凡结。
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.1，印刷 pp.25–28；§1.2，Theorem 1.20，pp.43–46
          - region "基本群把可拼接的闭路变成代数":
            - text: 定义
            - heading "基本群把可拼接的闭路变成代数" [level=3]
            - paragraph: π₁(X,x₀) 的元素是固定基点的闭路同伦类；乘法先走第一条路再走第二条路，逆元倒着走，单位是常值路。改变走路速度给出结合律所需的重参数同伦。基点沿一条路径移动时会产生同构；不同选择可能相差内自同构，所以写具体经纬线字时仍须固定通往基点的路径。
            - math: "π 1 ( X , x 0 ) = { based loops } / ≃"
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.1，印刷 pp.25–28；§1.2，Theorem 1.20，pp.43–46
          - region "纽结外部图解":
            - text: 观察 · 预测 · 操作 · 解释 内置数学实验
            - heading "从一条纽结，到一个有边界的空间" [level=3]
            - paragraph: 选择构造的阶段，区分纽结、邻域、外部和共同边界。
            - navigation "纽结外部构造阶段":
              - button "纽结 K" [pressed]
              - button "管状邻域 N(K)"
              - button "外部 E(K)"
              - button "边界与经纬线"
            - img "教学示意：纽结 K": S³ 的局部示意 纽结 K
            - math: "K : S 1 ↪ S 3"
            - paragraph: 这里用无结环代表局部构造的对象。空间中的纽结是嵌入，图形只是它的示意。
            - button "在实验室查看构造"
          - region "van Kampen：粘合带来哪些关系":
            - text: 命题
            - heading "van Kampen：粘合带来哪些关系" [level=3]
            - paragraph: 设 X=U∪V，U、V 是道路连通开集，U∩V 也道路连通，且基点 x₀ 位于交集中。令 i_U、i_V 是从交集到两部分的包含诱导映射，则 π₁(X,x₀) 是 π₁(U)*π₁(V) 对所有 i_U(w)i_V(w)⁻¹ 的正规闭包取商。用带边界的流形粘合时先加领圈，使闭块可替换成满足这些假设的开邻域。
            - math: "π 1 ( X ) ≅ π 1 ( U ) ∗ π 1 ( V ) ⟨ ⁣ ⟨ i U ( w ) i V ( w ) − 1 : w ∈ π 1 ( U ∩ V ) ⟩ ⁣ ⟩"
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.1，印刷 pp.25–28；§1.2，Theorem 1.20，pp.43–46
          - region "证明机制：为什么是正规闭包":
            - text: 证明
            - heading "证明机制：为什么是正规闭包" [level=3]
            - paragraph: 证明思路分两步。把任意闭路的参数区间细分到每段落在 U 或 V 中，再用交集内的路径把分段端点接回基点，便得到来自两部分的群元素之积，说明满射。若该积在 X 中零同伦，把同伦方形细分成小格，使每格落入 U 或 V。相邻格共享的边相消；改变所属部分时，只增加交集在两侧的像相等这一关系。通往基点的连接路径让这些关系以共轭形式出现，故核恰是正规闭包。这里解释了完整证明的机制；细分存在性与各次消去的严格组织采用 Hatcher 的原证明，不把这一段标成 Lean 中的拓扑定理。
            - paragraph: 中文论证；本段尚无覆盖其结论的 Lean 代码。
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.1，印刷 pp.25–28；§1.2，Theorem 1.20，pp.43–46
          - region "环面：一个交换子关系足够":
            - text: 例子
            - heading "环面：一个交换子关系足够" [level=3]
            - paragraph: 正方形先粘起四个顶点和两对边，得到含 μ、λ 两圈的楔和，其基本群是自由群 F(μ,λ)。再贴上正方形内部这个二维胞腔；沿边界走一周读到 μλμ⁻¹λ⁻¹，于是添加 μλ=λμ。任意字可整理为 μᵐλⁿ。分别投影到两个圆，绕数给出 (m,n)，所以这种整理不会把不同整数对误认；这给出与 ℤ² 的互逆映射。 下方 Lean 只验证“交换子为单位”等价于“两个给定元素交换”的群论步骤；正方形的拓扑粘合与绕数识别仍在正文另行论证。
            - math: π 1 ( T 2 ) = ⟨ μ , λ ∣ μ λ μ − 1 λ − 1 = 1 ⟩ ≅ Z 2
            - group: 展开对应的 Lean 代码 · 1 条已审计声明
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.1，Example 1.13，p.34；§1.2，Proposition 1.26，p.50
          - region "实心环面：把一个方向填成圆盘":
            - text: 证明
            - heading "实心环面：把一个方向填成圆盘" [level=3]
            - paragraph: "D²×S¹ 可由 (z,u)↦((1−t)z,u) 形变收缩到 {0}×S¹。边界上的 ∂D²×{u₀} 是经线，它在实心环面内界定一个圆盘，因此基本群中为单位；{z₀}×S¹ 的纬向曲线保留为生成元。这不是说一条经线在所有“外部”里都可缩：本课说的是它所包围的这个实心环面，纽结外部是另一块空间。"
            - math: π 1 ( D 2 × S 1 ) ≅ Z , [ μ ] ↦ 0 , [ λ ] ↦ 1
            - paragraph: 中文论证；本段尚无覆盖其结论的 Lean 代码。
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.1，Example 1.13，p.34；§1.2，Proposition 1.26，p.50
          - region "本节数学依据":
            - button "本节公式与 Lean 依据"
          - heading "检验你的理解" [level=3]
          - paragraph: 环面上两条基本闭路是否已经能交换？为什么？
          - group: 查看解答
          - text: 文献与局部形式化
          - paragraph: 已关联可核查的 Lean 代数证明：完整给出环面群表示后的代数识别和实心环面形变收缩；van Kampen 的拓扑证明采用有定位的证明思路。Lean 代码只在实际审计后连接可覆盖的代数步骤，不等同于整个粘合定理。
          - region "完整手算例":
            - text: 算一遍
            - heading "完整算例：同样两条圈，粘不粘面会改变什么" [level=3]
            - paragraph:
              - strong: 固定例题输入
              - text: 把正方形水平边记 μ、竖直边记 λ，边方向分别一致。
            - list:
              - listitem:
                - heading "只看一维骨架" [level=4]
                - paragraph: 两个顶点识别后的圈可以按任意顺序拼接，尚没有使两者交换的关系。
                - math: π 1 ( S 1 ∨ S 1 ) = F ( μ , λ )
              - listitem:
                - heading "加入二维内部" [level=4]
                - paragraph: 定向走边界得到一个交换子字；附加圆盘恰把其正规闭包杀死。
                - math: μ λ μ − 1 λ − 1 = 1
              - listitem:
                - heading "整理具体闭路" [level=4]
                - paragraph: 先使用交换律移动各类字母，再做相邻逆元消去。
                - math: μ 2 λ μ − 1 λ 3 = μ λ 4 ⟷ ( 1 , 4 )
              - listitem:
                - heading "比较两种填充" [level=4]
                - paragraph: 把 μ 填成圆盘留下 λ；把 λ 填成圆盘留下 μ。必须记录杀死的是哪条边界曲线。
                - math: Z 2 / ⟨ ( 1 , 0 ) ⟩ ≅ Z
            - paragraph:
              - strong: 算到这里，你应能解释：
              - text: 群表示记下了被粘入的二维信息；能否交换由关系决定，不能从画了两条圈直接猜。
          - complementary "易错与边界":
            - heading "留意这个边界" [level=3]
            - paragraph: “圈可缩”总要说明在哪个空间中；不要把普通路径同伦当成结的同痕。
          - region "本节练习与提示":
            - text: 自己试
            - heading "把这一步算明白" [level=3]
            - article:
              - paragraph:
                - strong: 练习 1
                - text: 在两圆楔和中能否把 μλμ⁻¹λ⁻¹ 消成空字？
              - group: 先看提示
              - group: 核对答案与理由
            - article:
              - paragraph:
                - strong: 练习 2
                - text: 一条闭路在 S³ 中可缩，为什么它在 S³\K 中可能不可缩？
              - group: 先看提示
              - group: 核对答案与理由
            - article:
              - paragraph:
                - strong: 练习 3
                - text: π₁ 的同伦是否要求每条中间闭路都是嵌入？
              - group: 先看提示
              - group: 核对答案与理由
          - region "本节原文出处":
            - heading "这一节读过哪些原文" [level=3]
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.1，印刷 pp.25–28；§1.2，Theorem 1.20，pp.43–46
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.1，Example 1.13，p.34；§1.2，Proposition 1.26，p.50
          - navigation "小节翻页":
            - button "上一节" [disabled]
            - button "下一节"
    - progressbar "正文滚动位置"
    - text: 正文位置 0%
    - button "返回顶部" [disabled]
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
  8   | 
  9   | for (const lesson of additions) test(`reads the complete new lesson ${lesson.id}, its exercises, original visual and exact Lean excerpts`, async ({ page }) => {
  10  |   const errors: string[] = [];
  11  |   page.on('pageerror', error => errors.push(error.message));
  12  |   await page.goto('/#course/' + lesson.id);
  13  |   const reader = page.getByTestId('knowledge-reader');
  14  |   const course = reader.getByRole('region', { name: '纽结入门课程' });
  15  |   await expect(course.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
  16  |   await expect(course.locator('.lecture-objectives li')).toHaveCount(lesson.objectives!.length);
> 17  |   await expect(course.getByRole('navigation', { name: '本节前置知识' })).toBeAttached();
      |                                                                    ^ Error: expect(locator).toBeAttached() failed
  18  |   await expect(course.locator('.lecture-section')).toHaveCount(lesson.sections!.length);
  19  |   // These are real SVG figures in the lesson, not a promised future screenshot.
  20  |   await expect(course.locator('.surgery-experiment svg[role="img"]').first()).toBeAttached();
  21  |   const example = course.getByRole('region', { name: '完整手算例' });
  22  |   await expect(example.locator('.worked-steps > li')).toHaveCount(lesson.workedExample!.steps.length);
  23  |   const exercises = course.getByRole('region', { name: '本节练习与提示' });
  24  |   await expect(exercises.locator('.course-exercise')).toHaveCount(lesson.exercises!.length);
  25  |   for (const exercise of await exercises.locator('.course-exercise').all()) {
  26  |     await exercise.getByText('先看提示', { exact: true }).press('Enter');
  27  |     await exercise.getByText('核对答案与理由', { exact: true }).press('Enter');
  28  |     await expect(exercise.locator('details[open]')).toHaveCount(2);
  29  |   }
  30  |   for (const section of lesson.sections!) {
  31  |     const paragraph = course.getByRole('region', { name: section.title, exact: true });
  32  |     if (section.lean?.length) {
  33  |       await paragraph.locator('.lecture-lean > summary').click();
  34  |       for (const name of section.lean) {
  35  |         const declaration = paragraph.locator('.lecture-declaration').filter({ has: page.getByText(name, { exact: true }) });
  36  |         await expect(declaration.locator('.lean-source pre')).toBeVisible();
  37  |         expect((await declaration.locator('.lean-source pre').innerText()).split('\n')[0]).toContain(name.split('.').at(-1));
  38  |       }
  39  |     } else if (section.kind === 'proof') {
  40  |       await expect(paragraph).toContainText('本段尚无覆盖其结论的 Lean 代码');
  41  |     }
  42  |   }
  43  |   const reference = course.getByRole('region', { name: '本节原文出处' }).locator('.source-reference').first();
  44  |   await reference.locator('summary').press('Enter');
  45  |   await expect(reference.getByRole('link', { name: /打开原文/ })).toHaveAttribute('href', /^https:\/\//);
  46  |   await expect(course.locator('.katex-error')).toHaveCount(0);
  47  |   expect(errors).toEqual([]);
  48  | });
  49  | 
  50  | test('persists explicit reading marks and bookmarks, then resumes the last opened lesson', async ({ page }) => {
  51  |   await page.goto('/#course/primitive-slopes');
  52  |   await page.getByRole('button', { name: '标记已读', exact: true }).click();
  53  |   await page.getByRole('button', { name: '收藏本节', exact: true }).click();
  54  |   await expect(page.locator('.lesson-record-tools')).toContainText('已读 1 / 32 节');
  55  |   await page.goto('/#course/framed-link-homology');
  56  |   await page.locator('.learning-bookmarks > summary').click();
  57  |   await page.getByRole('navigation', { name: '课程书签' }).getByRole('button', { name: '环面斜率：为什么必须互素', exact: true }).click();
  58  |   await expect(page.getByRole('button', { name: '本节已读', exact: true })).toHaveAttribute('aria-pressed', 'true');
  59  |   await expect(page.getByRole('button', { name: '已收藏', exact: true })).toHaveAttribute('aria-pressed', 'true');
  60  |   await page.goto('/');
  61  |   await page.getByRole('button', { name: '课程学院', exact: true }).click();
  62  |   await expect(page.locator('.course-heading h2')).toHaveText('环面斜率：为什么必须互素');
  63  |   await expect(page.locator('.lesson-record-tools')).toContainText('已读 1 / 32 节');
  64  |   await expect(page.locator('.learning-note')).toContainText('不代表已掌握证明');
  65  | });
  66  | 
  67  | test('downloads the complete compilable Lean module and returns from an exact declaration to the course position', async ({ page }) => {
  68  |   await page.goto('/#course/wirtinger-trefoil');
  69  |   const reader = page.getByTestId('knowledge-reader');
  70  |   const section = reader.getByRole('region', { name: '完整消元证明：从三元到二元', exact: true });
  71  |   await section.locator('.lecture-lean > summary').click();
  72  |   const declaration = section.locator('.lecture-declaration').first();
  73  |   await expect(declaration.locator('.lean-source pre')).toContainText('theorem');
  74  |   const downloaded = page.waitForEvent('download');
  75  |   await declaration.getByRole('button', { name: '下载完整 Lean 模块', exact: true }).click();
  76  |   const download = await downloaded;
  77  |   expect(download.suggestedFilename()).toBe('Surgery.lean');
  78  |   const path = await download.path();
  79  |   expect(readFileSync(path!, 'utf8')).toBe(readFileSync(new URL('../../formalization/KnotLab/Surgery.lean', import.meta.url), 'utf8'));
  80  |   const link = declaration.getByRole('button', { name: '查看声明与依赖', exact: true });
  81  |   await link.scrollIntoViewIfNeeded();
  82  |   const departure = await reader.evaluate(node => ({ top: node.scrollTop, height: node.clientHeight }));
  83  |   await link.click();
  84  |   await expect(page).toHaveURL(/#lean\/KnotLab\.Surgery\.[^/]+\/source$/);
  85  |   await expect(reader.locator('.lean-source pre')).toContainText('theorem');
  86  |   await page.goBack();
  87  |   await expect(page).toHaveURL(/#course\/wirtinger-trefoil$/);
  88  |   await expect.poll(async () => Math.abs(await reader.evaluate(node => node.scrollTop) - departure.top)).toBeLessThan(Math.max(2, departure.height / 25));
  89  |   await expect(link).toBeInViewport();
  90  | });
  91  | 
  92  | test('shows typed local proof dependencies with source attribution and a keyboard-operable graph', async ({ page }) => {
  93  |   await page.goto('/#knowledge/surgery-homology');
  94  |   const graph = page.getByRole('region', { name: '概念关系子图' });
  95  |   await graph.getByRole('button', { name: '证明依赖', exact: true }).click();
  96  |   const peripheral = graph.locator('.local-relation').filter({ hasText: '经线生成外部' });
  97  |   await expect(peripheral).toContainText('用于证明 · 教学整理');
  98  |   await peripheral.locator('.source-reference > summary').click();
  99  |   await expect(peripheral.getByRole('link', { name: /打开原文/ })).toHaveAttribute('href', /^https:\/\//);
  100 |   await graph.locator('.local-graph-disclosure > summary').click();
  101 |   const neighbor = graph.getByRole('button', { name: /^打开知识条目：/ }).first();
  102 |   await neighbor.focus();
  103 |   await neighbor.press('Enter');
  104 |   await expect(page).not.toHaveURL(/#knowledge\/surgery-homology$/);
  105 |   await expect(page.getByTestId('knowledge-reader').locator('.node-detail')).toBeVisible();
  106 | });
  107 | 
```