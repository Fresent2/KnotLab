import { expect, test, type Page } from '@playwright/test';
import { drawByMouse, drawTrefoilByMouse, drawingStudio } from './drawing-support';
import { trefoilDrawingShadow } from '../../packages/geometry-engine/drawing-examples';

async function clickMath(page:Page,x:number,y:number) {
  const canvas=drawingStudio(page).getByTestId('drawing-canvas');
  await canvas.scrollIntoViewIfNeeded();
  const p=await canvas.evaluate((el,p)=>{const m=(el as SVGSVGElement).getScreenCTM();if(!m)throw Error('Missing CTM');const q=new DOMPoint(p.x,-p.y).matrixTransform(m);return{x:q.x,y:q.y};},{x,y});
  await page.mouse.click(p.x,p.y);
}
const saved=async(page:Page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('knotlab-drawing-v1')!).drawing);

test('performs a real positive RI insertion, exact Worker comparison and witnessed elimination on a mouse-drawn unknot',async({page},info)=>{
  await page.goto('/#draw');
  await drawByMouse(page,[{x:-2,y:-1},{x:2,y:-1},{x:0,y:2}]);
  const studio=drawingStudio(page),before=await saved(page);
  await studio.getByRole('button',{name:'RI 局部变换',exact:true}).click();
  await clickMath(page,0,-1);
  await expect(studio.getByTestId('ri-window-status')).toContainText('空圆盘检查通过');
  await studio.getByLabel('RI 圆盘半径').fill('0.45');
  await studio.getByRole('button',{name:'插入正 RI 卷曲',exact:true}).click();
  await expect(studio.getByTestId('drawing-validation')).toContainText('图已通过检查');
  await expect(studio.getByTestId('ri-witness')).toContainText('新增交叉 C1');
  expect((await saved(page)).components[0].points).toHaveLength(7);
  await studio.getByRole('button',{name:'核对 RI 前后不变量',exact:true}).click();
  await expect(studio.getByTestId('ri-comparison')).toContainText('精确核对通过');
  await expect(studio.getByTestId('ri-alexander').locator('annotation').last()).toHaveText('1');
  await expect(studio.locator('.katex-error')).toHaveCount(0);
  await page.screenshot({path:info.outputPath('ri-unknot-positive.png'),fullPage:true});
  await studio.getByRole('button',{name:'消去本次 RI 卷曲',exact:true}).click();
  await expect(studio.getByTestId('ri-witness')).toContainText('消去正卷曲');
  expect(await saved(page)).toEqual(before);
  await studio.getByRole('button',{name:'撤销绘图',exact:true}).click();
  expect((await saved(page)).components[0].points).toHaveLength(7);
  await studio.getByRole('button',{name:'重做绘图',exact:true}).click();
  expect(await saved(page)).toEqual(before);
});

test('rejects an occupied RI disk and validates a negative curl on an actual mouse-drawn trefoil',async({page},info)=>{
  await page.goto('/#draw');await drawTrefoilByMouse(page);
  const studio=drawingStudio(page),points=trefoilDrawingShadow().components[0].points;
  const a=points[0],b=points[1];
  await studio.getByRole('button',{name:'RI 局部变换',exact:true}).click();
  await clickMath(page,(a.x+b.x)/2,(a.y+b.y)/2);
  const initial=await studio.getByLabel('RI 圆盘半径').inputValue();
  await studio.getByLabel('RI 圆盘半径').fill('5');
  await expect(studio.getByTestId('ri-window-status')).toContainText('圆盘碰到');
  await expect(studio.getByRole('button',{name:'插入负 RI 卷曲',exact:true})).toBeDisabled();
  await studio.getByLabel('RI 圆盘半径').fill(initial);
  await expect(studio.getByTestId('ri-window-status')).toContainText('检查通过');
  await studio.getByRole('button',{name:'插入负 RI 卷曲',exact:true}).click();
  await expect(studio.getByTestId('ri-witness')).toContainText('已对应 3 个窗外交叉');
  await studio.getByRole('button',{name:'核对 RI 前后不变量',exact:true}).click();
  await expect(studio.getByTestId('ri-comparison')).toContainText('精确核对通过');
  await expect(studio.getByTestId('ri-alexander').locator('annotation').last()).toHaveText('t^{-1}-1+t');
  await page.screenshot({path:info.outputPath('ri-trefoil-negative.png'),fullPage:true});
  await studio.getByRole('button',{name:'镜像',exact:true}).click();
  await expect(studio.getByTestId('ri-comparison')).toHaveCount(0);
  await expect(studio.getByRole('button',{name:'消去本次 RI 卷曲',exact:true})).toHaveCount(0);
  await studio.getByRole('button',{name:'撤销绘图',exact:true}).click();
  await expect(studio.getByRole('button',{name:'消去本次 RI 卷曲',exact:true})).toBeVisible();
});
