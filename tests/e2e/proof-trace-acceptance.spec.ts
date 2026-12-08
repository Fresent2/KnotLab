import { expect, test } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { checkerBinary } from './support';

test('follows Fox definitions and proof lemmas to actual Lean bodies and returns to the original proposition',async({page},info)=>{
  await page.goto('/#theorem/fox-certificate-soundness');
  const proof=page.getByTestId('proof-workspace');
  await expect(proof.getByTestId('proof-one-sentence')).toContainText('check c = true');
  await proof.getByLabel('本命题使用的定义').getByRole('link',{name:'KnotLab.FoxCheck.Claim',exact:true}).click();
  await expect(page).toHaveURL(/#lean\/KnotLab.FoxCheck.Claim$/);
  await expect(page.locator('.lean-source pre')).toContainText('structure Claim');
  await page.getByRole('link',{name:/返回原命题：当前 Fox/}).click();
  await expect(page).toHaveURL(/#theorem\/fox-certificate-soundness$/);
  const step=proof.locator('#fox-certificate-derivative');
  await step.getByRole('link',{name:'KnotLab.FoxAlgebra.derivative_freeGroup',exact:true}).click();
  await expect(page.locator('.lean-source pre')).toContainText('theorem derivative_freeGroup');
  await page.getByRole('link',{name:/返回原命题：当前 Fox/}).click();
  const contract=proof.getByTestId('proof-contract').filter({has:page.locator('h3 a',{hasText:'KnotLab.FoxCheck.check_sound'})});
  await contract.getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  await expect(contract.locator('pre').first()).toContainText('KnotLab.FoxCheck.check c = true →');
  await expect(contract.locator('.lean-source pre')).toContainText('theorem check_sound');
  await expect(contract.locator('.proof-axioms')).toContainText('#print axioms');
  await proof.getByText('Lean 类型与证明项的自动依赖图',{exact:true}).click();
  await expect(proof.locator('.formal-dependency-graph')).toContainText('类型引用 · 自动提取');
  await expect(proof.locator('.formal-dependency-graph')).toContainText('证明项引用 · 自动提取');
  const gaps=proof.getByLabel('从本命题走向拓扑应用的剩余命题');
  await expect(gaps).toContainText('Fitting 理想不变性、非零性与任意合法余子式');
  await expect(gaps).toContainText('自然证明 C 已闭合');
  await expect(gaps).toContainText('该一般拓扑/模论结论尚无完整匹配 Lean');
  expect(await gaps.locator('[data-math-source]').evaluateAll(elements=>elements.map(element=>element.getAttribute('data-math-source')))).toContain('\\pm t^k');
  await expect(proof.locator('.katex-error')).toHaveCount(0);
  await contract.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('fox-actual-type-and-source.png')});
});

test('starts at the Fox proposition, accepts the real trefoil certificate then really rejects one changed matrix coefficient',async({page},info)=>{
  test.setTimeout(90_000);
  await page.goto('/#theorem/fox-certificate-soundness');
  await page.getByRole('link',{name:/同一张三叶图：关系字/}).click();
  const routes=page.getByTestId('invariant-routes');
  await routes.getByRole('button',{name:'Alexander 路线',exact:true}).click();
  await routes.getByRole('navigation',{name:'Alexander步骤'}).getByRole('button',{name:/核验这次计算/}).click();
  const certificate=routes.getByRole('region',{name:'当前绘图 Fox 计算证书',exact:true});
  const acceptedPromise=page.waitForResponse(r=>r.url().endsWith('/api/verify-fox')&&r.request().method()==='POST');
  await certificate.getByRole('button',{name:'用 Lean 核验当前 Fox 计算',exact:true}).click();
  const acceptedResponse=await acceptedPromise;
  const original=acceptedResponse.request().postDataJSON();
  const accepted=await acceptedResponse.json();
  expect(accepted).toEqual({status:'accepted',theorem:'KnotLab.FoxCheck.check_sound',inputKey:original.inputKey});
  await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('Lean 已核验当前 Fox 计算');
  await certificate.getByRole('button',{name:'填入一个错误系数',exact:true}).click();
  const rejectedPromise=page.waitForResponse(r=>r.url().endsWith('/api/verify-fox')&&r.request().method()==='POST');
  await certificate.getByRole('button',{name:'提交改动后的证书',exact:true}).click();
  const rejectedResponse=await rejectedPromise;
  const altered=rejectedResponse.request().postDataJSON();
  const rejected=await rejectedResponse.json();
  expect(rejected).toMatchObject({status:'rejected',stage:'lean'});
  expect(altered.drawing).toEqual(original.drawing);
  expect(altered.presentation).toEqual(original.presentation);
  expect(altered.minor).toEqual(original.minor);
  const differences=[];
  for(let i=0;i<original.matrix.length;i++)for(let j=0;j<original.matrix[i].length;j++)for(let k=0;k<original.matrix[i][j].length;k++){
    if(altered.matrix[i][j][k][1]!==original.matrix[i][j][k][1])differences.push({row:i,column:j,term:k,from:original.matrix[i][j][k],to:altered.matrix[i][j][k]});
  }
  expect(differences).toHaveLength(1);
  await expect(page.getByTestId('fox-tamper-status')).toHaveText('本机 Lean 已实际拒绝改动后的矩阵');
  const observation={mocked:false,productionPreview:process.env.KNOTLAB_E2E_PREVIEW==='1',checkedAt:new Date().toISOString(),
    executableSha256:createHash('sha256').update(readFileSync(checkerBinary)).digest('hex'),
    original,accepted,altered,rejected,differences};
  const body=JSON.stringify(observation,null,2)+'\n';
  writeFileSync(info.outputPath('trefoil-accept-and-one-coefficient-reject.json'),body);
  await info.attach('Real Lean accept then coefficient reject',{body,contentType:'application/json'});
  await certificate.getByRole('heading',{name:'再改动一个矩阵系数'}).scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('trefoil-real-rejection.png')});
});

