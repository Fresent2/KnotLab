# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: r3.spec.ts >> actual current-input three-strand RIII >> cancel, new intent and same-geometry history discard genuinely accepted late HTTP receipts
- Location: tests/e2e/r3.spec.ts:91:3

# Error details

```
Error: locator.click: Error: strict mode violation: getByRole('button', { name: '载入三股 RIII 示例', exact: true }) resolved to 2 elements:
    1) <button>载入三股 RIII 示例</button> aka getByRole('region', { name: '受限 RIII 工作台' }).getByRole('button', { name: '载入三股 RIII 示例' })
    2) <button aria-current="step">…</button> aka getByRole('region', { name: '工作记录' }).getByRole('button', { name: '载入三股 RIII 示例' })

Call log:
  - waiting for getByRole('button', { name: '载入三股 RIII 示例', exact: true })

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
          - heading "三股 RIII 示例" [level=1] [ref=e154]
          - paragraph [ref=e155]: 3 股有向闭辫
        - generic [ref=e156]:
          - generic [ref=e157]:
            - button "撤销" [ref=e158] [cursor=pointer]
            - button "恢复" [disabled] [ref=e162]
          - button "镜像编辑" [ref=e166] [cursor=pointer]:
            - generic [ref=e173]: 镜像
          - button "RIII 当前输入" [expanded] [ref=e174] [cursor=pointer]
          - button "RII 变换" [ref=e176] [cursor=pointer]
      - region "当前读图任务" [ref=e178]:
        - generic [ref=e179]:
          - text: 先读懂一个交叉
          - paragraph [ref=e180]: 点选图上的 C 标签，沿箭头辨认上下穿。
        - button "逐步推导" [ref=e181] [cursor=pointer]: 下一步 · A/B 平滑
        - button "读图入门" [ref=e184] [cursor=pointer]
      - generic [ref=e188]:
        - generic [ref=e189]:
          - generic [ref=e190]:
            - heading "三维视图" [level=2] [ref=e194]
            - generic [ref=e195]: 空间曲线
          - generic [ref=e196]:
            - generic "可旋转的纽结三维模型" [ref=e197]
            - generic [ref=e199]:
              - button "复位相机" [ref=e200] [cursor=pointer]
              - button "相机俯视" [ref=e204] [cursor=pointer]
            - generic [ref=e210]: 拖动旋转 · 滚轮缩放 · 右键平移
        - generic [ref=e214]:
          - generic [ref=e215]:
            - heading "平面纽结图" [level=2] [ref=e220]
            - combobox "数学投影" [ref=e221]:
              - option "XY 顶投影" [selected]
              - option "倾斜投影 · 24°"
              - option "XZ 侧投影"
          - generic [ref=e222]:
            - group "平面纽结图" [ref=e223]:
              - button "交叉点 C1，正交叉" [ref=e230] [cursor=pointer]:
                - generic: C1
              - button "交叉点 C2，正交叉" [ref=e233] [cursor=pointer]:
                - generic: C2
              - button "交叉点 C3，正交叉" [ref=e237] [cursor=pointer]:
                - generic: C3
              - button "交叉点 C4，正交叉" [ref=e241] [cursor=pointer]:
                - generic: C4
              - button "交叉点 C5，负交叉" [ref=e245] [cursor=pointer]:
                - generic: C5
            - generic [ref=e249]: 下穿弧在交叉处断开
            - status [ref=e252]: 局部间距小于当前画面的可辨尺度；请结合交叉表核对上下穿，或放大、调整图形后查看。
      - region "受限 RIII 工作台" [ref=e253]:
        - generic [ref=e254]:
          - heading "受限 RIII · 完整当前输入" [level=3] [ref=e255]
          - button "关闭 RIII 面板" [ref=e256] [cursor=pointer]
        - button "载入三股 RIII 示例" [ref=e260] [cursor=pointer]
        - paragraph [ref=e261]: 载入示例是新的可撤销输入，不代表已核验变换。当前严格高度窗口及其完整窗外词在下方显示。
        - region "当前 RIII 证书" [ref=e262]:
          - heading "三股闭辫 · 当前 RIII 窗口" [level=3] [ref=e268]
          - paragraph [ref=e269]: 恰好三股、最多 12 个交叉；连续三个交叉必须来自同一个严格高度次序，窗外完整辫词保持相同。 核验结论是当前有限环带接线的全部平滑态总和相等。一般平面图 RIII 的局部盘识别仍未形式化。
          - generic [ref=e270]:
            - text: 当前连续窗口
            - combobox "RIII 连续窗口" [ref=e271]:
              - option "位置 1 · 正型 · 左到右" [selected]
              - option "位置 2 · 混合 −++ · 右到左"
          - table "RIII 完整输入及窗口身份" [ref=e273]:
            - rowgroup [ref=e274]:
              - row [ref=e275]:
                - rowheader "完整变换前词" [ref=e276]
                - cell [ref=e277]:
                  - code [ref=e278]: "[1,1,2,1,-2]"
              - row [ref=e279]:
                - rowheader "完整变换后词" [ref=e280]
                - cell [ref=e281]:
                  - code [ref=e282]: "[1,2,1,2,-2]"
              - row [ref=e283]:
                - rowheader "窗口原始股身份（零起点）" [ref=e284]
                - cell "1, 0, 2" [ref=e285]
              - row [ref=e286]:
                - rowheader "入窗位置的高度（2 最高）" [ref=e287]
                - cell "2, 1, 0" [ref=e288]
              - row [ref=e289]:
                - rowheader "同一个前缀 / 后缀" [ref=e290]
                - cell [ref=e291]:
                  - code [ref=e292]: "[1] / [-2]"
          - paragraph [ref=e293]: 提交身份包含完整前后输入、窗口、两个态账本与本次意图。更换输入或窗口立即撤下旧回执。
          - generic [ref=e294]:
            - button "用 Lean 核验当前 RIII 证书" [disabled] [ref=e295]
            - button "取消 RIII 核验" [ref=e299] [cursor=pointer]
            - status [ref=e300]: Lean 正在核验当前 RIII 证书
          - generic [ref=e301]:
            - button "应用已核验 RIII" [disabled] [ref=e302]
            - button "改动前态系数" [ref=e303] [cursor=pointer]
            - button "重新绑定当前输入" [ref=e304] [cursor=pointer]
            - button "导出当前 RIII 证书" [ref=e305] [cursor=pointer]
          - group [ref=e309]:
            - generic "两侧完整 A/B 态、圈数与贡献" [ref=e310] [cursor=pointer]
          - group [ref=e311]:
            - generic "独立 Worker 全态和比较" [ref=e312] [cursor=pointer]
          - group [ref=e313]:
            - generic "当前证书 JSON 与输入身份" [ref=e314] [cursor=pointer]
          - group [ref=e315]:
            - generic "真实 Lean 声明、类型、公理与证明正文" [ref=e316] [cursor=pointer]
      - generic [ref=e317]:
        - generic [ref=e318]: 数值检查通过
        - generic [ref=e320]: 已与闭辫组合图逐端口核对
        - button "投影与编码" [ref=e321] [cursor=pointer]
      - region "工作记录" [ref=e324]:
        - generic [ref=e325]:
          - button "操作历史" [ref=e326] [cursor=pointer]
          - button "计算日志" [ref=e331] [cursor=pointer]
          - button "证书" [ref=e334] [cursor=pointer]
          - button "折叠工作记录" [expanded] [ref=e338] [cursor=pointer]
        - generic [ref=e342]:
          - generic [ref=e343]:
            - button "载入三股 RIII 示例" [ref=e344] [cursor=pointer]
            - generic [ref=e348]: 5 个辫交叉
          - generic [ref=e349]:
            - button "载入三叶结" [ref=e350] [cursor=pointer]
            - generic [ref=e354]: 3 个辫交叉
  - contentinfo [ref=e355]:
    - generic [ref=e356]: 浏览器内精确计算
    - link "第三方许可" [ref=e358] [cursor=pointer]:
      - /url: /THIRD_PARTY_NOTICES.md
    - generic [ref=e359]:
      - text: Lean 4.24
      - generic [ref=e360]: ·
      - text: 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  12  | 
  13  | async function enter(page: Page) {
  14  |   await page.goto('/');
  15  |   await page.getByRole('button', { name: 'RIII 当前输入', exact: true }).click();
  16  |   await expect(page.getByRole('region', { name: '当前 RIII 证书', exact: true })).toBeVisible();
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
  83  |     const module = await download;
  84  |     expect(module.suggestedFilename()).toBe('R3Check.lean');
  85  |     const downloaded = await module.path();
  86  |     expect(downloaded).toBeTruthy();
  87  |     expect(readFileSync(downloaded!, 'utf8')).toBe(readFileSync(new URL('../../formalization/KnotLab/R3Check.lean', import.meta.url), 'utf8'));
  88  |     await info.attach('RIII mouse path', { body: 'Actual native acceptance → changed coefficient rejected → recovered acceptance → apply → undo → source/module download.', contentType: 'text/plain' });
  89  |   });
  90  | 
  91  |   test('cancel, new intent and same-geometry history discard genuinely accepted late HTTP receipts', async ({ page }) => {
  92  |     const panel = await enter(page);
  93  |     for (const action of ['cancel', 'new-intent', 'same-geometry-history'] as const) {
  94  |       let release: () => void = () => {};
  95  |       let captured: () => void = () => {};
  96  |       let delivered: () => void = () => {};
  97  |       const gate = new Promise<void>(resolveGate => { release = resolveGate; });
  98  |       const arrived = new Promise<void>(resolveArrived => { captured = resolveArrived; });
  99  |       const completed = new Promise<void>(resolveCompleted => { delivered = resolveCompleted; });
  100 |       await page.route('**/api/verify-r3', async route => {
  101 |         const realResponse = await route.fetch();
  102 |         expect(await realResponse.json()).toMatchObject({ status: 'accepted', theorem: r3Theorem });
  103 |         captured();
  104 |         await gate;
  105 |         await route.fulfill({ response: realResponse }).catch(() => {});
  106 |         delivered();
  107 |       });
  108 |       await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
  109 |       await arrived;
  110 |       if (action === 'cancel') await panel.getByRole('button', { name: '取消 RIII 核验', exact: true }).click();
  111 |       else if (action === 'new-intent') await panel.getByRole('button', { name: '重新绑定当前输入', exact: true }).click();
> 112 |       else await page.getByRole('button', { name: '载入三股 RIII 示例', exact: true }).click();
      |                                                                                  ^ Error: locator.click: Error: strict mode violation: getByRole('button', { name: '载入三股 RIII 示例', exact: true }) resolved to 2 elements:
  113 |       release();
  114 |       await completed;
  115 |       await expect(panel.getByText(action === 'cancel' ? 'RIII 核验已取消' : '当前 RIII 证书尚未提交 Lean', { exact: true })).toBeVisible();
  116 |       await expect(panel.getByRole('button', { name: '应用已核验 RIII', exact: true })).toBeDisabled();
  117 |       await page.unroute('**/api/verify-r3');
  118 |     }
  119 |     await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
  120 |     await expect(panel.getByText('Lean 已核验当前三股 RIII 证书', { exact: true })).toBeVisible();
  121 |   });
  122 | });
  123 | 
```