# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: course.spec.ts >> opens all six Kauffman bracket lessons on the selected mirror trefoil and resolves their exact Lean sources
- Location: tests/e2e/course.spec.ts:43:114

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('region', { name: '纽结入门课程' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('region', { name: '纽结入门课程' }) with timeout 5000ms
  - waiting for getByRole('region', { name: '纽结入门课程' })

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
  - navigation "学院阅读入口":
    - button "继续上次课程"
    - button "按八章目录阅读"
    - button "按知识依赖阅读"
  - region "六阶段学习路线":
    - paragraph: KNOTLAB ACADEMY · 学习路线
    - heading "从一条曲线，走进低维拓扑" [level=2]
    - paragraph: 六个阶段串起 38 节课程。先观察，再证明，再用自己画的结检查计算。原有八章目录和历史课程链接继续保留。
    - button "从第一课开始"
    - button "打开绘图工作台"
    - link "全库证明完成情况":
      - /url: "#proofs"
    - paragraph:
      - strong: 同一主题的三种阅读深度
      - text: 几何直觉帮助提出问题；定义与证明解释为何成立；计算与深入把例题、可修改实验和 Lean 连起来。经典大定理的证明提纲会明确标记。
    - article:
      - button "01 把空间中的结与纸上的图分清楚 数学对象与几何直觉 3 课" [expanded]:
        - text: 01 把空间中的结与纸上的图分清楚
        - strong: 数学对象与几何直觉
        - text: 3 课
      - paragraph: 能说明空间结、环境同痕与正则图；从空白画布构造闭合单圆。
      - navigation "数学对象与几何直觉课程":
        - button "1 怎样读一张结图"
        - button "2 沿绳子数分支"
        - button "3 同痕与三种局部变换"
      - paragraph:
        - strong: 阶段综合任务：
        - text: 从空白画出无交叉单圆；解释为何普通闭路同伦不足以解结。
      - link "在绘图工作台尝试这个阶段的案例 →":
        - /url: "#draw?example=unknot"
    - article:
      - button "02 让图成为可追踪、可检查的数学数据 纽结图与组合结构 6 课":
        - text: 02 让图成为可追踪、可检查的数学数据
        - strong: 纽结图与组合结构
        - text: 6 课
      - paragraph: 能识别上下穿、方向、四端口、盘外弧与分支，读取当前图的PD编码。
    - article:
      - button "03 从每个平滑圈读到最后一个系数 组合不变量与 Jones 9 课":
        - text: 03 从每个平滑圈读到最后一个系数
        - strong: 组合不变量与 Jones
        - text: 9 课
      - paragraph: 能完整计算三叶八态，解释RI归一化和镜像变量取逆的原因。
    - article:
      - button "04 从局部交叉关系走向整个补空间 代数拓扑与纽结群 7 课":
        - text: 04 从局部交叉关系走向整个补空间
        - strong: 代数拓扑与纽结群
        - text: 7 课
      - paragraph: 能约化自由字、解释正规闭包、从一般图读取Wirtinger关系，并区分群和交换化。
    - article:
      - button "05 把覆盖中的层平移变成 Laurent 多项式 Alexander 理论 9 课":
        - text: 05 把覆盖中的层平移变成 Laurent 多项式
        - strong: Alexander 理论
        - text: 9 课
      - paragraph: 能逐字Fox微分、解释模与删行列、精确求余子式并比较Fox/Burau/Seifert的单位类。
    - article:
      - button "06 保留边界，经填充与手柄构造新空间 从纽结到低维流形 4 课":
        - text: 06 保留边界，经填充与手柄构造新空间
        - strong: 从纽结到低维流形
        - text: 4 课
      - paragraph: 能检验本原斜率、写填充正规关系、计算手术H₁与整数链接矩阵的Smith余核。
    - region "跨模块完整计算案例":
      - heading "把整条路径算一遍" [level=3]
      - paragraph: 每个固定案例保存实际图、全部状态、关系字、Fox 矩阵和余子式。展开账本先手算，再进入可修改的工作台；固定案例数据与当前手绘输入分别标记。
      - group: 平凡结：从空白到第一个完整计算 1 个完整平滑态
      - group: 正三叶结：八态与三条经线关系 8 个完整平滑态
      - group: 镜像三叶结：一个能分辨、一个不能 8 个完整平滑态
      - group: 八字结：十六态与三条计算路线 16 个完整平滑态
      - group: T(2,5)：把方法带到五个交叉 32 个完整平滑态
    - heading "下一站：从结的外部构造流形" [level=3]
    - paragraph: 平凡结的 0 填充给出第一同调 ℤ，无穷斜率经线填充给出零群；Hopf 整数标架 (2,2) 的链接矩阵有 Smith 因子 (1,3)，余核为 ℤ/3。这些群不负责分类所有三维流形。
    - navigation:
      - link "纽结外部与经纬线":
        - /url: "#course/exterior-peripheral"
      - link "Dehn 填充的群关系":
        - /url: "#course/dehn-filling-group"
      - link "带标架链环与 Kirby 入门":
        - /url: "#course/framed-link-homology"
- contentinfo:
  - text: 浏览器内精确计算
  - link "第三方许可":
    - /url: ./THIRD_PARTY_NOTICES.md
  - text: Lean 4.24 · 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1   | import { loadPreset, openKnowledgeDirectory } from './support';
  2   | import { expect, test, type Page } from '@playwright/test';
  3   | import { existsSync } from 'node:fs';
  4   | import chaptersData from '../../data/knowledge/curriculum.json' with { type: 'json' };
  5   | import type { CourseChapter } from '../../packages/knowledge-engine/curriculum';
  6   | 
  7   | const chapters = chaptersData as CourseChapter[];
  8   | 
  9   | const course = (page: Page) => page.getByRole('region', { name: '纽结入门课程' });
  10  | const work = (page: Page) => course(page).getByLabel('本节计算步骤', { exact: true });
  11  | const figure = (page: Page) => course(page).getByRole('region', { name: '本节原结图' });
  12  | const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
  13  | const returnToLesson = (page: Page) => button(page, '返回本节讲解').click();
  14  | const contents = chapters.flatMap(chapter => chapter.lessons);
  15  | const destinations: Record<string, string> = {
  16  |   diagram: '沿当前图数分支', components: '沿当前图数分支', crossing: 'C3 的上下穿与方向', ports: 'C3 的四个端口',
  17  |   moves: '检查局部 RII 窗口', mirror: '当前图与镜像', smooth: '平滑与数圈', sum: '逐项相加', writhe: '交叉符号与 Writhe',
  18  |   normalize: '乘归一化因子', jones: '换成变量 t', origin: '沿辫词逐层右乘', layer: '沿辫词逐层右乘', cell: '沿辫词逐层右乘', product: '沿辫词逐层右乘',
  19  |   minor: '构造余子式', unit: '单位与归一化',
  20  | };
  21  | async function choose(page: Page, id: string) {
  22  |   const chapter = chapters.find(item => item.lessons.some(section => section.id === id))!;
  23  |   const lesson = chapter.lessons.find(section => section.id === id)!;
  24  |   const directory = await openKnowledgeDirectory(page);
  25  |   const picker = directory.getByLabel('选择课程小节');
  26  |   if (await picker.isVisible()) {
  27  |     await picker.selectOption(id);
  28  |   } else {
  29  |     await directory.getByRole('navigation', { name: '课程章节' }).getByRole('button', { name: chapter.title, exact: false }).click();
  30  |     await openKnowledgeDirectory(page);
  31  |     await directory.getByRole('navigation', { name: '本章小节' }).getByRole('button', { name: lesson.title, exact: false }).click();
  32  |   }
  33  |   await expect(course(page).getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
  34  | }
  35  | async function enter(page: Page, id: string) {
  36  |   await course(page).getByRole('button', { name: contents.find(section => section.id === id)!.action, exact: true }).click();
  37  | }
  38  | async function openCourse(page: Page) {
  39  |   await button(page, '课程学院').click();
> 40  |   await expect(course(page)).toBeVisible();
      |                              ^ Error: expect(locator).toBeVisible() failed
  41  | }
  42  | 
  43  | for (const chapter of chapters.filter(chapter => ['basics','bracket','jones','alexander'].includes(chapter.id))) test(`opens all six ${chapter.title} lessons on the selected mirror trefoil and resolves their exact Lean sources`, async ({ page }) => {
  44  |   const errors: string[] = [];
  45  |   page.on('pageerror', error => errors.push(error.message));
  46  |   await page.goto('/');
  47  |   await loadPreset(page, '载入镜像三叶结');
  48  |   await page.getByRole('button', { name: '交叉点 C3，负交叉' }).press('Enter');
  49  |   await openCourse(page);
  50  |   for (const lesson of chapter.lessons) {
  51  |     await choose(page, lesson.id);
  52  |     const evidence = course(page).getByRole('region', { name: '本节数学依据' });
  53  |     await evidence.getByRole('button', { name: lesson.lean.length ? '本节公式与 Lean 依据' : '本节公式与文献依据' }).click();
  54  |     await expect(evidence.locator('annotation').first()).toHaveText(lesson.formula);
  55  |     await expect(evidence.locator('.katex-error')).toHaveCount(0);
  56  |     for (const name of lesson.lean) {
  57  |       const declaration = evidence.locator('.course-declaration').filter({ has: page.getByText(name, { exact: true }) });
  58  |       const snippet = declaration.locator('.lean-source pre');
  59  |       await expect(snippet).toBeVisible();
  60  |       expect((await snippet.innerText()).split('\n')[0]).toContain(name.split('.').at(-1));
  61  |     }
  62  |     await enter(page, lesson.id);
  63  |     await expect(work(page).getByRole('heading', { name: destinations[lesson.target], exact: true })).toBeVisible();
  64  |     await expect(figure(page)).toContainText('镜像三叶结');
  65  |     await expect(figure(page).getByRole('button', { name: '交叉点 C3，负交叉' })).toHaveAttribute('aria-pressed', 'true');
  66  |     if (lesson.target === 'writhe') await expect(work(page).getByTestId('guided-writhe').locator('annotation')).toContainText('=-3');
  67  |     if (lesson.target === 'origin') await expect(work(page).getByRole('table', { name: '单位矩阵 I' })).toBeVisible();
  68  |     if (['layer', 'cell', 'product'].includes(lesson.target)) {
  69  |       await expect(work(page).getByRole('button', { name: '第 3 层' })).toHaveAttribute('aria-pressed', 'true');
  70  |       await expect(work(page).getByRole('table', { name: '逆生成元块' }).locator('annotation')).toHaveText(['0', '1', 't^{-1}', '-t^{-1}+1']);
  71  |     }
  72  |     if (lesson.target === 'mirror') {
  73  |       const values = work(page).getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'Jones', exact: true }) });
  74  |       await expect(values.locator('annotation')).toHaveText(['-t^{-4}+t^{-3}+t^{-1}', 't+t^{3}-t^{4}']);
  75  |     }
  76  |     await expect(evidence.getByRole('button', { name: lesson.lean.length ? '本节公式与 Lean 依据' : '本节公式与文献依据' })).toHaveAttribute('aria-expanded', 'true');
  77  |     await returnToLesson(page);
  78  |     await expect(course(page).getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
  79  |     await expect(figure(page)).toContainText('已选 C3');
  80  |   }
  81  |   expect(errors).toEqual([]);
  82  | });
  83  | 
  84  | test('keeps C2, the smoothed contour, a running sum and an open proof across lessons, index and workspaces', async ({ page }, info) => {
  85  |   await page.goto('/');
  86  |   await openCourse(page);
  87  |   await choose(page, 'ab-smoothing');
  88  |   await button(page, '查看解答').click();
  89  |   await enter(page, 'ab-smoothing');
  90  |   await button(page, 'B 平滑').click();
  91  |   await expect(work(page).getByTestId('smoothing-state')).toHaveText('ABA');
  92  |   await expect(course(page).getByTestId('smoothed-loop')).toHaveCount(1);
  93  |   await button(page, '本节公式与 Lean 依据').click();
  94  |   await course(page).getByRole('button', { name: /查阅知识节点/ }).click();
  95  |   await expect(page.getByRole('navigation', { name: '知识节点' })).toBeVisible();
  96  |   await button(page, '入门课程').click();
  97  |   await expect(work(page).getByTestId('smoothing-state')).toHaveText('ABA');
  98  |   await expect(figure(page)).toContainText('已选 C2');
  99  |   const evidence = course(page).getByLabel('本节数学依据');
  100 |   await expect(evidence.getByText('KnotLab.PortDiagram.localSmoothing_partner', { exact: true })).toBeVisible();
  101 |   await evidence.locator('.lean-source pre').last().scrollIntoViewIfNeeded();
  102 |   await expect(figure(page)).toBeInViewport({ ratio: .95 });
  103 |   await figure(page).getByRole('button', { name: /^交叉点 C3，/ }).locator('circle').click();
  104 |   await figure(page).getByRole('button', { name: /^交叉点 C2，/ }).locator('circle').click();
  105 |   await expect(work(page).getByTestId('smoothing-state')).toHaveText('ABA');
  106 |   await course(page).getByRole('heading', { name: 'A/B 平滑怎样选' }).scrollIntoViewIfNeeded();
  107 |   const image = info.outputPath('course-trefoil-c2.png');
  108 |   await page.screenshot({ path: image });
  109 |   await info.attach('三叶结 C₂ 的 B 平滑', { path: image, contentType: 'image/png' });
  110 |   await returnToLesson(page);
  111 |   await expect(button(page, '收起解答')).toHaveAttribute('aria-expanded', 'true');
  112 |   await choose(page, 'state-sum');
  113 |   await enter(page, 'state-sum');
  114 |   await work(page).getByRole('button', { name: '下一项' }).click();
  115 |   await expect(work(page).getByTestId('bracket-running-sum').locator('annotation')).toHaveText('-A^{5}');
  116 |   if (!await button(page, '多项式').isVisible()) await button(page, '图与几何').click();
  117 |   await button(page, '多项式').click();
  118 |   await openCourse(page);
  119 |   await expect(work(page).getByTestId('bracket-running-sum').locator('annotation')).toHaveText('-A^{5}');
  120 |   await returnToLesson(page);
  121 |   await enter(page, 'state-sum');
  122 |   await expect(work(page).getByTestId('bracket-running-sum').locator('annotation')).toHaveText('-A^{5}');
  123 |   await returnToLesson(page);
  124 |   await choose(page, 'ab-smoothing');
  125 |   await enter(page, 'ab-smoothing');
  126 |   await expect(work(page).getByTestId('smoothing-state')).toHaveText('ABA');
  127 | });
  128 | 
  129 | test('links figure-eight crossings and Burau layers in XY and restores the selected cell on return', async ({ page }, info) => {
  130 |   await page.goto('/');
  131 |   await loadPreset(page, '载入八字结');
  132 |   await page.getByRole('button', { name: /^交叉点 C2，/ }).press('Enter');
  133 |   await openCourse(page);
  134 |   await choose(page, 'row-column');
  135 |   await enter(page, 'row-column');
  136 |   await expect(work(page).getByRole('button', { name: '第 2 层' })).toHaveAttribute('aria-pressed', 'true');
  137 |   await work(page).getByRole('button', { name: '第 3 层' }).click();
  138 |   await expect(figure(page)).toContainText('已选 C3');
  139 |   await figure(page).getByRole('button', { name: /^交叉点 C4，/ }).press('Space');
  140 |   await expect(work(page).getByRole('button', { name: '第 4 层' })).toHaveAttribute('aria-pressed', 'true');
```