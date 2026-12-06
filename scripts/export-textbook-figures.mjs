/** Original lecture figures. Actual knot/smoothing/Seifert panels use the same
 * Diagram and geometry renderer as the laboratory. No third-party picture is copied.
 * Run from project root: node scripts/export-textbook-figures.mjs
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const output = 'apps/web/public/figures/iteration-06';
const check = process.argv.includes('--check');
const mismatches = [];
if (!check) mkdirSync(output, { recursive: true });
function emit(file, contents) {
  if (check) {
    if (!existsSync(file) || readFileSync(file, 'utf8') !== contents) mismatches.push(file);
  } else writeFileSync(file, contents);
}
const server = await createServer({ configFile: false, plugins: [react()], server: { middlewareMode: true }, appType: 'custom' });
const registry = [];
const fixtures = {};
const ink = '#202a2e', teal = '#087d74', orange = '#b66d27', faint = '#68737c', light = '#e6eceb';
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const text = (x,y,label,size=18,color=ink,anchor='middle') => `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${escape(label)}</text>`;
const line = (x1,y1,x2,y2,color=ink,width=2,extra='') => `<path d="M${x1},${y1}L${x2},${y2}" stroke="${color}" stroke-width="${width}" fill="none" ${extra}/>`;
const path = (d,color=ink,width=2,extra='') => `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const circle = (cx,cy,r,color=ink,fill='none',extra='') => `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${color}" stroke-width="2" fill="${fill}" ${extra}/>`;
const rect = (x,y,w,h,fill='none',stroke=light,rx=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
const arrow = (x1,y1,x2,y2,color=ink,width=2) => line(x1,y1,x2,y2,color,width,`marker-end="url(#arrow)"`);
const ellipse = (cx,cy,rx,ry,color=ink,fill='none',extra='') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="${color}" stroke-width="2" fill="${fill}" ${extra}/>`;
const label = (x,y,title,subtitle='') => text(x,y,title,19)+ (subtitle ? text(x,y+25,subtitle,14,faint) : '');
const svgStyle = `<style>text{font-family:"Noto Sans CJK SC","Microsoft YaHei",Arial,sans-serif}.crossing-hit{fill:transparent;stroke:none}.crossing-leader{stroke:#a4b0b2;stroke-width:.012}.crossing-chip{fill:#fff;stroke:#d6dedf;stroke-width:.012}.arc-label{font-size:.15px;fill:#26333a}.smoothing-sketch path{fill:none;stroke:#24343c;stroke-width:2}.smoothing-sketch circle{fill:#24343c}svg{overflow:visible}</style>`;
const definitions = `<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1L9 5L1 9Z" fill="context-stroke"/></marker></defs>`;
function add(id,title,body,{height=330,caption,lessons=[],theorems=[],computed=false,references=[],data,convention}={}) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="${height}" viewBox="0 0 900 ${height}" role="img" aria-labelledby="${id}-title ${id}-desc"><title id="${id}-title">${escape(title)}</title><desc id="${id}-desc">${escape(caption ?? title)}</desc>${svgStyle}${definitions}${rect(0,0,900,height,'#fff','#fff')}${body}</svg>\n`;
  emit(`${output}/${id}.svg`,svg);
  registry.push({id,number:registry.length+1,title,caption:caption ?? title,lessonIds:lessons,theoremIds:theorems,
    path:`figures/iteration-06/${id}.svg`,kind:computed?'computed-diagram':'teaching-schematic',computed,
    convention:convention ?? '数学坐标右向上向；SVG仅在显示时翻转纵坐标。颜色标记数学分支或循环，不代表额外拓扑数据。',
    source:{kind:'original',author:'KnotLab Iteration06',license:'MIT',referenceIds:references,
      note:'项目原创矢量图。参考既有核读记录的数学组织方式，没有复制教材扫描图或原图。'},
    width:900,height,sha256:createHash('sha256').update(svg).digest('hex')});
  if(data) fixtures[id]=data;
}

try {
  const [{makeDrawingExample},{analyzeDrawing},{DiagramView,SmoothingStateView,SmoothingSketch},{bracketAndJones},
    {seifertOfDiagram},{wirtingerOfDiagram},{pdCode},{embedBraid},{projectGeometry},{DrawingSeifertPanel}] = await Promise.all([
    server.ssrLoadModule('/packages/geometry-engine/drawing-examples.ts'),
    server.ssrLoadModule('/packages/geometry-engine/drawing.ts'),
    server.ssrLoadModule('/apps/web/src/components/DiagramView.tsx'),
    server.ssrLoadModule('/packages/polynomial-engine/bracket.ts'),
    server.ssrLoadModule('/packages/diagram-engine/seifert.ts'),
    server.ssrLoadModule('/packages/surgery-engine/diagram-wirtinger.ts'),
    server.ssrLoadModule('/packages/diagram-engine/diagram.ts'),
    server.ssrLoadModule('/packages/geometry-engine/embedding.ts'),
    server.ssrLoadModule('/packages/geometry-engine/projection.ts'),
    server.ssrLoadModule('/apps/web/src/components/DrawingSeifertPanel.tsx'),
  ]);
  const examples=Object.fromEntries(['unknot','trefoil','mirror-trefoil','figure-eight','hopf','unlink'].map(id=>{
    const drawing=makeDrawingExample(id),analysis=analyzeDrawing(drawing);
    if(!analysis.projection)throw Error(`Invalid actual figure input: ${id}`);
    return [id,{drawing,projection:analysis.projection,calculation:bracketAndJones(analysis.projection.diagram)}];
  }));
  const trefoil=examples.trefoil, seifert=seifertOfDiagram(trefoil.projection.diagram);
  let serial=0;
  const render=(component,props,x,y,w,h,extra='')=>{
    const markup=renderToStaticMarkup(React.createElement(component,props),{identifierPrefix:`fig-${serial++}-`});
    const svg=markup.match(/<svg\b[\s\S]*?<\/svg>/)?.[0];
    if(!svg)throw Error(`Expected SVG from ${component.name}: ${markup.slice(0,160)}`);
    return svg.replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" height="${h}" ${extra} `)
      .replaceAll('var(--diagram-ink)',ink).replaceAll('var(--panel)','#fff').replaceAll('var(--ink)',ink)
      .replaceAll('var(--canvas)','#fff').replaceAll('var(--muted)',faint).replaceAll('var(--violet)',teal)
      .replaceAll('var(--violet-wash)','#e8f5f1').replaceAll('var(--surface, white)','#fff');
  };
  const knot=(id,x,y,w,h,props={})=>render(DiagramView,{projection:examples[id].projection,selected:null,directions:true,arcLabels:false,onSelect:()=>{},...props},x,y,w,h);

  // Real spatial coordinates viewed by an explicitly stated oblique projection.
  const geometry=embedBraid({strands:2,word:[1,1,1]},25);
  const iso=geometry.components.map(points=>path(points.map(([x,y,z],i)=>`${i?'L':'M'}${218+63*(x-.45*y)},${155-45*(.45*x+.55*y+1.9*z)}`).join('')+'Z',ink,2.4)).join('');
  add('geometry-projection','一条空间三叶结与它的正交投影',
    iso+arrow(388,155,480,155,teal)+text(435,132,'π',23,teal)+render(DiagramView,{projection:projectGeometry(geometry,'xy'),selected:null,directions:true,arcLabels:false,onSelect:()=>{}},520,20,290,265)
    +label(220,290,'空间折线','左侧为同一坐标点列的斜视示意')+label(665,290,'xy正交投影','上下穿来自空间深度'),
    {height:340,caption:'同一环带三叶PL坐标由斜视图和xy正交图展示。左图只用于观察；右图的上下穿及Diagram由真实空间深度重新提取。',lessons:['read-diagram','crossing-arrows'],computed:true,data:{geometry,projection:projectGeometry(geometry,'xy')},references:['roberts-knotes-2015']});

  add('crossing-versus-collision','影子交叉不等于空间碰撞',
    arrow(80,245,340,245,faint)+arrow(80,245,80,65,faint)+text(355,250,'x',17)+text(66,55,'z',17)
    +line(125,112,310,112,teal,4)+line(125,200,310,200,orange,4)+circle(220,112,5,teal,teal)+circle(220,200,5,orange,orange)
    +line(220,122,220,190,faint,1.5,'stroke-dasharray="5 5"')+text(260,159,'Δh ≠ 0',20)
    +label(228,290,'同一投影位置，不同深度')
    +arrow(525,245,810,245,faint)+arrow(525,245,525,65,faint)+line(560,155,770,155,teal,4)+line(665,90,665,220,orange,4)
    +circle(665,155,8,'#b74438','#fff')+label(675,290,'同一空间位置：不是嵌入'),
    {caption:'左为两段在同一投影点的深度剖面，右为真正相交的空间线段示意。投影允许交叉，嵌入不允许不同参数点重合。',lessons:['read-diagram'],references:['roberts-knotes-2015']});

  add('spatial-workplanes','工作平面只决定新点的位置',
    `<polygon points="150,240 440,240 600,140 310,140" fill="#f5f8f7" stroke="#b7c6c6"/>`
    +`<polygon points="150,130 440,130 600,30 310,30" fill="#e9f6f2" fill-opacity=".6" stroke="${teal}"/>`
    +arrow(150,240,650,240)+arrow(150,240,330,125)+arrow(150,240,150,35)
    +text(667,245,'x')+text(344,125,'y')+text(150,22,'z')
    +path('M220 210L320 215L375 170L450 92L510 70',ink,3)
    +[...[220,320,375].map((x,i)=>circle(x,[210,215,170][i],5,ink,'#fff')),...[450,510].map((x,i)=>circle(x,[92,70][i],5,teal,teal))].join('')
    +text(670,95,'新点：z = 1',18,teal)+text(680,196,'旧点坐标不变',17,faint)+text(450,285,'从XY平面抬高绘图深度，再继续延伸',18),
    {caption:'工作平面偏移是屏幕到空间的明确映射。切换平面或高度不移动已经保存的控制点；连接到新点的边仍是空间直线。',lessons:['read-diagram'],references:[]});

  add('regular-projection-degeneracies','合法空间曲线也可能产生不可计算的投影',
    path('M55 80L120 150L185 190M55 215L185 85',ink,3)+circle(120,150,6,orange,orange)+label(120,278,'顶点处交叉')
    +path('M255 220Q330 80 405 220M255 80Q330 220 405 80',ink,3)+label(330,278,'切触：缺少横截性')
    +line(465,150,615,150,ink,4)+line(500,150,580,150,orange,2)+label(540,278,'线段重叠')
    +path('M685 95L815 215M685 215L815 95M750 75L750 230',ink,3)+label(750,278,'三重交点'),
    {caption:'四种应当拒绝的局部投影示意。顶点、切触、重叠与三重交点不能直接当作一般位置的四端口交叉；换观察方向不修改空间曲线。',lessons:['crossing-arrows'],references:['roberts-knotes-2015']});

  add('mirror-trefoil','真正镜像与观察角度变化不同',
    knot('trefoil',45,15,350,270,{showSigns:true})+knot('mirror-trefoil',500,15,350,270,{showSigns:true})
    +line(450,55,450,245,faint,1,'stroke-dasharray="5 5"')+label(220,295,'正三叶：w = 3')+label(675,295,'镜像三叶：w = −3'),
    {height:335,caption:'同一实际三叶影子翻转所有上下穿，全部交叉符号变号。它展示空间镜像的结果，不是简单把相机旋转180度。',lessons:['jones-normalize','mirror-jones'],theorems:['mirror','crossing-sign-reversal'],computed:true,data:{left:trefoil.projection,right:examples['mirror-trefoil'].projection},references:['roberts-knotes-2015']});

  add('link-comparison','同样两个分支，空间套接不同',
    knot('hopf',45,5,350,275,{showSigns:true})+knot('unlink',505,5,350,275)
    +label(220,300,'正Hopf链环','两次正的混合交叉，链接数1')+label(675,300,'无链接双环','各分支可分别围成不交的圆盘'),
    {height:355,caption:'实际Hopf图与分裂双环图由固定PL数据重新提取。混合交叉符号和的一半给两分支链接数；没有把图层位置当作空间链接。',lessons:['follow-components','alex-unit'],computed:true,data:{hopf:examples.hopf.projection,unlink:examples.unlink.projection},references:['przytycki-elementary-1998']});

  const crossing=(x,y,positive)=>{
    const a=arrow(x-65,y,x+65,y,teal,3);
    const b=positive?path(`M${x} ${y+65}L${x} ${y+10}M${x} ${y-10}L${x} ${y-65}`,ink,3,`marker-end="url(#arrow)"`):path(`M${x} ${y-65}L${x} ${y-10}M${x} ${y+10}L${x} ${y+65}`,ink,3,`marker-end="url(#arrow)"`);
    return b+a+text(x+82,y-7,'over',14,teal)+text(x-16,positive?y-83:y+90,'under',14,ink)+label(x,y+118,positive?'det((1,0),(0,1)) = +1':'det((1,0),(0,−1)) = −1');
  };
  add('crossing-signs','由有向切向量决定交叉符号',crossing(235,138,true)+crossing(665,138,false),
    {caption:'数学坐标y向上，SVG显示纵轴向下。连续的绿色股上穿并向右；下股在左图向上、右图向下，行列式分别为正、负。',lessons:['crossing-arrows','oriented-sign','local-moves'],theorems:['crossing-sign-reversal','crossing-determinant-identity'],references:['radko-knot-course-2005'],convention:String.raw`正号为$\det(v_{\rm over},v_{\rm under})>0$，显示坐标的y反转已显式处理。`});

  const portPoints=[[145,215],[255,215],[255,105],[145,105]];
  add('oriented-ports','逆时针端口与原绳、平滑的两种走法',
    circle(200,160,91,faint)+path('M145 215L255 105',teal,3)+path('M145 105L192 152M208 168L255 215',ink,3)
    +portPoints.map(([x,y],i)=>circle(x,y,5,ink,'#fff')+text(x+(x<200?-15:15),y+(y<160?-12:23),i,18)).join('')
    +arrow(355,160,425,160,faint)+text(560,107,'原股：0 ↔ 2，1 ↔ 3',22)+text(560,165,'相邻配对：0 ↔ 1，2 ↔ 3',19,teal)+text(560,215,'另一个配对：0 ↔ 3，1 ↔ 2',19,orange)
    +text(450,297,'端口按数学平面逆时针编号；起始端口需随Diagram保存',16,faint),
    {caption:'四端口按数学平面的逆时针排列。原股连接对径端口，平滑连接相邻端口；具体哪组为A取决于上穿对的约定。',lessons:['crossing-arrows','four-ports'],theorems:['opposite-port-involution'],references:['kauffman-state-models-1987']});

  const pd=pdCode(trefoil.projection.diagram);
  add('pd-encoding','PD来自当前Diagram的盘外弧',
    knot('trefoil',35,15,350,290,{arcLabels:true})+text(665,88,'当前三叶的PD行',21)
    +pd.map((row,i)=>text(665,140+45*i,`C${i+1}: (${row.join(', ')})`,22)).join('')
    +text(665,300,'还须保留方向、上下穿和独立圆环数',14,faint),
    {height:345,caption:'左图弧号与右图PD由同一真实Diagram生成。重标弧号会改变编码文本，不会因此改变结；编码须与完整定向约定一起理解。',lessons:['crossing-arrows','braid-ports'],theorems:['pd-relabeling'],computed:true,data:{diagram:trefoil.projection.diagram,pd},references:['roberts-knotes-2015']});

  // Local braid pieces, with real strand order followed after each generator.
  function braid(word,x,y,w,h,strands=3){
    let order=Array.from({length:strands},(_,i)=>i),out='';const step=h/Math.max(1,word.length),spacing=w/(strands-1);
    for(let k=0;k<Math.max(1,word.length);k++){
      const g=word[k]??0,index=Math.abs(g)-1;
      const paths=order.map((strand,col)=>{const other=g===0?col:col===index?col+1:col===index+1?col-1:col;
        const a=[x+col*spacing,y+k*step],b=[x+other*spacing,y+(k+1)*step];
        return {d:`M${a}L${b}`,over:g>0?col===index:col===index+1,active:other!==col};});
      out+=paths.filter(p=>!p.over).map(p=>path(p.d,ink,2)).join('');
      out+=paths.filter(p=>p.over).map(p=>path(p.d,'#fff',7)+path(p.d,teal,2.5)).join('');
      if(g)[order[index],order[index+1]]=[order[index+1],order[index]];
    }return out;
  }
  add('reidemeister-moves','三种局部变换：端点与盘外保持一致',
    path('M40 190L60 190L175 140L105 140L220 190L230 190',ink,3)
    +line(132,151.739,148,158.696,'#fff',8)+line(132,151.739,148,158.696,teal,3)
    +arrow(245,190,275,190,faint)+line(295,190,380,190,ink,3)+label(200,270,'RI：卷曲增删')
    +braid([1,-1],440,70,80,150,2)+arrow(545,145,585,145,faint)+braid([],610,70,80,150,2)+label(565,270,'RII：一股两次在上')
    +braid([1,2,1],65,360,150,150)+arrow(255,440,330,440,faint)+braid([2,1,2],380,360,150,150)
    +label(685,420,'RIII：高、中、低关系一致','σ₁σ₂σ₁ ↔ σ₂σ₁σ₂')+text(450,557,'示意图表达局部模板；不是任意拖点过程的同痕证书',16,faint),
    {height:590,caption:'RI示意、两股逆交叉对和三股辫关系。局部圆盘边界端点与盘外弧固定，RII中同一股必须在两处都上穿。',lessons:['local-moves'],theorems:['reidemeister-theorem','bracket-r3-invariance'],references:['roberts-knotes-2015','polyak-reidemeister-2010']});

  add('empty-local-disk','局部变换需要真正空的操作圆盘',
    circle(215,155,95,teal)+line(75,155,355,155,ink,3)+path('M65 35Q220 15 375 55',orange,3)+label(215,292,'合法：窗内只有指定弧')
    +circle(670,155,95,'#b74438')+line(530,155,810,155,ink,3)+path('M590 40Q715 110 630 245',orange,3)+label(670,292,'拒绝：额外弧进入窗口'),
    {caption:'RI空圆盘条件的原创示意。窗外曲线靠近但不进入可允许；额外曲线进入时不能按单弧模板操作。',lessons:['local-moves'],references:['kauffman-diagrammatics-2004']});

  const standardCross={over:0,incoming:[true,true,false,false]};
  add('smoothing-ab','同一交叉的A/B平滑',
    render(SmoothingSketch,{crossing:standardCross,choice:'A',numbered:true},95,45,210,210)+render(SmoothingSketch,{crossing:standardCross,choice:'B',numbered:true},590,45,210,210)
    +label(200,288,'A平滑，权A')+label(695,288,'B平滑，权A⁻¹'),
    {caption:'本图直接调用当前内核的smoothing配对，标准上穿端口为0与2。两种相邻端口配对不能脱离上穿约定孤立记忆。',lessons:['ab-smoothing','state-sum'],theorems:['port-local-smoothing'],computed:true,data:{crossing:standardCross},references:['kauffman-state-models-1987']});

  add('extra-loop-factor','单圈归一化与额外圆环',
    circle(160,145,62)+label(160,266,'一个圈：值1')+text(330,145,'→',32,faint)
    +circle(510,145,62)+circle(690,145,62,teal)+label(600,266,'两个圈：值δ = −A² − A⁻²'),
    {caption:'非空归一化规定单圆为1，只有额外圆环贡献δ。一般k个圆的值为δ的k−1次幂，空图另需独立约定。',lessons:['loop-weight','state-sum'],theorems:['extra-loop-normalization'],references:['kauffman-state-models-1987']});

  add('smoothing-states-trefoil','真实三叶Diagram的全部八个状态',
    trefoil.calculation.states.map((s,i)=>{const x=14+(i%4)*222,y=15+Math.floor(i/4)*285;
      return render(SmoothingStateView,{projection:trefoil.projection,choices:s.choices,selected:null,expectedCircles:s.circles},x,y,208,220)
        +text(x+104,y+242,`${s.choices.join('')} · k = ${s.circles}`,18)+text(x+104,y+267,`a − b = ${s.aMinusB}`,14,faint);}).join(''),
    {height:600,caption:'八个状态由同一个十二点三叶Diagram逐态平滑生成，圈数由实际闭环追踪与态和内核核对。彩色曲线分别标记平滑后的圈。',lessons:['state-sum','whole-state'],theorems:['smoothing-state-count','state-expansion-order'],computed:true,
      data:{drawing:trefoil.drawing,diagram:trefoil.projection.diagram,states:trefoil.calculation.states},references:['kauffman-state-models-1987','roberts-knotes-2015']});

  add('writhe-compensation','RI的两个因子精确抵消',
    rect(70,65,320,160,'#f7f9f9',light,5)+rect(510,65,320,160,'#edf7f3',light,5)
    +label(230,104,'插入正卷曲')+text(230,153,'bracket × (−A³)',23)+text(230,192,'writhe: w → w + 1',21)
    +arrow(415,145,485,145,teal)+label(670,104,'同时更新校正因子')+text(670,153,'(−A³)⁻ʷ × (−A⁻³)',23)+text(670,192,'(−A³)(−A⁻³) = 1',21)
    +text(450,290,'两份数据必须来自同一个当前有向Diagram',17,faint),
    {caption:'正RI增加一个正交叉，bracket乘$-A^3$，writhe校正多乘$-A^{-3}$。负RI使用逆因子；局部几何合法性仍是前提。',lessons:['jones-normalize','curl-correction'],theorems:['ri-normalization-compensation'],references:['kauffman-state-models-1987']});

  add('temperley-lieb-composition','回接平方为何产生一个闭圈',
    path('M70 65Q155 130 240 65M70 160Q155 95 240 160M70 160Q155 225 240 160M70 255Q155 190 240 255',ink,3)
    +line(55,160,255,160,faint,1,'stroke-dasharray="5 4"')+text(155,310,'两个回接纵向拼接',18)
    +text(342,164,'=',30)+circle(470,160,48,teal)+path('M620 65Q705 135 790 65M620 255Q705 185 790 255',ink,3)
    +text(700,310,'同一个外露回接',18)+text(470,260,'一个内部圆：δ',17,teal),
    {height:350,caption:String.raw`把两个回接的中间端点粘合，内部形成一圈，外部仍是回接。因此配对代数中$E^2=\delta E$；圆环权来自实际连通分量。`,lessons:['state-sum','jones-normalize'],theorems:['braid-turnback-square','r2-bracket'],references:['kauffman-state-models-1987']});

  add('basepoint-loops','从同一个基点出发，闭路才能直接相乘',
    path('M335 185C250 260 145 175 215 95C280 35 345 125 335 185',ink,3,'marker-end="url(#arrow)"')
    +path('M335 185C380 95 455 45 495 120C550 225 405 250 335 185',teal,3,'marker-end="url(#arrow)"')
    +circle(335,185,6,ink,ink)+text(335,219,'x₀',22)+text(240,143,'α',27)+text(430,143,'β',27,teal)
    +text(700,118,'α · β',30)+text(700,162,'先走α，再走β',20)+text(700,205,'路径允许自交与回走',16,faint),
    {caption:'基点闭路的乘积按时间先后连接；这些路径是补空间里的探针，不要求中间闭路保持嵌入。',lessons:['loops-and-gluing'],references:['hatcher-algebraic-topology-2002']});

  add('path-homotopy','端点固定的路径同伦',
    path('M130 200C280 20 540 20 740 200',ink,3)+path('M130 200C280 75 540 75 740 200',faint,1.5,'stroke-dasharray="5 5"')
    +path('M130 200C280 140 540 140 740 200',faint,1.5,'stroke-dasharray="5 5"')+line(130,200,740,200,teal,3)
    +circle(130,200,6,ink,ink)+circle(740,200,6,ink,ink)+text(112,235,'x₀')+text(760,235,'x₁')
    +text(440,53,'α₀',23)+text(440,228,'α₁',23,teal)+text(450,290,'F(s,t)连续；两个端点不动；运动始终留在指定空间X',17,faint),
    {caption:'同伦连续地改变整条路径并固定端点；是否能跨越某个障碍取决于指定空间X。图中的无障碍线性形变只是示例。',lessons:['loops-and-gluing'],references:['hatcher-algebraic-topology-2002']});

  add('meridian-loop','经线和接柄共同构成群生成元',
    path('M284 150A76 35 0 0 1 436 150',teal,2)
    +line(360,52,360,253,ink,9)
    +path('M436 150A76 35 0 0 1 284 150','#fff',10)+path('M436 150A76 35 0 0 1 284 150',teal,2,'marker-end="url(#arrow)"')
    +circle(112,245,6,ink,ink)+path('M112 245Q170 155 284 150',faint,2,'marker-end="url(#arrow)"')
    +text(101,277,'x₀')+text(210,145,'接柄',17,faint)+text(470,150,'小经线',19,teal)+text(660,95,'去 · 绕一圈 · 返回',23)
    +text(665,151,'改变接柄会产生共轭',18)+text(665,205,'标签属于补空间闭路',18),
    {caption:'围绕一小段结的经线通过接柄接到共同基点。曲线与经线处在三维中，示意断口表示前后关系；图不主张已经构造任意输入的外围系统。',lessons:['loops-and-gluing','diagram-wirtinger'],references:['roberts-knotes-2015']});

  add('wirtinger-conjugation','下穿经线的接柄绕过上股',
    arrow(100,150,385,150,teal,5)+path('M240 250L240 163M240 137L240 52',ink,3,'marker-end="url(#arrow)"')
    +text(405,156,'xₒ',23,teal)+text(200,250,'xᵢ',23)+text(200,58,'xⱼ',23)
    +path('M185 245C120 195 120 105 185 56',orange,2,'marker-end="url(#arrow)"')
    +text(635,115,'xⱼ = xₒ xᵢ xₒ⁻¹',29)+text(635,175,'先绕上股 → 绕下股 → 返回',18)+text(635,225,'图示为ε = +1的约定',16,faint),
    {caption:'正交叉的局部共轭规则示意。两条下股标签表示不同接柄选择的经线；上股向右、下股向上，符号为正。',lessons:['diagram-wirtinger'],theorems:['wirtinger-presentation'],references:['roberts-knotes-2015'],convention:String.raw`图中$x_i$为程序生成元，即带接柄的几何正经线$\mu_i$的逆。观察者在正深度侧、基点在图上方、路径从左到右；$\varepsilon$是$\det(v_{\rm over},v_{\rm under})$的符号。几何正经线的共轭指数相反。`});

  add('van-kampen-cover','用交集中的路径把局部闭路接回基点',
    ellipse(340,160,205,120,teal,'#eef7f4')+ellipse(560,160,205,120,orange,'#fff8eb','fill-opacity=".65"')
    +path('M450 170C345 245 245 200 300 125C355 60 385 170 450 170C520 85 685 125 630 203C575 265 515 190 450 170',ink,3)
    +circle(450,170,6,ink,ink)+text(450,200,'x₀',22)+text(215,90,'U',25,teal)+text(690,90,'V',25,orange)+text(450,63,'U ∩ V',19)
    +text(450,315,'开覆盖、道路连通交集、基点与包含映射都必须说明',17,faint),
    {height:350,caption:'二开集van Kampen的几何示意。把闭路细分为落在U或V的小段，并经交集路径返回同一基点；完整核分析需要同伦方形细分。',lessons:['loops-and-gluing'],theorems:['van-kampen'],references:['hatcher-algebraic-topology-2002']});

  const wp=wirtingerOfDiagram(trefoil.projection.diagram);
  const groups=wp.generators.map((g,i)=>({id:`x${i+1}`,color:[teal,orange,'#3b69a4'][i%3],arcIndices:g.arcIndices}));
  add('trefoil-generators','真实三叶图的三个最大Wirtinger弧',
    knot('trefoil',65,5,360,300,{arcGroups:groups})
    +wp.relations.map((r,i)=>text(670,85+65*i,`C${i+1}: x${r.underOut+1} = x${r.over+1} x${r.underIn+1} x${r.over+1}⁻¹`,20)).join('')
    +text(450,335,'最大弧在下穿处切开，经过上穿时继续追踪',17,faint),
    {height:375,caption:'颜色和生成元由当前Diagram的最大下穿弧追踪生成，右侧关系同源。标签可能不同于旧固定闭辫呈示，但每项都有实际端口来源。',lessons:['diagram-wirtinger'],theorems:['wirtinger-presentation','trefoil-group'],computed:true,data:{diagram:trefoil.projection.diagram,presentation:wp},references:['roberts-knotes-2015']});

  add('cyclic-cover','圆周的无限循环覆盖是层平移的原型',
    arrow(60,72,830,72,ink,2)+Array.from({length:7},(_,i)=>{const x=110+i*110;return circle(x,72,4,ink,ink)+text(x,47,i-3,17);}).join('')
    +path('M440 80C425 115 425 145 435 180',faint,2,'marker-end="url(#arrow)"')
    +path('M550 80C550 130 475 140 440 182',faint,2,'marker-end="url(#arrow)"')+text(700,145,'p(x) = exp(2πix)',20)
    +circle(435,245,58,teal)+circle(435,187,5,teal,teal)+path('M427 187A58 58 0 1 0 443 187',teal,2,'marker-end="url(#arrow)"')
    +text(180,245,'实直线中的0与1不同',18)+text(700,215,'p(0) = p(1) = 1',21,teal)+text(700,255,'标记点是同一个圆周点',18),
    {height:335,caption:'直线上0和1的箭头落到同一个圆周标记点1。圆周正向为逆时针，沿圆正走一周的提升从k走到k+1；图中没有另画复平面坐标轴。在当前Diagram课程，圆周正向对应程序生成元$x=\\mu^{-1}$；几何正经线$\\mu$对应反向层平移。',lessons:['alexander-module'],theorems:['regular-cover-deck-group'],references:['hatcher-algebraic-topology-2002']});

  add('deck-action','t是整体平移一层，而不是一个待代入的实数',
    [-1,0,1,2].map((k,i)=>{const x=70+210*i;return rect(x,95,155,130,'#f6f9f8','#c6d5d2',5)+circle(x+76,155,32,i===1?teal:ink)+text(x+77,265,`第${k}层`,18)+text(x+77,160,k===0?'a':k===-1?'t⁻¹a':k===1?'ta':'t²a',20);}).join('')
    +[230,440,650].map(x=>arrow(x,60,x+60,60,teal)+text(x+30,42,'t',21,teal)).join(''),
    {caption:'同一个同调循环及它的甲板平移。Laurent多项式作用是平移与整数线性组合，例如$(2t-t^{-1})a$，不是先给t指定数值。',lessons:['alexander-module'],theorems:['regular-cover-deck-group'],references:['ozsvath-stipsicz-szabo-grid-book']});

  add('fox-prefix','一个真实关系字的前缀层号',
    [0,1,2,1,0].map((h,i)=>circle(90+i*175,235-h*75,6,ink,'#fff')+text(90+i*175,266-h*75,`h = ${h}`,16)).join('')
    +Array.from({length:4},(_,i)=>{const hs=[0,1,2,1,0],letters=['x₃','x₂','x₃⁻¹','x₁⁻¹'],contrib=['第3列：+1','第2列：+t','第3列：−t','第1列：−1'];
      return arrow(97+i*175,230-hs[i]*75,83+(i+1)*175,230-hs[i+1]*75,i<2?teal:orange)+text(177+i*175,205-(hs[i]+hs[i+1])*37.5,letters[i],23)+text(177+i*175,310,contrib[i],17);}).join(''),
    {height:350,caption:'关系$x_3x_2x_3^{-1}x_1^{-1}$的实际前缀高度为0,1,2,1,0。负字母先退一层再贡献负项，因此导数行是$(-1,t,1-t)$。',lessons:['fox-calculus'],theorems:['fox-wirtinger-row'],references:['uzh-fox-calculus-2018']});

  add('alexander-boundary','关系行、链边界与差基的角色',
    rect(55,75,210,100,'#f6f9f8',light,4)+rect(345,75,210,100,'#edf7f3',light,4)+rect(635,75,210,100,'#f6f9f8',light,4)
    +text(160,117,'二胞腔 / 关系',20)+text(160,150,'Λᵐ',25)+text(450,117,'一胞腔 / 经线',20)+text(450,150,'Λⁿ',25)+text(740,117,'顶点轨道',20)+text(740,150,'Λ',25)
    +arrow(275,125,335,125,teal)+text(305,98,'Jᵀ',21,teal)+arrow(565,125,625,125)+text(595,98,'∂₁',21)
    +text(450,228,'∂₁(a₁,…,aₙ) = (t−1)(a₁+⋯+aₙ)',22)+text(450,280,'核的差基：e₁−eₙ,…,eₙ₋₁−eₙ；删列记录这些坐标',18,faint),
    {caption:'软件矩阵J以关系为行、经线为列，故链边界为J转置。取∂₁的核后改用差基，才解释删除生成元列。',lessons:['fox-calculus','alexander-module','fox-alexander-matrix'],theorems:['alexander-cover-chain-model','alexander-boundary-kernel-basis'],references:['ozsvath-stipsicz-szabo-grid-book']});

  add('seifert-smoothing','当前三叶图的唯一有向平滑',
    knot('trefoil',45,15,330,265)+arrow(395,145,475,145,teal)
    +render(SmoothingStateView,{projection:trefoil.projection,choices:seifert.choices,selected:null,expectedCircles:seifert.circles.length,oriented:true},505,15,330,265)
    +label(210,302,'原图：一个边界分支')+label(670,302,`有向平滑：${seifert.circles.length}个圈`),
    {height:350,caption:'每个交叉选择一入一出的相邻配对，沿原方向追踪得到Seifert圈。此处两圈不等于原链环有两个分支。',lessons:['alex-unit'],theorems:['seifert-circle-band-euler'],computed:true,data:{diagram:trefoil.projection.diagram,seifert},references:['collins-seifert-2007']});

  add('seifert-bands','把原交叉记回Seifert圈之间的半扭带',
    render(SmoothingStateView,{projection:trefoil.projection,choices:seifert.choices,selected:null,expectedCircles:seifert.circles.length,oriented:true,bands:seifert.bands},45,10,365,300)
    +text(650,90,`盘数 s = ${seifert.circles.length}`,24)+text(650,140,`带数 c = ${seifert.bands.length}`,24)+text(650,195,`χ = s − c = ${seifert.euler}`,25,teal)+text(650,250,`边界 b = 1，构造亏格 g = ${seifert.genus}`,20),
    {height:350,caption:'实际有向平滑曲线和原交叉对应的带来自同一Diagram。带只画有符号局部投影；图不声称已经得到可旋转的三维曲面嵌入。',lessons:['alex-unit'],theorems:['seifert-circle-band-euler'],computed:true,data:{diagram:trefoil.projection.diagram,seifert},references:['collins-seifert-2007']});

  // Take the actual graph SVG produced by the laboratory component.
  const sMarkup=renderToStaticMarkup(React.createElement(DrawingSeifertPanel,{projection:trefoil.projection,onCrossing:()=>{}}));
  const graphSvg=sMarkup.match(/<svg class="seifert-graph"[\s\S]*?<\/svg>/)?.[0];
  if(!graphSvg)throw Error('Missing actual circle-band graph');
  // Keep the actual graph and edges; stagger only three label baselines so C1+,
  // C2+, C3+ cannot read as a single addition expression in the static figure.
  const graph=graphSvg.replace('<svg ', '<svg x="30" y="5" width="410" height="310" ').replaceAll('var(--muted)',faint).replaceAll('var(--panel)','#fff').replaceAll('var(--diagram-ink)',ink)
    .replace(/<text x="([^"]+)" y="[^"]+" text-anchor="middle">C(\d+)([+−])<\/text>/g,
      (_,x,index,sign)=>`<text x="${x}" y="${106+30*(Number(index)-1)}" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="5" stroke-linejoin="round">C${index}${sign}</text>`);
  add('seifert-cycle-basis','从真实圈带图选生成树与循环基',graph
    +seifert.cycleBasis.map((b,i)=>text(650,105+i*65,`z${i+1} = ${b.steps.map((s,j)=>(s.sign<0?'−':j?'+':'')+`b${s.band+1}`).join(' ')}`,27)).join('')
    +text(650,220,'计算方向 b₁,b₂：圈2 → 圈1',18)+text(650,253,'计算方向 b₃：圈1 → 圈2',18)
    +text(450,325,'Cᵢ对应bᵢ；交叉+号不是链方向；实线为树边，虚线为非树边',16,faint),
    {height:370,caption:'生成森林与非树带给出整数循环基。按实际数据，$b_1$、$b_2$从圈2到圈1，$b_3$从圈1到圈2，所以$z_1=b_2-b_1$、$z_2=b_3+b_1$的边界都为零。交叉正负号与链的计算方向分别记录；抽象图位置不代表空间基环。',lessons:['alex-unit'],theorems:['seifert-circle-band-euler'],computed:true,data:{diagram:trefoil.projection.diagram,seifert},references:['collins-seifert-2007']});

  add('push-off-pairing','正推离需要曲面的法向和空间基环',
    `<polygon points="80,245 455,245 590,125 215,125" fill="#f0f3f2" stroke="#a6b9b6"/>`
    +ellipse(315,190,105,42,ink)+ellipse(315,100,105,42,teal)+[230,315,400].map(x=>arrow(x,170,x,88,teal)).join('')
    +text(325,48,'αᵢ⁺',25,teal)+text(470,213,'αᵢ',24)+text(715,115,'正法向推离',22,teal)+text(715,175,'Sᵢⱼ = lk(αᵢ⁺, αⱼ)',23)
    +text(450,305,'示意只解释构造条件，不给任意输入的链接配对结果',16,faint),
    {caption:String.raw`图中只画一个基环$\alpha_i$的正推离；计算$S_{ij}$还须与另一个基环$\alpha_j$配对。通用Seifert矩阵需要曲面的真实空间基环、正法向与两两链接数，不能只从抽象圈带图猜出。`,lessons:['alex-unit'],theorems:['seifert-alexander-formula'],references:['gardner-seifert-notes']});

  add('torus-cell','环面的二维胞腔加入一个交换子关系',
    rect(100,55,220,220,'#f7faf9',ink)+arrow(100,55,320,55,teal,3)+arrow(100,275,320,275,teal,3)
    +arrow(100,275,100,55,orange,3)+arrow(320,275,320,55,orange,3)+text(210,37,'a',24,teal)+text(210,309,'a',24,teal)+text(77,169,'b',24,orange)+text(343,169,'b',24,orange)
    +text(645,110,'一维骨架：F(a,b)',25)+text(645,168,'附加圆盘：aba⁻¹b⁻¹ = 1',23)+text(645,227,'π₁(T²) ≅ ℤ²',27,teal),
    {height:350,caption:'相向的边按同方向粘合，定向边界字是交换子或其逆；附加二维胞腔强制a与b交换。只是画两个圈还没有这条关系。',lessons:['loops-and-gluing'],theorems:['torus-fundamental-group'],references:['hatcher-algebraic-topology-2002']});

  add('peripheral-torus','边界环面上的经线和首选纬线',
    ellipse(300,155,200,98,ink)+ellipse(300,155,104,39,ink)+ellipse(300,155,155,65,teal,'none','stroke-dasharray="5 4"')
    +ellipse(456,155,24,68,orange)+text(480,65,'μ',26,orange)+text(290,77,'λ',26,teal)
    +text(700,105,'经线：绕管子一周',21,orange)+text(700,160,'纬线：沿管子一周',21,teal)
    +text(700,215,'首选纬线还须有零链接条件',16,faint)+text(450,305,'环面示意；外围基随几何对象与约定保存',16,faint),
    {caption:'经纬线示意强调两个不同方向。仅凭图上长短不能定义首选纬线；它还依赖定向与零链接条件。',lessons:['exterior-peripheral','dehn-filling-group'],theorems:['meridian-longitude'],references:['martelli-geometric-topology-2025']});

  // Universal-cover torus line with slope (p,q)=(3,2), exactly wrapped at seams.
  const slopePoints=Array.from({length:7},(_,i)=>i/6), slopePieces=[];
  const cuts=[...new Set([0,1,...Array.from({length:2},(_,i)=>(i+1)/3),.5])].sort((a,b)=>a-b);
  for(let i=0;i+1<cuts.length;i++){
    const a=cuts[i],b=cuts[i+1],mid=(a+b)/2,kx=Math.floor(3*mid),ky=Math.floor(2*mid);
    slopePieces.push(line(90+240*(3*a-kx),275-240*(2*a-ky),90+240*(3*b-kx),275-240*(2*b-ky),teal,3));
  }
  add('primitive-slope','本原斜率在环面基本多边形中的轨迹',
    rect(90,35,240,240,'#fafcfb',ink)+slopePieces.join('')+text(210,312,'(p,q) = (3,2)',23,teal)
    +text(635,90,'(x,y) = (3t,2t) mod ℤ²',25)+text(635,147,'gcd(3,2) = 1：只绕一遍',21)
    +text(635,208,'(6,4)沿同一像重复走两遍',19,orange)+text(635,260,'两组数据不能默默视为同一个参数曲线',15,faint),
    {height:355,caption:'精确分割直线(3t,2t)经过整数格的时刻，再折回基本多边形；边界配对恢复一条本原环面曲线。',lessons:['primitive-slopes','dehn-filling-group'],theorems:['primitive-torus-embedding'],computed:true,data:{p:3,q:2,cuts},references:['calegari-three-manifolds-ch0-2024']});

  add('dehn-filling','把新实心环面的经线粘到选定斜率',
    rect(90,35,240,240,'#fafcfb',ink)+slopePieces.join('')+text(210,318,'∂E：边粘合后α是闭曲线',16)
    +text(210,24,'示例 α = 3μ + 2λ',21,teal)+arrow(75,250,75,185,faint)+text(59,174,'λ',18)+arrow(120,288,180,288,faint)+text(200,293,'μ',18)
    +arrow(400,150,485,150,teal)+ellipse(665,150,143,92,ink)+ellipse(665,150,70,30,ink)+ellipse(776,150,23,62,orange,'#fff2df')
    +text(670,290,'V中经线围住圆盘，故α = 1',19)+text(450,340,'π₁(E(α)) = π₁(E) / ⟪ μᵖλᑫ ⟫',26),
    {height:385,caption:'左侧以(3,2)斜率的精确基本多边形轨迹示意α，配对相对边后它是闭曲线。新实心环面的经线盘边界粘到α，使该类在填充后平凡；一般正规商公式来自van Kampen及核心生成元消去。',lessons:['dehn-filling-group'],theorems:['surgery-group'],references:['martelli-geometric-topology-2025']});

  add('framed-link','带标架Hopf链环和整数手术矩阵',
    knot('hopf',40,10,350,285,{showSigns:true})+text(108,53,'f₁ = 2',20,ink)+text(340,277,'f₂ = 2',20,teal)
    +text(650,85,'对角线：标架',20)+text(650,130,'非对角线：链接数',20)+text(650,194,'Q = ( 2  1 ; 1  2 )',28,teal)
    +text(650,252,'Smith: diag(1,3)',24)+text(450,328,'H₁ ≅ coker Q ≅ ℤ/3ℤ；同调没有分类全部三维流形',18,faint),
    {height:370,caption:'实际正HopfDiagram搭配固定整数标架(2,2)。链接矩阵和Smith因子均是已有精确手术实验的可核对例；不将矩阵合同当作任意Kirby等价判定。',lessons:['framed-link-homology'],theorems:['linking-matrix','hopf-smith-instance'],computed:true,data:{diagram:examples.hopf.projection.diagram,matrix:[[2,1],[1,2]],smith:[1,3]},references:['martelli-geometric-topology-2025']});

  // Preserve later iterations while deterministically checking this generator's own partition.
  const currentCatalogue = JSON.parse(readFileSync('data/knowledge/textbook-figures.json','utf8'));
  const otherFigures = currentCatalogue.figures.filter(item => !item.path.startsWith('figures/iteration-06/'));
  const combinedCatalogue = { ...currentCatalogue, figures: [...registry, ...otherFigures].sort((a,b) => a.number-b.number) };
  emit('data/knowledge/textbook-figures.json',JSON.stringify(combinedCatalogue,null,2)+'\n');
  emit('data/knowledge/iteration-06/figure-fixtures.json',JSON.stringify(fixtures,null,2)+'\n');
  if (mismatches.length) throw new Error(`Textbook figure outputs differ from their generator:\n${mismatches.join('\n')}`);
  console.log(JSON.stringify({mode:check?'check':'export',figures:registry.length,computed:registry.filter(x=>x.computed).length,schematic:registry.filter(x=>!x.computed).length,ids:registry.map(x=>x.id)}));
} finally { await server.close(); }
