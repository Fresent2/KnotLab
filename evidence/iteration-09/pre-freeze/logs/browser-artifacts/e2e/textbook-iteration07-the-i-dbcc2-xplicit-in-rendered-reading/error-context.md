# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: textbook-iteration07.spec.ts >> the inverse-meridian dictionary and exact experiment navigation remain explicit in rendered reading
- Location: tests/e2e/textbook-iteration07.spec.ts:50:1

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /#spatial\?example=trefoil$/
Received string:  "http://127.0.0.1:4173/#invariants"
Timeout: 5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    14 × locator resolved to <html lang="zh-CN" data-theme="light">…</html>
       - unexpected value "http://127.0.0.1:4173/#invariants"

```

```yaml
- banner:
  - strong: KnotLab
  - text: 纽结理论实验室
  - navigation "工作区":
    - button "课程学院"
    - button "图与几何"
    - button "知识图谱"
    - button "不变量脉络"
    - button "文献图书馆"
  - button "导入工作文件": 导入
  - button "导出当前闭辫": 导出
  - button "显示设置"
  - button "切换深色主题"
- main:
  - region "同图推导输入来源":
    - button "固定 12 点三叶参考" [pressed]
    - button "自由绘图当前输入" [disabled]
    - button "返回编辑当前绘图"
    - paragraph: 固定参考独立保留；要推导你自己的图，请从自由绘图工作台点击「送入同图推导」。
  - region "不变量脉络工作台":
    - text: 从一张图走到两个不变量
    - heading "不变量脉络" [level=1]
    - paragraph: 保持这张有向三叶结图不变。沿平滑态和走向 Jones，沿关系字与 Fox 微分走向 Alexander。
    - link "先学会读图":
      - /url: "#course/read-diagram"
    - navigation "不变量路线":
      - button "Jones 路线" [pressed]
      - button "Alexander 路线"
      - button "二元 Kauffman"
      - button "历史与关系"
    - complementary "两条路线共用的有向三叶结图":
      - text: 共同输入 D
      - heading "同一张有向三叶结" [level=2]
      - paragraph: 固定 12 点三叶参考 12 点 · 3 交叉 · 1 分支
      - group "平面纽结图":
        - button "交叉点 C1，正交叉" [pressed]: C1 +
        - button "交叉点 C2，正交叉": C2 +
        - button "交叉点 C3，正交叉": C3 +
      - text: 下穿弧在交叉处断开
      - group "定位原图交叉":
        - button "C1 · +1" [pressed]
        - button "C2 · +1"
        - button "C3 · +1"
      - status: 当前定位 C1。箭头来自原图的同一全局取向。
      - term: Jones
      - definition:
        - math: t + t 3 − t 4
      - term: Alexander
      - definition:
        - math: t − 1 − 1 + t
      - group: 怎样确保两条路线真的使用同一图？
    - region "同图 Jones 计算路线":
      - navigation "Jones步骤":
        - button "1 A / B 平滑"
        - button "2 八个状态"
        - button "3 相加得 bracket"
        - button "4 方向与归一化"
        - button "5 换成 Jones 的 t"
      - article:
        - text: Jones · 第 1 步
        - heading "A / B 平滑" [level=2]
        - paragraph: 点原图的交叉，再选 A 或 B 接法。这里只改平滑状态，原有向图 D 保持不变。
        - group "原图 C1 的平滑接法":
          - button "C1 · A 平滑" [pressed]:
            - img "A 平滑的端口配对": 0 1 2 3
            - text: C1 · A 平滑
          - button "C1 · B 平滑":
            - img "B 平滑的端口配对": 0 1 2 3
            - text: C1 · B 平滑
        - math: ⟨ D ⟩ = A ⟨ D A ⟩ + A − 1 ⟨ D B ⟩ , δ = − A 2 − A − 2
        - paragraph: A/B 由上穿、下穿及四端口的固定约定决定，不是“沿箭头平滑”。有向信息在后面的 writhe 校正中使用。
        - navigation "本步定义与证明":
          - link "定义与约定":
            - /url: "#knowledge/smoothing"
          - link "定理、证明与 Lean A":
            - /url: "#theorem/smoothing-state-count"
        - heading "状态 AAA · 2 个圈" [level=3]
        - paragraph: 沿着圈号点选，核对闭合路径。
        - group "当前平滑态":
          - button "平滑处 C1" [pressed]
          - button "平滑处 C2"
          - button "平滑处 C3"
          - button "第 1 圈"
          - button "第 2 圈"
        - math: A 3 δ 1 =
        - math: − A 5 − A
      - button "上一步" [disabled]
      - text: 1 / 5
      - button "下一步"
    - paragraph: 这两条路线共享同一 Diagram，但使用不同构造。相同的不变量值也不保证两个结相同；本页没有一般结等价判定器。
    - paragraph: 选中间量看来源，再进入定义与证明页核对范围。计算结果、自然语言论证和实际 Lean 回执分别提供不同证据。
