# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: knowledge-workbench.spec.ts >> searches the local knot library by name, notation, family and mirror mark without loading on input
- Location: tests/e2e/knowledge-workbench.spec.ts:9:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('crossing-count')
Expected: "6"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByTestId('crossing-count') with timeout 5000ms
  - waiting for getByTestId('crossing-count')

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
- complementary "纽结库与实验":
  - heading "纽结库" [level=2]
  - button "折叠纽结库"
  - search "搜索纽结库":
    - searchbox "搜索纽结库"
  - group:
    - text: 筛选纽结库 最小交叉数
    - combobox "最小交叉数":
      - option "全部"
      - option "0"
      - option "2"
      - option "3"
      - option "4"
      - option "5" [selected]
    - text: 分支数
    - combobox "分支数":
      - option "全部" [selected]
      - option "1"
      - option "2"
  - status: 2 个预设
  - navigation "标准纽结":
    - button "载入五叶结":
      - text: 5₁
      - strong: 五叶结
      - text: Cinquefoil
    - button "载入五交叉扭结":
      - text: 5₂
      - strong: 五交叉扭结
      - text: Twist knot
  - button "构造环面纽结"
  - heading "教学实验" [level=2]
  - navigation "教学实验":
    - button "从空间到平面"
    - button "展开 bracket 态求和"
    - button "检验 RII 局部变换"
    - button "镜像与手性"
    - button "Alexander 矩阵计算"
    - button "纽结外部与经纬线"
    - button "从弧到纽结群"
    - button "Dehn 斜率与同调"
    - button "整数标架与 Smith 标准形"
- main:
  - navigation "实验室工作区":
    - button "几何视图"
    - button "多项式"
    - button "手术实验"
  - button "展开数学检查器"
  - heading "五交叉扭结" [level=1]
  - text: 5₂
  - paragraph: Twist knot · 三股辫 · 最小交叉数 5
  - button "撤销"
  - button "恢复" [disabled]
  - button "镜像编辑": 镜像
  - button "RII 变换"
  - region "当前读图任务":
    - text: 先读懂一个交叉
    - paragraph: 点选图上的 C 标签，沿箭头辨认上下穿。
    - button "逐步推导": 下一步 · A/B 平滑
    - button "读图入门"
  - heading "三维视图" [level=2]
  - text: 空间曲线
  - button "复位相机"
  - button "相机俯视"
  - text: 拖动旋转 · 滚轮缩放 · 右键平移
  - heading "平面纽结图" [level=2]
  - combobox "数学投影":
    - option "XY 顶投影" [selected]
    - option "倾斜投影 · 24°"
    - option "XZ 侧投影"
  - group "平面纽结图":
    - button "交叉点 C1，正交叉": C1
    - button "交叉点 C2，正交叉": C2
    - button "交叉点 C3，正交叉": C3
    - button "交叉点 C4，正交叉": C4
    - button "交叉点 C5，负交叉": C5
    - button "交叉点 C6，正交叉": C6
  - text: 下穿弧在交叉处断开 数值检查通过 已与闭辫组合图逐端口核对
  - button "投影与编码"
  - region "工作记录":
    - button "操作历史"
    - button "计算日志"
    - button "证书"
    - button "折叠工作记录" [expanded]
    - button "载入五交叉扭结"
    - text: 6 个辫交叉
    - button "载入镜像三叶结"
    - text: 3 个辫交叉
    - button "载入三叶结"
    - text: 3 个辫交叉