test('opens two-variable Kauffman from the knowledge graph and reaches four diagrams, original source, examples and the compiled conditional proof',async({page},info)=>{
  await page.goto('/#knowledge/kauffman-two');
  await expect(page.locator('.node-detail')).toContainText('一般 Λ 存在唯一性仍依赖所列文献');
  await page.locator('.node-detail').getByRole('link',{name:/不变量脉络 · 同一张三叶图/}).click();
  const routes=page.getByTestId('invariant-routes');
  await routes.getByRole('button',{name:'二元 Kauffman',exact:true}).click();
  await expect(routes.getByLabel('相同盘外接线的四图关系').locator('svg')).toHaveCount(4);
  await routes.getByRole('button',{name:'负卷曲',exact:true}).click();
  await expect(routes.getByTestId('kauffman-curl-ledger')).toContainText('w(D)=−1');
  await expect(routes.locator('.katex-error')).toHaveCount(0);
  await routes.getByRole('link',{name:/定理、证明与 Lean/}).click();
  const proof=page.getByTestId('proof-workspace');
  await expect(page).toHaveURL(/#theorem\/kauffman-ri-normalization$/);
  await expect(proof.getByTestId('proof-one-sentence')).toContainText('明确给定');
  const positive=proof.getByTestId('proof-contract').first();
  await positive.getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  await expect(positive.locator('pre').first()).toContainText('curled = ↑a * base →');
  await expect(positive.locator('.lean-source pre')).toContainText('theorem positive_curl_normalization');
  const downloadPromise=page.waitForEvent('download');
  await positive.getByRole('button',{name:'下载完整 Lean 模块',exact:true}).click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toBe('Kauffman.lean');
  expect(readFileSync((await download.path())!,'utf8')).toBe(readFileSync('formalization/KnotLab/Kauffman.lean','utf8'));
  await expect(proof.getByLabel('从本命题走向拓扑应用的剩余命题')).toContainText('一般Lean证明');
  await positive.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('kauffman-conditional-lean.png')});
});

test('history has exact substitutions and primary locators, and five proof pages remain usable at 390px in both themes',async({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/#proofs');
  const index=page.getByTestId('proof-workspace');
  await expect(index).toContainText('Iteration08新增1条');
  await expect(index).toContainText('Iteration09仍为101条独立教学命题');
  await index.getByText('统计口径、原始基线与本轮增量',{exact:true}).click();
  await expect(index).toContainText('最早原始基线的49个独立教学节点');
  await page.goto('/#knowledge/kauffman-two');
  await expect(page.locator('.proof-scope').filter({hasText:'Iteration08加入的 A 级声明'})).toBeVisible();
  await page.goto('/#invariants');
  const routes=page.getByTestId('invariant-routes');
  await routes.getByRole('button',{name:'历史与关系',exact:true}).click();
  const history=routes.getByLabel('不变量历史与数学关系');
  await expect(history).toContainText('Theorem2.3');
  await expect(history).toContainText('Q(A)');
  await expect(history.getByLabel('带含义的三条不变量关系图').locator('article')).toHaveCount(3);
  const cofactorStatus=history.getByLabel('一般余子式当前证明状态');
  await expect(cofactorStatus).toContainText('自然证明完整，状态 C');
  await expect(cofactorStatus).toContainText('完整 Lean 仍缺');
  await expect(history.getByRole('link',{name:'Fox–Alexander 单位类',exact:true})).toHaveAttribute('href','#theorem/alexander-cofactor-theorem');
  await expect(history).not.toContainText(/余子式[^。；\n]*(?:仍D|保持D|仍为D)/);
  await expect(history).toContainText('自由绘图区当前有效单结');
  await expect(history).toContainText('与当前编辑输入无关');
  await expect(history.locator('.katex-error')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await history.getByRole('heading',{name:'数学关系：每条边具体意味着什么'}).scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('history-390-light.png')});
  for(const theme of ['dark','light']){
    await page.evaluate(value=>{localStorage.setItem('knotlab-theme',value);},theme);
    for(const id of ['fox-certificate-soundness','fox-wirtinger-row','annular-state-sum','curl-normalization','kauffman-ri-normalization']){
      await page.goto('/#theorem/'+id);await page.reload();
      const proof=page.getByTestId('proof-workspace');
      await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
      await expect(proof.getByTestId('proof-one-sentence')).toBeVisible();
      await proof.getByTestId('proof-contract').first().getByText('展开实际类型、证明正文与公理',{exact:true}).click();
      await expect(proof.locator('.katex-error')).toHaveCount(0);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' '+theme).toBe(true);
      if(theme==='dark'&&id==='kauffman-ri-normalization'){
        await proof.getByTestId('proof-contract').first().scrollIntoViewIfNeeded();
        await page.screenshot({path:info.outputPath('kauffman-proof-390-dark.png')});
      }
    }
  }
});
