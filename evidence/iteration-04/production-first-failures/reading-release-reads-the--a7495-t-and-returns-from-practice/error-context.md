# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: reading-release.spec.ts >> reads the complete read-diagram example, checks an exercise, loads its input and returns from practice
- Location: tests/e2e/reading-release.spec.ts:10:25

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('region', { name: '纽结入门课程' }).getByRole('region', { name: '完整手算例' }).getByRole('figure', { name: '数学图解' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('region', { name: '纽结入门课程' }).getByRole('region', { name: '完整手算例' }).getByRole('figure', { name: '数学图解' }) with timeout 5000ms
  - waiting for getByRole('region', { name: '纽结入门课程' }).getByRole('region', { name: '完整手算例' }).getByRole('figure', { name: '数学图解' })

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
        - button "第一章 纽结基础" [pressed]:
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
        - heading "纽结基础" [level=3]
        - button "1 怎样读一张结图"
        - button "2 沿绳子数分支"
        - button "3 上穿、下穿与方向"
        - button "4 同痕与三种局部变换"
        - button "5 闭辫、端口与弧"
        - button "6 用不变量排除同痕"
      - text: 选择一节课程或一个条目，继续阅读。
    - button "收起知识目录" [expanded]
    - text: 知识阅读
    - strong: 入门课程
    - button "展开纽结库":
      - text: 当前结
      - strong: 镜像三叶结
    - button "返回工作台": 工作台
    - button "本页目录"
    - region "知识正文":
      - region "纽结入门课程":
        - article:
          - paragraph: 纽结基础 · 第 1 / 6 节
          - heading "怎样读一张结图" [level=2]
          - link "本节链接":
            - /url: "#course/read-diagram"
          - button "标记已读"
          - button "收藏本节"
          - text: 已读 0 / 38 节
          - paragraph: 阅读标记只记录你的选择，不代表已掌握证明。记录保存在当前浏览器。
          - region "本课学习路径与三种深度":
            - navigation:
              - link "六阶段学习路线":
                - /url: "#academy"
              - text: 阶段 1
              - link "全库证明":
                - /url: "#proofs"
            - paragraph:
              - strong: 本课要解决：
              - text: 在图上遇到交叉，要转向旁边的弧吗？
            - group "选择学习深度":
              - button "几何直觉" [pressed]
              - button "定义与证明"
              - button "计算与深入"
            - paragraph: 拓扑空间是在一个集合上指定开集，使任意并、有限交仍为开集；连续映射把开集拉回开集。
            - button "定位到这一阅读层次"
            - link "进入本课的可修改实验 →":
              - /url: "#draw?example=unknot"
            - group: 本课的统一定理与证明范围（2）
            - group: 本节内容结构与仍待完成的证明
            - paragraph:
              - text: 按学习路线继续：
              - button "沿绳子数分支 →"
          - region "本节原结图":
            - heading "原结图" [level=3]
            - text: XY 顶投影
            - group "平面纽结图":
              - button "交叉点 C1，负交叉": C1
              - button "交叉点 C2，负交叉": C2
              - button "交叉点 C3，负交叉": C3
            - status: 局部间距小于当前画面的可辨尺度；请结合交叉表核对上下穿，或放大、调整图形后查看。
            - strong: 镜像三叶结
            - text: 可点选交叉
          - paragraph: 本课把“空间里的绳子”“投影的影子”和“加了上下穿信息的结图”分开。一幅普通影子不足以恢复结：每个横截双点还要记录哪一股在上。断口只表示下穿，绳子本身没有断。选一处交叉后，先读上下穿和方向，再沿相对端口继续；沿相邻端口转弯属于计算用的平滑，不是沿原绳行走。为避免野结的技术问题，本课程使用有限分段线性闭曲线。Roberts §2.2和Calegari §1给出这三个对象之间的关系。
          - button "读当前结图"
          - region "本节数学依据":
            - button "本节公式与 Lean 依据"
          - heading "想一想" [level=3]
          - paragraph: 在图上遇到交叉，要转向旁边的弧吗？
          - button "查看解答"
          - heading "完成这一节，你能做什么" [level=3]
          - list:
            - listitem: 区分空间结、平面轮廓与带上下穿的正则图
            - listitem: 说清环境同痕比闭路同伦多要求什么
            - listitem: 从空白画布构造无交叉单圆，并核对两个多项式为1
          - region "第一层：先说清研究哪个空间和哪条曲线":
            - text: 定义
            - heading "第一层：先说清研究哪个空间和哪条曲线" [level=3]
            - paragraph: 拓扑空间是在一个集合上指定开集，使任意并、有限交仍为开集；连续映射把开集拉回开集。同胚是连续双射且逆映射连续。纽结不是单独的一张圆的图片，而是 S³ 中一个圆的嵌入 K:S¹→S³；嵌入要求它与其像同胚，本课程限制光滑或分段线性驯结，排除野结。链环是有限个互不相交嵌入圆的并。参数起点或绘图速度可改，但空间中的上下穿相对位置是对象的一部分。
            - group: 来源 Knots Knotes §2.1–2.3，pp.14–21；此前核读
          - region "第二层：环境同痕是允许的运动":
            - text: 定义
            - heading "第二层：环境同痕是允许的运动" [level=3]
            - paragraph: 两个结 K₀,K₁ 环境同痕，是指存在连续族 H_t:S³→S³（0≤t≤1），每个 H_t 都是同胚，H₀=id，并且 H₁(K₀)=K₁；定向结还要求诱导方向相容。仅有连续映射 K_t 或闭路同伦并不够，因为它可能使曲线穿过自身。环境同痕推动整个空间，所以始终保留不相交性。单个任意同胚也不自动给出从恒等开始的这种运动。
            - math: H 0 = i d , H t ∈ H o m e o ( S 3 ) , H 1 ( K 0 ) = K 1
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.2，Theorem 1.20，pp.43–46；Proposition 1.26，p.50
          - region "正则图必须记录什么":
            - text: 定义
            - heading "正则图必须记录什么" [level=3]
            - paragraph: 选有向投影平面。正则投影只允许有限个横截双交点，不允许三重交点、切触、重叠或恰落在折线顶点上的歧义交点。交点处还要给出哪股在上方；二维轮廓本身没有这个信息。方向箭头让我们读有向切向量和交叉符号，独立圆环必须另外记录。自由绘图先构造闭合折线，再确认所有上下穿，才成为可计算的结图。
            - group: 来源 Knots Knotes §2.1–2.3，pp.14–21；此前核读
          - region "从空间运动到平面规则的桥梁":
            - text: 命题
            - heading "从空间运动到平面规则的桥梁" [level=3]
            - paragraph:
              - text: 证明提纲：未计入完整证明覆盖率。
              - link "统一定理与 Lean 范围 →":
                - /url: "#theorem/reidemeister-theorem"
            - paragraph: 两张驯结的正则图表示同一环境同痕类，当且仅当可通过有限次平面同痕与三类 Reidemeister 变换互相到达。每个局部变换必须在没有额外弧的盘中进行并固定盘外；任意两张多项式相同的图并不因此获得一个 Reidemeister 变换序列。
            - group: 来源 Knots Knotes §2.1–2.3，pp.14–21；此前核读
          - region "证明提纲：一般位置过程的三个临界事件":
            - text: 证明
            - heading "证明提纲：一般位置过程的三个临界事件" [level=3]
            - paragraph:
              - text: 证明提纲：未计入完整证明覆盖率。
              - link "统一定理与 Lean 范围 →":
                - /url: "#theorem/reidemeister-theorem"
            - paragraph: 从环境同痕取一族投影，扰动到一般位置后，除有限个参数时刻外都是正则图。孤立的临界事件分别是一个小卷曲出生/消失、两段切触产生/消去一对交叉、一段穿过另一交叉位置；局部展开给 RI、RII、RIII。反方向可逐个把合法局部变换实现为空间中的小范围同痕，再复合。这个解释说明定理为何合理；对一般位置扰动、临界事件穷尽性和局部实现的完整严密证明，本课保留为经典定理的证明提纲，不计入完整拓扑形式化。
            - paragraph: 中文论证；本段尚无覆盖其结论的 Lean 代码。
            - group: 来源 Knots Knotes §2.1–2.3，pp.14–21；此前核读
          - region "第三层：从空白画布做第一个实验":
            - text: 例子
            - heading "第三层：从空白画布做第一个实验" [level=3]
            - paragraph: 在“绘制纽结”里逐点画一个没有自交的多边形，显式闭合。检查分支数为1、交叉数为0、PD 交叉列表为空但独立圆环数为1。Jones 的唯一空状态有一圈，贡献 A⁰δ⁰=1。结群为一个经线生成的 ℤ，Alexander 用空矩阵行列式1。随后画一个合法 RI 卷曲：未归一化 bracket 与 writhe 会改变，两个规范多项式应仍为1。若折线未闭合或产生切触，请先修图，不要把拒绝提示当作算法已认定是平凡结。
            - math: ⟨ U ⟩ = 1 , V U ( t ) = 1 , Δ U ( t ) = 1
            - group: 来源 State Models and the Jones Polynomial §2，Definition 2.1、Proposition 2.2，pp.396–397；Lemma 2.3、Propositions 2.4–2.5，p.398；Theorem 2.6，p.399
            - group: 来源 Grid Homology for Knots and Links — author preliminary version §2.4.1，pp.29–30，Theorem 2.4.16；§11.5.1，pp.201–202
          - region "命题：环境同痕保留补空间同胚型":
            - text: 命题
            - heading "命题：环境同痕保留补空间同胚型" [level=3]
            - paragraph:
              - text: 本段完整给出所述结论的论证；形式化范围另见定理页。
              - link "统一定理与 Lean 范围 →":
                - /url: "#theorem/ambient-isotopy-complement-homeomorphism"
            - paragraph: 若 H₁:S³→S³ 把 K₀ 送到 K₁，则限制映射 H₁:S³∖K₀→S³∖K₁ 是同胚。因此基本群、同调以及保留相应外围结构的拓扑信息都是研究结的候选工具。
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.2，Theorem 1.20，pp.43–46；Proposition 1.26，p.50
          - region "证明：限制映射和逆映射同时存在":
            - text: 证明
            - heading "证明：限制映射和逆映射同时存在" [level=3]
            - paragraph:
              - text: 本段完整给出所述结论的论证；形式化范围另见定理页。
              - link "统一定理与 Lean 范围 →":
                - /url: "#theorem/ambient-isotopy-complement-homeomorphism"
            - paragraph: 若 x∉K₀ 但 H₁(x)∈K₁=H₁(K₀)，由 H₁ 单射得到 x∈K₀，矛盾，所以限制映射确实落在目标补空间。任取 y∉K₁，同理 H₁⁻¹(y)∉K₀，因而限制映射为双射。H₁ 与 H₁⁻¹ 的限制都连续，故为同胚。此结论只说明环境同痕推出补空间同胚；反向的结补空间识别理论需要额外定理，本课未证明。
            - paragraph: 中文论证；本段尚无覆盖其结论的 Lean 代码。
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.2，Theorem 1.20，pp.43–46；Proposition 1.26，p.50
          - text: 文献与局部形式化
          - paragraph: 经典空间结与投影定义来自文献。现有Lean只覆盖所列端口声明；本课PD和追踪示例由项目组合程序复算。
          - region "完整手算例":
            - text: 算一遍
            - heading "完整手算：从一条闭合多边形出发" [level=3]
            - paragraph:
              - strong: 固定例题输入
              - text: 画出一个凸五边形，按次序连边并闭合；没有交叉。
            - list:
              - listitem:
                - heading "对象计数" [level=4]
                - paragraph: 一条闭合分支、0个交叉、1个独立圆环。
              - listitem:
                - heading "Jones态和" [level=4]
                - paragraph: 没有A/B选择，只有一个空状态。
                - math: 2 0 = 1 , A 0 δ 1 − 1 = 1
              - listitem:
                - heading "方向校正" [level=4]
                - paragraph: 交叉符号和为空和0，归一化因子为1。
                - math: ( − A 3 ) 0 ⋅ 1 = 1
              - listitem:
                - heading "群和Alexander" [level=4]
                - paragraph: 一个经线生成元、没有关系；循环覆盖没有一维同调，空矩阵行列式为1。
                - math: π 1 ( E ( U ) ) = Z , Δ U = 1
              - listitem:
                - heading "进入手术" [level=4]
                - paragraph: 首选纬线在平凡结外部界定盘；∞经线填充回到S³，0填充得到S¹×S²，第一同调分别0与ℤ。
            - paragraph:
              - strong: 算到这里，你应能解释：
              - text: 没有交叉仍是一个非空数学对象；图、群、态和、矩阵和手术使用一致的边界约定。
          - complementary "易错与边界":
            - heading "留意这个边界" [level=3]
            - paragraph: 二维轮廓不能自动确定上穿股。连续拖动若经过自交、切触或交叉改变，不一定保持原结型；旧计算和上下穿确认必须按当前对象重新核对。
          - region "本节练习与提示":
            - text: 自己试
            - heading "把这一步算明白" [level=3]
            - article:
              - paragraph:
                - strong: 练习 1
                - text: 基础题：在C₂遇到入射下穿端口时，应该接到对面的端口还是邻居？
              - group: 先看提示
              - group: 核对答案与理由
            - article:
              - paragraph:
                - strong: 练习 2
                - text: 基础题：一条没有交叉的闭圆是否也叫纽结？
              - group: 先看提示
              - group: 核对答案与理由
            - article:
              - paragraph:
                - strong: 练习 3
                - text: 基础题：空的PD交叉列表是否代表空链环？
              - group: 先看提示
              - group: 核对答案与理由
            - article:
              - paragraph:
                - strong: 练习 4
                - text: 证明题：为什么闭路可缩不能推出这个嵌入圆是平凡结？
              - group: 先看提示
              - group: 核对答案与理由
          - region "本节原文出处":
            - heading "这一节读过哪些原文" [level=3]
            - group: 来源 Knots Knotes §2.1–2.2，pp.14–17
            - group: 来源 Introduction to Knot Theory §1.1–1.2，pp.1–8
            - group: "来源 Math 191: Introduction to Knot Theory — Lecture Notes Lecture 1，PDF p.1"
            - group: 来源 Knots Knotes §2.1–2.3，pp.14–21；此前核读
            - group: 来源 Algebraic Topology — Chapters 1 and 2 §1.2，Theorem 1.20，pp.43–46；Proposition 1.26，p.50
            - group: 来源 State Models and the Jones Polynomial §2，Definition 2.1、Proposition 2.2，pp.396–397；Lemmas 2.3–2.4，p.398；Theorem 2.6，p.399
            - group: 来源 Grid Homology for Knots and Links — author preliminary version §2.4.1，pp.29–30，Theorem 2.4.16；§11.5.1，pp.201–202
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
  3   | import type { CourseChapter } from '../../packages/knowledge-engine/curriculum';
  4   | import { loadPreset } from './support';
  5   | 
  6   | const chapters = JSON.parse(readFileSync(new URL('../../data/knowledge/curriculum.json', import.meta.url), 'utf8')) as CourseChapter[];
  7   | const lessons = chapters.flatMap(chapter => chapter.lessons);
  8   | const cases = ['read-diagram', 'state-sum', 'jones-normalize', 'alex-minor'];
  9   | 
  10  | for (const id of cases) test(`reads the complete ${id} example, checks an exercise, loads its input and returns from practice`, async ({ page }) => {
  11  |   const lesson = lessons.find(item => item.id === id)!;
  12  |   await page.goto('/');
  13  |   await loadPreset(page, '载入镜像三叶结');
  14  |   await page.evaluate(hash => { location.hash = hash; }, '#course/' + id);
  15  |   const course = page.getByRole('region', { name: '纽结入门课程' });
  16  |   await expect(course.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
  17  |   await expect(course.getByRole('region', { name: '本节原结图' })).toContainText('镜像三叶结');
  18  |   const example = course.getByRole('region', { name: '完整手算例' });
  19  |   await expect(example.locator('.worked-steps > li')).toHaveCount(lesson.workedExample!.steps.length);
> 20  |   await expect(example.getByRole('figure', { name: '数学图解' })).toBeVisible();
      |                                                               ^ Error: expect(locator).toBeVisible() failed
  21  |   const exercise = course.getByRole('region', { name: '本节练习与提示' }).locator('.course-exercise').first();
  22  |   await exercise.getByText('先看提示', { exact: true }).press('Enter');
  23  |   await expect(exercise.locator('details').first()).toHaveAttribute('open', '');
  24  |   await exercise.getByText('核对答案与理由', { exact: true }).press('Enter');
  25  |   await expect(exercise.locator('details').last()).toHaveAttribute('open', '');
  26  |   const source = course.getByRole('region', { name: '本节原文出处' }).locator('.source-reference').first();
  27  |   await source.locator('summary').press('Enter');
  28  |   await expect(source.getByRole('link', { name: /打开原文/ })).toHaveAttribute('href', /^https:\/\//);
  29  |   await example.getByRole('button', { name: '在工作台载入本例' }).click();
  30  |   await expect(course.getByRole('region', { name: '本节原结图' })).toContainText(id === 'alex-minor' ? '八字结' : '三叶结');
  31  |   await course.getByRole('button', { name: lesson.action, exact: true }).click();
  32  |   await expect(course.getByLabel('本节计算步骤', { exact: true })).toBeVisible();
  33  |   await course.getByRole('button', { name: '返回本节讲解', exact: true }).press('Enter');
  34  |   await expect(example).toBeVisible();
  35  |   await expect(course.locator('.katex-error')).toHaveCount(0);
  36  | });
  37  | 
  38  | test('preserves source filters through page history and returns to the real geometry home', async ({ page }) => {
  39  |   await page.goto('/');
  40  |   await page.evaluate(() => { location.hash = '#course/alex-minor'; });
  41  |   await expect(page.getByRole('heading', { name: '删行列，再取行列式', exact: true })).toBeVisible();
  42  |   await page.goBack();
  43  |   await expect(page.getByRole('button', { name: '图与几何', exact: true })).toHaveAttribute('aria-current', 'page');
  44  |   await page.getByRole('button', { name: '知识图谱', exact: true }).click();
  45  |   await page.getByRole('button', { name: '文献索引', exact: true }).click();
  46  |   const catalog = page.getByRole('region', { name: '课程文献索引' });
  47  |   const directory = page.getByRole('complementary', { name: '知识目录', exact: true });
  48  |   const query = directory.getByRole('searchbox', { name: '搜索文献' });
  49  |   await query.fill('Roberts');
  50  |   await directory.getByLabel('文献所属章节').selectOption('jones');
  51  |   await expect(catalog.locator('.source-card')).toHaveCount(1);
  52  |   await catalog.locator('.source-card').getByRole('button', { name: /^课程 ·/ }).first().click();
  53  |   await expect(page.locator('.course-heading h2')).toBeFocused();
  54  |   await expect(page.locator('.course-heading h2')).toBeInViewport();
  55  |   await page.goBack();
  56  |   await expect(query).toHaveValue('Roberts');
  57  |   await expect(directory.getByLabel('文献所属章节')).toHaveValue('jones');
  58  |   await expect(catalog.locator('.source-card')).toHaveCount(1);
  59  |   await page.goForward();
  60  |   await expect(page.getByRole('region', { name: '纽结入门课程' })).toBeVisible();
  61  |   await page.getByRole('button', { name: '文献索引', exact: true }).click();
  62  |   await expect(query).toHaveValue('Roberts');
  63  | });
  64  | 
  65  | test('resets another lesson’s exercise disclosures and scrolls its title into view', async ({ page }) => {
  66  |   await page.goto('/#course/read-diagram');
  67  |   const course = page.getByRole('region', { name: '纽结入门课程' });
  68  |   await course.locator('.course-exercise').first().getByText('核对答案与理由', { exact: true }).click();
  69  |   await expect(course.locator('.course-exercise details[open]')).toHaveCount(1);
  70  |   await course.getByRole('button', { name: /下一节/ }).click();
  71  |   await expect(course.getByRole('heading', { name: '沿绳子数分支', exact: true })).toBeInViewport();
  72  |   await expect(course.locator('.course-exercise details[open]')).toHaveCount(0);
  73  |   await course.getByRole('button', { name: '本节公式与文献依据', exact: true }).click();
  74  |   await expect(course.locator('.course-declaration')).toHaveCount(0);
  75  |   await expect(course.getByLabel('本节证据范围')).toContainText('文献依据');
  76  | });
  77  | 
  78  | test('moves keyboard focus with the mobile library and inspector instead of losing it to the page body', async ({ page }) => {
  79  |   await page.setViewportSize({ width: 390, height: 844 });
  80  |   await page.goto('/');
  81  |   const libraryToggle = page.getByRole('button', { name: '展开纽结库', exact: true });
  82  |   await libraryToggle.press('Enter');
  83  |   await expect(page.getByRole('searchbox', { name: '搜索纽结库' })).toBeFocused();
  84  |   await page.getByRole('navigation', { name: '标准纽结' }).getByRole('button', { name: '载入八字结', exact: true }).press('Enter');
  85  |   await expect(libraryToggle).toBeFocused();
  86  |   const inspectorToggle = page.getByRole('button', { name: '展开数学检查器', exact: true });
  87  |   await inspectorToggle.press('Enter');
  88  |   const close = page.getByRole('button', { name: '折叠数学检查器', exact: true });
  89  |   await expect(close).toBeFocused();
  90  |   await expect(close).toBeInViewport();
  91  |   await close.press('Enter');
  92  |   await expect(inspectorToggle).toBeFocused();
  93  |   await expect(inspectorToggle).toBeInViewport();
  94  | });
  95  | 
  96  | test.describe('touch input at 390 CSS pixels', () => {
  97  |   test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  98  |   test('selects C2, changes its smoothing and loads another knot using touch events', async ({ page }) => {
  99  |     await page.goto('/');
  100 |     await page.getByRole('button', { name: '交叉点 C2，正交叉', exact: true }).locator('.crossing-hit').tap();
  101 |     await page.getByRole('button', { name: '逐步推导', exact: true }).tap();
  102 |     const guide = page.getByRole('region', { name: '逐步推导', exact: true });
  103 |     await guide.getByRole('button', { name: 'B 平滑', exact: true }).tap();
  104 |     await expect(guide.getByTestId('smoothing-state')).toHaveText('ABA');
  105 |     await expect(guide.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('A');
  106 |     await page.getByRole('button', { name: '展开纽结库', exact: true }).tap();
  107 |     await page.getByRole('navigation', { name: '标准纽结' }).getByRole('button', { name: '载入Hopf 链环', exact: true }).tap();
  108 |     await expect(page.getByRole('heading', { name: 'Hopf 链环', exact: true })).toBeVisible();
  109 |     await expect(guide.getByTestId('smoothing-state')).toHaveText('AA');
  110 |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  111 |   });
  112 | });
  113 | 
```