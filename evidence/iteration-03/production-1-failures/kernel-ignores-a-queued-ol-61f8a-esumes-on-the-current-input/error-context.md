# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: kernel.spec.ts >> ignores a queued old worker message after cancellation and then resumes on the current input
- Location: tests/e2e/kernel.spec.ts:70:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('jones-polynomial').locator('annotation')
Expected: "t+t^{3}-t^{4}"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByTestId('jones-polynomial').locator('annotation') with timeout 5000ms
  - waiting for getByTestId('jones-polynomial').locator('annotation')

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
  - group: 筛选纽结库
  - navigation "标准纽结":
    - button "载入平凡纽结":
      - text: 0₁
      - strong: 平凡纽结
      - text: Unknot
    - button "载入三叶结":
      - text: 3₁
      - strong: 三叶结
      - text: Trefoil
    - button "载入镜像三叶结":
      - text: 3₁*
      - strong: 镜像三叶结
      - text: Mirror trefoil
    - button "载入八字结":
      - text: 4₁
      - strong: 八字结
      - text: Figure-eight knot
    - button "载入五叶结":
      - text: 5₁
      - strong: 五叶结
      - text: Cinquefoil
    - button "载入五交叉扭结":
      - text: 5₂
      - strong: 五交叉扭结
      - text: Twist knot
    - button "载入Hopf 链环":
      - text: L2a1
      - strong: Hopf 链环
      - text: Hopf link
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
  - heading "三叶结" [level=1]
  - text: 3₁
  - paragraph: Trefoil · T(2, 3) · 最小交叉数 3
  - button "撤销" [disabled]
  - button "恢复" [disabled]
  - button "镜像编辑": 镜像
  - button "RII 变换"
  - navigation "多项式计算种类":
    - button "Kauffman bracket" [pressed]:
      - strong: Kauffman bracket
      - math: − A 5 − A − 3 + A − 7
    - button "Jones 多项式":
      - strong: Jones 多项式
      - math: t + t 3 − t 4
    - button "Alexander 矩阵":
      - strong: Alexander 矩阵
      - math: t − 1 − 1 + t
  - region "多项式的原结图":
    - heading "原结图" [level=2]
    - combobox "数学投影":
      - option "XY 顶投影" [selected]
      - option "倾斜投影 · 24°"
      - option "XZ 侧投影"
    - group "平面纽结图":
      - button "交叉点 C1，正交叉": C1
      - button "交叉点 C2，正交叉": C2
      - button "交叉点 C3，正交叉": C3
    - text: 下穿弧在交叉处断开
    - strong: 三叶结
    - text: 可点选交叉
  - region "平滑图与圈数":
    - heading "完整平滑图" [level=2]
    - group "当前平滑态":
      - button "平滑处 C1"
      - button "平滑处 C2"
      - button "平滑处 C3"
      - button "第 1 圈"
      - button "第 2 圈"
    - strong: AAA
    - text: 2 圈
  - region "逐步推导":
    - heading "平滑与数圈" [level=2]
    - text: 1 / 2
    - paragraph: 点选原图的一个交叉，试试两种接法。
    - term: 当前状态
    - definition:
      - code: AAA
    - term: 闭环数
    - definition: "2"
    - term: 本态贡献
    - definition:
      - math: − A 5 − A
    - paragraph: 有 3 个 A、0 个 B。第一个圈权重为 1，其余 1 个圈各乘一个 δ。
    - paragraph: 点平滑图上的圈号，沿高亮的线走一圈。再点同一编号可恢复全图。
    - math: A 3 − 0 δ 2 − 1
    - group: 公式与 Lean 依据
    - region "当前平滑态 Lean 核验":
      - button "用 Lean 核验本态"
      - status: 本态尚未提交 Lean
      - paragraph: 核验当前完整的 A/B 选择、弧接线、圈数和这一项的 Laurent 系数。
    - button "读这一步的中文讲解"
    - navigation "推导步骤":
      - button "上一步" [disabled]
      - button "下一步"
  - button "查阅本方法的图解与依据"
  - region "Kauffman 态求和":
    - heading "Kauffman 态求和" [level=3]
    - text: 交叉点
    - combobox "态表交叉点":
      - option "全部交叉点" [selected]
      - option "C1"
      - option "C2"
      - option "C3"
    - text: 表内平滑筛选
    - combobox "表内平滑筛选" [disabled]:
      - option "A 与 B" [selected]
      - option "A"
      - option "B"
    - text: 8 / 8 个状态
    - table "全部平滑状态与贡献":
      - rowgroup:
        - row "状态 A − B 闭环数 Laurent 贡献":
          - columnheader "状态"
          - columnheader "A − B"
          - columnheader "闭环数"
          - columnheader "Laurent 贡献"
      - rowgroup:
        - row "绘制状态 AAA 3 2":
          - rowheader "绘制状态 AAA":
            - button "绘制状态 AAA" [pressed]: A A A
          - cell "3"
          - cell "2"
          - cell:
            - math: − A 5 − A
        - row "绘制状态 AAB 1 1":
          - rowheader "绘制状态 AAB":
            - button "绘制状态 AAB": A A B
          - cell "1"
          - cell "1"
          - cell:
            - math: A
        - row "绘制状态 ABA 1 1":
          - rowheader "绘制状态 ABA":
            - button "绘制状态 ABA": A B A
          - cell "1"
          - cell "1"
          - cell:
            - math: A
        - row "绘制状态 ABB -1 2":
          - rowheader "绘制状态 ABB":
            - button "绘制状态 ABB": A B B
          - cell "-1"
          - cell "2"
          - cell:
            - math: − A − A − 3
        - row "绘制状态 BAA 1 1":
          - rowheader "绘制状态 BAA":
            - button "绘制状态 BAA": B A A
          - cell "1"
          - cell "1"
          - cell:
            - math: A
        - row "绘制状态 BAB -1 2":
          - rowheader "绘制状态 BAB":
            - button "绘制状态 BAB": B A B
          - cell "-1"
          - cell "2"
          - cell:
            - math: − A − A − 3
        - row "绘制状态 BBA -1 2":
          - rowheader "绘制状态 BBA":
            - button "绘制状态 BBA": B B A
          - cell "-1"
          - cell "2"
          - cell:
            - math: − A − A − 3
        - row "绘制状态 BBB -3 3":
          - rowheader "绘制状态 BBB":
            - button "绘制状态 BBB": B B B
          - cell "-3"
          - cell "3"
          - cell:
            - math: A + 2 A − 3 + A − 7
  - region "工作记录":
    - button "操作历史"
    - button "计算日志"
    - button "证书"
    - button "折叠工作记录" [expanded]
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
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | 
  3   | type WorkerStats = { created: number; completed: number; delivered: number; terminated: number };
  4   | 
  5   | /** Observe real browser Workers. The optional delay affects message delivery only;
  6   |  * every polynomial still comes from the actual production worker. */
  7   | async function observeWorkers(page: Page, delay = 0) {
  8   |   await page.addInitScript(({ delay }) => {
  9   |     const stats = { created: 0, completed: 0, delivered: 0, terminated: 0 };
  10  |     (window as unknown as { __knotKernel: typeof stats }).__knotKernel = stats;
  11  |     const NativeWorker = window.Worker;
  12  |     window.Worker = class extends NativeWorker {
  13  |       constructor(url: string | URL, options?: WorkerOptions) {
  14  |         super(url, options);
  15  |         stats.created++;
  16  |         this.addEventListener('message', () => { stats.completed++; });
  17  |         if (delay > 0) {
  18  |           let callback: ((this: Worker, event: MessageEvent) => unknown) | null = null;
  19  |           Object.defineProperty(this, 'onmessage', {
  20  |             configurable: true,
  21  |             get: () => callback,
  22  |             set: (next: typeof callback) => { callback = next; },
  23  |           });
  24  |           this.addEventListener('message', event => {
  25  |             const captured = callback;
  26  |             setTimeout(() => {
  27  |               stats.delivered++;
  28  |               captured?.call(this, event);
  29  |             }, delay);
  30  |           });
  31  |         } else this.addEventListener('message', () => { stats.delivered++; });
  32  |       }
  33  |       terminate() {
  34  |         stats.terminated++;
  35  |         super.terminate();
  36  |       }
  37  |     };
  38  |   }, { delay });
  39  | }
  40  | 
  41  | const workerStats = (page: Page) => page.evaluate(() => (window as unknown as { __knotKernel: WorkerStats }).__knotKernel);
  42  | 
  43  | test('reuses an idle math worker across projections and recalculates the current diagram', async ({ page }) => {
  44  |   await observeWorkers(page);
  45  |   await page.goto('/');
  46  |   const jones = page.getByTestId('jones-polynomial').locator('annotation');
  47  |   await expect(jones).toHaveText('t+t^{3}-t^{4}');
  48  |   const initial = await workerStats(page);
  49  |   for (const projection of ['tilt', 'xy']) {
  50  |     const before = await workerStats(page);
  51  |     await page.getByLabel('数学投影').selectOption(projection);
  52  |     await expect.poll(async () => (await workerStats(page)).completed).toBe(before.completed + 1);
  53  |     await expect(jones).toHaveText('t+t^{3}-t^{4}');
  54  |     expect((await workerStats(page)).created).toBe(initial.created);
  55  |   }
  56  |   await page.getByRole('button', { name: '载入八字结', exact: true }).click();
  57  |   await expect(jones).toHaveText('t^{-2}-t^{-1}+1-t+t^{2}');
  58  |   await expect(page.getByTestId('crossing-count')).toHaveText('4');
  59  |   await page.getByRole('button', { name: '载入平凡纽结', exact: true }).click();
  60  |   await expect(jones).toHaveText('1');
  61  |   await page.getByLabel('数学投影').selectOption('edge');
  62  |   await expect(page.getByTestId('crossing-count')).toHaveText('—');
  63  |   await expect(jones).toHaveCount(0);
  64  |   await page.getByRole('button', { name: '多项式', exact: true }).click();
  65  |   await page.getByRole('button', { name: 'Alexander 矩阵', exact: true }).click();
  66  |   await page.getByRole('button', { name: '划去首行首列', exact: true }).click();
  67  |   await expect(page.getByTestId('alexander-determinant').locator('annotation')).toHaveText('1');
  68  | });
  69  | 
  70  | test('ignores a queued old worker message after cancellation and then resumes on the current input', async ({ page }) => {
  71  |   await observeWorkers(page, 2500);
  72  |   await page.goto('/');
  73  |   await expect.poll(async () => (await workerStats(page)).completed).toBeGreaterThanOrEqual(1);
  74  |   await page.getByRole('button', { name: '多项式', exact: true }).click();
  75  |   await page.getByRole('button', { name: '取消计算', exact: true }).click();
  76  |   await expect(page.getByText('计算已取消。', { exact: true })).toBeVisible();
  77  |   await expect.poll(async () => (await workerStats(page)).delivered).toBeGreaterThanOrEqual(1);
  78  |   await expect(page.getByText('计算已取消。', { exact: true })).toBeVisible();
  79  |   await expect(page.getByTestId('jones-polynomial')).toHaveCount(0);
  80  |   await page.getByRole('button', { name: '重新计算', exact: true }).click();
> 81  |   await expect(page.getByTestId('jones-polynomial').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
      |                                                                            ^ Error: expect(locator).toHaveText(expected) failed
  82  |   await page.getByRole('button', { name: '载入八字结', exact: true }).click();
  83  |   await page.getByRole('button', { name: '载入镜像三叶结', exact: true }).click();
  84  |   await expect(page.getByTestId('jones-polynomial').locator('annotation')).toHaveText('-t^{-4}+t^{-3}+t^{-1}');
  85  |   await expect(page.getByRole('heading', { name: '镜像三叶结', exact: true })).toBeVisible();
  86  |   await expect(page.getByTestId('crossing-count')).toHaveText('3');
  87  | });
  88  | 
  89  | test('aborts an obsolete RII verification request and never restores its old receipt', async ({ page }) => {
  90  |   test.info().annotations.push({ type: 'scope', description: 'Mocked HTTP latency and response; this is receipt invalidation evidence, not a real Lean acceptance test.' });
  91  |   let received = false;
  92  |   let aborted = false;
  93  |   let release: () => void = () => {};
  94  |   const gate = new Promise<void>(resolve => { release = resolve; });
  95  |   page.on('requestfailed', request => {
  96  |     if (request.url().includes('/api/verify-certificate')) aborted = true;
  97  |   });
  98  |   await page.route('**/api/verify-certificate', async route => {
  99  |     received = true;
  100 |     await gate;
  101 |     await route.fulfill({ status: 200, json: { status: 'accepted', theorem: 'KnotLab.Certificate.check_sound', strands: 2 } }).catch(() => {});
  102 |   });
  103 |   await page.goto('/');
  104 |   await page.getByRole('button', { name: 'RII 变换', exact: true }).click();
  105 |   await page.getByRole('button', { name: '插入逆交叉对', exact: true }).click();
  106 |   const receipt = page.getByRole('region', { name: '当前 RII 证书', exact: true });
  107 |   await receipt.getByRole('button', { name: '用 Lean 核验当前证书', exact: true }).click();
  108 |   await expect.poll(() => received).toBe(true);
  109 |   await expect(receipt.getByRole('status')).toHaveText('Lean 正在验证');
  110 |   await page.getByRole('button', { name: '撤销', exact: true }).click();
  111 |   await expect.poll(() => aborted).toBe(true);
  112 |   release();
  113 |   await page.getByRole('button', { name: '恢复', exact: true }).click();
  114 |   await expect(receipt.getByRole('status')).toHaveText('当前证书尚未提交 Lean');
  115 |   await expect(page.getByText('Lean 已验证当前证书', { exact: true })).toHaveCount(0);
  116 | });
  117 | 
```