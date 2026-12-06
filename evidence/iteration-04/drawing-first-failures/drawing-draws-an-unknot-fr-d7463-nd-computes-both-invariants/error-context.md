# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: drawing.spec.ts >> draws an unknot from a blank canvas with real mouse clicks, closes it and computes both invariants
- Location: tests/e2e/drawing.spec.ts:7:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('region', { name: '自由纽结绘制工作台', exact: true }).getByTestId('drawing-jones').locator('annotation')
Expected: "1"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByRole('region', { name: '自由纽结绘制工作台', exact: true }).getByTestId('drawing-jones').locator('annotation') with timeout 5000ms
  - waiting for getByRole('region', { name: '自由纽结绘制工作台', exact: true }).getByTestId('drawing-jones').locator('annotation')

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
  - button "显示设置"
  - button "切换深色主题"
- main:
  - navigation "实验室工作区":
    - button "几何视图"
    - button "绘制纽结"
    - button "多项式"
    - button "手术实验"
  - region "自由纽结绘制工作台":
    - text: KNOT STUDIO / 自由绘图
    - heading "从一条曲线，开始计算" [level=1]
    - paragraph: 画出你的结，确认每个交叉，再展开它的数学。
    - button "保存自定义纽结": 保存
    - button "导出自定义纽结": 导出
    - button "导入自定义纽结": 导入
    - text: 教学案例
    - combobox "绘图教学案例":
      - option "选择一个已核对的例子…" [selected]
      - option "平凡纽结"
      - option "正三叶结"
      - option "镜像三叶结"
      - option "八字结"
      - option "T(2,5)"
      - option "一个 RI 卷曲"
      - option "正 Hopf 链环"
      - option "无链接双环"
    - text: 已保存到本浏览器 12 个控制点 · 0 个交叉 · 1 个分支
    - toolbar "绘图工具":
      - button "逐点绘制"
      - button "移动点" [pressed]
      - button "插入点"
      - button "平移"
      - button "撤销绘图"
      - button "重做绘图" [disabled]
      - button "删除选中控制点" [disabled]
      - button "清空绘图": 清空
    - application "自由纽结绘图画布"
    - button "放大绘图"
    - button "缩小绘图"
    - button "适合画布"
    - text: 拖动控制点改变曲线。点击交叉确认或切换上下穿；修改后请重新计算。
    - button "闭合曲线" [disabled]
    - button "添加分支"
    - button "反转方向"
    - button "镜像" [disabled]
    - button "确认当前上下穿选择" [disabled]
    - status: 图已通过检查，可以开始精确计算
    - button "计算 Jones 与 Alexander"
    - button "Jones" [expanded]
    - button "Alexander"
    - button "PD 编码"
    - button "课程与证明"
    - alert: 绘图版本与计算请求不一致。
    - complementary "Jones · 平滑与态和":
      - text: 当前绘图 · 可检查的数学
      - heading "Jones · 平滑与态和" [level=2]
      - button "关闭计算面板"
      - paragraph: 当前图尚未计算，或图形已经修改。点击「计算 Jones 与 Alexander」生成与当前输入绑定的结果。
    - paragraph: 当前范围：最多 12 个横截交叉、4 个分支、640 个控制点。Jones 支持非空链环；Fox–Alexander 限单分支。折线不自动平滑，几何检查不证明任意编辑是同痕。