- contentinfo:
  - text: 浏览器内精确计算
  - link "第三方许可":
    - /url: ./THIRD_PARTY_NOTICES.md
  - text: Lean 4.24 · 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1   | import { loadPreset } from './support';
  2   | import { readFileSync } from 'node:fs';
  3   | import { expect, test } from '@playwright/test';
  4   | 
  5   | const declarationCount = JSON.parse(readFileSync(new URL('../../data/knowledge/lean-audit.json', import.meta.url), 'utf8')).declarations.length;
  6   | const nodes = JSON.parse(readFileSync(new URL('../../data/knowledge/nodes.json', import.meta.url), 'utf8')) as { id: string; name: string }[];
  7   | const teaching = JSON.parse(readFileSync(new URL('../../data/knowledge/teaching.json', import.meta.url), 'utf8')) as Record<string, { steps: unknown[] }>;
  8   | 
  9   | test('searches the local knot library by name, notation, family and mirror mark without loading on input', async ({ page }) => {
  10  |   await page.goto('/');
  11  |   const library = page.getByRole('navigation', { name: '标准纽结' });
  12  |   const search = page.getByRole('searchbox', { name: '搜索纽结库' });
  13  |   for (const alias of ['三叶', 'TREFOIL', '3_1', '3₁', 'T(2,3)']) {
  14  |     await search.fill(alias);
  15  |     await expect(library.getByRole('button').first()).toHaveAccessibleName('载入三叶结');
  16  |   }
  17  |   await search.fill('3₁*');
  18  |   await expect(library.getByRole('button')).toHaveCount(1);
  19  |   await expect(page.getByRole('heading', { name: '三叶结', exact: true })).toBeVisible();
  20  |   await library.getByRole('button', { name: '载入镜像三叶结' }).press('Enter');
  21  |   await expect(page.getByRole('heading', { name: '镜像三叶结', exact: true })).toBeVisible();
  22  |   await search.fill('L2a1');
  23  |   await expect(library.getByRole('button')).toHaveAccessibleName('载入Hopf 链环');
  24  |   await search.fill('无匹配的编号');
  25  |   await expect(library.getByRole('button')).toHaveCount(0);
  26  |   await page.getByRole('button', { name: '清空搜索纽结库' }).click();
  27  |   await expect(library.getByRole('button')).toHaveCount(7);
  28  |   await page.getByText('筛选纽结库', { exact: true }).click();
  29  |   await page.getByLabel('最小交叉数', { exact: true }).selectOption('5');
  30  |   await library.getByRole('button', { name: '载入五交叉扭结' }).click();
> 31  |   await expect(page.getByTestId('crossing-count')).toHaveText('6');
      |                                                    ^ Error: expect(locator).toHaveText(expected) failed
  32  | });
  33  | 
  34  | test('combines theorem search with filters, opens proof and uses, and deep-links to an exact Lean source', async ({ page }) => {
  35  |   await page.goto('/');
  36  |   await page.getByRole('button', { name: '知识图谱', exact: true }).click();
  37  |   await page.getByRole('button', { name: '查定理', exact: true }).click();
  38  |   const search = page.getByRole('searchbox', { name: '搜索知识条目' });
  39  |   const index = page.getByRole('navigation', { name: '知识节点' });
  40  |   await search.fill('RⅡ');
  41  |   await expect(index.getByRole('button', { name: '有向 RII 局部变换', exact: true })).toBeVisible();
  42  |   await page.getByLabel('类型', { exact: true }).selectOption('theorem');
  43  |   await expect(index.getByRole('button', { name: '有向 RII 局部变换', exact: true })).toHaveCount(0);
  44  |   await search.fill('消去逆交叉');
  45  |   await expect(index.getByRole('button', { name: 'RII 的局部 Laurent 恒等式' })).toBeVisible();
  46  |   await search.fill('KnotLab.TL.r2_laurent');
  47  |   await search.press('Enter');
  48  |   const article = page.getByRole('article');
  49  |   await expect(article.getByRole('heading', { name: 'RII 的局部 Laurent 恒等式' })).toBeVisible();
  50  |   await article.getByRole('button', { name: 'BA · E 接 E', exact: true }).click();
  51  |   await expect(article.getByRole('figure')).toContainText('独立圈留下 δE');
  52  |   const proof = article.getByRole('region', { name: '详细证明' });
  53  |   await expect(proof.locator('li')).toHaveCount(3);
  54  |   await expect(article.getByRole('region', { name: '具体用途' })).toContainText('32 个状态');
  55  |   await article.getByRole('button', { name: '定位到此 Lean 声明' }).click();
  56  |   await expect(article.locator('pre')).toContainText('theorem r2_laurent');
  57  |   await expect(page).toHaveURL(/#lean\/KnotLab\.TL\.r2_laurent\/source$/);
  58  |   await page.getByRole('button', { name: '返回检索结果' }).click();
  59  |   await expect(search).toHaveValue('KnotLab.TL.r2_laurent');
  60  |   await expect(article.getByRole('heading', { name: 'RII 的局部 Laurent 恒等式' })).toBeVisible();
  61  |   await search.fill('内容全无匹配');
  62  |   await expect(article).toHaveCount(0);
  63  |   await page.getByRole('button', { name: '清除搜索与筛选' }).click();
  64  |   await expect(index.getByRole('button')).toHaveCount(nodes.length);
  65  |   await page.getByLabel(`Lean 声明（${declarationCount}）`).check();
  66  |   await expect(index.getByRole('button')).toHaveCount(declarationCount);
  67  |   await search.fill('splice_noncrossing');
  68  |   await search.press('Enter');
  69  |   await expect(article.locator('pre')).toContainText('theorem splice_noncrossing');
  70  |   await page.reload();
  71  |   await expect(article.getByRole('heading', { name: 'KnotLab.MatchingSurgery.splice_noncrossing' })).toBeVisible();
  72  |   await expect(article.locator('pre')).toContainText('theorem splice_noncrossing');
  73  | });
  74  | 
  75  | test('gives every published knowledge node a figure, reasoning and application', async ({ page }) => {
  76  |   test.setTimeout(120_000);
  77  |   await page.goto('/#knowledge/projection');
  78  |   const article = page.getByRole('article');
  79  |   const index = page.getByRole('navigation', { name: '知识节点' });
  80  |   const guide = article.getByRole('figure', { name: '数学图解' });
  81  |   const follow = guide.getByRole('button', { name: '跟踪上穿边 α' });
  82  |   await follow.click();
  83  |   await expect(follow).toHaveAttribute('aria-pressed', 'true');
  84  |   await expect(guide.locator('.teaching-panel').filter({ has: page.locator('.beta.faded') })).toHaveCount(2);
  85  |   for (const node of nodes) {
  86  |     await index.getByRole('button', { name: node.name, exact: true }).click();
  87  |     await expect(article.getByRole('heading', { name: node.name, exact: true })).toBeVisible();
  88  |     await expect(guide.locator('.teaching-panel').first()).toBeVisible();
  89  |     await expect(article.locator('.teaching-steps > li')).toHaveCount(teaching[node.id].steps.length);
  90  |     await expect(article.locator('.katex-error')).toHaveCount(0);
  91  |     await expect(article.getByRole('region', { name: '具体用途' })).toBeVisible();
  92  |   }
  93  |   await index.getByRole('button', { name: '平面图编码' }).click();
  94  |   const tuple = article.getByRole('group', { name: '逆时针读取 PD 四元组' });
  95  |   await expect(tuple.getByRole('button')).toHaveText(['1', '5', '2', '4']);
  96  |   await tuple.getByRole('button', { name: '第 2 个端口，弧 5' }).click();
  97  |   await expect(tuple.getByRole('button', { name: '第 2 个端口，弧 5' })).toHaveAttribute('aria-pressed', 'true');
  98  | });
  99  | 
  100 | test('traces the current knot through a state-row selection, Jones terms and a checked Burau layer', async ({ page }, info) => {
  101 |   await page.goto('/');
  102 |   await page.getByRole('button', { name: '多项式', exact: true }).click();
  103 |   const original = page.getByRole('region', { name: '多项式的原结图' });
  104 |   const region = page.getByRole('region', { name: '逐步推导' });
  105 |   const circles = page.getByRole('region', { name: '平滑图与圈数' });
  106 |   const c2 = original.getByRole('button', { name: /^交叉点 C2，/ });
  107 |   await c2.press('Enter');
  108 |   await expect(circles.getByTestId('smoothed-loop')).toHaveCount(2);
  109 |   await region.getByRole('button', { name: 'B 平滑', exact: true }).click();
  110 |   await expect(circles.getByTestId('smoothed-loop')).toHaveCount(1);
  111 |   await expect(region.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('A');
  112 |   await page.getByRole('button', { name: '绘制状态 AAA', exact: true }).click();
  113 |   await expect(circles.getByTestId('smoothed-loop')).toHaveCount(2);
  114 |   const screenshot = info.outputPath('polynomial-diagrams.png');
  115 |   await original.scrollIntoViewIfNeeded();
  116 |   await page.screenshot({ path: screenshot });
  117 |   await info.attach('多项式页的原图与完整平滑图', { path: screenshot, contentType: 'image/png' });
  118 |   await page.getByRole('button', { name: 'Jones 多项式', exact: true }).click();
  119 |   await region.getByRole('button', { name: 'C2 +1', exact: true }).click();
  120 |   await expect(c2).toHaveAttribute('aria-pressed', 'true');
  121 |   await region.getByRole('button', { name: '下一步' }).click();
  122 |   await region.getByRole('button', { name: '下一步' }).click();
  123 |   await region.getByRole('group', { name: '逐项换元' }).getByRole('button').filter({ has: page.locator('annotation', { hasText: '-t^{4}' }) }).click();
  124 |   await expect(region.getByTestId('jones-term-trace').locator('annotation')).toHaveText(['A^{-7}', '-A^{-9}', '-A^{-16}', '-t^{4}']);
  125 |   await page.getByRole('button', { name: '查阅本方法的图解与依据' }).click();
  126 |   await expect(page.getByRole('heading', { name: 'Jones 多项式归一化' })).toBeVisible();
  127 |   await page.getByRole('button', { name: '返回刚才的推导' }).click();
  128 |   await expect(region.getByTestId('jones-term-trace')).toBeVisible();
  129 |   await page.getByRole('button', { name: 'Alexander 矩阵', exact: true }).click();
  130 |   const matrix = page.getByRole('region', { name: 'Alexander 矩阵', exact: true });
  131 |   await expect(matrix.getByRole('button', { name: '第 2 层', exact: true })).toHaveAttribute('aria-pressed', 'true');
```