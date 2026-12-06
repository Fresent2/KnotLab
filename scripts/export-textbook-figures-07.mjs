/** Deterministic original Iteration07 mathematical figures.
 * Actual motion outputs are recomputed, never copied from expected-status labels.
 * The two small projection panels are separately declared local rational inputs.
 * This generator preserves every historical figure record and SVG.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';

const out = 'apps/web/public/figures/iteration-07';
const dataDir = 'data/knowledge/iteration-07';
const check = process.argv.includes('--check'), mismatches = [];
if (!check) { mkdirSync(out,{recursive:true}); mkdirSync(dataDir,{recursive:true}); }
const emit = (file,contents) => {
  if (check) { if (!existsSync(file) || readFileSync(file,'utf8') !== contents) mismatches.push(file); }
  else writeFileSync(file,contents);
};
const sha = value => createHash('sha256').update(value).digest('hex');
const read = path => JSON.parse(readFileSync(path,'utf8'));
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ink='#203438',teal='#087e76',orange='#bc6a28',red='#b6413d',faint='#617277',pale='#edf4f3';
const text=(x,y,s,size=18,c=ink,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="'+anchor+'">'+esc(s)+'</text>';
const line=(a,b,c=ink,w=2,extra='')=>'<path d="M'+a.join(',')+'L'+b.join(',')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
const path=(d,c=ink,w=2,extra='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
const arrow=(a,b,c=ink,w=2)=>line(a,b,c,w,'marker-end="url(#arrow)"');
const dot=(p,c=ink,r=4,fill=c)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" fill="'+fill+'" stroke="'+c+'" stroke-width="1.8"/>';
const box=(x,y,w,h,fill='#fff',stroke='#d4e0df')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="9" fill="'+fill+'" stroke="'+stroke+'"/>';
const polygon=(points,c,opacity=.15)=>'<polygon points="'+points.map(p=>p.join(',')).join(' ')+'" fill="'+c+'" fill-opacity="'+opacity+'" stroke="'+c+'" stroke-width="1.5"/>';
const polyline=(points,c=ink,w=2.5,closed=true,extra='')=>path(points.map((p,i)=>(i?'L':'M')+p.join(',')).join('')+(closed?'Z':''),c,w,extra);
const captionLine=(y,s,c=faint)=>text(450,y,s,17,c);
const registry=[],fixtures={};
function add(id,title,body,{height=420,caption,lessons=[],theorems=[],references=[],data,convention,computed=false}={}) {
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="'+height+'" viewBox="0 0 900 '+height+'" role="img" aria-labelledby="'+id+'-title '+id+'-desc">'
    +'<title id="'+id+'-title">'+esc(title)+'</title><desc id="'+id+'-desc">'+esc(caption)+'</desc>'
    +'<style>text{font-family:"Noto Sans CJK SC","Microsoft YaHei",Arial,sans-serif}svg{overflow:visible}</style>'
    +'<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1L9 5L1 9Z" fill="context-stroke"/></marker></defs>'
    +'<rect width="900" height="'+height+'" fill="#fff"/>'+body+'</svg>\n';
  emit(out+'/'+id+'.svg',svg);
  registry.push({id,number:36+registry.length,title,caption,lessonIds:lessons,theoremIds:theorems,
    path:'figures/iteration-07/'+id+'.svg',kind:computed?'computed-diagram':'teaching-schematic',computed,
    convention:convention ?? '数学坐标取右手定向；图内斜视是明确的线性显示映射。它不改变保存的三维输入或链的方向。',
    source:{kind:'original',author:'KnotLab Iteration07',license:'MIT',referenceIds:references,
      note:computed?'原创确定性SVG；数学输入与中间结果随本轮figure-fixtures.json保存，生成器重新核对。没有复制第三方图片。':'原创数学构造示意；不是一般输入的数值计算结果，也不提供未构造的全局空间对象或配对值。'},
    width:900,height,sha256:sha(svg)});
  if(data) fixtures[id]=data;
}
const vec=p=>[p.x,p.y,p.z];
const server=await createServer({configFile:false,server:{middlewareMode:true},appType:'custom'});
try {
  const [{makeVertexMotionFixture},{certifyVertexMotion,applyVertexMotion}] = await Promise.all([
    server.ssrLoadModule('/packages/geometry-engine/spatial-witness-fixtures.ts'),
    server.ssrLoadModule('/packages/geometry-engine/spatial-witness.ts'),
  ]);
  const motion={};
  for (const id of ['safe','blocked','uncertain']) {
    const input=makeVertexMotionFixture(id),result=certifyVertexMotion(input.before,input.request);
    if(result.status!==input.expectedStatus) throw Error('Motion fixture changed status: '+id);
    motion[id]={input,result,after:applyVertexMotion(input.before,input.request)};
  }
  const safe=motion.safe, projectSafe=p=>[245+64*(p[0]+.55*p[1]),255-46*(.5*p[1]+1.5*p[2])];
  let body=text(250,34,'同一五边形：只抬高顶点 V',21);
  for (const tri of safe.result.triangles) body+=polygon([tri.anchor,tri.from,tri.to].map(projectSafe),tri.edge===0?teal:orange);
  body+=polyline(safe.input.before.components[0].points.map(p=>projectSafe(vec(p))),ink,2.5,true,'stroke-dasharray="5 4"');
  body+=polyline(safe.after.components[0].points.map(p=>projectSafe(vec(p))),ink,3);
  const V0=projectSafe([0,2,0]),V1=projectSafe([0,2,1]),A=projectSafe([-2,0,0]),B=projectSafe([2,0,0]);
  body+=arrow(V0,V1,teal,3)+dot(V0,teal,5,'#fff')+dot(V1,teal,5);
  body+=text(V0[0]+25,V0[1]+17,'V₀',18,teal)+text(V1[0]+24,V1[1]-9,'V₁',18,teal)+text(A[0]-18,A[1],'A',20)+text(B[0]+18,B[1],'B',20);
  body+=box(505,59,352,252,pale)+text(681,93,'整段运动的真实核验',21,teal)
    +text(681,136,'V₀ = (0, 2, 0)',21)+text(681,173,'V₁ = (0, 2, 1)',21)
    +text(681,216,'扫掠面：△AV₀V₁ 与 △BV₀V₁',17)
    +text(681,257,'状态：certified',22,teal)+text(681,290,'全部固定边及同时间邻边均被检查',15,faint)
    +captionLine(362,'虚线为起始边；实线为终止边；填色为真实扫掠三角形')
    +captionLine(394,'允许的邻接端点单独处理，不按时间采样替代连续检查');
  add('motion-swept-safe','安全单点直线运动的两片扫掠三角形',body,{height:425,computed:true,data:safe,
    caption:'真实安全案例只把$V_0=(0,2,0)$抬到$V_1=(0,2,1)$。两片三角形由同一完整五边形与实际请求生成，状态由整个路径的有理谓词重算；图中斜视不参与判定。',
    lessons:['local-moves'],references:['roberts-knotes-2015']});

  const blocked=motion.blocked;
  if(blocked.result.collision?.timeExact!=='1/2') throw Error('Expected actual half-time collision');
  body='';
  for(let k=0;k<3;k++) {
    const tau=k/2,cx=155+295*k,project=p=>[cx+42*(p[0]+.42*p[1]),206-42*(p[2]+.35*p[1])];
    const model=applyVertexMotion(blocked.input.before,{...blocked.input.request,to:[0,0,2*tau-1]});
    body+=box(15+295*k,14,280,300)+text(cx,45,'τ = '+['0','1/2','1'][k],24,k===1?red:ink);
    for(let ci=0;ci<model.components.length;ci++) body+=polyline(model.components[ci].points.map(p=>project(vec(p))),ci?orange:teal,3);
    const moving=project([0,0,2*tau-1]);body+=dot(moving,teal,5);
    if(k===1) body+=dot(project(blocked.result.collision.point),red,10,'#fff')+text(cx,285,'真实碰撞：不同分支',18,red);
    else body+=text(cx,285,'空间端点有效',18,teal);
  }
  body+=captionLine(350,'V(τ) = (0, 0, 2τ − 1)；固定障碍边 Q→R = (0, −1, 0)→(0, 1, 0)',ink)
    +captionLine(386,'精确解 τ = r = 1/2，公共点 (0, 0, 0)；不是允许的同分支邻接端点',red);
  add('motion-intermediate-collision','两个合法端点之间的精确碰撞见证',body,{height:425,computed:true,data:blocked,
    caption:'两个闭分支的实际运动夹具在起点和终点均为嵌入，但检查器给出$\tau=1/2$、碰撞点$(0,0,0)$与真实阻挡边。三幅图是同一运动的线框斜视，线框遮挡不作为结图数据；结论来自完整扫掠核验，不来自三次采样。',
    lessons:['read-diagram'],references:['roberts-knotes-2015']});

  const uncertain=motion.uncertain,eps=uncertain.input.request.to[2];
  body=text(240,35,'xy 投影：三个点恰好共线',21)+text(682,35,'把 z 方向放大 10¹² 倍看局部',21,orange)
    +arrow([75,295],[430,295],faint)+arrow([75,295],[75,70],faint)+text(446,300,'x',18)+text(62,60,'y',18)
    +line([105,285],[355,85],teal,3)+dot([105,285],ink)+dot([305,125],teal,5)+dot([355,85],orange,5)
    +text(104,315,'A=(-2,0,0)',16)+text(268,105,'V₀',18,teal)+text(372,72,'V₁',18,orange)
    +arrow([525,295],[845,295],faint)+arrow([525,295],[525,80],faint)+text(834,326,'沿 AV₀',17)+text(560,72,'放大的 z',17)
    +polygon([[550,285],[750,285],[800,120]],orange,.16)+dot([550,285],ink)+dot([750,285],teal,5)+dot([800,120],orange,5)
    +text(555,313,'A',18)+text(750,313,'V₀',18,teal)+text(815,103,'V₁',18,orange)
    +captionLine(363,'V₁ = (1/2, 5/2, ε)，ε 为保存的 binary64(10⁻¹²)',ink)
    +captionLine(397,'面积平方 / 尺度平方 = 2ε² / (1 + 2ε²) < 10⁻²⁰',ink)
    +captionLine(433,'状态 uncertain：严格裕度未通过；没有宣称已经发现碰撞',orange);
  add('motion-boundary-uncertain','近退化扫掠与保守不确定状态',body,{height:465,computed:true,data:{...uncertain,display:{epsilon:eps,zMagnification:1e12},ratioFormula:'2*epsilon^2/(1+2*epsilon^2)',thresholdExact:'1/100000000000000000000'},
    caption:'同一真实临界夹具的左扫掠三角在数学上非常薄，保存的输入数按精确有理数解释。左图显示$xy$投影，右图明确把$z$方向放大$10^{12}$倍；实际结果是不确定，没有伪造碰撞见证。',
    convention:'右图仅为标明倍率的形状说明；阈值判定使用原坐标，不使用放大后的几何。精确算术与保守支持范围是两件事。',
    lessons:['local-moves'],references:[]});

  const local={inputKind:'local-two-segments-not-a-closed-knot',basis:{u:[1,0,0],v:[0,1,0],n:[0,0,1]},
    edges:[{id:'over',from:[-2,0,1],to:[2,0,1]},{id:'under',from:[0,-2,-1],to:[0,2,-1]}],
    parameters:['1/2','1/2'],point:[0,0],depths:[1,-1],depthDifference:2,determinant:16,
    ports:[{port:0,direction:[1,0],incoming:false,over:true},{port:1,direction:[0,1],incoming:false,over:false},
      {port:2,direction:[-1,0],incoming:true,over:true},{port:3,direction:[0,-1],incoming:true,over:false}],
    pdPortOrder:[3,0,1,2]};
  body=text(245,35,'同一组精确坐标产生全部字段',21)
    +arrow([245,310],[245,215],orange,4)+arrow([245,175],[245,80],orange,4)
    +arrow([100,195],[390,195],teal,5)
    +text(422,200,'0 出',18,teal)+text(245,59,'1 出',18,orange)+text(70,200,'2 入',18,teal)+text(245,342,'3 入',18,orange)
    +text(343,168,'上穿 z=1',17,teal)+text(160,279,'下穿 z=−1',17,orange)
    +box(505,65,350,265,pale)
    +text(680,103,'s = r = 1/2',24)+text(680,146,'深度差 = 2',22,teal)
    +text(680,190,'det(v上, v下) = 16 > 0',20)
    +text(680,235,'逆时针端口：东0 → 北1 → 西2 → 南3',15)
    +text(680,278,'PD 读取端口顺序：3, 0, 1, 2',19)
    +text(680,309,'从入射下穿端开始读取',16,faint)
    +captionLine(376,'标准数学平面 x 向右、y 向上；端口起点可循环换号，全部字段须同步运输');
  add('projection-evidence-ports','投影证据中的参数、深度与有向端口',body,{height:410,computed:true,data:local,
    caption:'独立的两条局部有理线段给出$s=r=1/2$、深度差2与正号。这里选东端口为0；真实核验器可能选择另一个循环起点，比较时须同时运输入出、上穿和配对。该局部构造不是整条三叶模型。',
    convention:'数学y轴向上；端口逆时针排列。输入、参数、方向和局部PD读取顺序保存在夹具中，未把开放线段冒称闭结Diagram。',
    lessons:['crossing-arrows'],references:['roberts-knotes-2015']});

  const pairs={inputKind:'local-three-segments-not-a-closed-knot',
    edges:[{id:'a',from:[-2,0,2],to:[2,0,2]},{id:'b',from:[-1,-1,0],to:[-1,1,0]},{id:'c',from:[1,-1,0],to:[1,1,0]}],
    pairEnumeration:[{pair:['a','b'],kind:'crossing',parameters:['1/4','1/2'],xy:[-1,0],depthDifference:2},
      {pair:['a','c'],kind:'crossing',parameters:['3/4','1/2'],xy:[1,0],depthDifference:2},{pair:['b','c'],kind:'parallel-disjoint'}]};
  body=text(237,35,'三个局部边，共有三对必须分类',21)
    +arrow([75,195],[405,195],teal,4)
    +arrow([155,285],[155,215],orange,3)+arrow([155,175],[155,95],orange,3)
    +arrow([325,285],[325,215],orange,3)+arrow([325,175],[325,95],orange,3)
    +text(418,181,'a',21,teal)+text(155,76,'b',21,orange)+text(325,76,'c',21,orange)
    +dot([155,195],teal,5)+dot([325,195],teal,5)
    +box(500,65,360,240,pale)+text(680,105,'a / b：s=1/4，r=1/2',21)
    +text(680,155,'a / c：s=3/4，r=1/2',21)
    +text(680,205,'b / c：平行且不交',21)+text(680,265,'2 个交叉 + 1 对不交 = 3 对',19,teal)
    +captionLine(350,'只保留 a/b：现有记录正确，但遗漏 a/c，仍必须拒绝',red)
    +captionLine(387,'完整核验重新枚举边对，不信任输入清单的“总数”字段');
  add('projection-pair-completeness','局部记录正确仍不足以证明交叉清单完整',body,{height:420,computed:true,data:pairs,
    caption:'三条明确的局部线段产生两个交叉和一对平行不交。删除右侧交叉不会损坏左记录的参数，却破坏清单完整性；独立核验必须重扫每个必要边对。这是局部枚举教材例，不冒充一个闭合结。',
    lessons:['crossing-arrows'],references:[]});

  body=text(255,34,'共同基点、接柄与几何经线',21)
    +'<circle cx="225" cy="150" r="18" fill="#dbe6e5" stroke="'+ink+'" stroke-width="2"/>'
    +'<circle cx="420" cy="150" r="18" fill="#dbe6e5" stroke="'+ink+'" stroke-width="2"/>'
    +text(225,65,'障碍剖面',16)+text(420,65,'目标弧沿 +z',16)+text(420,157,'⊙',22)
    +path('M85 300L420 300L420 215',teal,3)+arrow([205,300],[280,300],teal,3)
    +path('M420 215 A65 65 0 1 0 404 213',teal,3,'marker-end="url(#arrow)"')
    +path('M85 300L85 245L225 245L225 215',orange,2.5,'stroke-dasharray="5 3"')
    +path('M225 215 A65 65 0 1 0 209 213',orange,2.5,'marker-end="url(#arrow)"')
    +dot([85,300],ink,5)+text(70,328,'*',27)+text(340,322,'接柄 a',18,teal)+text(472,175,'μ',23,teal)
    +path('M420 200 A50 50 0 1 1 450 190',red,2.5,'marker-end="url(#arrow)"')+text(476,226,'x',23,red)
    +text(150,220,'基点闭路 h',17,orange)
    +box(540,76,310,250,pale)
    +text(695,118,'g = a μ a⁻¹',25)+text(695,162,'程序 x = g⁻¹',24,red)+text(695,198,'新接柄 = h a',19,orange)
    +text(695,243,'g′ = h g h⁻¹',23,teal)+text(695,285,'x′ = h x h⁻¹',23,red)
    +captionLine(375,'几何正经线 μ 与程序 x 反向；交换化规定 x→t、μ→t⁻¹');
  add('meridian-handle-change','改变基点接柄会产生共轭',body,{height:410,
    caption:'示意图固定共同基点与接柄$a$，几何经线给出$g=a\\mu a^{-1}$；先走基点闭路$h$再到经线得到$hgh^{-1}$。图中另画反向程序生成元$x=g^{-1}$，并规定$x\\mapsto t$、$g\\mapsto t^{-1}$；这不是完整外部的胞腔分解。',
    convention:'路径按从左到右连接；目标弧正向穿出图面，几何正经线逆时针，程序生成元反向。图上方基点、当前交叉符号下的完整局部关系另见正文。',
    lessons:['diagram-wirtinger'],theorems:['wirtinger-presentation'],references:['roberts-knotes-2015','hatcher-algebraic-topology-2002']});

  const casebook=read('data/spatial/casebook.json');
  const getCase=id=>{const c=casebook.cases.find(c=>c.id===id);if(!c?.result.alexander)throw Error('Missing real Fox case '+id);return c;};
  const trefoil=getCase('trefoil'),mirror=getCase('mirror-trefoil');
  const wordSteps=word=>{let h=0;return word.map((letter,index)=>{const before=h;h+=letter.exponent;return {index,generator:letter.generator,exponent:letter.exponent,before,after:h,power:letter.exponent===1?before:h,coefficient:letter.exponent};});};
  const trefoilRelation=trefoil.result.alexander.presentation.relations[0];
  const positiveSteps=wordSteps(trefoilRelation.word);
  body=text(450,34,'一份关系胞腔及其 deck 平移：同一轨道的两份提升',22);
  for(let panel=0;panel<2;panel++) {
    const y0=panel?250:97,xs=[140,330,520,710,800],base=panel;
    body+=text(72,y0+4,panel?'t f₁':'f₁',24,teal);
    for(let i=0;i<5;i++){const h=[0,1,2,1,0][i]+base;body+=dot([xs[i],y0],ink,4)+text(xs[i],y0+35,'v'+h,18);}
    for(let i=0;i<4;i++) body+=arrow([xs[i]+8,y0],[xs[i+1]-9,y0],i<2?teal:orange,2.4)
      +text((xs[i]+xs[i+1])/2,y0-22,['x₃','x₂','x₃⁻¹','x₁⁻¹'][i],21,i<2?teal:orange);
    body+=text(450,y0+72,panel?'∂₂(tf₁) = −t e₁ + t² e₂ + (t−t²)e₃':'∂₂(f₁) = −e₁ + t e₂ + (1−t)e₃',21);
  }
  body+=arrow([60,140],[60,212],teal,2.5)+text(39,183,'t',23,teal)
    +captionLine(384,'同标记 v₁ 的两个出现是同一个覆盖顶点；此图展开附着词，不把它们当作不同顶点')
    +captionLine(417,'正向 deck 平移把所有层号加 1，并把整个边界链乘 t');
  add('lifted-cell-boundary','提升关系胞腔与左 Laurent 模作用',body,{height:450,computed:true,
    data:{inputKind:'actual-spatial-trefoil-relation',sourceCase:'trefoil',sourceGeometrySha256:sha(JSON.stringify(trefoil.model.components)),
      relation:trefoilRelation,steps:positiveSteps,row:trefoil.result.alexander.matrix[0],translatedSteps:positiveSteps.map(s=>({...s,before:s.before+1,after:s.after+1,power:s.power+1}))},
    caption:'从真实空间三叶第一关系展开附着路径，再将整份提升向前平移一层。重复出现的同层顶点须识别，图没有画出新的不同顶点。以左模和列向量记链，关系为行的表$J$对应边界$\\partial_2=J^{\\mathsf T}$。',
    convention:'沿路径从左向右读字；正字母提高一层，负字母降低一层。平移作用对全部提升胞腔一致，不是只改一项系数。',
    lessons:['alexander-module'],theorems:['alexander-cover-chain-model'],references:['ozsvath-stipsicz-szabo-grid-book','uzh-fox-calculus-2018']});

  const negativeRelation=mirror.result.alexander.presentation.relations[0],negativeSteps=wordSteps(negativeRelation.word);
  body=text(450,33,'真实镜像三叶第一关系：x₃⁻¹ x₂ x₃ x₁⁻¹',23)
    +text(450,72,'负字母使用“退一层后”的正向边，再取负号',18,orange);
  const headings=['字母','出发层','到达层','一链贡献'];
  const widths=[120,310,500,720];
  for(let i=0;i<headings.length;i++)body+=text(widths[i],116,headings[i],18,faint);
  const names=['x₃⁻¹','x₂','x₃','x₁⁻¹'],contrib=['−t⁻¹ e₃','t⁻¹ e₂','e₃','−e₁'];
  for(let i=0;i<4;i++){
    const y=158+48*i;body+=box(45,y-29,810,43,i%2?'#fff':pale,'#fff');
    body+=text(widths[0],y,names[i],22,negativeSteps[i].exponent<0?orange:teal)
      +text(widths[1],y,negativeSteps[i].before,22)+text(widths[2],y,negativeSteps[i].after,22)
      +arrow([364,y-7],[443,y-7],faint)+text(widths[3],y,contrib[i],23);
  }
  body+=captionLine(370,'按列 (x₁,x₂,x₃) 合并： (−1, t⁻¹, 1−t⁻¹)',ink)
    +captionLine(408,'高度 0 → −1 → 0 → 1 → 0；关系闭合，总行和为 0');
  add('fox-prefix-lift','负交叉的 Fox 前缀如何进入负层',body,{height:445,computed:true,
    data:{inputKind:'actual-spatial-mirror-trefoil-relation',sourceCase:'mirror-trefoil',sourceGeometrySha256:sha(JSON.stringify(mirror.model.components)),
      relation:negativeRelation,steps:negativeSteps,row:mirror.result.alexander.matrix[0]},
    caption:'真实镜像三叶的关系$x_3^{-1}x_2x_3x_1^{-1}$逐字给出高度$0,-1,0,1,0$及行$(-1,t^{-1},1-t^{-1})$。每个负项先退层，所有贡献由同一关系字重算。',
    convention:'列顺序固定为$x_1,x_2,x_3$；颜色只区别正负字母。与正三叶比较时不暗换弧标签。',
    lessons:['fox-calculus'],theorems:['fox-fundamental-identity'],references:['uzh-fox-calculus-2018']});

  body=text(450,37,'在边界核中换基，第三坐标可以唯一恢复',23)
    +box(55,75,350,205,pale)+text(230,118,'核中的向量',21)
    +text(230,165,'(c₁, c₂, −c₁−c₂)',25,teal)
    +text(230,213,'∂₁ = (t−1) × 坐标和',20)+text(230,251,'因此 ∂₁ = 0',20)
    +arrow([425,145],[475,145],teal,2.5)+arrow([475,213],[425,213],orange,2.5)
    +box(495,75,350,205,pale)+text(670,118,'差基坐标',21)
    +text(670,165,'c₁ b₁ + c₂ b₂',25,teal)+text(670,213,'b₁=e₁−e₃，b₂=e₂−e₃',20)
    +text(670,251,'删除末列；反向恢复末坐标',18)
    +captionLine(326,'真实三叶第一关系： (−1,t,1−t) = −b₁ + t b₂',ink)
    +captionLine(367,'删列依据核基同构；删行仍需关系冗余，两步不能混同',orange);
  add('alexander-kernel-basis','删列是边界核的显式坐标同构',body,{height:405,computed:true,
    data:{inputKind:'actual-spatial-trefoil-chain-row',row:trefoil.result.alexander.matrix[0],basis:[[1,0,-1],[0,1,-1]],
      coordinates:[[[0,'-1']],[[1,'1']]],deletedColumn:2,minor:trefoil.result.alexander.minor,raw:trefoil.result.alexander.raw},
    caption:'同一真实三叶第一行$(-1,t,1-t)$在核基$b_1=e_1-e_3,b_2=e_2-e_3$中恰为$-b_1+tb_2$。删列保留两个坐标并能恢复末项；它本身没有证明任意一条关系行都可删除。',
    convention:'关系作为行、链坐标作为列。差基的最后分量是负的坐标和，不通过把$t$代为1来求核。',
    lessons:['fox-alexander-matrix'],theorems:['alexander-cover-chain-model'],references:['ozsvath-stipsicz-szabo-grid-book']});

  const surface=[[80,280],[365,280],[465,160],[180,160]];
  body=text(265,33,'局部定向曲面片：正法向 n',22)+polygon(surface,teal,.11)
    +arrow([115,242],[420,242],teal,3)+text(397,271,'αᵢ 的局部段',17,teal)
    +arrow([225,278],[330,161],ink,3)+text(380,195,'αⱼ 的局部段',17)
    +arrow([115,128],[420,128],orange,3)+text(380,107,'αᵢ⁺',24,orange)
    +line([145,242],[145,128],faint,1.3,'stroke-dasharray="4 4"')
    +line([392,242],[392,128],faint,1.3,'stroke-dasharray="4 4"')
    +arrow([265,242],[265,75],orange,2.5)+text(285,72,'+n',21,orange)
    +box(530,72,322,243,pale)+text(691,115,'推离：αᵢ + ε n',24)
    +text(691,165,'Sᵢⱼ = lk(αᵢ⁺, αⱼ)',24,teal)
    +text(691,210,'还需要全局闭环与无碰撞推离',17)
    +text(691,251,'本图没有给出任何配对整数',18,orange)
    +text(691,289,'不是沿屏幕上方平移',18)
    +captionLine(363,'只画局部开弧，不假装构造了闭合基环、法向场或一般 Seifert 矩阵')
    +captionLine(398,'Collins 推离第二指标；同一基与法向下，本项目矩阵是其转置');
  add('seifert-normal-push-off','正法向、局部推离与仍需构造的全局配对',body,{height:435,
    caption:'局部曲面片只解释沿正法向推离第一条曲线的含义，$S_{ij}=\\operatorname{lk}(\\alpha_i^+,\\alpha_j)$仍需要真正的全局有向闭环和完整链接数账本。这里不提供配对数；Collins的第二指标推离约定与本项目互为转置。',
    convention:'正法向由曲面及环境定向决定，与观察相机无关。局部开弧不用于计算链接数；图形的斜视没有补造未给出的闭环。',
    lessons:['alex-unit'],theorems:['seifert-alexander-formula'],references:['collins-seifert-2007']});

  const global=read('data/knowledge/textbook-figures.json');
  const historical=global.figures.filter(f=>!f.path.startsWith('figures/iteration-07/'));
  if(historical.some(f=>registry.some(n=>n.id===f.id))) throw Error('New figure ID collides with preserved figure');
  const combined={...global,figures:[...historical,...registry].sort((a,b)=>a.number-b.number)};
  emit('data/knowledge/textbook-figures.json',JSON.stringify(combined,null,2)+'\n');
  emit(dataDir+'/figure-catalogue.json',JSON.stringify({version:1,iteration:7,figures:registry},null,2)+'\n');
  emit(dataDir+'/figure-fixtures.json',JSON.stringify(fixtures,null,2)+'\n');
  if(mismatches.length) throw Error('Iteration07 figure generation differs:\n'+mismatches.join('\n'));
  console.log(JSON.stringify({mode:check?'check':'export',newFigures:registry.length,computed:registry.filter(f=>f.computed).length,
    schematic:registry.filter(f=>!f.computed).length,totalFigures:combined.figures.length,ids:registry.map(f=>f.id)}));
} finally { await server.close(); }