- contentinfo:
  - text: 浏览器内精确计算
  - link "第三方许可":
    - /url: /THIRD_PARTY_NOTICES.md
  - text: Lean 4.24 · 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | import { readFile } from 'node:fs/promises';
  3   | import { drawByMouse, drawTrefoilByMouse, drawingAnnotation, drawingPanel, drawingStudio } from './drawing-support';
  4   | 
  5   | const circle = Array.from({ length: 12 }, (_, i) => ({ x: 2 * Math.cos(2 * Math.PI * i / 12), y: 2 * Math.sin(2 * Math.PI * i / 12) }));
  6   | 
  7   | test('draws an unknot from a blank canvas with real mouse clicks, closes it and computes both invariants', async ({ page }, testInfo) => {
  8   |   const errors: string[] = [];
  9   |   page.on('pageerror', error => errors.push(error.message));
  10  |   await page.goto('/#draw');
  11  |   const studio = drawingStudio(page);
  12  |   await expect(studio).toBeVisible();
  13  |   await drawByMouse(page, circle, false);
  14  |   await expect(studio.getByTestId('drawing-validation')).toContainText('尚未闭合');
  15  |   await expect(studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true })).toBeDisabled();
  16  |   await studio.getByRole('button', { name: '闭合曲线', exact: true }).click();
  17  |   await expect(studio.getByTestId('drawing-validation')).toContainText('图已通过检查');
  18  |   await drawingPanel(page, 'PD 编码');
  19  |   await expect(studio.getByTestId('drawing-pd')).toHaveText('[]');
  20  |   await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  21  |   await drawingPanel(page, 'Jones');
