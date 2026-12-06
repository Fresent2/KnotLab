import { expect, test } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const figures=JSON.parse(readFileSync(new URL('../../data/knowledge/iteration-08/figure-catalog.json',import.meta.url),'utf8')) as {
  figures:{id:string;path:string;sha256:string}[];
};
test('static teaching build computes the common diagram but reports live Fox verification unavailable',async({page},info)=>{
  await page.goto('./#invariants');
  const routes=page.getByTestId('invariant-routes');
  await routes.getByRole('button',{name:'Alexander 路线',exact:true}).click();
  await routes.getByRole('navigation',{name:'Alexander步骤'}).getByRole('button',{name:/核验这次计算/}).click();
  await routes.getByRole('button',{name:'用 Lean 核验当前 Fox 计算',exact:true}).click();
  await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('本机 Fox 核验不可用');
  await expect(page.getByTestId('fox-tamper-status')).toHaveText('错误副本尚未提交');
  await expect(routes.getByRole('button',{name:'提交改动后的证书',exact:true})).toBeDisabled();
  await routes.getByRole('button',{name:'二元 Kauffman',exact:true}).click();
  await expect(routes.getByLabel('相同盘外接线的四图关系').locator('svg')).toHaveCount(4);
  await routes.getByRole('button',{name:'历史与关系',exact:true}).click();
  await expect(routes.getByLabel('不变量历史与数学关系')).toContainText('Proposition3.2');
  await expect(routes.locator('.katex-error')).toHaveCount(0);
  mkdirSync('evidence/iteration-08/static',{recursive:true});
  await page.screenshot({path:'evidence/iteration-08/static/'+info.project.name+'-invariant-history.png'});
});

test('static source chunks provide the actual new Kauffman proof module and return path',async({page})=>{
  await page.goto('./#theorem/kauffman-ri-normalization');
  const proof=page.getByTestId('proof-workspace');
  await proof.getByTestId('proof-contract').first().getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  const contract=proof.getByTestId('proof-contract').first();
  await expect(contract.locator('pre').first()).toContainText('curled = ↑a * base →');
  const downloadPromise=page.waitForEvent('download');
  await contract.getByRole('button',{name:'下载完整 Lean 模块',exact:true}).click();
  const download=await downloadPromise;
  expect(readFileSync((await download.path())!,'utf8')).toBe(readFileSync('formalization/KnotLab/Kauffman.lean','utf8'));
  await proof.getByLabel('本命题使用的定义').getByRole('link',{name:'KnotLab.Kauffman.normalize',exact:true}).click();
  await expect(page.locator('.lean-source pre')).toContainText('def normalize');
  await page.getByRole('link',{name:/返回原命题：二元 Kauffman/}).click();
  await expect(page).toHaveURL(/#theorem\/kauffman-ri-normalization$/);
});

test('all six exported original SVG files are served byte-for-byte at the configured static base',async({request,baseURL,page},info)=>{
  const observations=[];
  for(const figure of figures.figures){
    const url=new URL(figure.path,baseURL!).href;
    const response=await request.get(url);
    expect(response.status(),url).toBe(200);
    expect(response.headers()['content-type']).toContain('image/svg+xml');
    const body=await response.body();
    const digest=createHash('sha256').update(body).digest('hex');
    expect(digest,figure.id).toBe(figure.sha256);
    const parsed=await page.evaluate(text=>{
      const doc=new DOMParser().parseFromString(text,'image/svg+xml');
      return {errors:doc.querySelectorAll('parsererror').length,viewBox:doc.documentElement.getAttribute('viewBox')};
    },body.toString('utf8'));
    expect(parsed).toEqual({errors:0,viewBox:'0 0 180 180'});
    observations.push({id:figure.id,url,sha256:digest,bytes:body.length,contentType:response.headers()['content-type']});
  }
  mkdirSync('evidence/iteration-08/static',{recursive:true});
  writeFileSync('evidence/iteration-08/static/'+info.project.name+'-svg-resources.json',JSON.stringify({mocked:false,observations},null,2)+'\n');
});
