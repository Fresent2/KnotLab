# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: drawing.spec.ts >> constructs a twelve-point trefoil from blank, confirms crossing signs and inspects Jones and Fox ledgers
- Location: tests/e2e/drawing.spec.ts:31:1

# Error details

```
Test timeout of 45000ms exceeded.
```

```
Error: locator.click: Test timeout of 45000ms exceeded.
Call log:
  - waiting for getByRole('region', { name: '自由纽结绘制工作台', exact: true }).getByRole('button', { name: '绘图交叉 C2，已确认', exact: true })
    - locator resolved to <g tabindex="0" role="button" data-crossing="1" aria-pressed="false" aria-label="绘图交叉 C2，已确认">…</g>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <rect x="-4.2" y="-3.5" height="7" width="8.4" fill="url(#drawing-grid)"></rect> intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <rect x="-4.2" y="-3.5" height="7" width="8.4" fill="url(#drawing-grid)"></rect> intercepts pointer events
    - retrying click action
      - waiting 100ms
    72 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <rect x="-4.2" y="-3.5" height="7" width="8.4" fill="url(#drawing-grid)"></rect> intercepts pointer events
     - retrying click action
       - waiting 500ms
    - waiting for element to be visible, enabled and stable
  - element was detached from the DOM, retrying
    - locator resolved to <g tabindex="0" role="button" data-crossing="1" aria-pressed="false" aria-label="绘图交叉 C2，已确认">…</g>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <rect x="-4.2" y="-3.5" height="7" width="8.4" fill="url(#drawing-grid)"></rect> intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <rect x="-4.2" y="-3.5" height="7" width="8.4" fill="url(#drawing-grid)"></rect> intercepts pointer events
    - retrying click action
      - waiting 100ms
    6 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <rect x="-4.2" y="-3.5" height="7" width="8.4" fill="url(#drawing-grid)"></rect> intercepts pointer events
    - retrying click action
      - waiting 500ms
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed

```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - banner [ref=f1e4]:
    - generic [ref=f1e13]:
      - strong [ref=f1e14]: KnotLab
      - generic [ref=f1e15]: 纽结理论实验室
    - navigation "工作区" [ref=f1e16]:
      - button "课程学院" [ref=f1e17] [cursor=pointer]
      - button "图与几何" [ref=f1e20] [cursor=pointer]
      - button "知识图谱" [ref=f1e24] [cursor=pointer]
      - button "文献图书馆" [ref=f1e30] [cursor=pointer]
    - generic [ref=f1e33]:
      - button "显示设置" [ref=f1e35] [cursor=pointer]
      - button "切换深色主题" [ref=f1e39] [cursor=pointer]
  - main [ref=f1e43]:
    - navigation "实验室工作区" [ref=f1e44]:
      - button "几何视图" [ref=f1e45] [cursor=pointer]
      - button "绘制纽结" [ref=f1e46] [cursor=pointer]
      - button "多项式" [ref=f1e48] [cursor=pointer]
      - button "手术实验" [ref=f1e51] [cursor=pointer]
    - region "自由纽结绘制工作台" [ref=f1e54]:
      - generic [ref=f1e55]:
        - generic [ref=f1e56]:
          - text: KNOT STUDIO / 自由绘图
          - heading "从一条曲线，开始计算" [level=1] [ref=f1e57]
          - paragraph [ref=f1e58]: 画出你的结，确认每个交叉，再展开它的数学。
        - generic [ref=f1e59]:
          - button "保存自定义纽结" [ref=f1e60] [cursor=pointer]: 保存
          - button "导出自定义纽结" [ref=f1e65] [cursor=pointer]: 导出
          - button "导入自定义纽结" [ref=f1e69] [cursor=pointer]: 导入
      - generic [ref=f1e73]:
        - generic [ref=f1e74]:
          - text: 教学案例
          - combobox "绘图教学案例" [ref=f1e75]:
            - option "选择一个已核对的例子…" [selected]
            - option "平凡纽结"
            - option "正三叶结"
            - option "镜像三叶结"
            - option "八字结"
            - option "T(2,5)"
            - option "一个 RI 卷曲"
            - option "正 Hopf 链环"
            - option "无链接双环"
        - generic [ref=f1e76]: 已保存到本浏览器
        - generic [ref=f1e77]: 12 个控制点 · 3 个交叉 · 1 个分支
      - generic [ref=f1e79]:
        - toolbar "绘图工具" [ref=f1e80]:
          - button "逐点绘制" [pressed] [ref=f1e81] [cursor=pointer]
          - button "移动点" [ref=f1e85] [cursor=pointer]
          - button "插入点" [ref=f1e88] [cursor=pointer]
          - button "平移" [ref=f1e90] [cursor=pointer]
          - button "撤销绘图" [disabled] [ref=f1e97]
          - button "重做绘图" [disabled] [ref=f1e101]
          - button "删除选中控制点" [disabled] [ref=f1e105]
          - button "清空绘图" [ref=f1e109] [cursor=pointer]: 清空
        - generic [ref=f1e110]:
          - application "自由纽结绘图画布" [ref=f1e111]:
            - button "绘图交叉 C1，已确认" [ref=f1e115] [cursor=pointer]:
              - generic: C1 +
            - button "绘图交叉 C2，已确认" [ref=f1e119] [cursor=pointer]:
              - generic: C2 −
            - button "绘图交叉 C3，已确认" [ref=f1e123] [cursor=pointer]:
              - generic: C3 +
            - generic "分支 1 控制点 1" [ref=f1e127]
            - generic "分支 1 控制点 2" [ref=f1e128]
            - generic "分支 1 控制点 3" [ref=f1e129]
            - generic "分支 1 控制点 4" [ref=f1e130]
            - generic "分支 1 控制点 5" [ref=f1e131]
            - generic "分支 1 控制点 6" [ref=f1e132]
            - generic "分支 1 控制点 7" [ref=f1e133]
            - generic "分支 1 控制点 8" [ref=f1e134]
            - generic "分支 1 控制点 9" [ref=f1e135]
            - generic "分支 1 控制点 10" [ref=f1e136]
            - generic "分支 1 控制点 11" [ref=f1e137]
            - generic "分支 1 控制点 12" [ref=f1e138]
          - generic [ref=f1e139]:
            - button "放大绘图" [ref=f1e140] [cursor=pointer]
            - button "缩小绘图" [ref=f1e144] [cursor=pointer]
            - button "适合画布" [ref=f1e148] [cursor=pointer]
          - generic: 在空白画布依次点击放置控制点；点击起点或「闭合曲线」结束。
        - generic [ref=f1e158]:
          - button "闭合曲线" [disabled] [ref=f1e159]
          - button "添加分支" [ref=f1e160] [cursor=pointer]
          - button "反转方向" [ref=f1e162] [cursor=pointer]
          - button "镜像" [ref=f1e166] [cursor=pointer]
          - button "确认当前上下穿选择" [disabled] [ref=f1e170]
        - status [ref=f1e173]:
          - generic [ref=f1e175]: 图已通过检查，可以开始精确计算
        - generic [ref=f1e176]:
          - button "计算 Jones 与 Alexander" [ref=f1e177] [cursor=pointer]
          - generic [ref=f1e178]:
            - button "Jones" [ref=f1e179] [cursor=pointer]
            - button "Alexander" [ref=f1e182] [cursor=pointer]
            - button "PD 编码" [ref=f1e185] [cursor=pointer]
            - button "课程与证明" [ref=f1e188] [cursor=pointer]
      - paragraph [ref=f1e191]: 当前范围：最多 12 个横截交叉、4 个分支、640 个控制点。Jones 支持非空链环；Fox–Alexander 限单分支。折线不自动平滑，几何检查不证明任意编辑是同痕。
  - contentinfo [ref=f1e192]:
    - generic [ref=f1e193]: 浏览器内精确计算
    - link "第三方许可" [ref=f1e195] [cursor=pointer]:
      - /url: /THIRD_PARTY_NOTICES.md
    - generic [ref=f1e196]:
      - text: Lean 4.24
      - generic [ref=f1e197]: ·
      - text: 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1  | import { expect, type Page } from '@playwright/test';
  2  | import { trefoilDrawingShadow } from '../../packages/geometry-engine/drawing-examples';
  3  | 
  4  | export const drawingStudio = (page: Page) => page.getByRole('region', { name: '自由纽结绘制工作台', exact: true });
  5  | export const drawingAnnotation = (page: Page, invariant: 'jones' | 'alexander') => drawingStudio(page).getByTestId(`drawing-${invariant}`).locator('annotation');
  6  | export async function drawingPanel(page: Page, name: 'Jones' | 'Alexander' | 'PD 编码' | '课程与证明') {
  7  |   const button = drawingStudio(page).getByRole('button', { name, exact: true });
  8  |   if (await button.getAttribute('aria-expanded') !== 'true') await button.click();
  9  | }
  10 | 
  11 | /** All vertices are placed by real mouse events after applying the rendered SVG CTM. */
  12 | export async function drawByMouse(page: Page, points: readonly { x: number; y: number }[], close = true) {
  13 |   const studio = drawingStudio(page), canvas = studio.getByTestId('drawing-canvas');
  14 |   await studio.getByRole('button', { name: '清空绘图', exact: true }).click();
  15 |   await expect(studio.getByTestId('drawing-control')).toHaveCount(0);
  16 |   for (let i = 0; i < points.length; i++) {
  17 |     await canvas.scrollIntoViewIfNeeded();
  18 |     const client = await canvas.evaluate((element, p) => {
  19 |       const matrix = (element as SVGSVGElement).getScreenCTM();
  20 |       if (!matrix) throw new Error('No SVG screen CTM');
  21 |       const screen = new DOMPoint(p.x, -p.y).matrixTransform(matrix);
  22 |       return { x: screen.x, y: screen.y };
  23 |     }, points[i]);
  24 |     await page.mouse.click(client.x, client.y);
  25 |     await expect(studio.getByTestId('drawing-control')).toHaveCount(i + 1);
  26 |   }
  27 |   if (close) await studio.getByRole('button', { name: '闭合曲线', exact: true }).click();
  28 | }
  29 | 
  30 | export async function drawTrefoilByMouse(page: Page) {
  31 |   await drawByMouse(page, trefoilDrawingShadow().components[0].points);
  32 |   const studio = drawingStudio(page);
  33 |   await expect(studio.getByTestId('drawing-validation')).toContainText('3 个交叉等待确认');
  34 |   await expect(studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true })).toBeDisabled();
  35 |   await studio.getByRole('button', { name: '确认当前上下穿选择', exact: true }).click();
  36 |   // Actual labels display signs computed from the submitted screen-to-math coordinates.
  37 |   // Change any negative crossing by a real click; no geometry or choice state is injected.
  38 |   for (let index = 1; index <= 3; index++) {
  39 |     const crossing = studio.getByRole('button', { name: `绘图交叉 C${index}，已确认`, exact: true });
> 40 |     if (!(await crossing.locator('text').textContent())?.includes('+')) await crossing.click();
     |                                                                                        ^ Error: locator.click: Test timeout of 45000ms exceeded.
  41 |     await expect(crossing.locator('text')).toContainText('+');
  42 |   }
  43 |   await expect(studio.getByTestId('drawing-validation')).toContainText('图已通过检查');
  44 | }
  45 | 
```