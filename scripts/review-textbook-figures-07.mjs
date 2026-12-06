/** Actual Chromium development figure/reading review. Not a production-release gate. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
const directory='evidence/iteration-07/curriculum';
mkdirSync(directory,{recursive:true});
const source=JSON.parse(readFileSync('data/knowledge/iteration-07/figure-catalogue.json','utf8'));
const server=await createServer({root:'apps/web',server:{host:'127.0.0.1',port:4186,strictPort:true}});
await server.listen();
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:1000},deviceScaleFactor:1});
const report={timeUTC:new Date().toISOString(),kind:'development-review',browser:browser.version(),figures:[],readings:[]};
try {
  for(let start=0;start<source.figures.length;start+=4) {
    const group=source.figures.slice(start,start+4);
    const html=group.map(f=>'<article><h2>'+f.number+' · '+f.title+'</h2>'+readFileSync('apps/web/public/'+f.path,'utf8')+'</article>').join('');
    await page.setContent('<html><head><meta charset="utf-8"><style>body{margin:0;padding:20px;background:#eaf0ef;font-family:Arial,sans-serif}article{background:white;margin:0 0 18px;padding:10px;width:900px}h2{font-size:18px;margin:5px 0 12px;font-weight:500}</style></head><body>'+html+'</body></html>');
    await page.evaluate(()=>document.fonts.ready);
    const sheet='figures-'+(Math.floor(start/4)+1)+'.png';
    await page.screenshot({path:directory+'/'+sheet,fullPage:true});
    const bounds=await page.locator('svg').evaluateAll(nodes=>nodes.map(svg=>{
      const box=svg.viewBox.baseVal;
      return {id:svg.getAttribute('aria-labelledby')?.split(' ')[0],
        outOfBounds:[...svg.querySelectorAll('text')].flatMap(t=>{const b=t.getBBox();return b.x < -1 || b.y < -1 || b.x+b.width>box.width+1 || b.y+b.height>box.height+1 ? [{text:t.textContent,x:b.x,y:b.y,width:b.width,height:b.height}] : [];})};
    }));
    report.figures.push({sheet,bounds});
  }
  for(const [id,section] of [['local-moves','iteration07-motion-swept-triangle'],['diagram-wirtinger','iteration07-wirtinger-handles'],['alexander-module','iteration07-cover-choose-lifts']]) {
    await page.setViewportSize({width:1440,height:1000});
    await page.goto('http://127.0.0.1:4186/#course/'+id);
    await page.locator('[data-lecture-section="'+section+'"]').scrollIntoViewIfNeeded();
    await page.screenshot({path:directory+'/'+id+'-desktop.png'});
    report.readings.push({course:id,theme:'light',width:1440,katexErrors:await page.locator('.katex-error').count(),
      ...await page.evaluate(()=>({body:document.body.scrollWidth,viewport:innerWidth}))});
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto('http://127.0.0.1:4186/#course/fox-calculus');
  await page.getByRole('button',{name:'切换深色主题',exact:true}).click();
  const figure=page.locator('[data-figure-id="fox-prefix-lift"]');
  await figure.scrollIntoViewIfNeeded();
  await figure.getByRole('button',{name:'放大图形',exact:true}).click();
  await page.screenshot({path:directory+'/fox-prefix-mobile-dark.png'});
  report.readings.push({course:'fox-calculus',theme:'dark',width:390,katexErrors:await page.locator('.katex-error').count(),
    ...await page.evaluate(()=>({body:document.body.scrollWidth,viewport:innerWidth}))});
  writeFileSync(directory+'/visual-review.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report));
} finally {await browser.close();await server.close();}
