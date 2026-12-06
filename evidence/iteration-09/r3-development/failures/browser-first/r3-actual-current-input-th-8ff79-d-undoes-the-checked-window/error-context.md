# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: r3.spec.ts >> actual current-input three-strand RIII >> mouse path accepts, rejects an altered coefficient, applies and undoes the checked window
- Location: tests/e2e/r3.spec.ts:53:3

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: '载入三股 RIII 示例', exact: true })
    - locator resolved to <button>载入三股 RIII 示例</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
  - element was detached from the DOM, retrying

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
  - generic [ref=e57]:
    - complementary "纽结库与实验" [ref=e58]:
      - generic [ref=e59]:
        - heading "纽结库" [level=2] [ref=e64]
        - button "折叠纽结库" [ref=e65] [cursor=pointer]
      - generic [ref=e69]:
        - search "搜索纽结库" [ref=e70]:
          - searchbox "搜索纽结库" [ref=e74]
        - group [ref=e75]:
          - generic "筛选纽结库" [ref=e76] [cursor=pointer]
          - option "全部" [selected]
          - option "0"
          - option "2"
          - option "3"
          - option "4"
          - option "5"
          - option "全部" [selected]
          - option "1"
          - option "2"
        - navigation "标准纽结" [ref=e77]:
          - button "载入平凡纽结" [ref=e78] [cursor=pointer]:
            - generic [ref=e79]: 0₁
            - generic [ref=e80]:
              - strong [ref=e81]: 平凡纽结
              - generic [ref=e82]: Unknot
          - button "载入三叶结" [ref=e83] [cursor=pointer]:
            - generic [ref=e84]: 3₁
            - generic [ref=e85]:
              - strong [ref=e86]: 三叶结
              - generic [ref=e87]: Trefoil
          - button "载入镜像三叶结" [ref=e88] [cursor=pointer]:
            - generic [ref=e89]: 3₁*
            - generic [ref=e90]:
              - strong [ref=e91]: 镜像三叶结
              - generic [ref=e92]: Mirror trefoil
          - button "载入八字结" [ref=e93] [cursor=pointer]:
            - generic [ref=e94]: 4₁
            - generic [ref=e95]:
              - strong [ref=e96]: 八字结
              - generic [ref=e97]: Figure-eight knot
          - button "载入五叶结" [ref=e98] [cursor=pointer]:
            - generic [ref=e99]: 5₁
            - generic [ref=e100]:
              - strong [ref=e101]: 五叶结
              - generic [ref=e102]: Cinquefoil
          - button "载入五交叉扭结" [ref=e103] [cursor=pointer]:
            - generic [ref=e104]: 5₂
            - generic [ref=e105]:
              - strong [ref=e106]: 五交叉扭结
              - generic [ref=e107]: Twist knot
          - button "载入Hopf 链环" [ref=e108] [cursor=pointer]:
            - generic [ref=e109]: L2a1
            - generic [ref=e110]:
              - strong [ref=e111]: Hopf 链环
              - generic [ref=e112]: Hopf link
        - button "构造环面纽结" [ref=e114] [cursor=pointer]
        - heading "教学实验" [level=2] [ref=e120]
        - navigation "教学实验" [ref=e121]:
          - button "从空间到平面" [ref=e122] [cursor=pointer]
          - button "展开 bracket 态求和" [ref=e123] [cursor=pointer]
          - button "检验 RII 局部变换" [ref=e124] [cursor=pointer]
          - button "镜像与手性" [ref=e125] [cursor=pointer]
          - button "Alexander 矩阵计算" [ref=e126] [cursor=pointer]
          - button "纽结外部与经纬线" [ref=e127] [cursor=pointer]
          - button "从弧到纽结群" [ref=e128] [cursor=pointer]
          - button "Dehn 斜率与同调" [ref=e129] [cursor=pointer]
          - button "整数标架与 Smith 标准形" [ref=e130] [cursor=pointer]
    - main [ref=e131]:
      - navigation "实验室工作区" [ref=e132]:
        - button "几何视图" [ref=e133] [cursor=pointer]
        - button "三维建模" [ref=e134] [cursor=pointer]
        - button "绘制纽结" [ref=e138] [cursor=pointer]
        - button "多项式" [ref=e140] [cursor=pointer]
        - button "手术实验" [ref=e143] [cursor=pointer]
      - generic [ref=e146]:
        - generic [ref=e147]:
          - button "展开数学检查器" [ref=e149] [cursor=pointer]
          - generic [ref=e153]:
            - heading "三叶结" [level=1] [ref=e154]
            - generic [ref=e155]: 3₁
          - paragraph [ref=e156]: Trefoil · T(2, 3) · 最小交叉数 3
        - generic [ref=e157]:
          - generic [ref=e158]:
            - button "撤销" [disabled] [ref=e159]
            - button "恢复" [disabled] [ref=e163]
          - button "镜像编辑" [ref=e167] [cursor=pointer]:
            - generic [ref=e174]: 镜像
          - button "RIII 当前输入" [ref=e175] [cursor=pointer]
          - button "RII 变换" [ref=e177] [cursor=pointer]
      - region "当前读图任务" [ref=e179]:
        - generic [ref=e180]:
          - text: 先读懂一个交叉
          - paragraph [ref=e181]: 点选图上的 C 标签，沿箭头辨认上下穿。
        - button "逐步推导" [ref=e182] [cursor=pointer]: 下一步 · A/B 平滑
        - button "读图入门" [ref=e185] [cursor=pointer]
      - generic [ref=e189]:
        - generic [ref=e190]:
          - generic [ref=e191]:
            - heading "三维视图" [level=2] [ref=e195]
            - generic [ref=e196]: 空间曲线
          - generic [ref=e197]:
            - generic "可旋转的纽结三维模型" [ref=e198]
            - generic [ref=e200]:
              - button "复位相机" [ref=e201] [cursor=pointer]
              - button "相机俯视" [ref=e205] [cursor=pointer]
            - generic [ref=e211]: 拖动旋转 · 滚轮缩放 · 右键平移
        - generic [ref=e215]:
          - generic [ref=e216]:
            - heading "平面纽结图" [level=2] [ref=e221]
            - combobox "数学投影" [ref=e222]:
              - option "XY 顶投影" [selected]
              - option "倾斜投影 · 24°"
              - option "XZ 侧投影"
          - generic [ref=e223]:
            - group "平面纽结图" [ref=e224]:
              - button "交叉点 C1，正交叉" [ref=e228] [cursor=pointer]:
                - generic: C1
              - button "交叉点 C2，正交叉" [ref=e231] [cursor=pointer]:
                - generic: C2
              - button "交叉点 C3，正交叉" [ref=e235] [cursor=pointer]:
                - generic: C3
            - generic [ref=e239]: 下穿弧在交叉处断开
            - status [ref=e242]: 局部间距小于当前画面的可辨尺度；请结合交叉表核对上下穿，或放大、调整图形后查看。
      - generic [ref=e243]:
        - generic [ref=e244]: 数值检查通过
        - generic [ref=e246]: 已与闭辫组合图逐端口核对
        - button "投影与编码" [ref=e247] [cursor=pointer]
      - region "工作记录" [ref=e250]:
        - generic [ref=e251]:
          - button "操作历史" [ref=e252] [cursor=pointer]
          - button "计算日志" [ref=e257] [cursor=pointer]
          - button "证书" [ref=e260] [cursor=pointer]
          - button "折叠工作记录" [expanded] [ref=e264] [cursor=pointer]
        - generic [ref=e269]:
          - button "载入三叶结" [ref=e270] [cursor=pointer]
          - generic [ref=e274]: 3 个辫交叉
  - contentinfo [ref=e275]:
    - generic [ref=e276]: 浏览器内精确计算
    - link "第三方许可" [ref=e278] [cursor=pointer]:
      - /url: /THIRD_PARTY_NOTICES.md
    - generic [ref=e279]:
      - text: Lean 4.24
      - generic [ref=e280]: ·
      - text: 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1   | import { createHash } from 'node:crypto';
  2   | import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
  3   | import { resolve } from 'node:path';
  4   | import { expect, test, type Page } from '@playwright/test';
  5   | import { r3InputKey, r3Theorem, type R3Certificate } from '../../packages/certificate-engine/r3';
  6   | 
  7   | const binary = new URL('../../formalization/.lake/build/bin/knotcheck', import.meta.url);
  8   | const fixtures = JSON.parse(readFileSync(new URL('../fixtures/r3-cases.json', import.meta.url), 'utf8')) as {
  9   |   name: string; accepted: boolean; certificate: R3Certificate;
  10  | }[];
  11  | const evidence = resolve(process.env.KNOTLAB_R3_BROWSER_EVIDENCE_DIR ?? 'evidence/iteration-09/r3-development');
  12  | 
  13  | async function enter(page: Page) {
  14  |   await page.goto('/');
  15  |   await page.getByRole('button', { name: 'RIII 当前输入', exact: true }).click();
> 16  |   await expect(page.getByRole('region', { name: '当前 RIII 证书', exact: true })).toBeVisible();
      |                                                                         ^ Error: locator.click: Test timeout of 60000ms exceeded.
  17  |   await page.getByRole('button', { name: '载入三股 RIII 示例', exact: true }).click();
  18  |   const panel = page.getByRole('region', { name: '当前 RIII 证书', exact: true });
  19  |   await expect(panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true })).toBeEnabled();
  20  |   return panel;
  21  | }
  22  | 
  23  | test.describe('actual current-input three-strand RIII', () => {
  24  |   test.skip(!existsSync(binary), 'Build the pinned actual Lean knotcheck; no simulated acceptance is allowed.');
  25  | 
  26  |   test('HTTP checks all six strict heights and native mathematical counterexamples', async ({ request }, info) => {
  27  |     const receipts = [];
  28  |     for (const row of fixtures.filter(row => row.name !== 'unknown-version')) {
  29  |       const response = await request.post('/api/verify-r3', { data: row.certificate });
  30  |       const payload = await response.json();
  31  |       receipts.push({ name: row.name, httpStatus: response.status(), expectedAccepted: row.accepted, payload });
  32  |       expect(response.status(), row.name).toBe(200);
  33  |       expect(payload.status, row.name).toBe(row.accepted ? 'accepted' : 'rejected');
  34  |       if (row.accepted) {
  35  |         expect(payload.theorem).toBe(r3Theorem);
  36  |         expect(payload.inputKey).toBe(row.certificate.inputKey);
  37  |       } else expect(payload.stage, row.name).toBe('lean');
  38  |     }
  39  |     const changed = structuredClone(fixtures[0].certificate);
  40  |     changed.intent = 'different-intent-with-stale-key';
  41  |     const mismatch = await request.post('/api/verify-r3', { data: changed });
  42  |     expect(await mismatch.json()).toMatchObject({ status: 'rejected', stage: 'transport' });
  43  |     changed.inputKey = r3InputKey(changed);
  44  |     const rebound = await request.post('/api/verify-r3', { data: changed });
  45  |     expect(await rebound.json()).toMatchObject({ status: 'accepted', inputKey: changed.inputKey });
  46  |     mkdirSync(evidence, { recursive: true });
  47  |     const report = { verifiedAt: new Date().toISOString(), mocked: false, productionPreview: process.env.KNOTLAB_E2E_PREVIEW === '1',
  48  |       executableSha256: createHash('sha256').update(readFileSync(binary)).digest('hex'), receipts };
  49  |     const body = JSON.stringify(report, null, 2) + '\n';
  50  |     writeFileSync(resolve(evidence, 'r3-http-receipts.json'), body);
  51  |     await info.attach('actual RIII HTTP and native checker receipts', { body, contentType: 'application/json' });
  52  |   });
  53  | 
  54  |   test('mouse path accepts, rejects an altered coefficient, applies and undoes the checked window', async ({ page }, info) => {
  55  |     const panel = await enter(page);
  56  |     await expect(panel.getByRole('status').filter({ hasText: '当前 RIII 证书尚未提交 Lean' })).toBeVisible();
  57  |     const request = page.waitForResponse(response => response.url().endsWith('/api/verify-r3'));
  58  |     await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
  59  |     expect(await (await request).json()).toMatchObject({ status: 'accepted', theorem: r3Theorem });
  60  |     await expect(panel.getByText('Lean 已核验当前三股 RIII 证书', { exact: true })).toBeVisible();
  61  |     mkdirSync(evidence, { recursive: true });
  62  |     await page.screenshot({ path: resolve(evidence, 'r3-current-accepted.png'), fullPage: true });
  63  |     await panel.getByRole('button', { name: '改动前态系数', exact: true }).click();
  64  |     await expect(panel.getByRole('button', { name: '应用已核验 RIII', exact: true })).toBeDisabled();
  65  |     const rejection = page.waitForResponse(response => response.url().endsWith('/api/verify-r3'));
  66  |     await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
  67  |     expect(await (await rejection).json()).toMatchObject({ status: 'rejected', stage: 'lean' });
  68  |     await expect(panel.getByText('Lean 拒绝当前 RIII 证书', { exact: true })).toBeVisible();
  69  |     await page.screenshot({ path: resolve(evidence, 'r3-coefficient-rejected.png'), fullPage: true });
  70  |     await panel.getByRole('button', { name: '恢复真实态账本', exact: true }).click();
  71  |     await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
  72  |     await expect(panel.getByRole('button', { name: '应用已核验 RIII', exact: true })).toBeEnabled();
  73  |     await panel.getByRole('button', { name: '应用已核验 RIII', exact: true }).click();
  74  |     await expect(panel.getByRole('table', { name: 'RIII 完整输入及窗口身份' }).getByText('[1,2,1,2,-2]', { exact: true }).first()).toBeVisible();
  75  |     await expect(panel.getByText('Lean 已核验当前三股 RIII 证书', { exact: true })).toHaveCount(0);
  76  |     await page.getByRole('button', { name: '撤销', exact: true }).click();
  77  |     await expect(panel.getByRole('table', { name: 'RIII 完整输入及窗口身份' }).getByText('[1,1,2,1,-2]', { exact: true }).first()).toBeVisible();
  78  |     await expect(panel.getByText('Lean 已核验当前三股 RIII 证书', { exact: true })).toHaveCount(0);
  79  |     await panel.getByText('真实 Lean 声明、类型、公理与证明正文', { exact: true }).click();
  80  |     await expect(panel.locator('.lean-source pre')).toContainText('theorem check_sound');
  81  |     const download = page.waitForEvent('download');
  82  |     await panel.getByRole('button', { name: '下载完整 Lean 模块', exact: true }).click();
  83  |     expect((await download).suggestedFilename()).toBe('R3Check.lean');
  84  |     await info.attach('RIII mouse path', { body: 'Actual native acceptance → changed coefficient rejected → recovered acceptance → apply → undo → source/module download.', contentType: 'text/plain' });
  85  |   });
  86  | 
  87  |   test('cancel and same-geometry new intent discard genuinely accepted late HTTP receipts', async ({ page }) => {
  88  |     const panel = await enter(page);
  89  |     let release: () => void = () => {};
  90  |     let captured: () => void = () => {};
  91  |     const gate = new Promise<void>(resolveGate => { release = resolveGate; });
  92  |     const arrived = new Promise<void>(resolveArrived => { captured = resolveArrived; });
  93  |     await page.route('**/api/verify-r3', async route => {
  94  |       const realResponse = await route.fetch();
  95  |       expect(await realResponse.json()).toMatchObject({ status: 'accepted', theorem: r3Theorem });
  96  |       captured();
  97  |       await gate;
  98  |       await route.fulfill({ response: realResponse }).catch(() => {});
  99  |     });
  100 |     await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
  101 |     await arrived;
  102 |     await panel.getByRole('button', { name: '取消 RIII 核验', exact: true }).click();
  103 |     await expect(panel.getByText('RIII 核验已取消', { exact: true })).toBeVisible();
  104 |     await panel.getByRole('button', { name: '重新绑定当前输入', exact: true }).click();
  105 |     release();
  106 |     await expect(panel.getByText('当前 RIII 证书尚未提交 Lean', { exact: true })).toBeVisible();
  107 |     await expect(panel.getByRole('button', { name: '应用已核验 RIII', exact: true })).toBeDisabled();
  108 |     await page.unroute('**/api/verify-r3');
  109 |     await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
  110 |     await expect(panel.getByText('Lean 已核验当前三股 RIII 证书', { exact: true })).toBeVisible();
  111 |   });
  112 | });
  113 | 
```