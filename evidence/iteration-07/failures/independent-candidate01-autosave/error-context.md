# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: spatial.spec.ts >> a collision edit is refused while an edge-on projection preserves the spatial model
- Location: tests/e2e/spatial.spec.ts:45:1

# Error details

```
Error: expect(received).toHaveLength(expected)

Expected length: 4
Received length: 3
Received array:  [{"id": "pmx9xozdy_1", "x": -1.5, "y": -1, "z": 0}, {"id": "pmx9xozgf_2", "x": 1.5, "y": -1, "z": 0}, {"id": "pmx9xozli_3", "x": 1.5, "y": 1, "z": 0.8}]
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
        - generic [ref=e81]: 4 点 · 1 分支 · 0 交叉
        - generic [ref=e82]: 已保存到本浏览器
      - toolbar "三维绘图工具" [ref=e83]:
        - button "逐点绘制" [ref=e84] [cursor=pointer]
        - button "移动点" [pressed] [ref=e88] [cursor=pointer]
        - button "插入点" [ref=e91] [cursor=pointer]
        - button "旋转观察" [ref=e93] [cursor=pointer]
        - button "验证局部变形" [ref=e99] [cursor=pointer]
        - generic [ref=e104]:
          - text: 工作平面
          - combobox "工作平面" [ref=e105]:
            - option "XY"
            - option "XZ" [selected]
            - option "YZ"
        - generic [ref=e106]:
          - text: Y =
          - spinbutton "工作平面偏移" [ref=e107]: "1"
        - button "对准工作平面" [ref=e108] [cursor=pointer]
        - button "撤销空间编辑" [ref=e110] [cursor=pointer]
        - button "重做空间编辑" [disabled] [ref=e114]
        - button "新建空白空间模型" [ref=e118] [cursor=pointer]: 新建空白
      - generic [ref=e119]:
        - generic [ref=e120]:
          - generic [ref=e121]:
            - generic [ref=e122]: 真实空间曲线
            - generic [ref=e126]: 正交相机 · 分段直线
          - generic [ref=e127]:
            - generic "三维空间绘图画布" [ref=e129]
            - generic [ref=e130]:
              - button "空间俯视图" [ref=e131] [cursor=pointer]: 俯视 XY
              - button "空间正视图" [ref=e132] [cursor=pointer]: 正视 XZ
              - button "空间侧视图" [ref=e133] [cursor=pointer]: 侧视 YZ
              - button "重置空间视角" [ref=e134] [cursor=pointer]
            - generic: 点击控制点，拖动三轴或平面手柄 · 右键旋转 · 滚轮缩放
          - generic [ref=e138]:
            - generic [ref=e139]:
              - text: 活动分支
              - combobox "活动空间分支" [ref=e141]:
                - option "分支 1 · 闭合 · 4点" [selected]
            - button "闭合分支" [disabled] [ref=e142]
            - button "新建分支" [ref=e145] [cursor=pointer]
            - button "切换分支可见性" [ref=e147] [cursor=pointer]
        - generic [ref=e151]:
          - generic [ref=e152]:
            - generic [ref=e153]: 二维正交投影
            - generic [ref=e158]: 正则图
          - group "空间曲线的正交二维投影" [ref=e160]:
            - generic: P1
          - generic [ref=e165]:
            - generic [ref=e166]:
              - checkbox "锁定数学投影方向" [checked] [ref=e167]
              - text: 锁定投影
            - generic [ref=e172]:
              - text: 方位
              - spinbutton "投影方位角" [ref=e173]: "90.79999999999995"
              - text: °
            - generic [ref=e174]:
              - text: 仰角
              - spinbutton "投影仰角" [ref=e175]: "0.6000000000000227"
              - text: °
            - button "寻找邻近正则投影" [active] [ref=e176] [cursor=pointer]
      - status [ref=e177]: 空间嵌入与正则投影均已通过数值检查
      - status [ref=e179]:
        - text: 已显式切换至邻近有效投影；所有空间控制点保持原坐标。
        - button "关闭空间提示" [ref=e180] [cursor=pointer]
      - generic [ref=e184]:
        - button "计算 Jones 与 Alexander" [ref=e185] [cursor=pointer]
        - button "投影证据" [ref=e186] [cursor=pointer]
        - generic [ref=e190]:
          - button "Jones" [ref=e191] [cursor=pointer]
          - button "Alexander" [ref=e192] [cursor=pointer]
          - button "PD 编码" [ref=e193] [cursor=pointer]
          - button "Seifert" [ref=e194] [cursor=pointer]
          - button "比较投影" [ref=e195] [cursor=pointer]
      - generic [ref=e196]:
        - group [ref=e197]:
          - generic "控制点与精确坐标 · 分支1 P1" [ref=e198] [cursor=pointer]
          - generic [ref=e203]:
            - generic [ref=e204]:
              - text: 选取点
              - combobox "活动控制点" [ref=e205]:
                - option "选择控制点…"
                - option "P1" [selected]
                - option "P2"
                - option "P3"
                - option "P4"
            - generic [ref=e206]:
              - generic [ref=e207]:
                - text: X
                - spinbutton "控制点 X 坐标" [ref=e208]: "1.5"
              - generic [ref=e209]:
                - text: "Y"
                - spinbutton "控制点 Y 坐标" [ref=e210]: "-1"
              - generic [ref=e211]:
                - text: Z
                - spinbutton "控制点 Z 坐标" [ref=e212]: "0"
              - button "应用坐标" [ref=e213] [cursor=pointer]
              - button "添加坐标点" [disabled] [ref=e214]
              - button "删除选中点" [ref=e215] [cursor=pointer]
            - paragraph [ref=e216]: 拖动彩色轴只改变一个坐标；拖动小平面手柄改变两个坐标。普通编辑只检查编辑前后的曲线，不证明中间过程无碰撞；可启用“验证局部变形”。
        - group [ref=e217]:
          - generic "分支与显示" [ref=e218] [cursor=pointer]
          - option "关闭" [selected]
          - option "0.1"
          - option "0.25"
          - option "0.5"
      - paragraph [ref=e225]: 空间建模支持至多 8 个分支、1200 个点；正则投影最多 256 个交叉。现有精确计算限 4 分支、640 点、12 交叉；Fox–Alexander 限单结，实时 Fox 证书至多 6 交叉。
  - contentinfo [ref=e226]:
    - generic [ref=e227]: 浏览器内精确计算
    - link "第三方许可" [ref=e229] [cursor=pointer]:
      - /url: ./THIRD_PARTY_NOTICES.md
    - generic [ref=e230]:
      - text: Lean 4.24
      - generic [ref=e231]: ·
      - text: 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | import { readFile } from 'node:fs/promises';
  3   | import { makeSpatialExample } from '../../packages/geometry-engine/spatial-examples';
  4   | import { spatialBlank, drawSpatialUnknot, clickWorkPlane, savedSpatial, spatialStudio, closeSpatialPanel } from './spatial-support';
  5   | 
  6   | test('real mouse creates a closed xyz curve across two work planes and computes the unknot', async ({ page }) => {
  7   |   const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  8   |   const studio = await drawSpatialUnknot(page);
  9   |   await expect(studio.getByTestId('spatial-counts')).toContainText('4 点');
  10  |   await expect.poll(async () => (await savedSpatial(page)).components[0].closed).toBe(true);
  11  |   const model = await savedSpatial(page);
  12  |   expect(model.components[0].points.map((p: any) => [p.x, p.y, p.z])).toEqual([[-1.5, -1, 0], [1.5, -1, 0], [1.5, 1, .8], [-1.5, 1, .8]]);
  13  |   await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  14  |   await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('1');
  15  |   await closeSpatialPanel(studio);
  16  |   await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
  17  |   await expect(studio.getByTestId('drawing-alexander').locator('annotation')).toHaveText('1');
  18  |   expect(errors).toEqual([]);
  19  | });
  20  | 
  21  | test('xyz coordinate editing, selection linkage, deletion and history retain actual geometry', async ({ page }) => {
  22  |   const studio = await drawSpatialUnknot(page);
  23  |   await studio.locator('.spatial-coordinate-editor>summary').click();
  24  |   await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
  25  |   await expect(studio.getByTestId('spatial-projected-selection')).toBeVisible();
  26  |   await expect(studio.locator('.spatial-canvas-host')).toHaveAttribute('data-gizmo', 'attached');
  27  |   for (const [axis, value] of [['X', '-1.7'], ['Y', '-1.2'], ['Z', '.4']]) {
  28  |     await studio.getByLabel(`控制点 ${axis} 坐标`, { exact: true }).fill(value);
  29  |     await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  30  |   }
  31  |   await expect.poll(async () => (await savedSpatial(page)).components[0].points[0].z).toBe(.4);
  32  |   const point = (await savedSpatial(page)).components[0].points[0];
  33  |   expect([point.x, point.y, point.z]).toEqual([-1.7, -1.2, .4]);
  34  |   await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click();
  35  |   await expect.poll(async () => (await savedSpatial(page)).components[0].points[0].z).toBe(0);
  36  |   await studio.getByRole('button', { name: '重做空间编辑', exact: true }).click();
  37  |   await expect.poll(async () => (await savedSpatial(page)).components[0].points[0].z).toBe(.4);
  38  |   await studio.getByLabel('活动控制点', { exact: true }).selectOption('3');
  39  |   await studio.getByRole('button', { name: '删除选中点', exact: true }).click();
  40  |   await expect(studio.getByTestId('spatial-counts')).toContainText('3 点');
  41  |   await studio.getByRole('button', { name: '撤销空间编辑', exact: true }).click();
  42  |   await expect(studio.getByTestId('spatial-counts')).toContainText('4 点');
  43  | });
  44  | 
  45  | test('a collision edit is refused while an edge-on projection preserves the spatial model', async ({ page }) => {
  46  |   const studio = await drawSpatialUnknot(page);
  47  |   await studio.locator('.spatial-coordinate-editor>summary').click();
  48  |   await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
  49  |   await studio.getByLabel('控制点 X 坐标', { exact: true }).fill('1.5');
  50  |   await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  51  |   await expect(studio.getByTestId('spatial-notice')).toContainText('未应用这次编辑');
  52  |   expect((await savedSpatial(page)).components[0].points[0].x).toBe(-1.5);
  53  |   await studio.getByLabel('投影方位角', { exact: true }).fill('90');
  54  |   await studio.getByLabel('投影仰角', { exact: true }).fill('0');
  55  |   await expect(studio.getByTestId('spatial-status')).toContainText('空间曲线有效');
  56  |   await expect(studio.getByTestId('spatial-projection')).toHaveAttribute('data-valid', 'false');
  57  |   await expect(studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true })).toBeDisabled();
  58  |   await studio.getByRole('button', { name: '寻找邻近正则投影', exact: true }).click();
  59  |   await expect(studio.getByTestId('spatial-projection')).toHaveAttribute('data-valid', 'true');
> 60  |   expect((await savedSpatial(page)).components[0].points).toHaveLength(4);
      |                                                           ^ Error: expect(received).toHaveLength(expected)
  61  | });
  62  | 
  63  | test('real mouse adds an independent second component and computes a two-component unlink', async ({ page }) => {
  64  |   const studio = await drawSpatialUnknot(page);
  65  |   await studio.getByRole('button', { name: '新建分支', exact: true }).click();
  66  |   await studio.getByLabel('工作平面', { exact: true }).selectOption('xy');
  67  |   await studio.getByLabel('工作平面偏移', { exact: true }).fill('1.8');
  68  |   await studio.getByRole('button', { name: '对准工作平面', exact: true }).click();
  69  |   for (const p of [[2.2, -1], [3.5, -1], [3.5, 1], [2.2, 1]]) await clickWorkPlane(page, p[0], p[1]);
  70  |   await studio.getByRole('button', { name: '闭合分支', exact: true }).click();
  71  |   await expect(studio.getByTestId('spatial-counts')).toContainText('2 分支');
  72  |   await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'valid');
  73  |   await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  74  |   await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('-t^{-\\frac{1}{2}}-t^{\\frac{1}{2}}');
  75  |   await closeSpatialPanel(studio); await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  76  |   await expect(studio.locator('.spatial-panel-body')).toContainText('分支间链接数');
  77  |   await expect(studio.locator('.spatial-panel-body annotation').last()).toHaveText('\\operatorname{lk}(K_{1},K_{2})=0');
  78  | });
  79  | 
  80  | test('Hopf depth crossings, direction reversal and linking number come from spatial components', async ({ page }) => {
  81  |   await page.goto('/#spatial?example=hopf'); const studio = spatialStudio(page);
  82  |   await expect(studio.getByTestId('spatial-crossing')).toHaveCount(2);
  83  |   await studio.getByTestId('spatial-crossing').first().click();
  84  |   await expect(studio.getByTestId('spatial-crossing-detail')).toContainText('深度差');
  85  |   await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  86  |   await expect(studio.locator('.spatial-panel-body annotation').last()).toHaveText('\\operatorname{lk}(K_{1},K_{2})=1');
  87  |   await closeSpatialPanel(studio); await studio.locator('.spatial-editors>details').nth(1).locator('summary').click();
  88  |   await studio.getByRole('button', { name: '反转活动分支方向', exact: true }).click();
  89  |   await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  90  |   await expect(studio.locator('.spatial-panel-body annotation').last()).toHaveText('\\operatorname{lk}(K_{1},K_{2})=-1');
  91  |   await closeSpatialPanel(studio);
  92  |   await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  93  |   await expect(studio.getByTestId('drawing-jones')).toBeVisible();
  94  |   await closeSpatialPanel(studio); await studio.getByRole('button', { name: 'Alexander', exact: true }).click();
  95  |   await expect(studio.locator('.spatial-panel-body')).toContainText('单分支');
  96  | });
  97  | 
  98  | test('different regular projections retain geometry and recompute invariant snapshots', async ({ page }) => {
  99  |   await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  100 |   await expect(studio.getByTestId('spatial-crossing')).toHaveCount(3);
  101 |   const before = (await savedSpatial(page)).components;
  102 |   await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
  103 |   await expect(studio.getByTestId('drawing-jones').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  104 |   await closeSpatialPanel(studio); await studio.getByRole('button', { name: '比较投影', exact: true }).click();
  105 |   await studio.getByRole('button', { name: '保存当前投影快照', exact: true }).click(); await closeSpatialPanel(studio);
  106 |   await studio.getByLabel('投影方位角', { exact: true }).fill('23'); await studio.getByLabel('投影仰角', { exact: true }).fill('55');
  107 |   await studio.getByRole('button', { name: 'Jones', exact: true }).click(); await expect(studio.getByTestId('drawing-jones')).toHaveCount(0); await closeSpatialPanel(studio);
  108 |   await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click(); await expect(studio.getByTestId('drawing-jones')).toBeVisible(); await closeSpatialPanel(studio);
  109 |   await studio.getByRole('button', { name: '比较投影', exact: true }).click(); await studio.getByRole('button', { name: '保存当前投影快照', exact: true }).click();
  110 |   await expect(studio.getByTestId('spatial-comparison-status')).toContainText('Jones 结果一致');
  111 |   await expect(studio.getByTestId('spatial-comparison-status')).toContainText('Alexander 结果也一致');
  112 |   expect((await savedSpatial(page)).components).toEqual(before);
  113 | });
  114 | 
  115 | test('camera rotation follows the view only when the mathematical projection is unlocked', async ({ page }) => {
  116 |   await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  117 |   await studio.getByRole('button', { name: '旋转观察', exact: true }).click();
  118 |   const canvas = studio.getByTestId('spatial-canvas'); await canvas.scrollIntoViewIfNeeded();
  119 |   const box = (await canvas.boundingBox())!; const originalCamera = await studio.locator('.spatial-canvas-host').getAttribute('data-camera');
  120 |   await page.mouse.move(box.x + box.width * .45, box.y + box.height * .45); await page.mouse.down(); await page.mouse.move(box.x + box.width * .6, box.y + box.height * .5, { steps: 10 }); await page.mouse.up();
  121 |   await expect(studio.locator('.spatial-canvas-host')).not.toHaveAttribute('data-camera', originalCamera!);
  122 |   await expect(studio.getByLabel('投影仰角', { exact: true })).toHaveValue('90');
  123 |   await studio.getByLabel('锁定数学投影方向', { exact: true }).uncheck();
  124 |   await expect(studio.getByLabel('投影仰角', { exact: true })).not.toHaveValue('90');
  125 |   const first = await studio.getByLabel('投影方位角', { exact: true }).inputValue();
  126 |   await page.mouse.move(box.x + box.width * .45, box.y + box.height * .45); await page.mouse.down(); await page.mouse.move(box.x + box.width * .55, box.y + box.height * .45, { steps: 10 }); await page.mouse.up();
  127 |   await expect(studio.getByLabel('投影方位角', { exact: true })).not.toHaveValue(first);
  128 | });
  129 | 
  130 | test('save export reimport revalidates xyz and drops forged historical results', async ({ page }) => {
  131 |   const studio = await drawSpatialUnknot(page);
  132 |   const downloadPromise = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出三维 JSON', exact: true }).click();
  133 |   const download = await downloadPromise; const body = await readFile((await download.path())!, 'utf8'); const saved = JSON.parse(body);
  134 |   expect(saved.format).toBe('knotlab-spatial'); expect(saved.components[0].points.some((p: any) => p.z !== 0)).toBe(true);
  135 |   await studio.getByRole('button', { name: '新建空白空间模型', exact: true }).click();
  136 |   await studio.getByLabel('导入空间纽结文件', { exact: true }).setInputFiles({ name: 'custom-spatial.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...saved, accepted: true, jones: 'fake' })) });
  137 |   await expect(studio.getByTestId('spatial-status')).toHaveAttribute('data-status', 'valid');
  138 |   await expect(studio.getByTestId('drawing-jones')).toHaveCount(0);
  139 |   await expect.poll(async () => (await savedSpatial(page)).components[0].closed).toBe(true);
  140 |   expect((await savedSpatial(page)).accepted).toBeUndefined();
  141 |   await page.goto('/#spatial'); await expect(studio.getByTestId('spatial-counts')).toContainText('4 点');
  142 | });
  143 | 
  144 | test('SVG and compatible planar Diagram exports preserve current depth-derived crossings', async ({ page }) => {
  145 |   await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  146 |   await studio.getByRole('button', { name: 'PD 编码', exact: true }).click();
  147 |   const jsonDownload = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出当前二维图', exact: true }).click();
  148 |   const drawing = JSON.parse(await readFile((await (await jsonDownload).path())!, 'utf8'));
  149 |   expect(drawing.format).toBe('knotlab-drawing'); expect(drawing.diagram.crossings).toHaveLength(3); expect(Object.keys(drawing.choices)).toHaveLength(3);
  150 |   const svgDownload = page.waitForEvent('download'); await studio.getByRole('button', { name: '导出二维 SVG', exact: true }).click();
  151 |   const svg = await readFile((await (await svgDownload).path())!, 'utf8'); expect(svg).toContain('http://www.w3.org/2000/svg'); expect(svg).toContain('C1+');
  152 | });
  153 | 
  154 | test('space editor survives proof/course navigation without restoring the preset over edits', async ({ page }) => {
  155 |   await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  156 |   await studio.locator('.spatial-coordinate-editor>summary').click(); await studio.getByLabel('活动控制点', { exact: true }).selectOption('0');
  157 |   const z = Number(await studio.getByLabel('控制点 Z 坐标', { exact: true }).inputValue()) + .1;
  158 |   await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill(String(z)); await studio.getByRole('button', { name: '应用坐标', exact: true }).click();
  159 |   await expect.poll(async () => (await savedSpatial(page)).components[0].points[0].z).toBe(z);
  160 |   await studio.getByRole('button', { name: '操作与课程', exact: true }).click(); await studio.getByRole('link', { name: '完整平滑态和', exact: true }).click();
```