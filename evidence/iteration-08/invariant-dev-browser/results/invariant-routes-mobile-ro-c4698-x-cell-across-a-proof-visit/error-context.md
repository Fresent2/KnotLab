# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: invariant-routes.spec.ts >> mobile routes contain their formulas and preserve the selected Fox cell across a proof visit
- Location: tests/e2e/invariant-routes.spec.ts:69:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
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
      - button "导入工作文件" [ref=e39] [cursor=pointer]
      - button "导出当前闭辫" [ref=e43] [cursor=pointer]
      - button "显示设置" [ref=e48] [cursor=pointer]
      - button "切换深色主题" [ref=e52] [cursor=pointer]
  - main [ref=e56]:
    - main [ref=e58]:
      - generic [ref=e59]:
        - generic [ref=e60]:
          - text: 从一张图走到两个不变量
          - heading "不变量脉络" [level=1] [ref=e61]
          - paragraph [ref=e62]: 保持这张有向三叶结图不变。沿平滑态和走向 Jones，沿关系字与 Fox 微分走向 Alexander。
        - link "先学会读图" [ref=e63] [cursor=pointer]:
          - /url: "#course/read-diagram"
      - navigation "不变量路线" [ref=e66]:
        - button "Jones 路线" [ref=e67] [cursor=pointer]
        - button "Alexander 路线" [pressed] [ref=e68] [cursor=pointer]
        - button "二元 Kauffman" [ref=e69] [cursor=pointer]
        - button "历史与关系" [ref=e70] [cursor=pointer]
      - generic [ref=e71]:
        - complementary "两条路线共用的有向三叶结图" [ref=e72]:
          - generic [ref=e73]:
            - text: 共同输入 D
            - heading "同一张有向三叶结" [level=2] [ref=e74]
          - generic [ref=e75]:
            - group "平面纽结图" [ref=e76]:
              - button "纽结弧 x1，对应经线生成元 x1" [ref=e80] [cursor=pointer]:
                - generic: x1
              - button "纽结弧 x2，对应经线生成元 x2" [ref=e82] [cursor=pointer]:
                - generic: x2
              - button "纽结弧 x3，对应经线生成元 x3" [pressed] [ref=e84] [cursor=pointer]:
                - generic: x3
              - button "交叉点 C1，正交叉" [ref=e86] [cursor=pointer]:
                - generic: C1 +
              - button "交叉点 C2，正交叉" [pressed] [ref=e90] [cursor=pointer]:
                - generic "上穿股方向"
                - generic "下穿股方向"
                - generic: C2 +
              - button "交叉点 C3，正交叉" [ref=e94] [cursor=pointer]:
                - generic: C3 +
            - generic [ref=e98]: 下穿弧在交叉处断开
          - group "定位原图交叉" [ref=e101]:
            - button "C1 · +1" [ref=e102] [cursor=pointer]
            - button "C2 · +1" [pressed] [ref=e103] [cursor=pointer]
            - button "C3 · +1" [ref=e104] [cursor=pointer]
          - status [ref=e105]: 当前定位 C2 与生成弧 x3。箭头来自原图的同一全局取向。
          - group "定位真实生成弧" [ref=e106]:
            - button [ref=e107] [cursor=pointer]:
              - generic [ref=e110]:
                - math [ref=e112]:
                  - generic [ref=e115]:
                    - generic [ref=e116]: x
                    - generic [ref=e117]: "1"
                - generic [ref=e120]:
                  - text: x
                  - generic [ref=e121]: "1"
            - button [ref=e130] [cursor=pointer]:
              - generic [ref=e133]:
                - math [ref=e135]:
                  - generic [ref=e138]:
                    - generic [ref=e139]: x
                    - generic [ref=e140]: "2"
                - generic [ref=e143]:
                  - text: x
                  - generic [ref=e144]: "2"
            - button [pressed] [ref=e153] [cursor=pointer]:
              - generic [ref=e156]:
                - math [ref=e158]:
                  - generic [ref=e161]:
                    - generic [ref=e162]: x
                    - generic [ref=e163]: "3"
                - generic [ref=e166]:
                  - text: x
                  - generic [ref=e167]: "3"
          - generic [ref=e176]:
            - generic [ref=e177]:
              - term [ref=e178]: Jones
              - definition [ref=e179]:
                - generic [ref=e181]:
                  - math [ref=e183]:
                    - generic [ref=e185]:
                      - generic [ref=e186]: t
                      - generic [ref=e187]: +
                      - generic [ref=e188]:
                        - generic [ref=e189]: t
                        - generic [ref=e190]: "3"
                      - generic [ref=e191]: −
                      - generic [ref=e192]:
                        - generic [ref=e193]: t
                        - generic [ref=e194]: "4"
                  - generic [aria-hidden] [ref=e195]:
                    - generic [ref=e196]: t +
                    - generic [ref=e197]:
                      - generic [ref=e198]:
                        - text: t
                        - generic [ref=e199]: "3"
                      - text: −
                    - generic [ref=e206]:
                      - text: t
                      - generic [ref=e207]: "4"
            - generic [ref=e213]:
              - term [ref=e214]: Alexander
              - definition [ref=e215]:
                - generic [ref=e217]:
                  - math [ref=e219]:
                    - generic [ref=e221]:
                      - generic [ref=e222]:
                        - generic [ref=e223]: t
                        - generic [ref=e224]:
                          - generic [ref=e225]: −
                          - generic [ref=e226]: "1"
                      - generic [ref=e227]: −
                      - generic [ref=e228]: "1"
                      - generic [ref=e229]: +
                      - generic [ref=e230]: t
                  - generic [aria-hidden] [ref=e231]:
                    - generic [ref=e232]:
                      - generic [ref=e233]:
                        - text: t
                        - generic [ref=e234]: −1
                      - text: −
                    - generic [ref=e240]: 1 +
                    - generic [ref=e241]: t
          - group [ref=e242]:
            - generic "怎样确保两条路线真的使用同一图？" [ref=e243] [cursor=pointer]
        - generic [ref=e244]:
          - region "同图 Alexander 计算路线" [ref=e245]:
            - navigation "Alexander步骤" [ref=e246]:
              - button "1 生成弧与关系字" [ref=e247] [cursor=pointer]:
                - generic [ref=e248]: "1"
                - text: 生成弧与关系字
              - button "2 逐字 Fox 微分" [ref=e249] [cursor=pointer]:
                - generic [ref=e250]: "2"
                - text: 逐字 Fox 微分
              - button "3 Alexander 矩阵" [ref=e251] [cursor=pointer]:
                - generic [ref=e252]: "3"
                - text: Alexander 矩阵
              - button "4 取一个余子式" [ref=e253] [cursor=pointer]:
                - generic [ref=e254]: "4"
                - text: 取一个余子式
              - button "5 行列式与单位" [ref=e255] [cursor=pointer]:
                - generic [ref=e256]: "5"
                - text: 行列式与单位
              - button "6 核验这次计算" [ref=e257] [cursor=pointer]:
                - generic [ref=e258]: "6"
                - text: 核验这次计算
            - article [ref=e259]:
              - generic [ref=e260]: Alexander · 第 3 步
              - heading "Alexander 矩阵" [level=2] [ref=e261]
              - paragraph [ref=e262]: 把同一生成元列的前缀贡献相加，得到每个关系的一行。点一个格子，原图同时定位该关系交叉和该生成弧。
              - generic [ref=e265]:
                - math [ref=e267]:
                  - generic [ref=e269]:
                    - generic [ref=e270]:
                      - generic [ref=e271]: M
                      - generic [ref=e272]:
                        - generic [ref=e273]: c
                        - generic [ref=e274]: j
                    - generic [ref=e275]: =
                    - generic [ref=e276]: ab
                    - generic: ⁡
                    - generic: ⁣
                    - generic [ref=e277]:
                      - generic [ref=e278]: (
                      - generic [ref=e279]:
                        - generic [ref=e280]:
                          - generic [ref=e281]: ∂
                          - generic [ref=e282]:
                            - generic [ref=e283]: r
                            - generic [ref=e284]: c
                        - generic [ref=e285]:
                          - generic [ref=e286]: ∂
                          - generic [ref=e287]:
                            - generic [ref=e288]: x
                            - generic [ref=e289]: j
                      - generic [ref=e290]: )
                    - generic [ref=e291]: ","
                    - generic [ref=e292]:
                      - generic [ref=e293]: M
                      - generic [ref=e294]: c
                    - generic [ref=e295]: =
                    - generic [ref=e296]: (
                    - generic [ref=e297]: "1"
                    - generic [ref=e298]: −
                    - generic [ref=e299]:
                      - generic [ref=e300]: t
                      - generic [ref=e301]: ε
                    - generic [ref=e302]: )
                    - generic [ref=e303]:
                      - generic [ref=e304]: e
                      - generic [ref=e305]: o
                    - generic [ref=e306]: +
                    - generic [ref=e307]:
                      - generic [ref=e308]: t
                      - generic [ref=e309]: ε
                    - generic [ref=e310]:
                      - generic [ref=e311]: e
                      - generic [ref=e312]: u
                    - generic [ref=e313]: −
                    - generic [ref=e314]:
                      - generic [ref=e315]: e
                      - generic [ref=e316]: v
                - generic [aria-hidden] [ref=e317]:
                  - generic [ref=e318]:
                    - generic [ref=e319]:
                      - text: M
                      - generic [ref=e320]: cj
                    - text: =
                  - generic [ref=e329]:
                    - generic [ref=e330]: ab
                    - generic [ref=e331]:
                      - generic [ref=e332]: (
                      - generic [ref=e337]:
                        - generic [ref=e339]:
                          - text: ∂
                          - generic [ref=e340]:
                            - text: x
                            - generic [ref=e341]: j
                        - generic [ref=e351]:
                          - text: ∂
                          - generic [ref=e352]:
                            - text: r
                            - generic [ref=e353]: c
                      - generic [ref=e364]: )
                    - text: ","
                    - generic [ref=e365]:
                      - text: M
                      - generic [ref=e366]: c
                    - text: =
                  - generic [ref=e374]: (1 −
                  - generic [ref=e375]:
                    - generic [ref=e376]:
                      - text: t
                      - generic [ref=e377]: ε
                    - text: )
                    - generic [ref=e383]:
                      - text: e
                      - generic [ref=e384]: o
                    - text: +
                  - generic [ref=e392]:
                    - generic [ref=e393]:
                      - text: t
                      - generic [ref=e394]: ε
                    - generic [ref=e400]:
                      - text: e
                      - generic [ref=e401]: u
                    - text: −
                  - generic [ref=e410]:
                    - text: e
                    - generic [ref=e411]: v
              - table "完整 Alexander 矩阵" [ref=e420]:
                - rowgroup [ref=e421]:
                  - row [ref=e422]:
                    - columnheader "关系 / 生成元" [ref=e423]
                    - columnheader "定位生成弧 x1" [ref=e424]:
                      - button "定位生成弧 x1" [ref=e425] [cursor=pointer]:
                        - generic [ref=e427]:
                          - math [ref=e429]:
                            - generic [ref=e432]:
                              - generic [ref=e433]: x
                              - generic [ref=e434]: "1"
                          - generic [ref=e437]:
                            - text: x
                            - generic [ref=e438]: "1"
                    - columnheader "定位生成弧 x2" [ref=e447]:
                      - button "定位生成弧 x2" [ref=e448] [cursor=pointer]:
                        - generic [ref=e450]:
                          - math [ref=e452]:
                            - generic [ref=e455]:
                              - generic [ref=e456]: x
                              - generic [ref=e457]: "2"
                          - generic [ref=e460]:
                            - text: x
                            - generic [ref=e461]: "2"
                    - columnheader "定位生成弧 x3" [ref=e470]:
                      - button "定位生成弧 x3" [ref=e471] [cursor=pointer]:
                        - generic [ref=e473]:
                          - math [ref=e475]:
                            - generic [ref=e478]:
                              - generic [ref=e479]: x
                              - generic [ref=e480]: "3"
                          - generic [ref=e483]:
                            - text: x
                            - generic [ref=e484]: "3"
                - rowgroup [ref=e493]:
                  - row [ref=e494]:
                    - rowheader "C1" [ref=e495]:
                      - button "C1" [ref=e496] [cursor=pointer]
                    - cell [ref=e497]:
                      - button "矩阵 C1 x1" [ref=e498] [cursor=pointer]:
                        - generic [ref=e500]:
                          - math [ref=e502]:
                            - generic [ref=e504]:
                              - generic [ref=e505]: −
                              - generic [ref=e506]: "1"
                          - generic [ref=e508]: −1
                    - cell [ref=e509]:
                      - button "矩阵 C1 x2" [ref=e510] [cursor=pointer]:
                        - generic [ref=e512]:
                          - math [ref=e514]:
                            - generic [ref=e515]: t
                          - generic [ref=e519]: t
                    - cell [ref=e520]:
                      - button "矩阵 C1 x3" [ref=e521] [cursor=pointer]:
                        - generic [ref=e523]:
                          - math [ref=e525]:
                            - generic [ref=e527]:
                              - generic [ref=e528]: "1"
                              - generic [ref=e529]: −
                              - generic [ref=e530]: t
                          - generic [aria-hidden] [ref=e531]:
                            - generic [ref=e532]: 1 −
                            - generic [ref=e533]: t
                  - row [ref=e534]:
                    - rowheader "C2" [ref=e535]:
                      - button "C2" [ref=e536] [cursor=pointer]
                    - cell [ref=e537]:
                      - button "矩阵 C2 x1" [ref=e538] [cursor=pointer]:
                        - generic [ref=e540]:
                          - math [ref=e542]:
                            - generic [ref=e544]:
                              - generic [ref=e545]: "1"
                              - generic [ref=e546]: −
                              - generic [ref=e547]: t
                          - generic [aria-hidden] [ref=e548]:
                            - generic [ref=e549]: 1 −
                            - generic [ref=e550]: t
                    - cell [ref=e551]:
                      - button "矩阵 C2 x2" [ref=e552] [cursor=pointer]:
                        - generic [ref=e554]:
                          - math [ref=e556]:
                            - generic [ref=e558]:
                              - generic [ref=e559]: −
                              - generic [ref=e560]: "1"
                          - generic [ref=e562]: −1
                    - cell [ref=e563]:
                      - button "矩阵 C2 x3" [pressed] [ref=e564] [cursor=pointer]:
                        - generic [ref=e566]:
                          - math [ref=e568]:
                            - generic [ref=e569]: t
                          - generic [ref=e573]: t
                  - row [ref=e574]:
                    - rowheader "C3" [ref=e575]:
                      - button "C3" [ref=e576] [cursor=pointer]
                    - cell [ref=e577]:
                      - button "矩阵 C3 x1" [ref=e578] [cursor=pointer]:
                        - generic [ref=e580]:
                          - math [ref=e582]:
                            - generic [ref=e583]: t
                          - generic [ref=e587]: t
                    - cell [ref=e588]:
                      - button "矩阵 C3 x2" [ref=e589] [cursor=pointer]:
                        - generic [ref=e591]:
                          - math [ref=e593]:
                            - generic [ref=e595]:
                              - generic [ref=e596]: "1"
                              - generic [ref=e597]: −
                              - generic [ref=e598]: t
                          - generic [aria-hidden] [ref=e599]:
                            - generic [ref=e600]: 1 −
                            - generic [ref=e601]: t
                    - cell [ref=e602]:
                      - button "矩阵 C3 x3" [ref=e603] [cursor=pointer]:
                        - generic [ref=e605]:
                          - math [ref=e607]:
                            - generic [ref=e609]:
                              - generic [ref=e610]: −
                              - generic [ref=e611]: "1"
                          - generic [ref=e613]: −1
              - paragraph [ref=e614]:
                - text: 当前 C2 行的系数和为
                - generic [ref=e616]:
                  - math [ref=e618]:
                    - generic [ref=e619]: "0"
                  - generic [ref=e623]: "0"
                - text: 。若同一个生成元承担多个局部角色，其贡献已经相加，不能把角色当成永远不同的列。
              - generic [ref=e624]:
                - heading "C2，x3 这一格来自哪些字母？" [level=3] [ref=e625]
                - button "第 2 个字母：" [ref=e627] [cursor=pointer]:
                  - text: 第 2 个字母：
                  - generic [ref=e629]:
                    - math [ref=e631]:
                      - generic [ref=e632]: t
                    - generic [ref=e636]: t
              - navigation "本步定义与证明" [ref=e637]:
                - link "定义与约定" [ref=e638] [cursor=pointer]:
                  - /url: "#knowledge/alexander-matrix"
                - link "定理、证明与 Lean A" [ref=e641] [cursor=pointer]:
                  - /url: "#theorem/fox-wirtinger-row"
                  - text: 定理、证明与 Lean
                  - generic [ref=e645]: A
            - generic [ref=e646]:
              - button "上一步" [ref=e647] [cursor=pointer]
              - generic [ref=e650]: 3 / 6
              - button "下一步" [ref=e651] [cursor=pointer]
          - paragraph [ref=e654]: 这两条路线共享同一 Diagram，但使用不同构造。相同的不变量值也不保证两个结相同；本页没有一般结等价判定器。
      - paragraph [ref=e658]: 选中间量看来源，再进入定义与证明页核对范围。计算结果、自然语言论证和实际 Lean 回执分别提供不同证据。
  - contentinfo [ref=e659]:
    - generic [ref=e660]: 浏览器内精确计算
    - link "第三方许可" [ref=e662] [cursor=pointer]:
      - /url: /THIRD_PARTY_NOTICES.md
    - generic [ref=e663]:
      - text: Lean 4.24
      - generic [ref=e664]: ·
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
  15 |   await app.getByRole('button', { name: 'C1 · A 平滑', exact: true }).click();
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
> 81 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
     |                                                                                             ^ Error: expect(received).toBe(expected) // Object.is equality
  82 |   await page.screenshot({ path: testInfo.outputPath('fox-cell-mobile-390.png'), fullPage: true });
  83 |   await app.getByRole('navigation', { name: '不变量路线' }).getByRole('button', { name: '二元 Kauffman', exact: true }).click();
  84 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  85 |   await expect(app.locator('.katex-error')).toHaveCount(0);
  86 |   await page.screenshot({ path: testInfo.outputPath('kauffman-mobile-390.png'), fullPage: true });
  87 | });
  88 | 
```