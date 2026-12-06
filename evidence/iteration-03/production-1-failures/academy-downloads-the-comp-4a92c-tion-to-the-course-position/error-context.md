# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: academy.spec.ts >> downloads the complete compilable Lean module and returns from an exact declaration to the course position
- Location: tests/e2e/academy.spec.ts:67:1

# Error details

```
Error: expect(locator).toBeInViewport() failed

Locator: getByTestId('knowledge-reader').getByRole('region', { name: '完整消元证明：从三元到二元', exact: true }).locator('.lecture-declaration').first().getByRole('button', { name: '查看声明与依赖', exact: true })
Expected: in viewport
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeInViewport" getByTestId('knowledge-reader').getByRole('region', { name: '完整消元证明：从三元到二元', exact: true }).locator('.lecture-declaration').first().getByRole('button', { name: '查看声明与依赖', exact: true }) with timeout 5000ms
  - waiting for getByTestId('knowledge-reader').getByRole('region', { name: '完整消元证明：从三元到二元', exact: true }).locator('.lecture-declaration').first().getByRole('button', { name: '查看声明与依赖', exact: true })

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
        - button "第零章 代数拓扑预备":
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
        - button "第五章 纽结外部与纽结群" [pressed]:
          - text: 第五章
          - strong: 纽结外部与纽结群
        - button "第六章 三维流形与 Dehn 手术":
          - text: 第六章
          - strong: 三维流形与 Dehn 手术
        - button "第七章 带标架链环与 Kirby 入门":
          - text: 第七章
          - strong: 带标架链环与 Kirby 入门
      - navigation "本章小节":
        - heading "纽结外部与纽结群" [level=3]
        - button "1 纽结外部与经纬线：把边界保留下来"
        - button "2 三叶结的群：从三条弧写到两个生成元"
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
          - paragraph: 纽结外部与纽结群 · 第 2 / 2 节
          - heading "三叶结的群：从三条弧写到两个生成元" [level=2]
          - link "本节链接":
            - /url: "#course/wirtinger-trefoil"
          - button "标记已读"
          - button "收藏本节"
          - text: 已读 0 / 32 节
          - paragraph: 阅读标记只记录你的选择，不代表已掌握证明。记录保存在当前浏览器。
          - paragraph: 一张结图不仅能计算多项式，还能把补空间的闭路组织成生成元与关系。本课沿项目的标准正两股闭辫 σ₁³ 逐处读图；弧名和交叉名与互动实验一致，可从公式反查图上的位置。
          - button "打开本课实验"
          - heading "完成这一节，你能做什么" [level=3]
          - list:
            - listitem: 区别 PD 的盘外短弧与 Wirtinger 的长弧
            - listitem: 从三个交叉写出三个具体共轭关系
            - listitem: 通过可逆代数消元得到 xyx=yxy，并完整计算交换化
          - navigation "本节前置知识":
            - text: 先修
            - button "基点闭路、同伦与结的同痕"
            - button "van Kampen 粘合定理"
            - button "经线、首选纬线与外部同调"
            - button "第一同调与基本群的交换化"
          - region "弧生成元：每次下穿之间的一整段":
            - text: 定义
            - heading "弧生成元：每次下穿之间的一整段" [level=3]
            - paragraph: Wirtinger 弧是沿结从一次下穿到下一次下穿之间的最大连续段，中途可以经过上穿。每条弧取一个正向小经线，并选通向同一基点的路径，得到一个群生成元。本实验固定 σ₁³ 的三个正交叉：x 从 C₁ 下穿后经过 C₂ 上穿，直到 C₃ 下穿前；z 从 C₂ 下穿后经 C₃ 上穿到 C₁ 下穿前；y 从 C₃ 下穿后经 C₁ 上穿到 C₂ 下穿前。
            - group: 来源 Knots Knotes §8.4，Theorem 8.4.4 及证明，pp.125–126；Exercise 8.4.25，p.129
            - group: "来源 3-Manifolds — Chapter 0: Constructions and Examples §2.5，Example 2.11，pp.21–22"
          - region "Wirtinger 表示定理与本例的关系":
            - text: 命题
            - heading "Wirtinger 表示定理与本例的关系" [level=3]
            - paragraph: 给定定向结图，取每条上述弧的经线为生成元，每个交叉给出下穿入、下穿出经线由上穿经线共轭的关系；符号取决于共同的方向和基点路径约定。所有关系给出纽结群的一个表示。对于一个连通结图，一条适当交叉关系可由其余关系推出。本实验具体读为 C₁:x=yzy⁻¹，C₂:z=xyx⁻¹，C₃:y=zxz⁻¹；不能把这一组符号不加判断套到镜像或任意图。
            - math: G = ⟨ x , y , z ∣ x = y z y − 1 , z = x y x − 1 , y = z x z − 1 ⟩
            - group: 来源 Knots Knotes §8.4，Theorem 8.4.4 及证明，pp.125–126；Exercise 8.4.25，p.129
            - group: "来源 3-Manifolds — Chapter 0: Constructions and Examples §2.5，Example 2.11，pp.21–22"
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
          - region "为什么交叉处出现共轭":
            - text: 证明
            - heading "为什么交叉处出现共轭" [level=3]
            - paragraph: 将图的每条下穿处短段略向下压，先看上方桥弧的补空间：绕各桥的小经线给出自由群生成元。把每条下穿通道接回时相当于附加一个二维关系；追踪该通道边界，先沿基点路径绕过上穿弧，再绕入射下穿弧，最后沿相反路径退回，正产生共轭。以 van Kampen 组织这些附加得到上面的表示。这是几何证明的路线，局部交叉图和开集构造的完整论证见 Roberts Theorem 8.4.4；本实验有限预设与代数消元另作精确核对。
            - paragraph: 中文论证；本段尚无覆盖其结论的 Lean 代码。
            - group: 来源 Knots Knotes §8.4，Theorem 8.4.4 及证明，pp.125–126；Exercise 8.4.25，p.129
          - region "完整消元证明：从三元到二元":
            - text: 证明
            - heading "完整消元证明：从三元到二元" [level=3]
            - paragraph: 用 C₂ 定义 z=xyx⁻¹，代入 C₁ 得 x=yxyx⁻¹y⁻¹；两边右乘 yx，得到 xyx=yxy。反过来，若 x、y 满足辫关系，令 z=xyx⁻¹，便恢复 C₂；把辫关系两边右乘 x⁻¹y⁻¹ 恢复 C₁。第三条也自动成立，因为 zxz⁻¹=xyxy⁻¹x⁻¹=(yxy)y⁻¹x⁻¹=y。因此添加或删除 z 只是一个可逆的生成元消去，群表示没有丢失关系。
            - math: π 1 ( E ( 3 1 ) ) ≅ ⟨ x , y ∣ x y x = y x y ⟩
            - group: 展开对应的 Lean 代码 · 2 条已审计声明
            - group: "来源 3-Manifolds — Chapter 0: Constructions and Examples §2.5，Example 2.11，pp.21–22"
            - group: 来源 Knots Knotes §8.4，Theorem 8.4.4 及证明，pp.125–126；Exercise 8.4.25，p.129
          - region "交换化：为何三个经线只剩一个":
            - text: 证明
            - heading "交换化：为何三个经线只剩一个" [level=3]
            - paragraph: 对每条共轭关系取交换化，C₁ 给 [x]=[z]，C₂ 给 [z]=[y]，所以三个生成元合为一个。把 x、y、z 都映到整数 1 时，三个关系全部成立；这个同态排除了任何有限阶关系。因此交换化为 ℤ，生成元就是正经线。它与上一课由 Mayer–Vietoris 得到的 H₁(E)=ℤ 完全一致，提供两条不同的推导路线。
            - math: H 1 ( E ( 3 1 ) ; Z ) ≅ G a b ≅ Z
            - group: 展开对应的 Lean 代码 · 3 条已审计声明
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §2.A，Theorem 2A.1 及证明，pp.166–168
            - group: 来源 Knots Knotes §8.4，Theorem 8.4.4 及证明，pp.125–126；Exercise 8.4.25，p.129
          - region "同调不够：一个真正非交换的像":
            - text: 例子
            - heading "同调不够：一个真正非交换的像" [level=3]
            - paragraph: 令 x=(12)、y=(23) 是 S₃ 中的相邻换位，按同一个置换乘法约定，两侧 xyx 与 yxy 都是 (13)，故得到三叶群到 S₃ 的满同态。两个换位不交换，所以三叶群不交换。平凡结群为 ℤ，任何像都交换，故两群不同。这一证明不需要声称某个多项式能完整分类所有纽结。
            - math: x y x = y x y = ( 13 ) , x y ≠ y x
            - group: 来源 Knots Knotes §8.4，Remark 8.4.14，p.128
          - region "本节数学依据":
            - button "本节公式与 Lean 依据"
          - heading "检验你的理解" [level=3]
          - paragraph: 删掉第三条交叉关系会不会让群变大？
          - group: 查看解答
          - text: 文献与局部形式化
          - paragraph: 已关联可核查的 Lean 代数证明：Wirtinger 定理采用文献几何证明路线；有限标准三叶图的弧、交叉和全部关系已逐一写出。可逆消元及交换化给出完整代数证明，连接的 Lean 代码只覆盖其实际声明，不证明任意输入的图提取算法。
          - region "完整手算例":
            - text: 算一遍
            - heading "完整算例：点击 C₂，再消去 z" [level=3]
            - paragraph:
              - strong: 固定例题输入
              - text: 固定正两股闭辫 σ₁³；x、y、z 是最大下穿间弧，非 PD 的六条短弧。
            - button "在工作台载入本例"
            - list:
              - listitem:
                - heading "从 C₂ 读局部关系" [level=4]
                - paragraph: C₂ 的上穿弧为 x，入射下穿弧为 y，出射下穿弧为 z，因此这里记录 z=xyx⁻¹。
                - math: z = x y x − 1
                - button "依据 · 从弧与交叉构造 Wirtinger 表示"
              - listitem:
                - heading "送到 C₁" [level=4]
                - paragraph: C₁ 上穿弧为 y；将刚得到的 z 代入 x=yzy⁻¹。
                - math: x = y x y x − 1 y − 1
              - listitem:
                - heading "做可逆乘法" [level=4]
                - paragraph: 两侧同时右乘 yx，利用相邻逆元消去，不交换任何 x、y。
                - math: x y x = y x y
              - listitem:
                - heading "核对 C₃" [level=4]
                - paragraph: 回代 z 后，借助唯一辫关系计算第三个共轭。
                - math: z x z − 1 = x y x y − 1 x − 1 = y
              - listitem:
                - heading "取交换化" [level=4]
                - paragraph: 用加法记号得到 2x+y=x+2y。再用总指数映到 ℤ，排除有限阶。
                - math: "[ x ] = [ y ] = [ z ] , H 1 ≅ Z"
            - paragraph:
              - strong: 算到这里，你应能解释：
              - text: 每一个代数等号都能回到图上的具体弧或交叉；展示范围是平凡结和这张已核对的三叶预设。
          - complementary "易错与边界":
            - heading "留意这个边界" [level=3]
            - paragraph: 实验使用经过核对的有限预设；不是对任意空间投影自动求 Wirtinger 群的一般算法。
          - region "本节练习与提示":
            - text: 自己试
            - heading "把这一步算明白" [level=3]
            - article:
              - paragraph:
                - strong: 练习 1
                - text: 在 C₁，哪条弧承担共轭生成元？
              - group: 先看提示
              - group: 核对答案与理由
            - article:
              - paragraph:
                - strong: 练习 2
                - text: 为什么原来的六个 PD 短弧只对应三个 Wirtinger 生成元？
              - group: 先看提示
              - group: 核对答案与理由
            - article:
              - paragraph:
                - strong: 练习 3
                - text: 不使用交换律，验证第三条关系如何由前两条得到。
              - group: 先看提示
              - group: 核对答案与理由
          - region "本节原文出处":
            - heading "这一节读过哪些原文" [level=3]
            - group: 来源 Knots Knotes §8.4，Theorem 8.4.4 及证明，pp.125–126；Exercise 8.4.25，p.129
            - group: "来源 3-Manifolds — Chapter 0: Constructions and Examples §2.5，Example 2.11，pp.21–22"
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §2.A，Theorem 2A.1 及证明，pp.166–168
          - navigation "小节翻页":
            - button "上一节"
            - button "下一节"
    - progressbar "正文滚动位置"
    - text: 正文位置 51%
    - button "返回顶部"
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
> 89  |   await expect(link).toBeInViewport();
      |                      ^ Error: expect(locator).toBeInViewport() failed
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