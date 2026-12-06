# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: spatial-evidence.spec.ts >> real mouse degenerate sweep and the near-boundary exact fixture are uncertain rather than false collisions
- Location: tests/e2e/spatial-evidence.spec.ts:82:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByRole('region', { name: '三维空间纽结建模实验室', exact: true }).locator('.spatial-canvas-host')
Expected: "XY"
Received: "XZ"
Timeout:  5000ms

Call log:
  - Expect "toHaveAttribute" getByRole('region', { name: '三维空间纽结建模实验室', exact: true }).locator('.spatial-canvas-host') with timeout 5000ms
  - waiting for getByRole('region', { name: '三维空间纽结建模实验室', exact: true }).locator('.spatial-canvas-host')
    14 × locator resolved to <div data-gizmo-axis="XZ" data-gizmo="attached" data-motion-witness="" class="spatial-canvas-host tool-edit" data-camera="8.32569,-17.85451,15.39154">…</div>
       - unexpected value "XZ"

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
      - button "文献图书馆" [ref=e30] [cursor=pointer]
    - generic [ref=e33]:
      - button "显示设置" [ref=e35] [cursor=pointer]
      - button "切换深色主题" [ref=e39] [cursor=pointer]
  - main [ref=e43]:
    - navigation "实验室工作区" [ref=e44]:
      - button "几何视图" [ref=e45] [cursor=pointer]
      - button "三维建模" [ref=e46] [cursor=pointer]
      - button "绘制纽结" [ref=e50] [cursor=pointer]
      - button "多项式" [ref=e52] [cursor=pointer]
      - button "手术实验" [ref=e55] [cursor=pointer]
    - region "三维空间纽结建模实验室" [ref=e58]:
      - generic [ref=e59]:
        - generic [ref=e60]:
          - text: SPATIAL STUDIO / 三维数学建模
          - heading "在空间中，画出你的纽结" [level=1] [ref=e61]
          - paragraph [ref=e62]: 选择平面与深度，逐点延伸。每个交叉都由真实空间位置决定。
        - generic [ref=e63]:
          - button "保存空间纽结" [ref=e64] [cursor=pointer]: 保存
          - button "导出三维 JSON" [ref=e69] [cursor=pointer]: 导出
          - button "导入三维 JSON" [ref=e73] [cursor=pointer]: 导入
          - button "操作与课程" [ref=e77] [cursor=pointer]
      - generic [ref=e78]:
        - generic [ref=e79]:
          - text: 从一个例子开始
          - combobox "空间纽结案例" [ref=e80]:
            - option "或在空白画布绘制…" [selected]
            - option "平凡纽结"
            - option "正三叶结"
            - option "镜像三叶结"
            - option "八字结"
            - option "T(2,5)"
            - option "Hopf 链环"
            - option "无链接双环"
            - option "三叶结与分离圆环"
        - generic [ref=e81]: 5 点 · 1 分支 · 0 交叉
        - generic [ref=e82]: 已保存到本浏览器
      - toolbar "三维绘图工具" [ref=e83]:
        - button "逐点绘制" [ref=e84] [cursor=pointer]
        - button "移动点" [ref=e88] [cursor=pointer]
        - button "插入点" [ref=e91] [cursor=pointer]
        - button "旋转观察" [ref=e93] [cursor=pointer]
        - button "验证局部变形" [pressed] [ref=e99] [cursor=pointer]
        - generic [ref=e104]:
          - text: 工作平面
          - combobox "工作平面" [ref=e105]:
            - option "XY" [selected]
            - option "XZ"
            - option "YZ"
        - generic [ref=e106]:
          - text: Z =
          - spinbutton "工作平面偏移" [ref=e107]: "0"
        - button "对准工作平面" [ref=e108] [cursor=pointer]
        - button "撤销空间编辑" [ref=e110] [cursor=pointer]
        - button "重做空间编辑" [disabled] [ref=e114]
        - button "新建空白空间模型" [ref=e118] [cursor=pointer]: 新建空白
      - generic [ref=e119]:
        - generic [ref=e123]: 单点直线运动：拖动后检查，通过后确认应用。
        - combobox "局部变形实验" [ref=e124]:
          - option "三组可复现实验…"
          - option "安全的小幅移动"
          - option "终点合法，中途穿越"
          - option "近退化，未能认证" [selected]
        - button "查看运动见证" [ref=e125] [cursor=pointer]
        - button "检查示例目标" [ref=e126] [cursor=pointer]
      - generic [ref=e127]:
        - generic [ref=e128]:
          - generic [ref=e129]:
            - generic [ref=e130]: 真实空间曲线
            - generic [ref=e134]: 正交相机 · 分段直线
          - generic [ref=e135]:
            - generic "三维空间绘图画布" [active] [ref=e137]
            - generic [ref=e138]:
              - button "空间俯视图" [ref=e139] [cursor=pointer]: 俯视 XY
              - button "空间正视图" [ref=e140] [cursor=pointer]: 正视 XZ
              - button "空间侧视图" [ref=e141] [cursor=pointer]: 侧视 YZ
              - button "重置空间视角" [ref=e142] [cursor=pointer]
            - generic: 点击控制点，拖动三轴或平面手柄 · 右键旋转 · 滚轮缩放
          - generic [ref=e146]:
            - generic [ref=e147]:
              - text: 活动分支
              - combobox "活动空间分支" [ref=e149]:
                - option "分支 1 · 闭合 · 5点" [selected]
            - button "闭合分支" [disabled] [ref=e150]
            - button "新建分支" [ref=e153] [cursor=pointer]
            - button "切换分支可见性" [ref=e155] [cursor=pointer]
        - generic [ref=e159]:
          - generic [ref=e160]:
            - generic [ref=e161]: 二维正交投影
            - generic [ref=e166]: 正则图
          - group "空间曲线的正交二维投影" [ref=e168]:
            - generic: P2
          - generic [ref=e173]:
            - generic [ref=e174]:
              - checkbox "锁定数学投影方向" [checked] [ref=e175]
              - text: 锁定投影
            - generic [ref=e180]:
              - text: 方位
              - spinbutton "投影方位角" [ref=e181]: "25"
              - text: °
            - generic [ref=e182]:
              - text: 仰角
              - spinbutton "投影仰角" [ref=e183]: "68"
              - text: °
            - button "寻找邻近正则投影" [ref=e184] [cursor=pointer]
      - status [ref=e185]: 空间嵌入与正则投影均已通过数值检查
      - status [ref=e187]:
        - text: 左扫掠三角几乎共线；严格有理角度阈值未通过，并非发现碰撞。 目标坐标：(0.5, 2.5, 1e-12)。可拖动手柄，或在坐标栏输入目标。
        - button "关闭空间提示" [ref=e188] [cursor=pointer]
      - generic [ref=e192]:
        - button "计算 Jones 与 Alexander" [ref=e193] [cursor=pointer]
        - button "投影证据" [ref=e194] [cursor=pointer]
        - generic [ref=e198]:
          - button "Jones" [ref=e199] [cursor=pointer]
          - button "Alexander" [ref=e200] [cursor=pointer]
          - button "PD 编码" [ref=e201] [cursor=pointer]
          - button "Seifert" [ref=e202] [cursor=pointer]
          - button "比较投影" [ref=e203] [cursor=pointer]
      - generic [ref=e204]:
        - group [ref=e205]:
          - generic "控制点与精确坐标 · 分支1 P2" [ref=e206] [cursor=pointer]
          - generic [ref=e211]:
            - generic [ref=e212]:
              - text: 选取点
              - combobox "活动控制点" [ref=e213]:
                - option "选择控制点…"
                - option "P1"
                - option "P2" [selected]
                - option "P3"
                - option "P4"
                - option "P5"
            - generic [ref=e214]:
              - generic [ref=e215]:
                - text: X
                - spinbutton "控制点 X 坐标" [ref=e216]: "0"
              - generic [ref=e217]:
                - text: "Y"
                - spinbutton "控制点 Y 坐标" [ref=e218]: "2"
              - generic [ref=e219]:
                - text: Z
                - spinbutton "控制点 Z 坐标" [ref=e220]: "0"
              - button "应用坐标" [ref=e221] [cursor=pointer]
              - button "添加坐标点" [disabled] [ref=e222]
              - button "删除选中点" [ref=e223] [cursor=pointer]
            - paragraph [ref=e224]: 拖动彩色轴只改变一个坐标；拖动小平面手柄改变两个坐标。验证模式会检查起点到目标的整个直线运动，再由你确认应用。增删点和分支变换请切回普通编辑。
        - group [ref=e225]:
          - generic "分支与显示" [ref=e226] [cursor=pointer]
          - option "关闭" [selected]
          - option "0.1"
          - option "0.25"
          - option "0.5"
      - paragraph [ref=e233]: 空间建模支持至多 8 个分支、1200 个点；正则投影最多 256 个交叉。现有精确计算限 4 分支、640 点、12 交叉；Fox–Alexander 限单结，实时 Fox 证书至多 6 交叉。
  - contentinfo [ref=e234]:
    - generic [ref=e235]: 浏览器内精确计算
    - link "第三方许可" [ref=e237] [cursor=pointer]:
      - /url: /THIRD_PARTY_NOTICES.md
    - generic [ref=e238]:
      - text: Lean 4.24
      - generic [ref=e239]: ·
      - text: 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | import fs from 'node:fs/promises';
  3   | import { closeSpatialPanel, savedSpatial, spatialStudio } from './spatial-support';
  4   | 
  5   | async function fixture(page: Page, id: 'safe' | 'blocked' | 'uncertain') {
  6   |   await page.goto('/#spatial'); const studio = spatialStudio(page);
  7   |   await studio.getByRole('button', { name: '验证局部变形', exact: true }).click();
  8   |   await studio.getByLabel('局部变形实验', { exact: true }).selectOption(id);
  9   |   await expect.poll(async () => (await savedSpatial(page)).components[0].points.length).toBe(5);
  10  |   return studio;
  11  | }
  12  | 
  13  | /** Real point selection and TransformControls mouse gestures; only world-to-screen arithmetic is read. */
  14  | async function dragPoint(page: Page, axes: 'z' | 'xy', distance: number) {
  15  |   const studio = spatialStudio(page), canvas = studio.getByTestId('spatial-canvas');
  16  |   await canvas.scrollIntoViewIfNeeded(); await canvas.focus(); await page.keyboard.press('Escape');
  17  |   const model = await savedSpatial(page), point = model.components[0].points[1];
  18  |   const box = (await canvas.boundingBox())!;
  19  |   const a = model.view.azimuth * Math.PI / 180, e = model.view.elevation * Math.PI / 180;
  20  |   const u = [Math.cos(a), Math.sin(a), 0], v = [-Math.sin(a) * Math.sin(e), Math.cos(a) * Math.sin(e), Math.cos(e)];
  21  |   const unit = box.height / 8.4 * model.view.zoom;
  22  |   const project = (p: { x: number; y: number; z: number }) => {
  23  |     const d = [p.x - model.view.target[0], p.y - model.view.target[1], p.z - model.view.target[2]];
  24  |     return { x: box.x + box.width / 2 + d.reduce((s, x, i) => s + x * u[i], 0) * unit,
  25  |       y: box.y + box.height / 2 - d.reduce((s, x, i) => s + x * v[i], 0) * unit };
  26  |   };
  27  |   const picked = project(point); await page.mouse.click(picked.x, picked.y);
  28  |   await expect(studio.getByLabel('活动控制点', { exact: true })).toHaveValue('1');
  29  |   const start = { ...point }, end = { ...point };
  30  |   for (const axis of axes as Iterable<'x' | 'y' | 'z'>) { start[axis] += axes.length === 2 ? .26775 : .85; end[axis] = start[axis] + distance; }
  31  |   const from = project(start), to = project(end);
  32  |   await page.mouse.move(from.x, from.y);
> 33  |   await expect(studio.locator('.spatial-canvas-host')).toHaveAttribute('data-gizmo-axis', axes.toUpperCase());
      |                                                        ^ Error: expect(locator).toHaveAttribute(expected) failed
  34  |   await page.mouse.down(); await page.mouse.move(to.x, to.y, { steps: 16 }); await page.mouse.up();
  35  |   return model;
  36  | }
  37  | 
  38  | async function screenshot(page: Page, name: string) {
  39  |   await fs.mkdir('evidence/iteration-07/screenshots', { recursive: true });
  40  |   await page.screenshot({ path: `evidence/iteration-07/screenshots/${name}.png`, fullPage: true });
  41  | }
  42  | 
  43  | test('real mouse certified motion requires confirmation and keeps its witness through camera changes, undo and redo', async ({ page }) => {
  44  |   const studio = await fixture(page, 'safe'), before = await dragPoint(page, 'z', 1);
  45  |   const decision = studio.getByTestId('motion-decision'); await expect(decision).toHaveAttribute('data-status', 'certified');
  46  |   expect((await savedSpatial(page)).components).toEqual(before.components);
  47  |   await screenshot(page, 'motion-safe-before-confirmation');
  48  |   await studio.getByRole('button', { name: '确认应用已认证的移动', exact: true }).click();
  49  |   await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(1);
  50  |   await expect(studio.getByTestId('motion-applied')).toBeVisible(); await closeSpatialPanel(studio);
  51  |   await studio.getByRole('button', { name: '空间正视图', exact: true }).click();
  52  |   await studio.getByLabel('投影方位角', { exact: true }).fill('40');
  53  |   await studio.getByRole('button', { name: '查看运动见证', exact: true }).click();
  54  |   await expect(decision).toHaveAttribute('data-current', 'true'); await expect(studio.getByTestId('motion-applied')).toBeVisible();
  55  |   await closeSpatialPanel(studio); await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click();
  56  |   await expect.poll(async () => (await savedSpatial(page)).components).toEqual(before.components);
  57  |   await studio.getByRole('button', { name: '查看运动见证', exact: true }).click();
  58  |   await expect(studio.getByRole('button', { name: '确认应用已认证的移动', exact: true })).toBeEnabled();
  59  |   await closeSpatialPanel(studio); await studio.getByRole('button', { name: '重做空间编辑', exact: true }).click();
  60  |   await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(1);
  61  |   await studio.getByRole('button', { name: '查看运动见证', exact: true }).click(); await expect(studio.getByTestId('motion-applied')).toBeVisible();
  62  | });
  63  | 
  64  | test('real mouse crossing has valid endpoints but exact t=1/2 collision and cannot replace the model', async ({ page }) => {
  65  |   const studio = await fixture(page, 'blocked'), before = await dragPoint(page, 'z', 2);
  66  |   await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'blocked');
  67  |   await expect(studio.getByTestId('motion-collision')).toContainText('t = 1/2');
  68  |   await expect(studio.locator('.spatial-canvas-host')).toHaveAttribute('data-motion-witness', 'blocked');
  69  |   await expect(studio.getByRole('button', { name: '确认应用已认证的移动', exact: true })).toHaveCount(0);
  70  |   expect((await savedSpatial(page)).components).toEqual(before.components);
  71  |   await screenshot(page, 'motion-intermediate-collision');
  72  |   // The user may explicitly return to ordinary endpoint-only editing; its scope stays separate.
  73  |   await closeSpatialPanel(studio); await studio.getByRole('button', { name: '移动点', exact: true }).click();
  74  |   await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill('1');
  75  |   await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  76  |   await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(1);
  77  |   await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'valid');
  78  |   await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click();
  79  |   await expect.poll(async () => (await savedSpatial(page)).components).toEqual(before.components);
  80  | });
  81  | 
  82  | test('real mouse degenerate sweep and the near-boundary exact fixture are uncertain rather than false collisions', async ({ page }) => {
  83  |   const studio = await fixture(page, 'uncertain'), before = await dragPoint(page, 'xy', .5);
  84  |   await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'uncertain');
  85  |   await expect(studio.getByTestId('motion-evidence-panel')).toContainText('不等于已经证明');
  86  |   expect((await savedSpatial(page)).components).toEqual(before.components);
  87  |   await closeSpatialPanel(studio); await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  88  |   await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'uncertain');
  89  |   await expect(studio.getByTestId('motion-decision')).toContainText('接近退化');
  90  |   await screenshot(page, 'motion-near-degenerate');
  91  | });
  92  | 
  93  | test('exported motion record is recomputed on import; forged accepted status is rejected', async ({ page }) => {
  94  |   const studio = await fixture(page, 'blocked'); await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  95  |   await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'blocked');
  96  |   const waiting = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出运动见证', exact: true }).click();
  97  |   const download = await waiting, body = JSON.parse(await fs.readFile((await download.path())!, 'utf8'));
  98  |   await studio.getByLabel('导入运动见证文件', { exact: true }).setInputFiles({ name: 'real-motion.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(body)) });
  99  |   await expect(studio.getByTestId('motion-recheck-status')).toContainText('一致');
  100 |   expect(body.collision.timeExact).toBe('1/2'); body.status = 'certified'; delete body.collision;
  101 |   await studio.getByLabel('导入运动见证文件', { exact: true }).setInputFiles({ name: 'forged-motion.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(body)) });
  102 |   await expect(studio.getByTestId('motion-recheck-status')).toContainText('被拒绝');
  103 |   await expect(studio.getByTestId('motion-decision')).toHaveCount(0);
  104 | });
  105 | 
  106 | test('projection evidence re-enumerates all 630 trefoil edge pairs and rejects an omitted crossing', async ({ page }) => {
  107 |   await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  108 |   await studio.getByRole('button', { name: '投影证据', exact: true }).click();
  109 |   await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  110 |   await expect(studio.getByTestId('projection-evidence-decision')).toHaveAttribute('data-status', 'verified');
  111 |   await expect(studio.getByTestId('projection-evidence-decision')).toContainText('630');
  112 |   await studio.locator('.evidence-crossing-list summary').first().click();
  113 |   await screenshot(page, 'projection-complete-evidence');
  114 |   const waiting = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出投影证据', exact: true }).click();
  115 |   const download = await waiting, body = JSON.parse(await fs.readFile((await download.path())!, 'utf8'));
  116 |   expect(body.crossings.length).toBe(3); expect(body.enumeration).toEqual({ totalPairs: 630, adjacentPairs: 36, disjointPairs: 591, crossingPairs: 3 });
  117 |   await studio.getByLabel('导入投影证据文件', { exact: true }).setInputFiles({ name: 'real-projection.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(body)) });
  118 |   await expect(studio.getByTestId('projection-recheck-status')).toContainText('一致');
  119 |   body.crossings.pop(); body.enumeration.crossingPairs--;
  120 |   await studio.getByLabel('导入投影证据文件', { exact: true }).setInputFiles({ name: 'omitted-projection.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(body)) });
  121 |   await expect(studio.getByTestId('projection-recheck-status')).toContainText('被拒绝');
  122 |   await expect(studio.getByTestId('projection-evidence-decision')).toHaveCount(0);
  123 | });
  124 | 
  125 | test('changing a mathematical projection withdraws current evidence while observation alone preserves it', async ({ page }) => {
  126 |   await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  127 |   await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  128 |   const decision = studio.getByTestId('projection-evidence-decision'); await expect(decision).toHaveAttribute('data-current', 'true');
  129 |   await closeSpatialPanel(studio); await studio.getByRole('button', { name: '空间侧视图', exact: true }).click();
  130 |   await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await expect(decision).toHaveAttribute('data-current', 'true');
  131 |   await closeSpatialPanel(studio); await studio.getByLabel('投影方位角', { exact: true }).fill('18');
  132 |   await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await expect(decision).toHaveAttribute('data-current', 'false');
  133 | });
```