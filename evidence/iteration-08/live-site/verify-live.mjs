import { chromium, expect } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Release-only observation, after deployment. Credentials arrive on hidden
// stdin, stay in memory and are sent only to this exact owned Site origin.
process.stdin.setRawMode?.(true);
process.stdout.write('Ready for private verification input (hidden).\n');
const input=await new Promise(resolve=>{
  let buffer='';
  const onData=chunk=>{buffer+=chunk.toString();if(buffer.includes('\n')){
    process.stdin.off('data',onData);process.stdin.setRawMode?.(false);process.stdin.pause();
    resolve(JSON.parse(buffer.trim()));
  }};process.stdin.on('data',onData);
});
const {url,token}=input;
const origin=new URL(url).origin;
const out='evidence/iteration-08/live-site';mkdirSync(out,{recursive:true});
const report={url,checkedAt:new Date().toISOString(),auth:'Service-provided verification header, restricted to exact owned Site origin; token never saved.',checks:[],passed:false};
let browser;
try{
  browser=await chromium.launch({headless:true,executablePath:'/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-headless-shell-linux64/chrome-headless-shell',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  report.browser=browser.version();
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  await context.route('**/*',async route=>{
    const request=route.request();const headers=request.headers();
    if(new URL(request.url()).origin===origin)headers['OAI-Sites-Authorization']=token;
    await route.continue({headers}).catch(()=>{});
  });
  const page=await context.newPage();
  await page.goto(url+'/#invariants',{waitUntil:'domcontentloaded',timeout:30_000});
  const routes=page.getByTestId('invariant-routes');
  await expect(routes.getByRole('heading',{name:'不变量脉络',exact:true})).toBeVisible({timeout:30_000});
  await routes.getByRole('button',{name:'Alexander 路线',exact:true}).click();
  await routes.getByRole('navigation',{name:'Alexander步骤'}).getByRole('button',{name:/核验这次计算/}).click();
  await routes.getByRole('button',{name:'用 Lean 核验当前 Fox 计算',exact:true}).click();
  await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('本机 Fox 核验不可用');
  await expect(routes.getByRole('button',{name:'提交改动后的证书',exact:true})).toBeDisabled();
  report.checks.push({name:'Real deployed Worker calculation and honest static Lean unavailability',passed:true});
  await page.setViewportSize({width:390,height:844});
  await routes.getByRole('button',{name:'二元 Kauffman',exact:true}).click();
  await expect(routes.getByLabel('相同盘外接线的四图关系').locator('svg')).toHaveCount(4);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  const buttonBounds=await page.getByRole('navigation',{name:'工作区',exact:true}).getByRole('button').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {name:node.textContent,left:r.left,right:r.right};}));
  expect(buttonBounds).toHaveLength(5);expect(buttonBounds.every(b=>b.left>=0&&b.right<=391)).toBe(true);
  await page.screenshot({path:out+'/live-kauffman-390.png'});
  report.checks.push({name:'Live 390px four-diagram view and all five header entries',buttonBounds,passed:true});
  await routes.getByRole('button',{name:'历史与关系',exact:true}).click();
  await expect(routes.getByLabel('不变量历史与数学关系')).toContainText('Proposition3.2');
  await expect(routes.locator('.katex-error')).toHaveCount(0);
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(url+'/#theorem/fox-certificate-soundness');
  const proof=page.getByTestId('proof-workspace');
  await expect(proof.getByTestId('proof-one-sentence')).toContainText('check c = true');
  await proof.getByTestId('proof-contract').first().getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  await expect(proof.locator('.proof-contract').first().locator('.lean-source pre')).toContainText('theorem check_sound');
  await proof.locator('.proof-contract').first().scrollIntoViewIfNeeded();
  await page.screenshot({path:out+'/live-fox-proof.png'});
  report.checks.push({name:'Live primary-source history and Fox deep-link to actual compiled proof text',passed:true});
  await page.goto(url+'/#theorem/kauffman-ri-normalization');
  await proof.getByTestId('proof-contract').first().getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  const downloadPromise=page.waitForEvent('download');
  await proof.getByTestId('proof-contract').first().getByRole('button',{name:'下载完整 Lean 模块',exact:true}).click();
  const download=await downloadPromise;
  expect(readFileSync(await download.path(),'utf8')).toBe(readFileSync('formalization/KnotLab/Kauffman.lean','utf8'));
  report.checks.push({name:'Live complete Kauffman module download matches frozen Lean source bytes',passed:true});
  const frozen=JSON.parse(readFileSync('evidence/iteration-08/release-freeze.json','utf8'));
  const assets=frozen.dist.filter(row=>/\/figures\/iteration-08\/.*\.svg$|\/assets\/index-[^.]+\.js$/.test(row.path));
  const resources=[];
  for(const row of assets){
    const assetUrl=new URL(row.path.replace('apps/web/dist/',''),url+'/').href;
    const response=await context.request.get(assetUrl,{headers:{'OAI-Sites-Authorization':token},timeout:30_000});
    expect(response.status()).toBe(200);const body=await response.body();
    const sha256=createHash('sha256').update(body).digest('hex');expect(sha256).toBe(row.sha256);
    resources.push({path:row.path,bytes:body.length,sha256});
  }
  report.checks.push({name:'Live main application chunk and six SVG resources match frozen bytes',resources,passed:true});
  report.passed=true;
}catch(error){report.error=String(error).split(token).join('[redacted]');}
finally{await browser?.close();}
report.endedAt=new Date().toISOString();
writeFileSync(out+'/live-verification.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({passed:report.passed,checks:report.checks.length,error:report.error??null}));
process.exitCode=report.passed?0:1;
