# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: invariant-routes.spec.ts >> one original trefoil supplies eight clickable Jones states and exact term provenance
- Location: tests/e2e/invariant-routes.spec.ts:3:1

# Error details

```
Test timeout of 45000ms exceeded.
```

```
Error: locator.click: Test timeout of 45000ms exceeded.
Call log:
  - waiting for getByTestId('invariant-routes').getByRole('button', { name: 'C1 · A 平滑', exact: true })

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
    - main [ref=e60]:
      - generic [ref=e61]:
        - generic [ref=e62]:
          - text: 从一张图走到两个不变量
          - heading "不变量脉络" [level=1] [ref=e63]
          - paragraph [ref=e64]: 保持这张有向三叶结图不变。沿平滑态和走向 Jones，沿关系字与 Fox 微分走向 Alexander。
        - link "先学会读图" [ref=e65] [cursor=pointer]:
          - /url: "#course/read-diagram"
      - navigation "不变量路线" [ref=e68]:
        - button "Jones 路线" [pressed] [ref=e69] [cursor=pointer]
        - button "Alexander 路线" [ref=e70] [cursor=pointer]
        - button "二元 Kauffman" [ref=e71] [cursor=pointer]
        - button "历史与关系" [ref=e72] [cursor=pointer]
      - generic [ref=e73]:
        - complementary "两条路线共用的有向三叶结图" [ref=e74]:
          - generic [ref=e75]:
            - text: 共同输入 D
            - heading "同一张有向三叶结" [level=2] [ref=e76]
          - generic [ref=e77]:
            - group "平面纽结图" [ref=e78]:
              - button "交叉点 C1，正交叉" [pressed] [ref=e82] [cursor=pointer]:
                - generic "上穿股方向"
                - generic "下穿股方向"
                - generic: C1 +
              - button "交叉点 C2，正交叉" [ref=e86] [cursor=pointer]:
                - generic: C2 +
              - button "交叉点 C3，正交叉" [ref=e90] [cursor=pointer]:
                - generic: C3 +
            - generic [ref=e94]: 下穿弧在交叉处断开
          - group "定位原图交叉" [ref=e97]:
            - button "C1 · +1" [pressed] [ref=e98] [cursor=pointer]
            - button "C2 · +1" [ref=e99] [cursor=pointer]
            - button "C3 · +1" [ref=e100] [cursor=pointer]
          - status [ref=e101]: 当前定位 C1。箭头来自原图的同一全局取向。
          - generic [ref=e102]:
            - generic [ref=e103]:
              - term [ref=e104]: Jones
              - definition [ref=e105]:
                - generic [ref=e107]:
                  - math [ref=e109]:
                    - generic [ref=e111]:
                      - generic [ref=e112]: t
                      - generic [ref=e113]: +
                      - generic [ref=e114]:
                        - generic [ref=e115]: t
                        - generic [ref=e116]: "3"
                      - generic [ref=e117]: −
                      - generic [ref=e118]:
                        - generic [ref=e119]: t
                        - generic [ref=e120]: "4"
                  - generic [aria-hidden] [ref=e121]:
                    - generic [ref=e122]: t +
                    - generic [ref=e123]:
                      - generic [ref=e124]:
                        - text: t
                        - generic [ref=e125]: "3"
                      - text: −
                    - generic [ref=e132]:
                      - text: t
                      - generic [ref=e133]: "4"
            - generic [ref=e139]:
              - term [ref=e140]: Alexander
              - definition [ref=e141]:
                - generic [ref=e143]:
                  - math [ref=e145]:
                    - generic [ref=e147]:
                      - generic [ref=e148]:
                        - generic [ref=e149]: t
                        - generic [ref=e150]:
                          - generic [ref=e151]: −
                          - generic [ref=e152]: "1"
                      - generic [ref=e153]: −
                      - generic [ref=e154]: "1"
                      - generic [ref=e155]: +
                      - generic [ref=e156]: t
                  - generic [aria-hidden] [ref=e157]:
                    - generic [ref=e158]:
                      - generic [ref=e159]:
                        - text: t
                        - generic [ref=e160]: −1
                      - text: −
                    - generic [ref=e166]: 1 +
                    - generic [ref=e167]: t
          - group [ref=e168]:
            - generic "怎样确保两条路线真的使用同一图？" [ref=e169] [cursor=pointer]
        - generic [ref=e170]:
          - region "同图 Jones 计算路线" [ref=e171]:
            - navigation "Jones步骤" [ref=e172]:
              - button "1 A / B 平滑" [active] [ref=e173] [cursor=pointer]:
                - generic [ref=e174]: "1"
                - text: A / B 平滑
              - button "2 八个状态" [ref=e175] [cursor=pointer]:
                - generic [ref=e176]: "2"
                - text: 八个状态
              - button "3 相加得 bracket" [ref=e177] [cursor=pointer]:
                - generic [ref=e178]: "3"
                - text: 相加得 bracket
              - button "4 方向与归一化" [ref=e179] [cursor=pointer]:
                - generic [ref=e180]: "4"
                - text: 方向与归一化
              - button "5 换成 Jones 的 t" [ref=e181] [cursor=pointer]:
                - generic [ref=e182]: "5"
                - text: 换成 Jones 的 t
            - article [ref=e183]:
              - generic [ref=e184]: Jones · 第 1 步
              - heading "A / B 平滑" [level=2] [ref=e185]
              - paragraph [ref=e186]: 点原图的交叉，再选 A 或 B 接法。这里只改平滑状态，原有向图 D 保持不变。
              - group "原图 C1 的平滑接法" [ref=e187]:
                - button [ref=e188] [cursor=pointer]:
                  - img "A 平滑的端口配对" [ref=e189]:
                    - generic [ref=e196]: "0"
                    - generic [ref=e197]: "1"
                    - generic [ref=e198]: "2"
                    - generic [ref=e199]: "3"
                  - text: C1 · A 平滑
                - button [pressed] [ref=e200] [cursor=pointer]:
                  - img "B 平滑的端口配对" [ref=e201]:
                    - generic [ref=e208]: "0"
                    - generic [ref=e209]: "1"
                    - generic [ref=e210]: "2"
                    - generic [ref=e211]: "3"
                  - text: C1 · B 平滑
              - generic [ref=e214]:
                - math [ref=e216]:
                  - generic [ref=e218]:
                    - generic [ref=e219]: ⟨
                    - generic [ref=e220]: D
                    - generic [ref=e221]: ⟩
                    - generic [ref=e222]: =
                    - generic [ref=e223]: A
                    - generic [ref=e224]: ⟨
                    - generic [ref=e225]:
                      - generic [ref=e226]: D
                      - generic [ref=e227]: A
                    - generic [ref=e228]: ⟩
                    - generic [ref=e229]: +
                    - generic [ref=e230]:
                      - generic [ref=e231]: A
                      - generic [ref=e232]:
                        - generic [ref=e233]: −
                        - generic [ref=e234]: "1"
                    - generic [ref=e235]: ⟨
                    - generic [ref=e236]:
                      - generic [ref=e237]: D
                      - generic [ref=e238]: B
                    - generic [ref=e239]: ⟩
                    - generic [ref=e240]: ","
                    - generic [ref=e241]: δ
                    - generic [ref=e242]: =
                    - generic [ref=e243]: −
                    - generic [ref=e244]:
                      - generic [ref=e245]: A
                      - generic [ref=e246]: "2"
                    - generic [ref=e247]: −
                    - generic [ref=e248]:
                      - generic [ref=e249]: A
                      - generic [ref=e250]:
                        - generic [ref=e251]: −
                        - generic [ref=e252]: "2"
                - generic [aria-hidden] [ref=e253]:
                  - generic [ref=e254]: ⟨D⟩ =
                  - generic [ref=e255]:
                    - text: A⟨
                    - generic [ref=e256]:
                      - text: D
                      - generic [ref=e257]: A
                    - text: ⟩ +
                  - generic [ref=e265]:
                    - generic [ref=e266]:
                      - text: A
                      - generic [ref=e267]: −1
                    - text: ⟨
                    - generic [ref=e273]:
                      - text: D
                      - generic [ref=e274]: B
                    - text: ⟩, δ =
                  - generic [ref=e282]:
                    - text: −
                    - generic [ref=e283]:
                      - text: A
                      - generic [ref=e284]: "2"
                    - text: −
                  - generic [ref=e290]:
                    - text: A
                    - generic [ref=e291]: −2
              - paragraph [ref=e297]: A/B 由上穿、下穿及四端口的固定约定决定，不是“沿箭头平滑”。有向信息在后面的 writhe 校正中使用。
              - navigation "本步定义与证明" [ref=e298]:
                - link "定义与约定" [ref=e299] [cursor=pointer]:
                  - /url: "#knowledge/smoothing"
                - link "定理、证明与 Lean A" [ref=e302] [cursor=pointer]:
                  - /url: "#theorem/smoothing-state-count"
                  - text: 定理、证明与 Lean
                  - generic [ref=e306]: A
              - generic [ref=e307]:
                - generic [ref=e308]:
                  - heading "状态 BBB · 3 个圈" [level=3] [ref=e309]
                  - paragraph [ref=e310]: 沿着圈号点选，核对闭合路径。
                - group "当前平滑态" [ref=e312]:
                  - button "平滑处 C1" [pressed] [ref=e316] [cursor=pointer]
                  - button "平滑处 C2" [ref=e318] [cursor=pointer]
                  - button "平滑处 C3" [ref=e320] [cursor=pointer]
                  - button "第 1 圈" [ref=e322] [cursor=pointer]:
                    - generic [aria-hidden]: "1"
                  - button "第 2 圈" [ref=e324] [cursor=pointer]:
                    - generic [aria-hidden]: "2"
                  - button "第 3 圈" [ref=e326] [cursor=pointer]:
                    - generic [aria-hidden]: "3"
                - generic [ref=e328]:
                  - generic [ref=e330]:
                    - math [ref=e332]:
                      - generic [ref=e334]:
                        - generic [ref=e335]:
                          - generic [ref=e336]: A
                          - generic [ref=e337]:
                            - generic [ref=e338]: −
                            - generic [ref=e339]: "3"
                        - generic [ref=e340]:
                          - generic [ref=e341]: δ
                          - generic [ref=e342]: "2"
                        - generic [ref=e343]: =
                    - generic [ref=e345]:
                      - generic [ref=e346]:
                        - text: A
                        - generic [ref=e347]: −3
                      - generic [ref=e353]:
                        - text: δ
                        - generic [ref=e354]: "2"
                      - text: =
                  - generic [ref=e361]:
                    - math [ref=e363]:
                      - generic [ref=e365]:
                        - generic [ref=e366]: A
                        - generic [ref=e367]: +
                        - generic [ref=e368]: "2"
                        - generic [ref=e369]:
                          - generic [ref=e370]: A
                          - generic [ref=e371]:
                            - generic [ref=e372]: −
                            - generic [ref=e373]: "3"
                        - generic [ref=e374]: +
                        - generic [ref=e375]:
                          - generic [ref=e376]: A
                          - generic [ref=e377]:
                            - generic [ref=e378]: −
                            - generic [ref=e379]: "7"
                    - generic [aria-hidden] [ref=e380]:
                      - generic [ref=e381]: A +
                      - generic [ref=e382]:
                        - text: "2"
                        - generic [ref=e383]:
                          - text: A
                          - generic [ref=e384]: −3
                        - text: +
                      - generic [ref=e391]:
                        - text: A
                        - generic [ref=e392]: −7
            - generic [ref=e398]:
              - button "上一步" [disabled] [ref=e399]
              - generic [ref=e402]: 1 / 5
              - button "下一步" [ref=e403] [cursor=pointer]
          - paragraph [ref=e406]: 这两条路线共享同一 Diagram，但使用不同构造。相同的不变量值也不保证两个结相同；本页没有一般结等价判定器。
      - paragraph [ref=e410]: 选中间量看来源，再进入定义与证明页核对范围。计算结果、自然语言论证和实际 Lean 回执分别提供不同证据。
  - contentinfo [ref=e411]:
    - generic [ref=e412]: 浏览器内精确计算
    - link "第三方许可" [ref=e414] [cursor=pointer]:
      - /url: /THIRD_PARTY_NOTICES.md
    - generic [ref=e415]:
      - text: Lean 4.24
      - generic [ref=e416]: ·
      - text: 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | 
  3  | test('one original trefoil supplies eight clickable Jones states and exact term provenance', async ({ page }, testInfo) => {
  4  |   await page.goto('/#invariants');
  5  |   const app = page.getByTestId('invariant-routes');
  6  |   await expect(app.getByTestId('ir-jones-result')).toBeVisible();
  7  |   await expect(app.getByTestId('ir-alexander-result')).toBeVisible();
  8  |   await app.getByRole('navigation', { name: 'Jones步骤' }).getByRole('button', { name: /八个状态/ }).click();
  9  |   const states = app.getByRole('table', { name: '同图的全部八个平滑状态' });
  10 |   await expect(states.locator('tbody tr')).toHaveCount(8);
  11 |   await states.getByRole('button', { name: 'BBB', exact: true }).click();
  12 |   await expect(app.locator('.ir-smoothing-result h3')).toContainText('状态 BBB');
  13 |   await page.screenshot({ path: testInfo.outputPath('jones-states-desktop.png'), fullPage: true });
  14 |   await app.getByRole('navigation', { name: 'Jones步骤' }).getByRole('button', { name: /A \/ B 平滑/ }).click();
> 15 |   await app.getByRole('button', { name: 'C1 · A 平滑', exact: true }).click();
     |                                                                     ^ Error: locator.click: Test timeout of 45000ms exceeded.
  16 |   await expect(app.locator('.ir-smoothing-result h3')).toContainText('状态 ABB');
  17 |   await app.getByRole('navigation', { name: 'Jones步骤' }).getByRole('button', { name: /换成 Jones 的 t/ }).click();
  18 |   await app.getByRole('group', { name: 'Jones 逐项换元' }).getByRole('button').first().click();
  19 |   await expect(app.getByTestId('ir-jones-term-trace')).toContainText('bracket 系数');
  20 |   await app.getByTestId('ir-jones-term-trace').getByRole('button').first().click();
  21 |   await expect(states).toBeVisible();
  22 |   await expect(app.locator('.katex-error')).toHaveCount(0);
  23 | });
  24 | 
  25 | test('Fox words, negative prefixes and matrix/minor cells locate the same actual crossing and generator arc', async ({ page }, testInfo) => {
  26 |   await page.goto('/#invariants');
  27 |   const app = page.getByTestId('invariant-routes');
  28 |   await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: 'Alexander 路线', exact: true }).click();
  29 |   const steps = app.getByRole('navigation', { name: 'Alexander步骤' });
  30 |   await steps.getByRole('button', { name: /Alexander 矩阵/ }).click();
  31 |   await app.getByRole('button', { name: '矩阵 C2 x3', exact: true }).click();
  32 |   await expect(app.getByTestId('ir-selection')).toContainText('C2 与生成弧 x3');
  33 |   await expect(app.locator('.wirtinger-arc-handle.is-selected')).toHaveAttribute('aria-label', /纽结弧 x3/);
  34 |   await expect(app.locator('.ir-shared-diagram .crossing-handle[aria-pressed="true"]')).toHaveCount(1);
  35 |   await page.screenshot({ path: testInfo.outputPath('fox-cell-desktop.png'), fullPage: true });
  36 |   await steps.getByRole('button', { name: /逐字 Fox 微分/ }).click();
  37 |   await app.locator('.ir-fox-prefix tbody tr').nth(2).getByRole('button').first().click();
  38 |   await expect(app.getByTestId('ir-fox-prefix-explanation')).toContainText('负字母');
  39 |   await steps.getByRole('button', { name: /取一个余子式/ }).click();
  40 |   await app.getByRole('button', { name: '余子式 C1 x1', exact: true }).click();
  41 |   await expect(app.getByTestId('ir-selection')).toContainText('C1 与生成弧 x1');
  42 |   await expect(app.getByRole('link', { name: /定理、证明与 Lean/ })).toHaveAttribute('href', '#theorem/alexander-cofactor-theorem');
  43 |   await steps.getByRole('button', { name: /核验这次计算/ }).click();
  44 |   await expect(app.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true })).toBeEnabled();
  45 |   await expect(app.getByTestId('drawing-fox-certificate-status')).toContainText('尚未提交');
  46 |   await expect(app.locator('.katex-error')).toHaveCount(0);
  47 | });
  48 | 
  49 | test('the four Kauffman panels preserve exact outside wiring and distinguish rule calculations from a general evaluator', async ({ page }, testInfo) => {
  50 |   await page.goto('/#invariants');
  51 |   const app = page.getByTestId('invariant-routes');
  52 |   await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: '二元 Kauffman', exact: true }).click();
  53 |   const panels = app.locator('.ir-four-diagrams svg');
  54 |   await expect(panels).toHaveCount(4);
  55 |   const outside = await panels.evaluateAll(nodes => nodes.map(node => [...node.querySelectorAll('.ir-outside path')].map(path => path.getAttribute('d'))));
  56 |   expect(outside.slice(1)).toEqual([outside[0], outside[0], outside[0]]);
  57 |   await expect(app).toContainText('无向局部关系');
  58 |   await app.getByRole('button', { name: '负卷曲', exact: true }).click();
  59 |   await expect(app.getByTestId('kauffman-curl-ledger')).toContainText('负');
  60 |   await expect(app.getByTestId('kauffman-curl-ledger').locator('li').last().locator('[data-math-source]')).toHaveAttribute('data-math-source', /\(a\)\(a\^\{-1\}\)=1$/);
  61 |   await page.screenshot({ path: testInfo.outputPath('kauffman-negative-curl-desktop.png'), fullPage: true });
  62 |   await app.getByRole('button', { name: '无卷曲单圆', exact: true }).click();
  63 |   await expect(app.getByRole('img', { name: '有向的无卷曲单圆', exact: true })).toBeVisible();
  64 |   await expect(app).toContainText('没有实现任意输入的二元 Kauffman 多项式');
  65 |   await expect(app.getByRole('link', { name: /定理、证明与 Lean/ })).toHaveAttribute('href', '#theorem/kauffman-ri-normalization');
  66 |   await expect(app.locator('.katex-error')).toHaveCount(0);
  67 | });
  68 | 
  69 | test('mobile routes contain their formulas and preserve the selected Fox cell across a proof visit', async ({ page }, testInfo) => {
  70 |   await page.setViewportSize({ width: 390, height: 844 });
  71 |   await page.goto('/#invariants');
  72 |   const app = page.getByTestId('invariant-routes');
  73 |   await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: 'Alexander 路线', exact: true }).click();
  74 |   await app.getByRole('navigation', { name: 'Alexander步骤' }).getByRole('button', { name: /Alexander 矩阵/ }).click();
  75 |   await app.getByRole('button', { name: '矩阵 C2 x3', exact: true }).click();
  76 |   const proof = app.getByRole('link', { name: /定理、证明与 Lean/ });
  77 |   await proof.click();
  78 |   await expect(page).toHaveURL(/#theorem\/fox-wirtinger-row$/);
  79 |   await page.goBack();
  80 |   await expect(app.getByTestId('ir-selection')).toContainText('C2 与生成弧 x3');
  81 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  82 |   await page.screenshot({ path: testInfo.outputPath('fox-cell-mobile-390.png'), fullPage: true });
  83 |   await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: '二元 Kauffman', exact: true }).click();
  84 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  85 |   await expect(app.locator('.katex-error')).toHaveCount(0);
  86 |   await page.screenshot({ path: testInfo.outputPath('kauffman-mobile-390.png'), fullPage: true });
  87 | });
  88 | 
```