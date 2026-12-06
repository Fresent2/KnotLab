# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: knowledge-workbench.spec.ts >> combines theorem search with filters, opens proof and uses, and deep-links to an exact Lean source
- Location: tests/e2e/knowledge-workbench.spec.ts:35:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('article').locator('pre')
Expected substring: "theorem r2_laurent"
Error: strict mode violation: getByRole('article').locator('pre') resolved to 2 elements:
    1) <pre>…</pre> aka locator('pre').filter({ hasText: 'KnotLab.TL.stack (KnotLab.TL.' })
    2) <pre>…</pre> aka getByRole('region', { name: '形式化依据' }).locator('pre')

Call log:
  - Expect "toContainText" getByRole('article').locator('pre') with timeout 5000ms
  - waiting for getByRole('article').locator('pre')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e13]:
      - strong [ref=e14]: KnotLab
      - generic [ref=e15]: 纽结理论实验室
    - navigation "工作区" [ref=e16]:
      - button "课程学院" [ref=e17] [cursor=pointer]
      - button "图与几何" [ref=e20] [cursor=pointer]
      - button "知识图谱" [ref=e24] [cursor=pointer]
      - button "不变量脉络" [ref=e30] [cursor=pointer]
      - button "文献图书馆" [ref=e35] [cursor=pointer]
    - generic [ref=e38]:
      - button "导入工作文件" [ref=e39] [cursor=pointer]:
        - generic [ref=e43]: 导入
      - button "导出当前闭辫" [ref=e44] [cursor=pointer]:
        - generic [ref=e48]: 导出
      - button "显示设置" [ref=e50] [cursor=pointer]
      - button "切换深色主题" [ref=e54] [cursor=pointer]
  - main [ref=e58]:
    - region "知识阅读工作区" [ref=e59]:
      - complementary "知识目录" [ref=e60]:
        - generic [ref=e62]:
          - generic [ref=e63]: KNOTLAB
          - heading "知识目录" [level=2] [ref=e64]
        - navigation "知识图谱视图" [ref=e65]:
          - button "入门课程" [ref=e66] [cursor=pointer]
          - button "查定理" [pressed] [ref=e69] [cursor=pointer]
          - button "文献索引" [ref=e75] [cursor=pointer]
        - generic [ref=e79]:
          - search "搜索知识条目" [ref=e80]:
            - searchbox "搜索知识条目" [ref=e84]: KnotLab.TL.r2_laurent
            - button "清空搜索知识条目" [ref=e85] [cursor=pointer]
          - generic [ref=e89]:
            - generic [ref=e90]:
              - text: 主题
              - combobox "主题" [ref=e91]:
                - option "全部" [selected]
                - option "图与编码"
                - option "多项式"
                - option "局部变换"
                - option "形式化"
                - option "证书"
                - option "代数拓扑预备"
                - option "纽结群与外围结构"
                - option "Dehn 手术"
                - option "Kirby 与四维入门"
                - option "群与Alexander理论"
            - generic [ref=e92]:
              - text: 类型
              - combobox "类型" [ref=e93]:
                - option "全部"
                - option "构造"
                - option "定义"
                - option "算法"
                - option "定理" [selected]
                - option "命题"
                - option "引理"
                - option "例题"
            - generic [ref=e94]:
              - text: 状态
              - combobox "状态" [ref=e95]:
                - option "全部" [selected]
                - option "已审计"
                - option "待形式化"
            - generic [ref=e96]:
              - checkbox "Lean 声明（479）" [ref=e97]
              - text: Lean 声明（479）
          - generic [ref=e98]:
            - status [ref=e99]: 1 个结果
            - button "返回检索结果" [ref=e100] [cursor=pointer]
          - navigation "知识节点" [ref=e101]:
            - button "RII 的局部 Laurent 恒等式" [ref=e102] [cursor=pointer]:
              - generic [ref=e104]: 定理
              - generic [ref=e105]: KnotLab.TL.r2_laurent
        - generic [ref=e106]: 选择一节课程或一个条目，继续阅读。
      - generic [ref=e107]:
        - generic [ref=e108]:
          - generic [ref=e109]:
            - button "收起知识目录" [expanded] [ref=e110] [cursor=pointer]
            - generic [ref=e114]:
              - generic [ref=e115]: 知识阅读
              - strong [ref=e116]: 查定理
          - generic [ref=e117]:
            - button "展开纽结库" [ref=e118] [cursor=pointer]:
              - generic [ref=e119]: 当前结
              - strong [ref=e120]: 三叶结
            - button "返回工作台" [ref=e123] [cursor=pointer]:
              - generic [ref=e126]: 工作台
            - button "本页目录" [ref=e127] [cursor=pointer]
        - region "知识正文" [ref=e130]:
          - generic "知识图谱" [ref=e132]:
            - article [active] [ref=e134]:
              - link "条目链接" [ref=e135] [cursor=pointer]:
                - /url: "#lean/KnotLab.TL.r2_laurent/source"
              - generic [ref=e136]: Lean 定理 · KnotLab.TemperleyLieb
              - heading "KnotLab.TL.r2_laurent" [level=2] [ref=e139]
              - paragraph [ref=e140]: 图解、中文推导和用途可在相关知识条目查阅。
              - button "图解与应用 · RII 的局部 Laurent 恒等式" [ref=e141] [cursor=pointer]
              - paragraph [ref=e142]: 课程中引用此声明的练习 · 逐态相加与系数抵消、正则同痕与卷曲因子
              - group [ref=e143]:
                - generic "实际 Lean 完整类型" [ref=e144] [cursor=pointer]
              - region "形式化依据" [ref=e145]:
                - heading "形式化状态" [level=3] [ref=e146]
                - generic [ref=e147]: 已编译 · 公理审计通过
                - paragraph [ref=e149]: 公理依赖 Classical.choice、Quot.sound、propext
                - group [ref=e150]:
                  - generic "查看 Lean 源码" [ref=e151] [cursor=pointer]
                  - generic [ref=e152]:
                    - code [ref=e153]: KnotLab/TemperleyLieb.lean:46
                    - code [ref=e155]: "theorem r2_laurent : stack (loopValue (weight 1) (weight (-1))) (crossing (weight 1) (weight (-1))) (crossing (weight (-1)) (weight 1)) = unit := inverse_crossings _ _ weight_inverse"
                    - generic [ref=e156]:
                      - button "复制此声明" [ref=e157] [cursor=pointer]
                      - button "下载完整 Lean 模块" [ref=e158] [cursor=pointer]
                      - status [ref=e159]: 完整模块保留 imports；在项目固定工具链中编译。
                - group [ref=e160]:
                  - generic "查看全部 Lean 直接依赖" [ref=e161] [cursor=pointer]
        - generic [ref=e162]:
          - progressbar "正文滚动位置" [ref=e163]
          - generic [ref=e165]: 正文位置 100%
          - button "返回顶部" [disabled] [ref=e166]
