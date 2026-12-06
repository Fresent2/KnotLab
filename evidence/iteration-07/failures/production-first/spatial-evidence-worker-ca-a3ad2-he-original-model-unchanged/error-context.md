# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: spatial-evidence-worker.spec.ts >> cancellation, timeout and delayed actual replies leave the original model unchanged
- Location: tests/e2e/spatial-evidence-worker.spec.ts:67:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  -  2
+ Received  + 33

  Array [
    Object {
-     "closed": false,
+     "closed": true,
      "color": "#2563eb",
      "id": "c0",
      "orientation": 1,
-     "points": Array [],
+     "points": Array [
+       Object {
+         "id": "p0_0",
+         "x": -2,
+         "y": 0,
+         "z": 0,
+       },
+       Object {
+         "id": "p0_1",
+         "x": 0,
+         "y": 2,
+         "z": 0,
+       },
+       Object {
+         "id": "p0_2",
+         "x": 2,
+         "y": 0,
+         "z": 0,
+       },
+       Object {
+         "id": "p0_3",
+         "x": 2,
+         "y": -2,
+         "z": 0,
+       },
+       Object {
+         "id": "p0_4",
+         "x": -2,
+         "y": -2,
+         "z": 0,
+       },
+     ],
      "visible": true,
    },
  ]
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
          - option "安全的小幅移动" [selected]
          - option "终点合法，中途穿越"
          - option "近退化，未能认证"
        - button "查看运动见证" [ref=e125] [cursor=pointer]
        - button "检查示例目标" [ref=e126] [cursor=pointer]
      - generic [ref=e127]:
        - generic [ref=e128]:
          - generic [ref=e129]:
            - generic [ref=e130]: 真实空间曲线
            - generic [ref=e134]: 正交相机 · 分段直线
          - generic [ref=e135]:
            - generic "三维空间绘图画布" [ref=e137]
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
            - button "新建分支" [disabled] [ref=e153]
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
        - text: 顶点沿 z 轴抬高；完整扫掠只与允许的邻接固定端点相接。 目标坐标：(0, 2, 1)。可拖动手柄，或在坐标栏输入目标。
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
              - button "删除选中点" [disabled] [ref=e223]
            - paragraph [ref=e224]: 拖动彩色轴只改变一个坐标；拖动小平面手柄改变两个坐标。验证模式会检查起点到目标的整个直线运动，再由你确认应用。增删点和分支变换请切回普通编辑。
        - group [ref=e225]:
          - generic "分支与显示" [ref=e226] [cursor=pointer]
          - option "关闭" [selected]
          - option "0.1"
          - option "0.25"
          - option "0.5"
      - paragraph [ref=e233]: 空间建模支持至多 8 个分支、1200 个点；正则投影最多 256 个交叉。现有精确计算限 4 分支、640 点、12 交叉；Fox–Alexander 限单结，实时 Fox 证书至多 6 交叉。
      - complementary "单点运动 · 全程几何见证" [ref=e234]:
        - generic [ref=e235]:
          - generic [ref=e236]:
            - text: MATHEMATICAL NOTEBOOK
            - heading "单点运动 · 全程几何见证" [level=2] [ref=e237]
          - button "关闭空间数学面板" [ref=e238] [cursor=pointer]
        - article [ref=e243]:
          - paragraph [ref=e244]: 选择一个控制点，再拖动三轴手柄或输入目标坐标。检查的是起点到目标的整条直线运动；松手不会直接修改原模型，通过后再确认应用。
          - paragraph [ref=e245]: 此模式限闭合分段线性曲线中的单个顶点，其余点固定。原始数值坐标作为精确有理数参与检查；当前预算为 160 点、4 分支。它不是任意拖动轨迹或 Lean 空间拓扑证书。
          - alert [ref=e246]: 证据检查达到 30 秒时限，已停止。原模型未改变；可减少控制点后重试。
          - generic [ref=e247]:
            - button "导出运动见证" [disabled] [ref=e248]
            - button "重新核对运动见证" [disabled] [ref=e252]
            - button "导入并复核运动见证" [ref=e256] [cursor=pointer]
          - link "为什么终点有效仍不够？阅读运动与局部变换" [ref=e260] [cursor=pointer]:
            - /url: "#course/local-moves"
  - contentinfo [ref=e261]:
    - generic [ref=e262]: 浏览器内精确计算
    - link "第三方许可" [ref=e264] [cursor=pointer]:
      - /url: ./THIRD_PARTY_NOTICES.md
    - generic [ref=e265]:
      - text: Lean 4.24
      - generic [ref=e266]: ·
      - text: 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | import type { SpatialEvidenceReply } from '../../apps/web/src/spatial-evidence.worker';
  3   | import { closeSpatialPanel, savedSpatial, spatialStudio } from './spatial-support';
  4   | import fs from 'node:fs/promises';
  5   | 
  6   | interface Observation { created: number; terminated: number; receipts: { key: string; requestId: number; kind: string; status?: string }[] }
  7   | interface Harness { observation: Observation; flush: (index: number) => void }
  8   | /** Only holds actual Worker replies. It never fabricates a geometric decision. */
  9   | async function holdEvidenceReplies(page: Page) {
  10  |   await page.addInitScript(() => {
  11  |     const observation: Observation = { created: 0, terminated: 0, receipts: [] }, queued: (() => void)[] = [];
  12  |     (window as unknown as { __evidenceWorker: Harness }).__evidenceWorker = { observation, flush: index => {
  13  |       if (!queued[index]) throw new Error('Missing real evidence reply'); queued[index]();
  14  |     } };
  15  |     const NativeWorker = window.Worker;
  16  |     window.Worker = class extends NativeWorker {
  17  |       private observed: boolean;
  18  |       constructor(url: string | URL, options?: WorkerOptions) {
  19  |         super(url, options); this.observed = String(url).includes('spatial-evidence.worker');
  20  |         if (!this.observed) return; observation.created++;
  21  |         let callback: ((this: Worker, event: MessageEvent) => unknown) | null = null;
  22  |         Object.defineProperty(this, 'onmessage', { configurable: true, get: () => callback, set: next => { callback = next; } });
  23  |         this.addEventListener('message', (event: MessageEvent<SpatialEvidenceReply>) => {
  24  |           const data = event.data, output = 'output' in data ? data.output : undefined;
  25  |           observation.receipts.push({ key: data.bindingKey, requestId: data.requestId, kind: output?.kind ?? 'error', status: output?.value.status });
  26  |           const captured = callback; queued.push(() => captured?.call(this, event));
  27  |         });
  28  |       }
  29  |       terminate() { if (this.observed) observation.terminated++; super.terminate(); }
  30  |     };
  31  |   });
  32  | }
  33  | const observation = (page: Page) => page.evaluate(() => (window as unknown as { __evidenceWorker: Harness }).__evidenceWorker.observation);
  34  | const flush = (page: Page, index: number) => page.evaluate(index => (window as unknown as { __evidenceWorker: Harness }).__evidenceWorker.flush(index), index);
  35  | const waitReceipts = (page: Page, count: number) => expect.poll(async () => (await observation(page)).receipts.length).toBe(count);
  36  | async function start(page: Page) {
  37  |   await page.goto('/#spatial'); const studio = spatialStudio(page);
  38  |   await studio.getByRole('button', { name: '验证局部变形', exact: true }).click();
  39  |   await studio.getByLabel('局部变形实验', { exact: true }).selectOption('safe');
  40  |   await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  41  |   await waitReceipts(page, 1); return studio;
  42  | }
  43  | 
  44  | test('a newer target on the same geometry cannot receive the old target’s actual certification', async ({ page }) => {
  45  |   await holdEvidenceReplies(page); const studio = await start(page); await closeSpatialPanel(studio);
  46  |   await studio.getByLabel('控制点 Z 坐标', { exact: true }).fill('.4');
  47  |   await studio.getByRole('button', { name: '应用坐标', exact: true }).click(); await waitReceipts(page, 2);
  48  |   const receipt = (await observation(page)).receipts;
  49  |   expect(receipt[0].key).toBe(receipt[1].key); expect(receipt[0].requestId).not.toBe(receipt[1].requestId);
  50  |   expect(receipt.every(item => item.status === 'certified')).toBe(true);
  51  |   await flush(page, 0); await expect(studio.getByTestId('motion-decision')).toHaveCount(0);
  52  |   await flush(page, 1); await expect(studio.getByTestId('motion-decision')).toContainText('(0, 2, 0.4)');
  53  |   await studio.getByRole('button', { name: '确认应用已认证的移动', exact: true }).click();
  54  |   await expect.poll(async () => (await savedSpatial(page)).components[0].points[1].z).toBe(.4);
  55  | });
  56  | 
  57  | test('switching fixtures with identical xyz cancels the previous intent and rejects its delayed result', async ({ page }) => {
  58  |   await holdEvidenceReplies(page); const studio = await start(page); await closeSpatialPanel(studio);
  59  |   await studio.getByLabel('局部变形实验', { exact: true }).selectOption('uncertain');
  60  |   await flush(page, 0); await studio.getByRole('button', { name: '查看运动见证', exact: true }).click();
  61  |   await expect(studio.getByTestId('motion-decision')).toHaveCount(0);
  62  |   await closeSpatialPanel(studio); await studio.getByRole('button', { name: '检查示例目标', exact: true }).click(); await waitReceipts(page, 2);
  63  |   await flush(page, 1); await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'uncertain');
  64  |   const receipt = (await observation(page)).receipts; expect(receipt[0].key).toBe(receipt[1].key);
  65  | });
  66  | 
  67  | test('cancellation, timeout and delayed actual replies leave the original model unchanged', async ({ page }) => {
  68  |   await holdEvidenceReplies(page); await page.clock.install(); const studio = await start(page);
  69  |   const before = (await savedSpatial(page)).components;
  70  |   await studio.getByRole('button', { name: '取消证据检查', exact: true }).click(); await flush(page, 0);
  71  |   await expect(studio.getByTestId('motion-decision')).toHaveCount(0); await expect(studio).toContainText('检查已取消');
  72  |   await closeSpatialPanel(studio); await studio.getByRole('button', { name: '检查示例目标', exact: true }).click(); await waitReceipts(page, 2);
  73  |   await page.clock.fastForward(30_100); await expect(studio.getByRole('alert')).toContainText('30 秒时限'); await flush(page, 1);
> 74  |   await expect(studio.getByTestId('motion-decision')).toHaveCount(0); expect((await savedSpatial(page)).components).toEqual(before);
      |                                                                                                                     ^ Error: expect(received).toEqual(expected) // deep equality
  75  |   expect((await observation(page)).terminated).toBeGreaterThanOrEqual(2);
  76  | });
  77  | 
  78  | test('a changed projection rejects a delayed complete scan and accepts only its own new result', async ({ page }) => {
  79  |   await holdEvidenceReplies(page); await page.goto('/#spatial?example=trefoil'); const studio = spatialStudio(page);
  80  |   await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click(); await waitReceipts(page, 1);
  81  |   await closeSpatialPanel(studio); await studio.getByLabel('投影方位角', { exact: true }).fill('18');
  82  |   await studio.getByRole('button', { name: '投影证据', exact: true }).click(); await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click(); await waitReceipts(page, 2);
  83  |   await flush(page, 0); await expect(studio.getByTestId('projection-evidence-decision')).toHaveCount(0);
  84  |   await flush(page, 1); await expect(studio.getByTestId('projection-evidence-decision')).toHaveAttribute('data-current', 'true');
  85  |   const receipt = (await observation(page)).receipts; expect(receipt[0].key).not.toBe(receipt[1].key); expect(receipt.every(item => item.status === 'verified')).toBe(true);
  86  | });
  87  | 
  88  | test('startup failure reports the unavailable checker without displaying a certificate', async ({ page }) => {
  89  |   await page.addInitScript(() => { const NativeWorker = window.Worker; window.Worker = class extends NativeWorker {
  90  |     constructor(url: string | URL, options?: WorkerOptions) {
  91  |       if (String(url).includes('spatial-evidence.worker')) throw new Error('Deliberate startup failure for lifecycle test'); super(url, options);
  92  |     }
  93  |   }; });
  94  |   await page.goto('/#spatial'); const studio = spatialStudio(page);
  95  |   await studio.getByRole('button', { name: '验证局部变形', exact: true }).click(); await studio.getByLabel('局部变形实验', { exact: true }).selectOption('safe');
  96  |   await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  97  |   await expect(studio.getByRole('alert')).toHaveText('无法启动证据检查线程。'); await expect(studio.getByTestId('motion-decision')).toHaveCount(0);
  98  | });
  99  | 
  100 | test('a delayed real File.text read cannot restart an obsolete import after a same-geometry fixture change', async ({ page }) => {
  101 |   await page.addInitScript(() => {
  102 |     const state = { ready: false, workers: 0, release: () => {} };
  103 |     (window as unknown as { __heldEvidenceFile: typeof state }).__heldEvidenceFile = state;
  104 |     const nativeText = File.prototype.text;
  105 |     File.prototype.text = async function () {
  106 |       const actual = await nativeText.call(this);
  107 |       if (this.name !== 'held-motion.json') return actual;
  108 |       return new Promise<string>(resolve => { state.ready = true; state.release = () => resolve(actual); });
  109 |     };
  110 |     const NativeWorker = window.Worker;
  111 |     window.Worker = class extends NativeWorker {
  112 |       constructor(url: string | URL, options?: WorkerOptions) { super(url, options); if (String(url).includes('spatial-evidence.worker')) state.workers++; }
  113 |     };
  114 |   });
  115 |   await page.goto('/#spatial'); const studio = spatialStudio(page);
  116 |   await studio.getByRole('button', { name: '验证局部变形', exact: true }).click(); await studio.getByLabel('局部变形实验', { exact: true }).selectOption('safe');
  117 |   const body = await fs.readFile('data/spatial/iteration-07/motion-safe.json');
  118 |   await studio.getByLabel('导入运动见证文件', { exact: true }).setInputFiles({ name: 'held-motion.json', mimeType: 'application/json', buffer: body });
  119 |   await expect.poll(() => page.evaluate(() => (window as unknown as { __heldEvidenceFile: { ready: boolean } }).__heldEvidenceFile.ready)).toBe(true);
  120 |   await closeSpatialPanel(studio); await studio.getByLabel('局部变形实验', { exact: true }).selectOption('uncertain');
  121 |   await page.evaluate(async () => {
  122 |     (window as unknown as { __heldEvidenceFile: { release: () => void } }).__heldEvidenceFile.release();
  123 |     await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  124 |   });
  125 |   expect(await page.evaluate(() => (window as unknown as { __heldEvidenceFile: { workers: number } }).__heldEvidenceFile.workers)).toBe(0);
  126 |   await studio.getByRole('button', { name: '查看运动见证', exact: true }).click(); await expect(studio.getByTestId('motion-decision')).toHaveCount(0);
  127 |   await closeSpatialPanel(studio); await studio.getByRole('button', { name: '检查示例目标', exact: true }).click();
  128 |   await expect(studio.getByTestId('motion-decision')).toHaveAttribute('data-status', 'uncertain');
  129 | });
  130 | 
```