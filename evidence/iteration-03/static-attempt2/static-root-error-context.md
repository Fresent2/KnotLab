# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: site.spec.ts >> loads local Worker and fonts, computes AAA/ABA and traces the final Jones term
- Location: tests/static/site.spec.ts:4:1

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
  - text: 下穿弧在交叉处断开 数值检查通过 已与闭辫组合图逐端口核对
  - button "投影与编码"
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
  1   | import { expect, test } from '@playwright/test';
  2   | import sources from '../../data/knowledge/sources.json' with { type: 'json' };
  3   | 
  4   | test('loads local Worker and fonts, computes AAA/ABA and traces the final Jones term', async ({ page }) => {
  5   |   const errors: string[] = [];
  6   |   const failed: string[] = [];
  7   |   const requests: string[] = [];
  8   |   page.on('pageerror', error => errors.push(error.message));
  9   |   page.on('response', response => { if (response.status() >= 400) failed.push(response.url()); });
  10  |   page.on('request', request => requests.push(request.url()));
  11  |   await page.goto('./');
> 12  |   await expect(page.getByTestId('jones-polynomial').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
      |                                                                            ^ Error: expect(locator).toHaveText(expected) failed
  13  |   await page.getByRole('button', { name: '逐步推导', exact: true }).click();
  14  |   const guide = page.getByRole('region', { name: '逐步推导', exact: true });
  15  |   await expect(guide.getByTestId('smoothing-state')).toHaveText('AAA');
  16  |   await expect(guide.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('-A^{5}-A');
  17  |   await guide.getByRole('button', { name: 'B 平滑', exact: true }).click();
  18  |   await expect(guide.getByTestId('smoothing-state')).toHaveText('ABA');
  19  |   await expect(guide.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('A');
  20  |   await expect(page.getByLabel('当前平滑态', { exact: true }).getByTestId('smoothed-loop')).toHaveCount(1);
  21  |   for (let step = 0; step < 4; step++) await guide.getByRole('button', { name: '下一步', exact: true }).click();
  22  |   await guide.getByRole('group', { name: '逐项换元' }).getByRole('button')
  23  |     .filter({ has: page.locator('annotation', { hasText: '-t^{4}' }) }).click();
  24  |   await expect(guide.getByTestId('jones-term-trace').locator('annotation')).toHaveText(['A^{-7}', '-A^{-9}', '-A^{-16}', '-t^{4}']);
  25  |   await page.evaluate(() => document.fonts.ready);
  26  |   expect(requests.some(url => /math\.worker-.*\.js/.test(url))).toBe(true);
  27  |   expect(requests.some(url => /KaTeX_.*\.woff2/.test(url))).toBe(true);
  28  |   const noticesLink = page.getByRole('link', { name: '第三方许可', exact: true });
  29  |   const notices = await page.request.get((await noticesLink.getAttribute('href'))!);
  30  |   expect(notices.ok()).toBe(true);
  31  |   expect(notices.headers()['content-type']).toContain('text/plain');
  32  |   expect(await notices.text()).toContain('SIL OPEN FONT LICENSE');
  33  |   expect(failed).toEqual([]);
  34  |   expect(errors).toEqual([]);
  35  | });
  36  | 
  37  | test('refreshes old and new deep links, reads a proof and follows its named source into the catalog', async ({ page }) => {
  38  |   const errors: string[] = [];
  39  |   page.on('pageerror', error => errors.push(error.message));
  40  |   await page.goto('./#knowledge/r2-bracket/proof');
  41  |   const article = page.locator('.node-detail');
  42  |   await expect(article.getByRole('heading', { name: 'RII 的局部 Laurent 恒等式' })).toBeVisible();
  43  |   await page.reload();
  44  |   await expect(article.getByRole('region', { name: '详细证明' })).toBeVisible();
  45  |   await article.getByRole('region', { name: '条目原文出处' }).locator('summary').first().click();
  46  |   await expect(article.getByRole('link', { name: /打开原文/ }).first()).toHaveAttribute('href', /^https:\/\//);
  47  |   await page.goto('./#lean/KnotLab.TL.r2_laurent/source');
  48  |   await page.reload();
  49  |   await expect(article.locator('pre')).toContainText('theorem r2_laurent');
  50  |   await page.goto('./#course/alex-minor');
  51  |   await page.reload();
  52  |   const course = page.getByRole('region', { name: '纽结入门课程' });
  53  |   await expect(course.getByRole('heading', { name: '删行列，再取行列式', exact: true })).toBeVisible();
  54  |   await expect(course.getByRole('region', { name: '完整手算例' })).toContainText('八字');
  55  |   await course.getByRole('region', { name: '本节练习与提示' }).locator('summary').first().click();
  56  |   await expect(course.locator('.course-exercise details[open]')).toHaveCount(1);
  57  |   await page.goto('./#sources');
  58  |   await page.reload();
  59  |   const catalog = page.getByRole('region', { name: '课程文献索引' });
  60  |   await expect(catalog.getByRole('heading', { name: '每一步，都能找到出处' })).toBeVisible();
  61  |   const directory = page.getByRole('complementary', { name: '知识目录', exact: true });
  62  |   await directory.getByRole('searchbox', { name: '搜索文献' }).fill('Roberts');
  63  |   await expect(catalog.locator('.source-card')).toHaveCount(1);
  64  |   await expect(catalog.locator('.source-card')).toContainText('Knots Knotes');
  65  |   await directory.getByRole('searchbox', { name: '搜索文献' }).fill('不存在的参考文献');
  66  |   await expect(catalog.getByText('没有找到这些条件下的文献。')).toBeVisible();
  67  |   await catalog.getByRole('button', { name: '清除文献筛选' }).click();
  68  |   await expect(catalog.locator('.source-card')).toHaveCount(sources.length);
  69  |   expect(errors).toEqual([]);
  70  | });
  71  | 
  72  | test('honestly reports offline Lean and preserves browser calculations', async ({ page }) => {
  73  |   await page.goto('./');
  74  |   await page.getByRole('button', { name: '逐步推导', exact: true }).click();
  75  |   const receipt = page.getByRole('region', { name: '当前平滑态 Lean 核验' });
  76  |   await receipt.getByRole('button', { name: '用 Lean 核验本态' }).click();
  77  |   await expect(receipt.getByRole('status')).toHaveText('本机 Lean 核验不可用');
  78  |   await receipt.locator('summary').click();
  79  |   await expect(receipt.locator('pre')).toContainText('npm run formal:verify');
  80  |   await page.getByRole('region', { name: '逐步推导', exact: true }).getByRole('button', { name: 'B 平滑', exact: true }).click();
  81  |   await expect(receipt.getByRole('status')).toHaveText('本态尚未提交 Lean');
  82  |   await expect(page.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('A');
  83  |   await expect(page.getByText('Lean 已核验当前平滑态', { exact: true })).toHaveCount(0);
  84  | });
  85  | 
  86  | test('works without WebGL and keeps the mobile plane and keyboard selection visible', async ({ page }) => {
  87  |   await page.setViewportSize({ width: 390, height: 844 });
  88  |   await page.addInitScript(() => {
  89  |     const original = HTMLCanvasElement.prototype.getContext;
  90  |     HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
  91  |       if (kind === 'webgl' || kind === 'webgl2' || kind === 'experimental-webgl') return null;
  92  |       return Reflect.apply(original, this, [kind, ...rest]);
  93  |     } as typeof HTMLCanvasElement.prototype.getContext;
  94  |   });
  95  |   await page.goto('./');
  96  |   await expect(page.getByText('当前浏览器无法启动 WebGL。平面图与代数实验仍可使用。')).toBeVisible();
  97  |   await expect(page.getByRole('navigation', { name: '标准纽结' })).toHaveCount(0);
  98  |   const diagram = page.getByRole('group', { name: '平面纽结图', exact: true });
  99  |   await expect(diagram).toBeInViewport({ ratio: .98 });
  100 |   const c1 = diagram.getByRole('button', { name: '交叉点 C1，正交叉' });
  101 |   const c2 = diagram.getByRole('button', { name: '交叉点 C2，正交叉' });
  102 |   await c1.focus();
  103 |   await c1.press('ArrowRight');
  104 |   await expect(c2).toBeFocused();
  105 |   await expect(c2).toHaveAttribute('aria-pressed', 'true');
  106 |   expect(await c2.evaluate(element => getComputedStyle(element).outlineStyle)).toBe('none');
  107 |   await c2.press('Enter');
  108 |   await page.getByRole('button', { name: '逐步推导', exact: true }).click();
  109 |   await expect(page.getByTestId('smoothing-contribution').locator('annotation')).toHaveText('-A^{5}-A');
  110 |   expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  111 | });
  112 | 
```