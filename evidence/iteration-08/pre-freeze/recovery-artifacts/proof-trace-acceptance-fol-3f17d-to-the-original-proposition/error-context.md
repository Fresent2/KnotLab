# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: proof-trace-acceptance.spec.ts >> follows Fox definitions and proof lemmas to actual Lean bodies and returns to the original proposition
- Location: tests/e2e/proof-trace-acceptance.spec.ts:7:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: getByTestId('proof-workspace').getByLabel('从本命题走向拓扑应用的剩余命题')
Expected substring: "同一 ±t^k 单位类"
Received string:    "从本命题走向拓扑应用，还需证明什么这些是后续应用需要的独立命题。已完成的条件结论与尚未闭合的拓扑接口分别记录。从弧与交叉构造 Wirtinger 表示 · 当前 C对每张合法有向结图，证明当前端口追踪产生的生成元与关系呈示其补空间基本群，并符合 x=μ−1x=\\mu^{-1}x=μ−1 的几何经线字典。经典自然证明已在 Iteration07 给出；同范围几何 Lean 桥与程序追踪识别仍缺。呈示复形覆盖与结外部的 Alexander 模 · 当前 C证明该呈示的循环覆盖胞腔边界为所列交换化 Fox 矩阵的转置，并以相同 deck 作用识别 Alexander 模。自然覆盖链模型已完成；完整拓扑 Lean 形式化仍缺。单结Wirtinger余子式定理 · 当前 D在明确的单结 Wirtinger、模阶与初等理想条件下，证明所有合法删行删列所得非零余子式代表同一 ±tk\\pm t^k±tk 单位类，并等于 Alexander 模阶。一般自然证明仍为 D；有限算例相等不是证明。Alexander 单位类与单结标准代表 · 当前 C将一般单结 Alexander 模阶的互反性与在1的取值接到所选对称规范代表。规范算术已实现；依赖的一般 Seifert 公式/互反结论仍有 D 缺口。"
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByTestId('proof-workspace').getByLabel('从本命题走向拓扑应用的剩余命题') with timeout 5000ms
  - waiting for getByTestId('proof-workspace').getByLabel('从本命题走向拓扑应用的剩余命题')
    13 × locator resolved to <section class="proof-further-gaps" aria-label="从本命题走向拓扑应用的剩余命题">…</section>
       - unexpected value "从本命题走向拓扑应用，还需证明什么这些是后续应用需要的独立命题。已完成的条件结论与尚未闭合的拓扑接口分别记录。从弧与交叉构造 Wirtinger 表示 · 当前 C对每张合法有向结图，证明当前端口追踪产生的生成元与关系呈示其补空间基本群，并符合 x=μ−1x=\mu^{-1}x=μ−1 的几何经线字典。经典自然证明已在 Iteration07 给出；同范围几何 Lean 桥与程序追踪识别仍缺。呈示复形覆盖与结外部的 Alexander 模 · 当前 C证明该呈示的循环覆盖胞腔边界为所列交换化 Fox 矩阵的转置，并以相同 deck 作用识别 Alexander 模。自然覆盖链模型已完成；完整拓扑 Lean 形式化仍缺。单结Wirtinger余子式定理 · 当前 D在明确的单结 Wirtinger、模阶与初等理想条件下，证明所有合法删行删列所得非零余子式代表同一 ±tk\pm t^k±tk 单位类，并等于 Alexander 模阶。一般自然证明仍为 D；有限算例相等不是证明。Alexander 单位类与单结标准代表 · 当前 C将一般单结 Alexander 模阶的互反性与在1的取值接到所选对称规范代表。规范算术已实现；依赖的一般 Seifert 公式/互反结论仍有 D 缺口。"

