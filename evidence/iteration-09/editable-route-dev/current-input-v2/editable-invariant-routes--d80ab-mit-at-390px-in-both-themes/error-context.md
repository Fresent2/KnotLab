# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: editable-invariant-routes.spec.ts >> a real 12-crossing upload renders bounded pages, all original labels and a certificate limit at 390px in both themes
- Location: tests/e2e/editable-invariant-routes.spec.ts:92:1

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4193/#draw
Call log:
  - navigating to "http://127.0.0.1:4193/#draw", waiting until "load"

```

# Test source

```ts
  1   | import { readFileSync } from 'node:fs';
  2   | import { expect, test, type Page } from '@playwright/test';
  3   | import { makeDrawingExample } from '../../packages/geometry-engine/drawing-examples';
  4   | import { calculateDrawing } from '../../packages/polynomial-engine/drawing-calculation';
  5   | import { createInvariantDrawingInput } from '../../apps/web/src/components/drawing-invariant-input';
  6   | import { twelveCrossingDrawing } from '../fixtures/twelve-crossing-drawing';
  7   | import { drawTrefoilByMouse, drawingStudio } from './drawing-support';
  8   | 
  9   | const routes = (page: Page) => page.getByTestId('invariant-routes');
  10  | const source = (page: Page) => page.getByRole('region', { name: '同图推导输入来源', exact: true });
  11  | const send = (page: Page) => drawingStudio(page).getByRole('button', { name: '送入同图推导', exact: true }).click();
  12  | const edit = (page: Page) => source(page).getByRole('button', { name: '返回编辑当前绘图', exact: true }).click();
  13  | const alexander = async (page: Page) => routes(page).getByRole('button', { name: 'Alexander 路线', exact: true }).click();
  14  | const foxStep = async (page: Page, label: string) => routes(page).getByRole('navigation', { name: 'Alexander步骤' }).getByRole('button', { name: new RegExp(label) }).click();
  15  | 
  16  | test('a mouse-drawn knot supplies both current routes, and edit, undo, redo and a new same-geometry handoff revoke the old ledger', async ({ page }, info) => {
  17  |   test.setTimeout(90_000);
  18  |   await page.goto('/#draw');
  19  |   await drawTrefoilByMouse(page);
  20  |   const curve = await drawingStudio(page).getByTestId('drawing-curve').getAttribute('d');
  21  |   await send(page);
  22  |   await expect(routes(page).getByTestId('ir-input-identity')).toContainText('发送 #1');
  23  |   await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  24  |   await expect(routes(page).getByTestId('ir-alexander-result').locator('annotation')).toHaveText('t^{-1}-1+t');
  25  |   await routes(page).getByText('怎样确保两条路线真的使用同一图？', { exact: true }).click();
  26  |   await expect(routes(page).getByTestId('ir-shared-diagram-check')).toContainText('输入一致');
  27  |   const downloaded = page.waitForEvent('download');
  28  |   await routes(page).getByRole('button', { name: '下载输入与完整计算账本', exact: true }).click();
  29  |   const ledger = JSON.parse(readFileSync((await (await downloaded).path())!, 'utf8'));
  30  |   expect(ledger.identity).toMatchObject({ source: 'current-drawing', intent: 1 });
  31  |   expect(ledger.result.comparison).toBeUndefined();
  32  |   expect(ledger.input.components[0].points).toHaveLength(12);
  33  |   const independentlyBound = createInvariantDrawingInput(ledger.input, 1, ledger.identity.sourceRevision);
  34  |   expect(ledger.diagram).toEqual(independentlyBound.diagram);
  35  |   expect(ledger.result).toEqual(calculateDrawing(independentlyBound.drawing, independentlyBound.inputKey));
  36  |   await info.attach('actual mouse drawing and same-Diagram ledger', { body: JSON.stringify(ledger, null, 2), contentType: 'application/json' });
  37  |   await alexander(page); await foxStep(page, 'Alexander 矩阵');
  38  |   await routes(page).getByRole('button', { name: '矩阵 C2 x3', exact: true }).click();
  39  |   await expect(routes(page).getByTestId('ir-selection')).toContainText('C2 与生成弧 x3');
  40  |   await routes(page).getByRole('link', { name: /定理、证明与 Lean/ }).click();
  41  |   await page.goBack();
  42  |   await expect(routes(page).getByTestId('ir-selection')).toContainText('C2 与生成弧 x3');
  43  |   await page.screenshot({ path: info.outputPath('mouse-current-fox-matrix.png'), fullPage: true });
  44  |   await edit(page);
  45  |   await expect(drawingStudio(page).getByTestId('drawing-curve')).toHaveAttribute('d', curve!);
  46  |   await drawingStudio(page).getByRole('button', { name: '镜像', exact: true }).click();
  47  |   await page.getByRole('button', { name: '不变量脉络', exact: true }).click();
  48  |   await expect(routes(page).getByTestId('ir-input-revoked')).toBeVisible();
  49  |   await expect(routes(page).getByTestId('ir-jones-result')).toHaveCount(0);
  50  |   await expect(routes(page).getByTestId('drawing-fox-certificate-status')).toHaveCount(0);
  51  |   await edit(page); await send(page);
  52  |   await expect(routes(page).getByTestId('ir-input-identity')).toContainText('发送 #2');
  53  |   await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('-t^{-4}+t^{-3}+t^{-1}');
  54  |   await edit(page); await drawingStudio(page).getByRole('button', { name: '撤销绘图', exact: true }).click(); await send(page);
  55  |   await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  56  |   await edit(page); await drawingStudio(page).getByRole('button', { name: '重做绘图', exact: true }).click(); await send(page);
  57  |   await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('-t^{-4}+t^{-3}+t^{-1}');
  58  |   await edit(page); await send(page);
  59  |   await expect(routes(page).getByTestId('ir-input-identity')).toContainText('发送 #5');
  60  |   await routes(page).getByRole('button', { name: '二元 Kauffman', exact: true }).click();
  61  |   await expect(routes(page).getByTestId('ir-kauffman-reference-only')).toContainText('没有为这次自由绘图求二元 F');
  62  |   await source(page).getByRole('button', { name: '固定 12 点三叶参考', exact: true }).click();
  63  |   await expect(routes(page).getByTestId('ir-input-identity')).toHaveText(/固定 12 点三叶参考/);
  64  |   await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  65  | });
  66  | 
  67  | test('current zero-crossing and one-crossing diagrams expose their actual empty minors, while a link keeps only Jones', async ({ page }, info) => {
  68  |   await page.goto('/#draw?example=unknot'); await send(page);
  69  |   await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('1');
  70  |   await expect(routes(page).getByRole('group', { name: '定位原图交叉' }).getByRole('button')).toHaveCount(0);
  71  |   await expect(routes(page).getByText('空选择', { exact: false }).first()).toBeVisible();
  72  |   await alexander(page);
  73  |   await routes(page).getByRole('group', { name: '定位真实生成弧' }).getByRole('button', { name: '定位生成弧 x1', exact: true }).click();
  74  |   await expect(routes(page).locator('.wirtinger-arc-handle.is-selected')).toHaveCount(1);
  75  |   await foxStep(page, 'Alexander 矩阵'); await expect(routes(page).getByTestId('ir-zero-crossing-fox')).toContainText('0×1');
  76  |   await foxStep(page, '取一个余子式'); await expect(routes(page).getByTestId('ir-zero-crossing-fox')).toContainText('deletedRow 为 null');
  77  |   await foxStep(page, '行列式与单位'); await expect(routes(page).getByTestId('ir-zero-crossing-fox')).toContainText('空方阵行列式定义为 1');
  78  |   await foxStep(page, '核验这次计算'); await expect(routes(page).getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true })).toBeEnabled();
  79  |   await page.screenshot({ path: info.outputPath('current-zero-crossing-boundary.png'), fullPage: true });
  80  |   await edit(page); await drawingStudio(page).getByLabel('绘图教学案例').selectOption('ri-unknot'); await send(page); await alexander(page);
  81  |   await foxStep(page, '取一个余子式'); await expect(routes(page)).toContainText('本次删行列后是 0×0 空方阵');
  82  |   await foxStep(page, '行列式与单位'); await expect(routes(page)).toContainText('没有首行展开项');
  83  |   await expect(routes(page).getByRole('table', { name: '余子式行列式展开' })).toHaveCount(0);
  84  |   await edit(page); await drawingStudio(page).getByLabel('绘图教学案例').selectOption('hopf');
  85  |   await expect(drawingStudio(page).getByTestId('drawing-invariant-availability')).toContainText('多分支');
  86  |   await send(page); await expect(routes(page).getByTestId('ir-jones-result')).toBeVisible(); await alexander(page);
  87  |   await expect(routes(page).getByRole('alert')).toContainText('只支持单分支');
  88  |   await expect(routes(page).getByTestId('ir-alexander-result')).toHaveCount(0);
  89  |   await expect(routes(page).getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true })).toHaveCount(0);
  90  | });
  91  | 
  92  | test('a real 12-crossing upload renders bounded pages, all original labels and a certificate limit at 390px in both themes', async ({ page }, info) => {
  93  |   test.setTimeout(90_000);
  94  |   await page.setViewportSize({ width: 390, height: 844 });
> 95  |   await page.goto('/#draw');
      |              ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4193/#draw
  96  |   await drawingStudio(page).getByLabel('导入自定义纽结文件').setInputFiles({ name: 'twelve-crossings.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(twelveCrossingDrawing())) });
  97  |   await expect(drawingStudio(page).getByTestId('drawing-validation')).toContainText('图已通过检查'); await send(page);
  98  |   await expect(routes(page).getByTestId('ir-jones-result')).toBeVisible();
  99  |   await expect(routes(page).getByTestId('ir-input-identity')).toContainText('12 交叉');
  100 |   await routes(page).getByRole('navigation', { name: 'Jones步骤' }).getByRole('button', { name: /全部平滑状态/ }).click();
  101 |   const table = routes(page).getByRole('table', { name: '当前图的全部平滑状态' });
  102 |   await expect(table.locator('tbody tr')).toHaveCount(32); await expect(table.locator('thead')).toContainText('C12');
  103 |   await routes(page).getByLabel('状态分页页码').selectOption('127');
  104 |   await expect(routes(page).getByRole('navigation', { name: '状态分页', exact: true })).toContainText('4065–4096 / 4096');
  105 |   await table.getByRole('button', { name: 'BBBBBBBBBBBB', exact: true }).click();
  106 |   await expect(routes(page).locator('.ir-smoothing-result h3')).toContainText('BBBBBBBBBBBB');
  107 |   await expect(routes(page).locator('.katex-error')).toHaveCount(0);
  108 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  109 |   await page.screenshot({ path: info.outputPath('current-12-crossing-page128-light-390.png'), fullPage: true });
  110 |   await page.getByRole('button', { name: '切换深色主题', exact: true }).click();
  111 |   await alexander(page); await foxStep(page, 'Alexander 矩阵');
  112 |   await routes(page).getByRole('button', { name: '矩阵 C12 x12', exact: true }).click();
  113 |   await expect(routes(page).getByTestId('ir-selection')).toContainText('C12 与生成弧 x12');
  114 |   const scroll = routes(page).locator('.ir-table-scroll');
  115 |   expect(await scroll.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  116 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  117 |   await page.screenshot({ path: info.outputPath('current-12-crossing-matrix-dark-390.png'), fullPage: true });
  118 |   await foxStep(page, '核验这次计算');
  119 |   await expect(routes(page).getByTestId('drawing-fox-certificate-limit')).toContainText('6');
  120 |   await expect(routes(page).getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true })).toBeDisabled();
  121 | });
  122 | 
  123 | test('unknown crossings never create a current route input, and later real file reads cannot overwrite a newer import', async ({ page }) => {
  124 |   await page.addInitScript(() => {
  125 |     const actual = File.prototype.text;
  126 |     const queued: Array<(() => void) | undefined> = [];
  127 |     (window as unknown as { __fileReads: { count: () => number; release: (index: number) => void } }).__fileReads = {
  128 |       count: () => queued.length, release: index => { const resolve = queued[index]; queued[index] = undefined; resolve?.(); },
  129 |     };
  130 |     File.prototype.text = async function () { const text = await actual.call(this); await new Promise<void>(resolve => queued.push(resolve)); return text; };
  131 |   });
  132 |   await page.goto('/#draw?example=trefoil'); await send(page);
  133 |   await expect(routes(page).getByTestId('ir-jones-result')).toBeVisible(); await edit(page);
  134 |   const input = drawingStudio(page).getByLabel('导入自定义纽结文件');
  135 |   const unknown = { ...makeDrawingExample('trefoil'), choices: {} };
  136 |   await input.setInputFiles({ name: 'unknown.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(unknown)) });
  137 |   await expect.poll(() => page.evaluate(() => (window as unknown as { __fileReads: { count: () => number } }).__fileReads.count())).toBe(1);
  138 |   await page.evaluate(() => (window as unknown as { __fileReads: { release: (index: number) => void } }).__fileReads.release(0));
  139 |   await expect(drawingStudio(page).getByTestId('drawing-invariant-availability')).toContainText('交叉等待确认');
  140 |   await expect(drawingStudio(page).getByRole('button', { name: '送入同图推导', exact: true })).toBeDisabled();
  141 |   await input.setInputFiles({ name: 'old-trefoil.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(makeDrawingExample('trefoil'))) });
  142 |   await expect.poll(() => page.evaluate(() => (window as unknown as { __fileReads: { count: () => number } }).__fileReads.count())).toBe(2);
  143 |   await input.setInputFiles({ name: 'new-eight.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(makeDrawingExample('figure-eight'))) });
  144 |   await expect.poll(() => page.evaluate(() => (window as unknown as { __fileReads: { count: () => number } }).__fileReads.count())).toBe(3);
  145 |   await page.evaluate(() => (window as unknown as { __fileReads: { release: (index: number) => void } }).__fileReads.release(2));
  146 |   await expect(drawingStudio(page).locator('[data-crossing]')).toHaveCount(4);
  147 |   await page.evaluate(() => (window as unknown as { __fileReads: { release: (index: number) => void } }).__fileReads.release(1));
  148 |   await expect(drawingStudio(page).locator('[data-crossing]')).toHaveCount(4);
  149 |   await send(page); await expect(routes(page).getByTestId('ir-input-identity')).toContainText('八字结');
  150 |   await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('t^{-2}-t^{-1}+1-t+t^{2}');
  151 |   await alexander(page); await foxStep(page, '逐字 Fox 微分');
  152 |   await routes(page).getByRole('group', { name: '定位原图交叉' }).getByRole('button', { name: /C4/ }).click();
  153 |   const negative = routes(page).locator('.ir-fox-prefix tbody tr').filter({ has: page.locator('[data-math-source$="^{-1}"]') }).first();
  154 |   await negative.getByRole('button').first().click();
  155 |   await expect(routes(page).getByTestId('ir-fox-prefix-explanation')).toContainText('负字母');
  156 |   await foxStep(page, '取一个余子式'); await expect(routes(page).getByRole('button', { name: '余子式 C3 x3', exact: true })).toBeVisible();
  157 | });
  158 | 
  159 | test('cancellation and a new equal-geometry intent cannot receive a held old real Worker result', async ({ page }) => {
  160 |   await page.addInitScript(() => {
  161 |     const Native = Worker, queued: Array<(() => void) | undefined> = [], keys: string[] = [];
  162 |     (window as unknown as { __routeWorkers: { keys: string[]; release: (index: number) => void } }).__routeWorkers = {
  163 |       keys, release: index => { const callback = queued[index]; queued[index] = undefined; callback?.(); },
  164 |     };
  165 |     window.Worker = class extends Native {
  166 |       constructor(url: string | URL, options?: WorkerOptions) {
  167 |         super(url, options); if (!String(url).includes('drawing.worker')) return;
  168 |         let callback: ((this: Worker, event: MessageEvent) => unknown) | null = null;
  169 |         Object.defineProperty(this, 'onmessage', { configurable: true, get: () => callback, set: value => { callback = value; } });
  170 |         this.addEventListener('message', event => { keys.push(event.data.requestKey); const saved = callback; queued.push(() => saved?.call(this, event)); });
  171 |       }
  172 |     };
  173 |   });
  174 |   const count = () => page.evaluate(() => (window as unknown as { __routeWorkers: { keys: string[] } }).__routeWorkers.keys.length);
  175 |   const release = (index: number) => page.evaluate(index => (window as unknown as { __routeWorkers: { release: (index: number) => void } }).__routeWorkers.release(index), index);
  176 |   await page.goto('/#draw?example=trefoil'); await send(page); await expect.poll(count).toBe(1);
  177 |   await routes(page).getByRole('button', { name: '取消计算', exact: true }).click(); await release(0);
  178 |   await expect(routes(page)).toContainText('计算已取消'); await expect(routes(page).getByTestId('ir-jones-result')).toHaveCount(0);
  179 |   await routes(page).getByRole('button', { name: '重新计算', exact: true }).click(); await expect.poll(count).toBe(2);
  180 |   await edit(page); await send(page); await expect.poll(count).toBe(3);
  181 |   await expect(routes(page).getByTestId('ir-input-identity')).toContainText('发送 #2');
  182 |   await release(1); await expect(routes(page).getByTestId('ir-jones-result')).toHaveCount(0);
  183 |   await release(2); await expect(routes(page).getByTestId('ir-jones-result').locator('annotation')).toHaveText('t+t^{3}-t^{4}');
  184 |   const keys = await page.evaluate(() => (window as unknown as { __routeWorkers: { keys: string[] } }).__routeWorkers.keys);
  185 |   expect(new Set(keys).size).toBe(1);
  186 | });
  187 | 
```