- contentinfo:
  - text: 浏览器内精确计算
  - link "第三方许可":
    - /url: ./THIRD_PARTY_NOTICES.md
  - text: Lean 4.24 · 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | import audit from '../../data/knowledge/iteration-07/textbook-audit.json' with { type: 'json' };
  3  | import figures from '../../data/knowledge/iteration-07/figure-catalogue.json' with { type: 'json' };
  4  | 
  5  | test('eight deepened lectures expose every new section and four distinct answered activities', async ({ page }) => {
  6  |   const errors: string[] = [];
  7  |   page.on('pageerror', error => errors.push(error.message));
  8  |   for (const lesson of audit.lessons) {
  9  |     await page.goto('/#course/' + lesson.id);
  10 |     const article = page.locator('.course-article');
  11 |     for (const id of lesson.newSectionIds) await expect(article.locator('[data-lecture-section="' + id + '"]')).toHaveCount(1);
  12 |     const exercises = article.locator('.course-exercise').filter({ hasText: '（第七轮）' });
  13 |     await expect(exercises).toHaveCount(4);
  14 |     for (let i = 0; i < 4; i++) {
  15 |       const exercise = exercises.nth(i);
  16 |       await exercise.getByText('先看提示', { exact: true }).click();
  17 |       await exercise.getByText('核对答案与理由', { exact: true }).click();
  18 |       await expect(exercise.locator('details[open]')).toHaveCount(2);
  19 |       await expect(exercise.locator('details[open] p')).toHaveCount(2);
  20 |     }
  21 |     await expect(article.locator('.katex-error')).toHaveCount(0);
  22 |   }
  23 |   expect(errors).toEqual([]);
  24 | });
  25 | 
  26 | test('all ten original figures load in real lessons and support local enlargement at 390px in dark mode', async ({ page }) => {
  27 |   await page.setViewportSize({ width: 390, height: 844 });
  28 |   await page.goto('/#course/local-moves');
  29 |   await page.getByRole('button', { name: '切换深色主题', exact: true }).click();
  30 |   for (const item of figures.figures) {
  31 |     await page.goto('/#course/' + item.lessonIds[0]);
  32 |     const figure = page.locator('[data-figure-id="' + item.id + '"]').first();
  33 |     await figure.scrollIntoViewIfNeeded();
  34 |     await expect(figure.locator('img')).toBeVisible();
  35 |     await expect.poll(() => figure.locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(900);
  36 |     await figure.getByRole('button', { name: '放大图形', exact: true }).click();
  37 |     const sizes = await figure.locator('.textbook-figure-paper').evaluate(element => ({
  38 |       own: element.clientWidth, inner: element.scrollWidth, body: document.body.scrollWidth, viewport: innerWidth,
  39 |     }));
  40 |     expect(sizes.inner).toBeGreaterThan(sizes.own);
  41 |     expect(sizes.body).toBeLessThanOrEqual(sizes.viewport + 1);
  42 |     await figure.getByRole('button', { name: '适合页面', exact: true }).click();
  43 |     await figure.locator('summary').click();
  44 |     await expect(figure).toContainText(item.computed ? '由实际数学对象生成' : '数学构造示意');
  45 |     await expect(figure.locator('a[download]')).toHaveAttribute('href', new RegExp(item.path + '$'));
  46 |     await expect(figure.locator('.katex-error')).toHaveCount(0);
  47 |   }
  48 | });
  49 | 
  50 | test('the inverse-meridian dictionary and exact experiment navigation remain explicit in rendered reading', async ({ page }) => {
  51 |   await page.goto('/#course/diagram-wirtinger');
  52 |   const local = page.locator('[data-lecture-section="wirtinger-local"]');
  53 |   await expect(local).toContainText('几何正经线');
  54 |   await expect(local).toContainText('逆');
  55 |   const illustration = page.locator('[data-figure-id="meridian-handle-change"]');
  56 |   await illustration.locator('summary').click();
  57 |   await expect(illustration).toContainText('程序生成元');
  58 |   await expect(illustration).toContainText('反向');
  59 |   await page.goto('/#course/alexander-module');
  60 |   await expect(page.locator('[data-lecture-section="module-definition"]')).toContainText('几何正经线');
  61 |   await expect(page.locator('[data-lecture-section="module-definition"] .katex')).not.toHaveCount(0);
  62 |   await page.getByRole('link', { name: '进入本课的可修改实验 →', exact: true }).click();
> 63 |   // Iteration09 deepens this lesson with the shared-Diagram route. Keep the
     |                      ^ Error: expect(page).toHaveURL(expected) failed
  64 |   // original spatial deep link checked separately rather than erasing it.
  65 |   await expect(page).toHaveURL(/#invariants$/);
  66 |   await expect(page.getByTestId('ir-jones-result')).toBeVisible();
  67 |   await expect(page.getByTestId('ir-alexander-result')).toBeVisible();
  68 |   await page.goto('/#spatial?example=trefoil');
  69 |   await expect(page).toHaveURL(/#spatial\?example=trefoil$/);
  70 |   await expect(page.getByRole('region', { name: '三维空间纽结建模实验室', exact: true })).toBeVisible();
  71 |   await expect(page.getByTestId('spatial-counts')).toContainText('3 交叉');
  72 | });
  73 | 
```