```

# Test source

```ts
  1   | import { loadPreset, openInspector } from './support';
  2   | import { readFileSync } from 'node:fs';
  3   | import { expect, test } from '@playwright/test';
  4   | 
  5   | const declarationCount = JSON.parse(readFileSync(new URL('../../data/knowledge/lean-audit.json', import.meta.url), 'utf8')).declarations.length;
  6   | const nodes = JSON.parse(readFileSync(new URL('../../data/knowledge/nodes.json', import.meta.url), 'utf8')) as { id: string; name: string }[];
  7   | const teaching = JSON.parse(readFileSync(new URL('../../data/knowledge/teaching.json', import.meta.url), 'utf8')) as Record<string, { steps: unknown[] }>;
  8   | 
  9   | test('searches the local knot library by name, notation, family and mirror mark without loading on input', async ({ page }) => {
  10  |   await page.goto('/');
  11  |   await openInspector(page);
  12  |   const library = page.getByRole('navigation', { name: '标准纽结' });
  13  |   const search = page.getByRole('searchbox', { name: '搜索纽结库' });
  14  |   for (const alias of ['三叶', 'TREFOIL', '3_1', '3₁', 'T(2,3)']) {
  15  |     await search.fill(alias);
  16  |     await expect(library.getByRole('button').first()).toHaveAccessibleName('载入三叶结');
  17  |   }
  18  |   await search.fill('3₁*');
  19  |   await expect(library.getByRole('button')).toHaveCount(1);
  20  |   await expect(page.getByRole('heading', { name: '三叶结', exact: true })).toBeVisible();
  21  |   await library.getByRole('button', { name: '载入镜像三叶结' }).press('Enter');
  22  |   await expect(page.getByRole('heading', { name: '镜像三叶结', exact: true })).toBeVisible();
  23  |   await search.fill('L2a1');
  24  |   await expect(library.getByRole('button')).toHaveAccessibleName('载入Hopf 链环');
  25  |   await search.fill('无匹配的编号');
  26  |   await expect(library.getByRole('button')).toHaveCount(0);
  27  |   await page.getByRole('button', { name: '清空搜索纽结库' }).click();
  28  |   await expect(library.getByRole('button')).toHaveCount(7);
  29  |   await page.getByText('筛选纽结库', { exact: true }).click();
  30  |   await page.getByLabel('最小交叉数', { exact: true }).selectOption('5');
  31  |   await library.getByRole('button', { name: '载入五交叉扭结' }).click();
  32  |   await expect(page.getByTestId('crossing-count')).toHaveText('6');
  33  | });
  34  | 
  35  | test('combines theorem search with filters, opens proof and uses, and deep-links to an exact Lean source', async ({ page }) => {
  36  |   await page.goto('/');
  37  |   await page.getByRole('button', { name: '知识图谱', exact: true }).click();
  38  |   await page.getByRole('button', { name: '查定理', exact: true }).click();
  39  |   const search = page.getByRole('searchbox', { name: '搜索知识条目' });
  40  |   const index = page.getByRole('navigation', { name: '知识节点' });
  41  |   await search.fill('RⅡ');
  42  |   await expect(index.getByRole('button', { name: '有向 RII 局部变换', exact: true })).toBeVisible();
  43  |   await page.getByLabel('类型', { exact: true }).selectOption('theorem');
  44  |   await expect(index.getByRole('button', { name: '有向 RII 局部变换', exact: true })).toHaveCount(0);
  45  |   await search.fill('消去逆交叉');
  46  |   await expect(index.getByRole('button', { name: 'RII 的局部 Laurent 恒等式' })).toBeVisible();
  47  |   await search.fill('KnotLab.TL.r2_laurent');
  48  |   await search.press('Enter');
  49  |   const article = page.getByRole('article');
  50  |   await expect(article.getByRole('heading', { name: 'RII 的局部 Laurent 恒等式' })).toBeVisible();
  51  |   await article.getByRole('button', { name: 'BA · E 接 E', exact: true }).click();
  52  |   await expect(article.getByRole('figure')).toContainText('独立圈留下 δE');
  53  |   const proof = article.getByRole('region', { name: '详细证明' });
  54  |   await expect(proof.locator('li')).toHaveCount(3);
  55  |   await expect(article.getByRole('region', { name: '具体用途' })).toContainText('32 个状态');
  56  |   await article.getByRole('button', { name: '定位到此 Lean 声明' }).click();
> 57  |   await expect(article.locator('pre')).toContainText('theorem r2_laurent');
      |                                        ^ Error: expect(locator).toContainText(expected) failed
  58  |   await expect(page).toHaveURL(/#lean\/KnotLab\.TL\.r2_laurent\/source$/);
  59  |   await page.getByRole('button', { name: '返回检索结果' }).click();
  60  |   await expect(search).toHaveValue('KnotLab.TL.r2_laurent');
  61  |   await expect(article.getByRole('heading', { name: 'RII 的局部 Laurent 恒等式' })).toBeVisible();
  62  |   await search.fill('内容全无匹配');
  63  |   await expect(article).toHaveCount(0);
  64  |   await page.getByRole('button', { name: '清除搜索与筛选' }).click();
  65  |   await expect(index.getByRole('button')).toHaveCount(nodes.length);
  66  |   await page.getByLabel(`Lean 声明（${declarationCount}）`).check();
  67  |   await expect(index.getByRole('button')).toHaveCount(declarationCount);
  68  |   await search.fill('splice_noncrossing');
  69  |   await search.press('Enter');
  70  |   await expect(article.locator('pre')).toContainText('theorem splice_noncrossing');
  71  |   await page.reload();
  72  |   await expect(article.getByRole('heading', { name: 'KnotLab.MatchingSurgery.splice_noncrossing' })).toBeVisible();
  73  |   await expect(article.locator('pre')).toContainText('theorem splice_noncrossing');
  74  | });
  75  | 
  76  | test('gives every published knowledge node a figure, reasoning and application', async ({ page }) => {
  77  |   test.setTimeout(120_000);
  78  |   await page.goto('/#knowledge/projection');
  79  |   const article = page.getByRole('article');
  80  |   const index = page.getByRole('navigation', { name: '知识节点' });
  81  |   const guide = article.getByRole('figure', { name: '数学图解' });
  82  |   const follow = guide.getByRole('button', { name: '跟踪上穿边 α' });
  83  |   await follow.click();
  84  |   await expect(follow).toHaveAttribute('aria-pressed', 'true');
  85  |   await expect(guide.locator('.teaching-panel').filter({ has: page.locator('.beta.faded') })).toHaveCount(2);
  86  |   for (const node of nodes) {
  87  |     await index.getByRole('button', { name: node.name, exact: true }).click();
  88  |     await expect(article.getByRole('heading', { name: node.name, exact: true })).toBeVisible();
  89  |     await expect(guide.locator('.teaching-panel').first()).toBeVisible();
  90  |     await expect(article.locator('.teaching-steps > li')).toHaveCount(teaching[node.id].steps.length);
  91  |     await expect(article.locator('.katex-error')).toHaveCount(0);
  92  |     await expect(article.getByRole('region', { name: '具体用途' })).toBeVisible();
  93  |   }
  94  |   await index.getByRole('button', { name: '平面图编码' }).click();
  95  |   const tuple = article.getByRole('group', { name: '逆时针读取 PD 四元组' });
  96  |   await expect(tuple.getByRole('button')).toHaveText(['1', '5', '2', '4']);
  97  |   await tuple.getByRole('button', { name: '第 2 个端口，弧 5' }).click();
  98  |   await expect(tuple.getByRole('button', { name: '第 2 个端口，弧 5' })).toHaveAttribute('aria-pressed', 'true');
  99  | });
  100 | 
  101 | test('traces the current knot through a state-row selection, Jones terms and a checked Burau layer', async ({ page }, info) => {
  102 |   await page.goto('/');
  103 |   await page.getByRole('button', { name: '多项式', exact: true }).click();
  104 |   const original = page.getByRole('region', { name: '多项式的原结图' });
  105 |   const region = page.getByRole('region', { name: '逐步推导' });
  106 |   const circles = page.getByRole('region', { name: '平滑图与圈数' });
  107 |   const c2 = original.getByRole('button', { name: /^交叉点 C2，/ });
  108 |   await c2.press('Enter');
  109 |   await expect(circles.getByTestId('smoothed-loop')).toHaveCount(2);
  110 |   await region.getByRole('button', { name: 'B 平滑', exact: true }).click();
  111 |   await expect(circles.getByTestId('smoothed-loop')).toHaveCount(1);
  112 |   await expect(region.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('A');
  113 |   await page.getByRole('button', { name: '绘制状态 AAA', exact: true }).click();
  114 |   await expect(circles.getByTestId('smoothed-loop')).toHaveCount(2);
  115 |   const screenshot = info.outputPath('polynomial-diagrams.png');
  116 |   await original.scrollIntoViewIfNeeded();
  117 |   await page.screenshot({ path: screenshot });
  118 |   await info.attach('多项式页的原图与完整平滑图', { path: screenshot, contentType: 'image/png' });
  119 |   await page.getByRole('button', { name: 'Jones 多项式', exact: true }).click();
  120 |   await region.getByRole('button', { name: 'C2 +1', exact: true }).click();
  121 |   await expect(c2).toHaveAttribute('aria-pressed', 'true');
  122 |   await region.getByRole('button', { name: '下一步' }).click();
  123 |   await region.getByRole('button', { name: '下一步' }).click();
  124 |   await region.getByRole('group', { name: '逐项换元' }).getByRole('button').filter({ has: page.locator('annotation', { hasText: '-t^{4}' }) }).click();
  125 |   await expect(region.getByTestId('jones-term-trace').locator('annotation')).toHaveText(['A^{-7}', '-A^{-9}', '-A^{-16}', '-t^{4}']);
  126 |   await page.getByRole('button', { name: '查阅本方法的图解与依据' }).click();
  127 |   await expect(page.getByRole('heading', { name: 'Jones 多项式归一化' })).toBeVisible();
  128 |   await page.getByRole('button', { name: '返回刚才的推导' }).click();
  129 |   await expect(region.getByTestId('jones-term-trace')).toBeVisible();
  130 |   await page.getByRole('button', { name: 'Alexander 矩阵', exact: true }).click();
  131 |   const matrix = page.getByRole('region', { name: 'Alexander 矩阵', exact: true });
  132 |   await expect(matrix.getByRole('button', { name: '第 2 层', exact: true })).toHaveAttribute('aria-pressed', 'true');
  133 |   await matrix.locator('.braid-layer-hit').first().click();
  134 |   await expect(original.getByRole('button', { name: /^交叉点 C1，/ })).toHaveAttribute('aria-pressed', 'true');
  135 |   await original.getByLabel('数学投影').selectOption('tilt');
  136 |   await matrix.getByRole('button', { name: '第 3 层', exact: true }).click();
  137 |   await expect(original.locator('.crossing-handle[aria-pressed="true"]')).toHaveCount(0);
  138 |   await loadPreset(page, '载入平凡纽结');
  139 |   await original.getByLabel('数学投影').selectOption('edge');
  140 |   await expect(original.getByRole('status')).toContainText('投影退化');
  141 |   await matrix.getByRole('button', { name: '划去首行首列' }).click();
  142 |   await expect(matrix.getByTestId('alexander-determinant').locator('annotation')).toHaveText('1');
  143 |   await page.setViewportSize({ width: 390, height: 844 });
  144 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  145 | });
  146 | 
```