# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: academy.spec.ts >> reads the complete new lesson abelianization-homology, its exercises, original visual and exact Lean excerpts
- Location: tests/e2e/academy.spec.ts:9:33

# Error details

```
Error: expect(locator).toBeAttached() failed

Locator: getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).locator('.surgery-experiment svg[role="img"]').first()
Expected: attached
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeAttached" getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).locator('.surgery-experiment svg[role="img"]').first() with timeout 5000ms
  - waiting for getByTestId('knowledge-reader').getByRole('region', { name: '纽结入门课程' }).locator('.surgery-experiment svg[role="img"]').first()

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
          - paragraph: 代数拓扑预备 · 第 2 / 2 节
          - heading "从群表示到第一同调：保留多少信息" [level=2]
          - link "本节链接":
            - /url: "#course/abelianization-homology"
          - button "标记已读"
          - button "收藏本节"
          - text: 已读 0 / 32 节
          - paragraph: 阅读标记只记录你的选择，不代表已掌握证明。记录保存在当前浏览器。
          - paragraph: 手术后同调的计算看起来像整数线性代数，是因为第一同调正好保留基本群的交换部分。先学会把关系写成指数和，再理解这一步为什么会主动丢失非交换信息。
          - button "打开本课实验"
          - heading "完成这一节，你能做什么" [level=3]
          - list:
            - listitem: 用交换化的泛性质解释“让所有元素交换”
            - listitem: 把有限群表示变成整数关系矩阵
            - listitem: 完整算出三叶表示的交换化，并说明为何不能据此识别纽结
          - navigation "本节前置知识":
            - text: 先修
            - button "基点闭路、同伦与结的同痕"
            - button "van Kampen 粘合定理"
          - region "交换化是带有泛性质的商群":
            - text: 定义
            - heading "交换化是带有泛性质的商群" [level=3]
            - paragraph: 对群 G，交换子子群 [G,G] 由所有 aba⁻¹b⁻¹ 生成，且在共轭下保持不变，因此是正规子群。定义 Gᵃᵇ=G/[G,G]。若 f:G→A 是到交换群的同态，每个交换子的像都为单位，于是 f 唯一经由商映射分解。这说明交换化是强制交换后保留尽量多信息的构造。
            - math: G a b = G / [ G , G ] , H o m ( G , A ) ≅ H o m ( G a b , A )
            - group: 展开对应的 Lean 代码 · 1 条已审计声明
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §2.A，Theorem 2A.1 及证明，pp.166–168
          - region "第一维 Hurewicz 定理":
            - text: 命题
            - heading "第一维 Hurewicz 定理" [level=3]
            - paragraph: 若 X 道路连通，把基点闭路看成奇异一维循环，得到自然同态 h:π₁(X,x₀)→H₁(X;ℤ)。它满射，核恰为交换子子群，所以 H₁(X;ℤ)≅π₁(X,x₀)ᵃᵇ。道路连通条件用于把分散在不同位置的循环接到同一个基点；本课始终用整数系数。
            - math: H 1 ( X ; Z ) ≅ π 1 ( X , x 0 ) a b
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §2.A，Theorem 2A.1 及证明，pp.166–168
          - region "Wirtinger 实验":
            - text: 观察 · 预测 · 操作 · 解释 内置数学实验
            - paragraph: 先预测：同一条弧经过上穿点时是否需要新生成元？点击彩色弧和交叉点，再检查三个共轭关系如何交换化。
            - group "Wirtinger 预设":
              - button "正三叶结" [pressed]
              - button "平凡结"
            - group "平面纽结图":
              - button "纽结弧 x，对应经线生成元 x" [pressed]: x
              - button "纽结弧 y，对应经线生成元 y": "y"
              - button "纽结弧 z，对应经线生成元 z": z
              - button "交叉点 C1，正交叉": C1 +
              - button "交叉点 C2，正交叉" [pressed]: C2 +
              - button "交叉点 C3，正交叉": C3 +
            - text: 下穿弧在交叉处断开
            - paragraph: 彩色弧在下穿点结束，在上穿点继续；经线环路绕过这些弧，它们才是群生成元。
            - heading "1 · 从弧到生成元" [level=4]
            - group "经线生成元":
              - button "● 生成元 x" [pressed]
              - button "● 生成元 y"
              - button "● 生成元 z"
            - heading "2 · 从交叉到关系" [level=4]
            - button "交叉关系 C1":
              - text: C1
              - math: x = y z y − 1
            - button "交叉关系 C2" [pressed]:
              - text: C2
              - math: z = x y x − 1
            - button "交叉关系 C3":
              - text: C3
              - math: y = z x z − 1
            - paragraph:
              - strong: C2
              - text: ：上穿 x；下穿入弧 y → 出弧 z。
            - math: z = x y x − 1
            - paragraph: 交换化后，共轭的上穿生成元抵消：
            - math: "[ z ] = [ x ] + [ y ] − [ x ] = [ y ]"
            - heading "3 · 先写群表示，再交换化" [level=4]
            - math: ⟨ x , y , z ∣ x = y z y − 1 , z = x y x − 1 , y = z x z − 1 ⟩
            - group: 展开消元：为什么得到 xyx = yxy？
            - paragraph: 交换化将乘法改为加法，保留每个关系中的指数和。下面矩阵的行对应生成元 x、y、z，列对应交叉关系；每列是“出弧 − 入弧”。
            - math: ( 1 0 − 1 0 − 1 1 − 1 1 0 ) → 整数行列变换 ( 1 0 0 0 1 0 0 0 0 )
            - paragraph:
              - strong: 一阶同调：ℤ
              - text: 。三个生成元在交换化中相等，且没有非零整数倍关系。
            - group: Lean 代码：共轭、消元与交换化的证明
            - paragraph: 经线环路取向约定：正交叉的下穿出弧 = 上穿弧 · 下穿入弧 · 上穿弧⁻¹。生成元是外部空间中绕弧的经线环路，彩色结弧是其标签。 仅核对平凡结与正三叶结的有限预设；从真实端口图追踪弧，不声称支持任意输入的基本群算法。 Smith 矩阵由精确整数算法计算，并检查 U A V = D；此处没有发出当前输入的 Lean 证书。
            - button "带着当前预设进入实验室"
          - region "证明机制：闭路怎样变成链":
            - text: 证明
            - heading "证明机制：闭路怎样变成链" [level=3]
            - paragraph: 路径同伦的方形可剖成两个三角形，说明同伦闭路相差一个二维边界；一个三角形又说明拼接 fg 与链和 f+g 同调，所以 h 定义良好且是同态。任意一维循环可把首尾相接的边接成闭路，再选通往基点的路径，得到满射。交换子在交换的同调群里显然为零。反向包含需要把一个边界二维链的三角形边配对，并把各顶点接到基点；每个三角形的边界关系在交换化中为零，从而原闭路在 Gᵃᵇ 中也为零。最后这一链级构造的严密版本见 Hatcher pp.166–167；本项目不宣称它已经整体形式化。
            - paragraph: 中文论证；本段尚无覆盖其结论的 Lean 代码。
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §2.A，Theorem 2A.1 及证明，pp.166–168
          - region "从关系字到整数矩阵":
            - text: 命题
            - heading "从关系字到整数矩阵" [level=3]
            - paragraph: 设 G=⟨g₁,…,gₙ|r₁,…,rₘ⟩。交换化后，rᵢ 只留下每个生成元的总指数；若把这 n 个整数作为矩阵的一列，则 Gᵃᵇ≅ℤⁿ/im A。理由是自由群的交换化为 ℤⁿ，而正规闭包中的共轭在交换群中不改变关系向量。只看矩阵的实数秩会漏掉有限挠群；需要整数初等变换或 Smith 标准形。
            - math: G a b ≅ Z n / A Z m
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §2.A，Theorem 2A.1 及证明，pp.166–168
            - group: 来源 Knots Knotes §8.3，Exercises 8.3.15–8.3.16，p.124
          - region "完整证明：三叶关系的交换化是 ℤ":
            - text: 证明
            - heading "完整证明：三叶关系的交换化是 ℤ" [level=3]
            - paragraph: 暂把 G=⟨x,y|xyx=yxy⟩ 当作一个代数给定的群；下一章会从三叶结图推出它。在交换化中用加法记号，关系成为 2[x]+[y]=[x]+2[y]，即 [x]=[y]，所以 Gᵃᵇ 由一个元素生成。还不能立即断言它无挠：把 x、y 同时送到整数 1，原关系两侧都送到 3，因此得到 G→ℤ，继而得到 Gᵃᵇ→ℤ。它与 n↦n[x] 的复合双向都是恒等，故 Gᵃᵇ 正是无限循环群。
            - math: ⟨ x , y ∣ x y x = y x y ⟩ a b ≅ Z
            - group: 展开对应的 Lean 代码 · 3 条已审计声明
            - group: 来源 Knots Knotes §8.4，Theorem 8.4.4 及证明，pp.125–126；Exercise 8.4.25，p.129
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §2.A，Theorem 2A.1 及证明，pp.166–168
          - region "同调刻意忘记了什么":
            - text: 例子
            - heading "同调刻意忘记了什么" [level=3]
            - paragraph: 平凡结群本来就是 ℤ；三叶结群有非交换的置换群像，例如 x↦(12)、y↦(23) 满足辫关系却不交换。两者交换化都为 ℤ。第一同调相同不能推出群同构，更不能推出空间同胚或纽结等价。这正是后面同一个分子 p 的不同手术可能具有相同 H₁ 的原因。
            - group: 来源 Knots Knotes §8.4，Theorem 8.4.4 及证明，pp.125–126；Exercise 8.4.25，p.129
          - region "本节数学依据":
            - button "本节公式与 Lean 依据"
          - heading "检验你的理解" [level=3]
          - paragraph: 所有生成元在交换化中相等，是否已足够证明群是 ℤ？
          - group: 查看解答
          - text: 文献与局部形式化
          - paragraph: 已关联可核查的 Lean 代数证明：本课完整证明给定三叶群表示的交换化及泛性质的代数应用；H₁≅π₁ᵃᵇ 的链级拓扑定理采用文献证明思路。是否已有 Lean 覆盖按实际声明逐条展示。
          - region "完整手算例":
            - text: 算一遍
            - heading "完整算例：指数矩阵不只是求秩" [level=3]
            - paragraph:
              - strong: 固定例题输入
              - text: 先研究三叶表示，再比较两个二生成元交换群。
            - list:
              - listitem:
                - heading "将等式移到一边" [level=4]
                - paragraph: 把 xyx=yxy 写成关系字 xyxy⁻¹x⁻¹y⁻¹，x、y 的总指数分别为 1、−1。
                - math: A = ( 1 − 1 )
              - listitem:
                - heading "做整数基变换" [level=4]
                - paragraph: 关系向量是本原向量，可以补成 ℤ² 的基；商掉它留下一个自由生成元。
                - math: Z 2 / ⟨ ( 1 , − 1 ) ⟩ ≅ Z
              - listitem:
                - heading "检查有限例" [level=4]
                - paragraph: diag(2,4) 表示 2a=0、4b=0，商是 ℤ/2⊕ℤ/4；它有 8 个元素但没有阶为 8 的元素。
                - math: coker ⁡ ( 2 0 0 4 ) ≅ Z / 2 ⊕ Z / 4
              - listitem:
                - heading "识别不能省略的信息" [level=4]
                - paragraph: diag(1,8) 也行列式为 8，却给出 ℤ/8，其中有阶为 8 的元素。相同阶数并不决定群结构。
                - math: coker ⁡ diag ⁡ ( 1 , 8 ) ≅ Z / 8
            - paragraph:
              - strong: 算到这里，你应能解释：
              - text: 实数秩给自由部分的秩，整数关系决定挠部分；后面的手术矩阵实验必须两者都算。
          - complementary "易错与边界":
            - heading "留意这个边界" [level=3]
            - paragraph: 群表示中的等号不允许随意交换字母；只有明确进入交换化或同调以后才可以用整数线性代数。
          - region "本节练习与提示":
            - text: 自己试
            - heading "把这一步算明白" [level=3]
            - article:
              - paragraph:
                - strong: 练习 1
                - text: 交换化以后，关系 z=xyx⁻¹ 变成什么？
              - group: 先看提示
              - group: 核对答案与理由
            - article:
              - paragraph:
                - strong: 练习 2
                - text: 求 ⟨a,b|a²=1,b⁴=1⟩ 的交换化。
              - group: 先看提示
              - group: 核对答案与理由
            - article:
              - paragraph:
                - strong: 练习 3
                - text: 三叶结和平凡结 H₁ 都为 ℤ，这能证明它们相同吗？
              - group: 先看提示
              - group: 核对答案与理由
          - region "本节原文出处":
            - heading "这一节读过哪些原文" [level=3]
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §2.A，Theorem 2A.1 及证明，pp.166–168
            - group: 来源 Knots Knotes §8.4，Theorem 8.4.4 及证明，pp.125–126；Exercise 8.4.25，p.129
          - navigation "小节翻页":
            - button "上一节"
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
  17  |   await expect(course.getByRole('navigation', { name: '本节前置知识' })).toBeAttached();
  18  |   await expect(course.locator('.lecture-section')).toHaveCount(lesson.sections!.length);
  19  |   // These are real SVG figures in the lesson, not a promised future screenshot.
> 20  |   await expect(course.locator('.surgery-experiment svg[role="img"]').first()).toBeAttached();
      |                                                                               ^ Error: expect(locator).toBeAttached() failed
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