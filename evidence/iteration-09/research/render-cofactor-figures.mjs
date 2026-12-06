/** Development visual review only; final release screenshots are separate. */
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
if (!executablePath) throw new Error('Set PLAYWRIGHT_EXECUTABLE_PATH to the actual installed browser.');
const output='evidence/iteration-09/research/figure-review';
mkdirSync(output,{recursive:true});
const browser=await chromium.launch({executablePath,headless:true,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const records=[];
try {
  for (const [id,height] of [['alexander-underarc-cycle',475],['fitting-generator-stabilization',445]]) {
    const file='apps/web/public/figures/iteration-09/'+id+'.svg';
    const page=await browser.newPage({viewport:{width:900,height},deviceScaleFactor:1,locale:'zh-CN'});
    const imageData = readFileSync(file).toString('base64');
    await page.setContent('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"></head><body style="margin:0"><img alt="原创数学图预览" width="900" height="'+height+'" src="data:image/svg+xml;base64,'+imageData+'"></body></html>');
    await page.locator('img').evaluate(image=>image.decode());
    const screenshot=output+'/'+id+'.png';
    await page.screenshot({path:screenshot});
    records.push({id,source:file,sourceSha256:createHash('sha256').update(readFileSync(file)).digest('hex'),
      screenshot,viewport:{width:900,height},context:'actual SVG bytes embedded as image in an isolated HTML preview; development, not frozen production app'});
    await page.close();
  }
  const report={checkedAt:new Date().toISOString(),browser:'official Chrome Headless Shell',
    browserVersion:browser.version(),executablePath,records,
    limitation:'Direct SVG rendering only. No claim of final production acceptance, Firefox, or human student review.'};
  writeFileSync(output+'/render.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report));
} finally { await browser.close(); }
