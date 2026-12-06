import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import nodes from '../../data/knowledge/nodes.json' with { type:'json' };
import chapters from '../../data/knowledge/curriculum.json' with { type:'json' };
import registry from '../../data/knowledge/theorems.json' with { type:'json' };
import { readingTokens } from '../../packages/knowledge-engine/reading-math';

const evidence='evidence/iteration-05/latex';
async function inspect(root: Locator) {
  return root.evaluate(element=>{
    const fragments=element.querySelectorAll('[data-math-source]');
    const raw:string[]=[];const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) {
      const node=walker.currentNode as Text;const parent=node.parentElement;
      // This audit targets explanatory prose. Navigation labels, diagram labels,
      // heading identifiers and literal Lean/source code keep their own notation.
      if(!parent||parent.closest('.math,code,pre,svg,textarea,input,h1,h2,h3,h4,h5,h6,button,nav,a,select,summary,.teaching-panel > strong,.source-reference,.source-path'))continue;
      const value=node.textContent??'';
      if(/\$[^$\n]+\$|\\(?:frac|mathbb|begin|operatorname|varepsilon|alpha|pi)\b|\b[A-Za-z](?:\^|_[A-Za-z])|[A-Za-zα-ωℤ][⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉]/u.test(value))raw.push(value.trim());
    }
    return {mathFragments:fragments.length,katexErrors:element.querySelectorAll('.katex-error').length,raw:[...new Set(raw)]};
  });
}
async function changeHash(page:Page,hash:string) {await page.evaluate(value=>{location.hash=value;},hash);}
function save(name:string,value:unknown){mkdirSync(evidence,{recursive:true});writeFileSync(`${evidence}/${name}.json`,JSON.stringify(value,null,2)+'\n');}

test('renders LaTeX throughout all 85 knowledge bodies without raw authored formula delimiters',async({page})=>{
  test.setTimeout(180_000);const rows=[];
  await page.goto('/#knowledge/'+nodes[0].id);
  for(const node of nodes){
    await changeHash(page,'#knowledge/'+node.id);
    const article=page.locator('.node-detail');await expect(article.locator('h2').first()).toHaveText(node.name);
    await expect(article.locator('.teaching-steps')).toHaveCount(1);
    rows.push({id:node.id,...await inspect(article)});
  }
  save('knowledge-dom-audit',rows);
  expect(rows.flatMap(r=>r.katexErrors?[r.id]:[])).toEqual([]);
  expect(rows.flatMap(r=>r.raw.map(text=>({id:r.id,text})))).toEqual([]);
  expect(rows.reduce((sum,r)=>sum+r.mathFragments,0)).toBeGreaterThan(800);
});

test('renders every registered statement, hypothesis and proof step through the same LaTeX pipeline',async({page})=>{
  test.setTimeout(180_000);const rows=[];
  await page.goto('/#theorem/'+registry.records[0].id);
  for(const record of registry.records){
    await changeHash(page,'#theorem/'+record.id);
    const article=page.locator('.proof-article');await expect(article.locator('h1')).toHaveText(record.name);
    rows.push({id:record.id,status:record.status,...await inspect(article)});
  }
  save('theorem-dom-audit',rows);
  expect(rows).toHaveLength(registry.records.length);
  expect(rows.flatMap(r=>r.katexErrors?[r.id]:[])).toEqual([]);
  expect(rows.flatMap(r=>r.raw.map(text=>({id:r.id,text})))).toEqual([]);
});

test('keeps all continuous courses and exercises free of exposed TeX and unsupported superscript notation',async({page})=>{
  test.setTimeout(180_000);const lessons=(chapters as {lessons:{id:string;title:string}[]}[]).flatMap(c=>c.lessons),rows=[];
  await page.goto('/#course/'+lessons[0].id);
  for(const lesson of lessons){
    await changeHash(page,'#course/'+lesson.id);
    const article=page.locator('.course-article');await expect(article.locator('.course-heading h2')).toHaveText(lesson.title);
    rows.push({id:lesson.id,...await inspect(article)});
  }
  save('course-dom-audit',rows);
  expect(rows.flatMap(r=>r.katexErrors?[r.id]:[])).toEqual([]);
  expect(rows.flatMap(r=>r.raw.map(text=>({id:r.id,text})))).toEqual([]);
});

for(const width of [1440,390])test(`preserves native reading and horizontally scrollable long mathematics at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:width===390?844:1000});
  await page.goto('/#theorem/trefoil-presentation-equivalence');
  const article=page.locator('.proof-article');await expect(article.locator('h1')).toHaveText('三叶三元与二元呈示群的具体同构');
  await expect(article.locator('.math-inline').first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  const position=()=>page.getByTestId('proof-workspace').evaluate(e=>e.scrollTop+(document.scrollingElement?.scrollTop??0));
  const before=await position();await page.mouse.move(width/2,500);await page.mouse.wheel(0,680);
  await expect.poll(position).toBeGreaterThan(before+150);
  if(width===390){await page.evaluate(()=>document.documentElement.dataset.theme='dark');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');}
  await article.locator('.proof-formal > summary').first().click();
  await expect(article.locator('.proof-formal .lean-source pre').first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  await changeHash(page,'#knowledge/fox-wirtinger-row');
  const selected=nodes.find(n=>n.id==='fox-wirtinger-row')!;
  const node=page.locator('.node-detail');await expect(node.locator('h2')).toHaveText(selected.name);
  await expect(node.locator('.statement-card .katex')).toHaveCount(readingTokens(selected.statement).filter(t=>t.kind==='math').length);
  const reader=page.getByTestId('knowledge-reader');const top=await reader.evaluate(e=>e.scrollTop);
  await page.mouse.move(width/2,500);await page.mouse.wheel(0,420);await expect.poll(()=>reader.evaluate(e=>e.scrollTop)).toBeGreaterThan(top+100);
  await node.locator('.statement-card').scrollIntoViewIfNeeded();
  mkdirSync(evidence,{recursive:true});await page.screenshot({path:`${evidence}/knowledge-fox-${width}${width===390?'-dark':''}.png`});
  await changeHash(page,'#course/alex-unit');await page.locator('[data-lecture-section="iteration05-seifert-circle-band-theorem"]').scrollIntoViewIfNeeded();
  await expect(page.locator('.course-article .katex-error')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  await page.screenshot({path:`${evidence}/seifert-reading-${width}${width===390?'-dark':''}.png`});
});
