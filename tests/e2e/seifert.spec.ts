import { expect,test } from '@playwright/test';
import { drawByMouse,drawTrefoilByMouse,drawingAnnotation,drawingStudio } from './drawing-support';

test('traces actual oriented circles and bands from a mouse-drawn trefoil and exposes a graph cycle basis',async({page},info)=>{
  await page.goto('/#draw');await drawTrefoilByMouse(page);
  const studio=drawingStudio(page);await studio.getByRole('button',{name:'Seifert',exact:true}).click();
  const panel=studio.getByRole('article',{name:'Seifert 圈带实验',exact:true});
  await expect(panel.getByTestId('seifert-circles')).toHaveText('2');
  await expect(panel.getByTestId('seifert-bands')).toHaveText('3');
  await expect(panel.getByTestId('smoothed-loop')).toHaveCount(2);
  await expect(panel.getByTestId('seifert-band')).toHaveCount(3);
  await expect(panel.getByTestId('seifert-genus')).toContainText('总亏格：1');
  await expect(panel.locator('.seifert-cycles button')).toHaveCount(2);
  await panel.locator('.seifert-cycles button').first().click();
  await expect(panel.locator('.seifert-cycles button').first()).toHaveAttribute('aria-pressed','true');
  await panel.getByLabel('显示原交叉对应的半扭带').uncheck();
  await expect(panel.getByTestId('seifert-band')).toHaveCount(0);
  await panel.getByLabel('显示原交叉对应的半扭带').check();
  await panel.getByRole('button',{name:'选择 Seifert 带 C2',exact:true}).click();
  await expect(studio.getByRole('button',{name:'绘图交叉 C2，已确认',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(panel.locator('.katex-error')).toHaveCount(0);
  await expect(panel).toContainText('不输出通用 Seifert 矩阵');
  await page.screenshot({path:info.outputPath('mouse-trefoil-seifert.png'),fullPage:true});
});

test('handles a real blank-canvas circle and a split link with separate surface components',async({page})=>{
  await page.goto('/#draw');
  await drawByMouse(page,Array.from({length:10},(_,i)=>({x:2*Math.cos(i*Math.PI/5),y:2*Math.sin(i*Math.PI/5)})));
  const studio=drawingStudio(page);await studio.getByRole('button',{name:'Seifert',exact:true}).click();
  await expect(studio.getByTestId('seifert-circles')).toHaveText('1');
  await expect(studio.getByTestId('seifert-genus')).toContainText('总亏格：0');
  await expect(studio.locator('.seifert-cycles button')).toHaveCount(0);
  await studio.getByLabel('绘图教学案例').selectOption('unlink');
  await expect(studio.getByTestId('seifert-circles')).toHaveText('2');
  await expect(studio.getByRole('table',{name:'Seifert 曲面连通分支',exact:true}).locator('tbody tr')).toHaveCount(2);
  await studio.getByLabel('绘图教学案例').selectOption('hopf');
  await expect(studio.getByRole('table',{name:'Seifert 曲面连通分支',exact:true}).locator('tbody tr')).toHaveCount(1);
  await expect(studio.getByTestId('seifert-genus')).toContainText('总亏格：0');
});

test('keeps the current Seifert input and readable formulas at 390 pixels in dark mode',async({page},info)=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/#draw?example=figure-eight');
  const studio=drawingStudio(page);await studio.getByRole('button',{name:'Seifert',exact:true}).click();
  await expect(studio.getByTestId('seifert-circles')).toHaveText('3');
  await expect(studio.getByTestId('seifert-bands')).toHaveText('4');
  await expect(studio.getByTestId('seifert-genus')).toContainText('总亏格：1');
  await page.getByRole('button',{name:'切换深色主题',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(studio.locator('.katex-error')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await studio.getByTestId('seifert-circles').scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('seifert-390.png'),fullPage:true});
});

test('separates parallel band labels and fits short cycle formulas on desktop and at 390 pixels',async({page},info)=>{
  await page.goto('/#draw');await drawTrefoilByMouse(page);
  const studio=drawingStudio(page);
  await studio.getByRole('button',{name:'Seifert',exact:true}).click();
  const panel=studio.getByRole('article',{name:'Seifert 圈带实验',exact:true});
  const directionSources=await panel.getByRole('table',{name:'Seifert 圈带关联',exact:true}).locator('[data-math-source]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-math-source')));
  const cycleSources=await panel.locator('.seifert-cycles [data-math-source]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-math-source')));
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});
    const graph=panel.getByRole('img',{name:'当前 Seifert 圈带关系图',exact:true});
    await graph.scrollIntoViewIfNeeded();
    const paths=await graph.locator('[role=button] path:last-of-type').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('d')));
    expect(new Set(paths).size).toBe(3);
    const labels=await graph.locator('[role=button] text').evaluateAll(nodes=>nodes.map(node=>{
      const r=node.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};
    }));
    expect(labels).toHaveLength(3);
    for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){
      const a=labels[i],b=labels[j];
      expect(a.right+2<=b.left||b.right+2<=a.left||a.bottom+2<=b.top||b.bottom+2<=a.top).toBe(true);
    }
    await page.screenshot({path:info.outputPath(`parallel-bands-${width}.png`),fullPage:true});
    const cycles=panel.locator('.seifert-cycles');await cycles.scrollIntoViewIfNeeded();
    const sizes=await cycles.locator('button, .math-inline').evaluateAll(nodes=>nodes.map(node=>{
      const element=node as HTMLElement,style=getComputedStyle(element);
      return {overflow:element.scrollWidth-element.clientWidth,scrollbar:element.offsetHeight-element.clientHeight-parseFloat(style.borderTopWidth)-parseFloat(style.borderBottomWidth)};
    }));
    for(const size of sizes){expect(size.overflow).toBeLessThanOrEqual(0);expect(size.scrollbar).toBeLessThanOrEqual(1);}
    expect(await panel.getByRole('table',{name:'Seifert 圈带关联',exact:true}).locator('[data-math-source]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-math-source')))).toEqual(directionSources);
    expect(await panel.locator('.seifert-cycles [data-math-source]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-math-source')))).toEqual(cycleSources);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('opens each selected ledger at its beginning and retains the drawing across close and course return',async({page})=>{
  await page.goto('/#draw?example=trefoil');
  const studio=drawingStudio(page);
  await studio.getByRole('button',{name:'计算 Jones 与 Alexander',exact:true}).click();
  await studio.getByRole('button',{name:'Alexander',exact:true}).click();
  await expect(drawingAnnotation(page,'alexander')).toHaveText('t^{-1}-1+t');
  const curve=await studio.getByTestId('drawing-curve').getAttribute('d');
  const body=studio.locator('.drawing-panel-body');
  await body.evaluate(element=>{element.scrollTop=element.scrollHeight;});
  expect(await body.evaluate(element=>element.scrollTop)).toBeGreaterThan(100);
  await studio.getByRole('button',{name:'Seifert',exact:true}).click();
  await expect.poll(()=>body.evaluate(element=>element.scrollTop)).toBe(0);
  await expect(studio.getByRole('heading',{name:'1. 当前图的有向平滑',exact:true})).toBeVisible();
  await studio.getByRole('button',{name:'关闭计算面板',exact:true}).click();
  await studio.getByRole('button',{name:'Seifert',exact:true}).click();
  await expect.poll(()=>body.evaluate(element=>element.scrollTop)).toBe(0);
  await studio.getByRole('link',{name:'继续学习 Seifert 圈、曲面与矩阵的条件',exact:true}).click();
  await expect(page).toHaveURL(/#course\/alex-unit$/);
  await page.goBack();
  await expect(studio).toBeVisible();
  await expect(studio.getByTestId('drawing-curve')).toHaveAttribute('d',curve!);
  await expect(studio.getByTestId('seifert-genus')).toContainText('总亏格：1');
  await studio.getByRole('button',{name:'Alexander',exact:true}).click();
  await expect.poll(()=>body.evaluate(element=>element.scrollTop)).toBe(0);
  await expect(drawingAnnotation(page,'alexander')).toHaveText('t^{-1}-1+t');
});