```

```yaml
- region "从本命题走向拓扑应用的剩余命题":
  - heading "从本命题走向拓扑应用，还需证明什么" [level=2]
  - paragraph: 这些是后续应用需要的独立命题。已完成的条件结论与尚未闭合的拓扑接口分别记录。
  - list:
    - listitem:
      - link "从弧与交叉构造 Wirtinger 表示":
        - /url: "#theorem/wirtinger-presentation"
      - text: · 当前 C
      - paragraph:
        - text: 对每张合法有向结图，证明当前端口追踪产生的生成元与关系呈示其补空间基本群，并符合
        - math: x = μ − 1
        - text: 的几何经线字典。
      - paragraph: 经典自然证明已在 Iteration07 给出；同范围几何 Lean 桥与程序追踪识别仍缺。
    - listitem:
      - link "呈示复形覆盖与结外部的 Alexander 模":
        - /url: "#theorem/alexander-cover-chain-model"
      - text: · 当前 C
      - paragraph: 证明该呈示的循环覆盖胞腔边界为所列交换化 Fox 矩阵的转置，并以相同 deck 作用识别 Alexander 模。
      - paragraph: 自然覆盖链模型已完成；完整拓扑 Lean 形式化仍缺。
    - listitem:
      - link "单结Wirtinger余子式定理":
        - /url: "#theorem/alexander-cofactor-theorem"
      - text: · 当前 D
      - paragraph:
        - text: 在明确的单结 Wirtinger、模阶与初等理想条件下，证明所有合法删行删列所得非零余子式代表同一
        - math: ± t k
        - text: 单位类，并等于 Alexander 模阶。
      - paragraph: 一般自然证明仍为 D；有限算例相等不是证明。
    - listitem:
      - link "Alexander 单位类与单结标准代表":
        - /url: "#theorem/alexander-unit-normalization"
      - text: · 当前 C
      - paragraph: 将一般单结 Alexander 模阶的互反性与在1的取值接到所选对称规范代表。
      - paragraph: 规范算术已实现；依赖的一般 Seifert 公式/互反结论仍有 D 缺口。
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
  3   | import { createHash } from 'node:crypto';
  4   | const dir='evidence/iteration-08/browser';
  5   | test.beforeEach(()=>mkdirSync(dir,{recursive:true}));
  6   | 
  7   | test('follows Fox definitions and proof lemmas to actual Lean bodies and returns to the original proposition',async({page})=>{
  8   |   await page.goto('/#theorem/fox-certificate-soundness');
  9   |   const proof=page.getByTestId('proof-workspace');
  10  |   await expect(proof.getByTestId('proof-one-sentence')).toContainText('check c = true');
  11  |   await proof.getByLabel('本命题使用的定义').getByRole('link',{name:'KnotLab.FoxCheck.Claim',exact:true}).click();
  12  |   await expect(page).toHaveURL(/#lean\/KnotLab.FoxCheck.Claim$/);
  13  |   await expect(page.locator('.lean-source pre')).toContainText('structure Claim');
  14  |   await page.getByRole('link',{name:/返回原命题：当前 Fox/}).click();
  15  |   await expect(page).toHaveURL(/#theorem\/fox-certificate-soundness$/);
  16  |   const step=proof.locator('#fox-certificate-derivative');
  17  |   await step.getByRole('link',{name:'KnotLab.FoxAlgebra.derivative_freeGroup',exact:true}).click();
  18  |   await expect(page.locator('.lean-source pre')).toContainText('theorem derivative_freeGroup');
  19  |   await page.getByRole('link',{name:/返回原命题：当前 Fox/}).click();
  20  |   const contract=proof.getByTestId('proof-contract').filter({has:page.locator('h3 a',{hasText:'KnotLab.FoxCheck.check_sound'})});
  21  |   await contract.getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  22  |   await expect(contract.locator('pre').first()).toContainText('KnotLab.FoxCheck.check c = true →');
  23  |   await expect(contract.locator('.lean-source pre')).toContainText('theorem check_sound');
  24  |   await expect(contract.locator('.proof-axioms')).toContainText('#print axioms');
  25  |   await proof.getByText('Lean 类型与证明项的自动依赖图',{exact:true}).click();
  26  |   await expect(proof.locator('.formal-dependency-graph')).toContainText('类型引用 · 自动提取');
  27  |   await expect(proof.locator('.formal-dependency-graph')).toContainText('证明项引用 · 自动提取');
> 28  |   await expect(proof.getByLabel('从本命题走向拓扑应用的剩余命题')).toContainText('同一 ±t^k 单位类');
      |                                                     ^ Error: expect(locator).toContainText(expected) failed
  29  |   await expect(proof.locator('.katex-error')).toHaveCount(0);
  30  |   await contract.scrollIntoViewIfNeeded();
  31  |   await page.screenshot({path:dir+'/fox-actual-type-and-source.png'});
  32  | });
  33  | 
  34  | test('starts at the Fox proposition, accepts the real trefoil certificate then really rejects one changed matrix coefficient',async({page},info)=>{
  35  |   test.setTimeout(90_000);
  36  |   await page.goto('/#theorem/fox-certificate-soundness');
  37  |   await page.getByRole('link',{name:/同一张三叶图：关系字/}).click();
  38  |   const routes=page.getByTestId('invariant-routes');
  39  |   await routes.getByRole('button',{name:'Alexander 路线',exact:true}).click();
  40  |   await routes.getByRole('navigation',{name:'Alexander步骤'}).getByRole('button',{name:/核验这次计算/}).click();
  41  |   const certificate=routes.getByRole('region',{name:'当前绘图 Fox 计算证书',exact:true});
  42  |   const acceptedPromise=page.waitForResponse(r=>r.url().endsWith('/api/verify-fox')&&r.request().method()==='POST');
  43  |   await certificate.getByRole('button',{name:'用 Lean 核验当前 Fox 计算',exact:true}).click();
  44  |   const acceptedResponse=await acceptedPromise;
  45  |   const original=acceptedResponse.request().postDataJSON();
  46  |   const accepted=await acceptedResponse.json();
  47  |   expect(accepted).toEqual({status:'accepted',theorem:'KnotLab.FoxCheck.check_sound',inputKey:original.inputKey});
  48  |   await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('Lean 已核验当前 Fox 计算');
  49  |   await certificate.getByRole('button',{name:'填入一个错误系数',exact:true}).click();
  50  |   const rejectedPromise=page.waitForResponse(r=>r.url().endsWith('/api/verify-fox')&&r.request().method()==='POST');
  51  |   await certificate.getByRole('button',{name:'提交改动后的证书',exact:true}).click();
  52  |   const rejectedResponse=await rejectedPromise;
  53  |   const altered=rejectedResponse.request().postDataJSON();
  54  |   const rejected=await rejectedResponse.json();
  55  |   expect(rejected).toMatchObject({status:'rejected',stage:'lean'});
  56  |   expect(altered.drawing).toEqual(original.drawing);
  57  |   expect(altered.presentation).toEqual(original.presentation);
  58  |   expect(altered.minor).toEqual(original.minor);
  59  |   const differences=[];
  60  |   for(let i=0;i<original.matrix.length;i++)for(let j=0;j<original.matrix[i].length;j++)for(let k=0;k<original.matrix[i][j].length;k++){
  61  |     if(altered.matrix[i][j][k][1]!==original.matrix[i][j][k][1])differences.push({row:i,column:j,term:k,from:original.matrix[i][j][k],to:altered.matrix[i][j][k]});
  62  |   }
  63  |   expect(differences).toHaveLength(1);
  64  |   await expect(page.getByTestId('fox-tamper-status')).toHaveText('本机 Lean 已实际拒绝改动后的矩阵');
  65  |   const observation={mocked:false,productionPreview:process.env.KNOTLAB_E2E_PREVIEW==='1',checkedAt:new Date().toISOString(),
  66  |     executableSha256:createHash('sha256').update(readFileSync('formalization/.lake/build/bin/knotcheck')).digest('hex'),
  67  |     original,accepted,altered,rejected,differences};
  68  |   const body=JSON.stringify(observation,null,2)+'\n';
  69  |   writeFileSync(dir+'/trefoil-accept-and-one-coefficient-reject.json',body);
  70  |   await info.attach('Real Lean accept then coefficient reject',{body,contentType:'application/json'});
  71  |   await certificate.getByRole('heading',{name:'再改动一个矩阵系数'}).scrollIntoViewIfNeeded();
  72  |   await page.screenshot({path:dir+'/trefoil-real-rejection.png'});
  73  | });
  74  | 
  75  | test('opens two-variable Kauffman from the knowledge graph and reaches four diagrams, original source, examples and the compiled conditional proof',async({page})=>{
  76  |   await page.goto('/#knowledge/kauffman-two');
  77  |   await expect(page.locator('.node-detail')).toContainText('一般 Λ 存在唯一性仍依赖所列文献');
  78  |   await page.locator('.node-detail').getByRole('link',{name:/不变量脉络 · 同一张三叶图/}).click();
  79  |   const routes=page.getByTestId('invariant-routes');
  80  |   await routes.getByRole('button',{name:'二元 Kauffman',exact:true}).click();
  81  |   await expect(routes.getByLabel('相同盘外接线的四图关系').locator('svg')).toHaveCount(4);
  82  |   await routes.getByRole('button',{name:'负卷曲',exact:true}).click();
  83  |   await expect(routes.getByTestId('kauffman-curl-ledger')).toContainText('w(D)=−1');
  84  |   await expect(routes.locator('.katex-error')).toHaveCount(0);
  85  |   await routes.getByRole('link',{name:/定理、证明与 Lean/}).click();
  86  |   const proof=page.getByTestId('proof-workspace');
  87  |   await expect(page).toHaveURL(/#theorem\/kauffman-ri-normalization$/);
  88  |   await expect(proof.getByTestId('proof-one-sentence')).toContainText('明确给定');
  89  |   const positive=proof.getByTestId('proof-contract').first();
  90  |   await positive.getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  91  |   await expect(positive.locator('pre').first()).toContainText('curled = ↑a * base →');
  92  |   await expect(positive.locator('.lean-source pre')).toContainText('theorem positive_curl_normalization');
  93  |   const downloadPromise=page.waitForEvent('download');
  94  |   await positive.getByRole('button',{name:'下载完整 Lean 模块',exact:true}).click();
  95  |   const download=await downloadPromise;
  96  |   expect(download.suggestedFilename()).toBe('Kauffman.lean');
  97  |   expect(readFileSync((await download.path())!,'utf8')).toBe(readFileSync('formalization/KnotLab/Kauffman.lean','utf8'));
  98  |   await expect(proof.getByLabel('从本命题走向拓扑应用的剩余命题')).toContainText('一般Lean证明');
  99  |   await positive.scrollIntoViewIfNeeded();
  100 |   await page.screenshot({path:dir+'/kauffman-conditional-lean.png'});
  101 | });
  102 | 
  103 | test('history has exact substitutions and primary locators, and five proof pages remain usable at 390px in both themes',async({page})=>{
  104 |   await page.setViewportSize({width:390,height:844});
  105 |   await page.goto('/#invariants');
  106 |   const routes=page.getByTestId('invariant-routes');
  107 |   await routes.getByRole('button',{name:'历史与关系',exact:true}).click();
  108 |   const history=routes.getByLabel('不变量历史与数学关系');
  109 |   await expect(history).toContainText('Theorem2.3');
  110 |   await expect(history).toContainText('Q(A)');
  111 |   await expect(history.getByLabel('带含义的三条不变量关系图').locator('article')).toHaveCount(3);
  112 |   await expect(history.locator('.katex-error')).toHaveCount(0);
  113 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  114 |   await history.getByRole('heading',{name:'数学关系：每条边具体意味着什么'}).scrollIntoViewIfNeeded();
  115 |   await page.screenshot({path:dir+'/history-390-light.png'});
  116 |   for(const theme of ['dark','light']){
  117 |     await page.evaluate(value=>{localStorage.setItem('knotlab-theme',value);},theme);
  118 |     for(const id of ['fox-certificate-soundness','fox-wirtinger-row','annular-state-sum','curl-normalization','kauffman-ri-normalization']){
  119 |       await page.goto('/#theorem/'+id);await page.reload();
  120 |       const proof=page.getByTestId('proof-workspace');
  121 |       await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  122 |       await expect(proof.getByTestId('proof-one-sentence')).toBeVisible();
  123 |       await proof.getByTestId('proof-contract').first().getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  124 |       await expect(proof.locator('.katex-error')).toHaveCount(0);
  125 |       expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' '+theme).toBe(true);
  126 |       if(theme==='dark'&&id==='kauffman-ri-normalization'){
  127 |         await proof.getByTestId('proof-contract').first().scrollIntoViewIfNeeded();
  128 |         await page.screenshot({path:dir+'/kauffman-proof-390-dark.png'});
```