> 22  |   await expect(drawingAnnotation(page, 'jones')).toHaveText('1');
      |                                                  ^ Error: expect(locator).toHaveText(expected) failed
  23  |   await expect(studio.getByTestId('drawing-state-circles')).toHaveText('1');
  24  |   await drawingPanel(page, 'Alexander');
  25  |   await expect(drawingAnnotation(page, 'alexander')).toHaveText('1');
  26  |   await expect(studio.getByRole('article', { name: 'Fox Alexander 计算账本' })).toContainText('无交叉平凡纽结有一个经线生成元、没有关系');
  27  |   await page.screenshot({ path: testInfo.outputPath('mouse-unknot-alexander.png'), fullPage: true });
  28  |   expect(errors).toEqual([]);
  29  | });
  30  | 
  31  | test('constructs a twelve-point trefoil from blank, confirms crossing signs and inspects Jones and Fox ledgers', async ({ page }, testInfo) => {
  32  |   const errors: string[] = [];
  33  |   page.on('pageerror', error => errors.push(error.message));
  34  |   await page.goto('/#draw');
  35  |   await drawTrefoilByMouse(page);
  36  |   const studio = drawingStudio(page);
  37  |   await drawingPanel(page, 'PD 编码');
  38  |   expect(JSON.parse((await studio.getByTestId('drawing-pd').textContent())!)).toHaveLength(3);
  39  |   await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  40  |   await drawingPanel(page, 'Jones');
  41  |   await expect(drawingAnnotation(page, 'jones')).toHaveText('t+t^{3}-t^{4}');
  42  |   await expect(studio.getByLabel('完整平滑状态编号')).toHaveAttribute('max', '8');
  43  |   await expect(studio.getByTestId('drawing-state-circles')).toHaveText('2');
  44  |   await studio.getByRole('button', { name: '切换平滑 C2', exact: true }).click();
  45  |   await expect(studio.getByTestId('drawing-state-circles')).toHaveText('1');
  46  |   await expect(studio.getByTestId('drawing-state-contribution').locator('annotation')).toHaveText('A');
  47  |   await studio.locator('.drawing-term-controls button').first().click();
  48  |   await expect(studio.getByTestId('drawing-term-trace')).toBeVisible();
  49  |   await expect(studio.getByTestId('drawing-term-trace').getByRole('button')).not.toHaveCount(0);
  50  |   await drawingPanel(page, 'Alexander');
  51  |   await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
  52  |   await expect(studio.getByRole('table', { name: 'Alexander 矩阵', exact: true }).locator('tbody tr')).toHaveCount(3);
  53  |   await studio.getByRole('button', { name: 'Fox 矩阵第 2 行第 3 列', exact: true }).click();
  54  |   await expect(studio.getByRole('table', { name: '逐项 Fox 微分' }).locator('tbody tr')).toHaveCount(4);
  55  |   await expect(studio.locator('.fox-selected')).toHaveCount(1);
  56  |   await expect(studio.getByRole('article', { name: 'Fox Alexander 计算账本' })).toContainText('当前选择：C2');
  57  |   await expect(studio.locator('.drawing-comparison')).toHaveCount(0);
  58  |   await studio.locator('.drawing-panel-body').evaluate(element => { element.scrollTop = 0; });
  59  |   await page.screenshot({ path: testInfo.outputPath('mouse-trefoil-fox.png'), fullPage: true });
  60  |   expect(errors).toEqual([]);
  61  | });
  62  | 
  63  | test('exports and reimports a mouse-drawn knot, persists it across reload and recomputes rather than trusting saved values', async ({ page }, testInfo) => {
  64  |   await page.goto('/#draw');
  65  |   await drawTrefoilByMouse(page);
  66  |   const studio = drawingStudio(page);
  67  |   await studio.getByRole('button', { name: '保存自定义纽结', exact: true }).click();
  68  |   const downloadPromise = page.waitForEvent('download');
  69  |   await studio.getByRole('button', { name: '导出自定义纽结', exact: true }).click();
  70  |   const download = await downloadPromise;
  71  |   const filename = testInfo.outputPath('KnotLab-custom-knot.json');
  72  |   await download.saveAs(filename);
  73  |   const exported = JSON.parse(await readFile(filename, 'utf8'));
  74  |   expect(exported.format).toBe('knotlab-drawing');
  75  |   expect(exported.version).toBe(1);
  76  |   expect(exported.components[0].points).toHaveLength(12);
  77  |   expect(Object.keys(exported.choices)).toHaveLength(3);
  78  |   expect(exported.diagram.crossings).toHaveLength(3);
  79  |   await studio.getByRole('button', { name: '清空绘图', exact: true }).click();
  80  |   const chooserPromise = page.waitForEvent('filechooser');
  81  |   await studio.getByRole('button', { name: '导入自定义纽结', exact: true }).click();
  82  |   const chooser = await chooserPromise;
  83  |   await chooser.setFiles({ name: 'KnotLab-custom-knot.json', mimeType: 'application/json',
  84  |     buffer: Buffer.from(JSON.stringify({ ...exported, result: { jones: [[0, '99']] }, certificate: { accepted: true } })) });
  85  |   await expect(studio.getByTestId('drawing-control')).toHaveCount(12);
  86  |   await expect(studio).toContainText('导入完成');
  87  |   await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
  88  |   await page.reload();
  89  |   await expect(studio.getByTestId('drawing-control')).toHaveCount(12);
  90  |   await expect(studio.getByTestId('drawing-validation')).toContainText('图已通过检查');
  91  |   await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  92  |   await expect(drawingAnnotation(page, 'jones')).toHaveText('t+t^{3}-t^{4}');
  93  |   await drawingPanel(page, 'Alexander');
  94  |   await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
  95  | });
  96  | 
  97  | test('changes an actual crossing, undoes/redoes it and invalidates results while dragging a control point', async ({ page }) => {
  98  |   await page.goto('/#draw');
  99  |   await drawTrefoilByMouse(page);
  100 |   const studio = drawingStudio(page), calculate = studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true });
  101 |   await calculate.click();
  102 |   await expect(drawingAnnotation(page, 'jones')).toHaveText('t+t^{3}-t^{4}');
  103 |   await studio.getByRole('button', { name: '绘图交叉 C1，已确认', exact: true }).click();
  104 |   await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
  105 |   await calculate.click();
  106 |   await expect(drawingAnnotation(page, 'jones')).toHaveText('1');
  107 |   await drawingPanel(page, 'Alexander');
  108 |   await expect(drawingAnnotation(page, 'alexander')).toHaveText('1');
  109 |   await studio.getByRole('button', { name: '撤销绘图', exact: true }).click();
  110 |   await calculate.click();
  111 |   await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
  112 |   await drawingPanel(page, 'Jones');
  113 |   await expect(drawingAnnotation(page, 'jones')).toHaveText('t+t^{3}-t^{4}');
  114 |   await studio.getByRole('button', { name: '重做绘图', exact: true }).click();
  115 |   await calculate.click();
  116 |   await expect(drawingAnnotation(page, 'jones')).toHaveText('1');
  117 |   const control = studio.getByTestId('drawing-control').first();
  118 |   await control.scrollIntoViewIfNeeded();
  119 |   const rect = await control.boundingBox();
  120 |   if (!rect) throw new Error('Control point not visible');
  121 |   await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  122 |   await page.mouse.down();
```