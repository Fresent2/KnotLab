import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../apps/web/public/figures/reading/', import.meta.url));
const check = process.argv.includes('--check');
const ink = '#282824';
const paper = '#fff';
const fmt = n => Number(n.toFixed(2));
const path = (d, attrs = '') => '<path d="' + d + '" ' + attrs + '/>';
const circle = (x,y,r,fill='none') => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const box = (x,y,w,h,attrs='') => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" '+attrs+'/>';
const label = (x,y,value,anchor='middle') => '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="label">'+value+'</text>';
const group = (transform, art) => '<g transform="'+transform+'">'+art+'</g>';
const muted = 'stroke="#a29f96" stroke-width="1.1"';
const dotted = 'stroke-dasharray="3 4" '+muted;
const faint = d => path(d, muted);
const over = d => path(d,'stroke="'+paper+'" stroke-width="8"')+path(d);
const chain = points => 'M'+points.map(([x,y])=>fmt(x)+' '+fmt(y)).join(' L');
const marks = (n, draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
const polyline = (points,attrs='') => path(chain(points),attrs);
const turn = (n,f) => Array.from({length:n+1},(_,i)=>f(i*2*Math.PI/n));
const ellipse = (cx,cy,rx,ry) => turn(127,t=>[cx+rx*Math.cos(t),cy+ry*Math.sin(t),0]);

// Cut a short white underpass only where projected strands actually meet.
// Higher z wins within a drawn knot. Ring collections supply the pairwise order.
function diagram(curves, front) {
  const bridges = [];
  const cross = (x,y,u,v) => x*v-y*u;
  curves.forEach((a,p)=>curves.slice(p).forEach((b,offset)=>{
    const q=p+offset;
    for(let i=0;i<a.length-1;i++) for(let j=(p===q?i+2:0);j<b.length-1;j++){
      if(p===q && i===0 && j===b.length-2) continue;
      const [x,y,z]=a[i], [xx,yy,zz]=b[j];
      const u=a[i+1][0]-x,v=a[i+1][1]-y, s=b[j+1][0]-xx,t=b[j+1][1]-yy;
      const den=cross(u,v,s,t);
      if(Math.abs(den)<1e-7) continue;
      const h=cross(xx-x,yy-y,s,t)/den,k=cross(xx-x,yy-y,u,v)/den;
      if(h<0||h>=1||k<0||k>=1) continue;
      const first=front?front(p,q,y+h*v):z+h*(a[i+1][2]-z)>zz+k*(b[j+1][2]-zz);
      const curve=first?a:b,at=first?i:j, n=curve.length-1;
      let left=at,right=at+1;
      const dist=(m,l)=>Math.hypot(curve[(m+n)%n][0]-curve[(l+n)%n][0],curve[(m+n)%n][1]-curve[(l+n)%n][1]);
      for(let width=0;width<6;left--) width+=dist(left,left-1);
      for(let width=0;width<6;right++) width+=dist(right,right+1);
      const bridge=Array.from({length:right-left+1},(_,k)=>curve[(left+k+n)%n]);
      bridges.push(over(chain(bridge)));
    }
  }));
  return curves.map(c=>polyline(c)).join('')+bridges.join('');
}
function trefoil(cx,cy,scale,mirror=false) {
  return diagram([turn(193,t=>[cx+(mirror?-1:1)*scale*(Math.sin(t)+2*Math.sin(2*t)),cy+scale*(Math.cos(t)-2*Math.cos(2*t)), -Math.sin(3*t)])]);
}
function crossing(x,y,mode,arrow=false) {
  const a='M-17 -21 C-8 -12 9 11 17 21', b='M17 -21 C8 -12 -9 11 -17 21';
  let d=mode===0?path(a)+over(b):mode===1?path(b)+over(a):mode===2?path('M-17 -21 C-3 -5 -3 5 -17 21 M17 -21 C3 -5 3 5 17 21'):path('M-17 -21 C-10 -4 10 -4 17 -21 M-17 21 C-10 4 10 4 17 21');
  if(arrow) d+=path('M-20 15 L-17 21 -11 19 M11 19 L17 21 20 15');
  return group('translate('+x+' '+y+')',d);
}
const tetra = (x,cut='')=>group('translate('+x+' 0)',path('M5 91 50 21 97 88 34 108 Z M50 21 34 108')+path('M5 91 97 88',dotted)+
 (cut==='triangle'?path('M32 48 69 47 43 59 Z','fill="#dedbd1"'):cut==='quad'?path('M26 59 72 53 67 98 19 100 Z','fill="#dedbd1"'):''));
const inverseBraid=path('M67 20 C67 38 112 46 112 63 S67 91 67 111 M112 20 C112 39 67 46 67 63 S112 91 112 111 M166 20 V111')+over('M82 38 Q90 43 98 47')+over('M83 88 Q90 84 97 79');
const sketch={};
sketch.cord=marks(3,i=>polyline(turn(120,t=>[15+230*t/(2*Math.PI),66+13*Math.sin(3*t+i*2*Math.PI/3)])))+label(130,108,'三股合捻');
sketch.net=marks(4,row=>marks(5,col=>{const x=32+40*col,y=27+18*row;return path('M'+x+' '+y+' l20 9 20 -9')}))+marks(4,row=>marks(5,col=>{const x=32+40*col,y=27+18*row;return path('M'+x+' '+(y+18)+' l20 -9 20 9')}))+path('M32 27 H232 M32 99 H232')+marks(5,i=>circle(52+40*i,24,4,paper))+marks(4,i=>path('M'+(57+50*i)+' 100 v8 l-4 4 h8 l-4 -4'));
sketch.seam=box(25,23,210,35,muted)+box(25,68,210,35,muted)+marks(5,i=>{const x=43+i*37;return circle(x,50,2,ink)+circle(x+12,78,2,ink)+path('M'+x+' 50 l12 28')+path('M'+(x+12)+' 78 l25 -28',dotted)});
sketch.memory=path('M15 68 Q100 63 245 68')+[52,80,155,198].map(x=>group('translate('+x+' 65)',path('M-6 1 Q-8 -10 0 -7 Q9 -5 4 5 Q-3 12 -5 1 L4 -6'))).join('')+label(130,105,'绳上的位置');
sketch.crossing=group('translate(130 64) scale(1.7)',path('M-40 -25 40 25 M-38 -29 42 21')+path('M-40 22 40 -27','stroke="white" stroke-width="12"')+path('M-40 20 40 -29 M-38 24 42 -25'));
sketch.quipu=path('M33 13 H207 M88 13 V113')+marks(2,i=>path('M84 '+(40+7*i)+' q8 -5 9 1 q-4 5 -9 0'))+marks(8,i=>path('M84 '+(76+3.4*i)+' q7 -4 10 -1'))+label(149,49,'十位 · 2')+label(149,93,'个位 · 8');
sketch.braid=inverseBraid;
sketch.rings=diagram([ellipse(100,63,53,35),ellipse(155,63,53,35)],(p,q,y)=>y<63);
sketch.vortex=polyline(ellipse(130,56,86,29))+polyline(ellipse(130,54,52,12))+path('M44 56 Q52 106 129 100 Q207 103 216 56',muted)+path('M48 69 C38 48 68 45 67 67 C65 79 50 78 50 67 M51 74 l-1 -7 6 4 M212 69 C222 48 192 45 193 67 C195 79 210 78 210 67 M209 74 l1 -7 -6 4');
sketch.trefoil=trefoil(130,67,17);sketch.mirror=trefoil(66,65,13)+path('M130 18 V113',dotted)+trefoil(194,65,13,true);
sketch.curl=path('M16 78 C34 78 65 83 74 51 C84 16 44 23 57 57 C69 81 91 78 111 78')+over('M55 52 Q58 62 64 67')+path('M135 65 h18 m-6 -5 6 5 -6 5 M172 78 h72');
sketch.meridian=polyline(ellipse(130,63,84,44),dotted)+circle(130,64,7,ink)+circle(130,64,29)+path('M155 46 l-1 8 8 -3')+label(184,109,'横截面');
sketch.levels=marks(4,i=>{const x=29+i*60;return box(x,50,20,35)+circle(x+15,67,1,ink)+label(x+10,104,['−1','0','1','2'][i])})+path('M50 67 h38 m-6 -4 6 4 -6 4 M110 67 h38 m-6 -4 6 4 -6 4 M170 67 h38 m-6 -4 6 4 -6 4');
sketch.bands=polyline(ellipse(70,62,33,43),'fill="#f3f1eb"')+polyline(ellipse(190,62,33,43),'fill="#f3f1eb"')+marks(3,i=>{let y=35+i*28;return path('M96 '+y+' q34 18 67 0 M96 '+(y+8)+' q34 -18 67 0')});
sketch.closure=group('translate(64 64)',crossing(0,0,0)+path('M-17 -21 C-55 -46 -55 47 -17 21 M17 -21 C55 -46 55 47 17 21'))+group('translate(185 64)',path('M-12 -25 V25 C-43 50 -43 -50 -12 -25 M12 -25 V25 C43 50 43 -50 12 -25'));
sketch.stopper=path('M34 91 L97 66 C121 51 134 26 118 29 C87 34 101 86 127 85 C149 85 148 50 126 48 C111 47 107 57 121 62 L222 68')+over('M112 59 Q121 62 132 63')+box(158,31,8,28,muted)+box(158,75,8,27,muted)+label(55,111,'自由端')+label(201,103,'受力端');
sketch.sum=path('M131 39 C100 34 76 24 50 34 C18 47 28 99 65 99 Q95 97 131 86 Q162 100 192 98 C235 94 237 46 207 35 Q172 24 131 39 Z')+path('M130 15 V114',dotted)+circle(130,39,3,paper)+circle(130,86,3,paper)+label(66,70,'结的一侧')+label(191,70,'另一侧');
sketch.triple=diagram([ellipse(109,51,44,31),ellipse(151,51,44,31),ellipse(130,79,44,31)],(p,q)=>q-p===1);
sketch.tetra=tetra(14,'triangle')+tetra(143,'quad');sketch['tetra-pair']=tetra(14)+tetra(143);
sketch.tangle=box(76,22,108,89,dotted)+group('translate(130 66) scale(1.55)',crossing(0,0,0))+path('M104 34 72 19 M156 34 188 19 M104 98 72 113 M156 98 188 113');
const tangleBox=(x,y,flipped=false)=>box(x,y,40,44,muted)+path('M'+(x+3)+' '+(y+8)+' Q'+(x+19)+' '+(y+11)+' '+(x+33)+' '+(y+8)+' M'+(x+3)+' '+(y+36)+' Q'+(x+19)+' '+(y+29)+' '+(x+33)+' '+(y+36),muted)+group('translate('+(x+20)+' '+(y+23)+')'+(flipped?' rotate(180)':''),label(0,4,'T'));
sketch.flype=tangleBox(22,37)+path('M62 45 106 73 M62 73 106 45')+over('M77 54 91 64')+path('M118 61 h18 m-5 -4 5 4 -5 4 M152 45 195 73 M152 73 195 45')+over('M164 53 182 65')+tangleBox(195,37,true)+label(130,115,'相邻交叉移到缠结的另一侧');
sketch.trace=group('translate(64 64)',crossing(0,0,0)+path('M-17 -21 C-55 -46 -55 47 -17 21 M17 -21 C55 -46 55 47 17 21'))+path('M130 25 V105',dotted)+group('translate(191 64)',crossing(0,0,0)+path('M-17 -21 C-55 -46 -55 47 -17 21 M17 -21 C55 -46 55 47 17 21'))+circle(28,58,3,ink)+circle(226,62,3,ink)+label(130,120,'同一闭路上的两个起点');
sketch.shadow=trefoil(130,67,17)+path('M178 44 Q198 46 205 36',muted)+label(218,32,'追线');
sketch.skein=crossing(44,58,0,true)+crossing(130,58,1,true)+crossing(215,58,2,true)+label(44,106,'交叉')+label(130,106,'换跨')+label(215,106,'顺向平滑');
sketch.tree=path('M35 67 103 36 202 20 M103 36 202 48 M35 67 103 96 202 82 M103 96 202 112')+[[35,67],[103,36],[103,96],[202,20],[202,48],[202,82],[202,112]].map(([x,y])=>circle(x,y,3,paper)).join('')+marks(4,i=>label(226,[24,52,86,116][i],['AA','AB','BA','BB'][i]));
sketch.span=path('M24 77 H237 M48 66 v20 M216 66 v20 M48 46 v6 h168 v-6')+label(132,41,'12')+label(48,103,'−7')+label(216,103,'5');
sketch.four=marks(4,i=>crossing(39+i*61,60,i))+label(68,104,'交换上下')+label(192,104,'两种平滑');
sketch.torus=polyline(ellipse(130,62,83,40))+polyline(ellipse(130,60,47,16))+polyline(ellipse(130,65,67,28),dotted)+polyline(ellipse(195,63,14,22))+label(130,116,'沿管身一周 · 绕截面一周');
sketch.framing=path('M22 49 C78 22 84 94 128 71 S195 30 236 44 M23 62 C83 37 87 89 128 61 S196 45 236 57')+label(125,109,'相邻的两条边');
sketch.diamond=path('M35 66 129 31 221 66 129 102 Z')+label(130,23,'先处理甲')+label(130,121,'先处理乙')+circle(35,66,4,paper)+circle(221,66,4,paper);
sketch.grades=marks(3,i=>path('M65 '+(31+i*30)+' h128',muted))+marks(4,i=>faint('M'+(65+i*42)+' 31 v60'))+circle(128,46,6,ink)+circle(128,76,6,ink)+label(40,51,'＋')+label(40,82,'−')+label(130,113,'同列交错相加');
sketch.unlink=polyline(ellipse(71,65,37,33))+polyline(ellipse(187,65,37,33));
const gridCells=marks(5,i=>faint('M'+(88+21*i)+' 20 v84 M88 '+(20+21*i)+' h84'));
sketch.grid=gridCells+marks(4,i=>{const y=30+i*21,x=98+[1,0,3,2][i]*21;return circle(98+i*21,y,4)+path('M'+(x-4)+' '+(y-4)+' l8 8 m-8 0 8 -8')});
sketch.box=box(61,21,137,90,muted)+path('M81 88 C77 50 111 30 150 47 C184 63 163 99 130 90 C90 79 104 48 139 53 C175 59 172 94 149 96 C114 100 111 65 148 65 L180 57')+over('M143 66 L156 63')+circle(81,88,3,ink)+circle(180,57,3,ink);
sketch.bow=path('M38 99 Q84 102 127 67 C96 4 33 28 66 59 Q86 76 129 66 C167 1 220 29 188 58 Q170 71 132 66 Q178 86 215 102')+over('M119 68 L138 63')+circle(129,66,6,paper);
sketch.slice=path('M45 31 C58 97 191 126 215 31',muted)+polyline(ellipse(130,31,85,17))+polyline(ellipse(130,62,62,12),dotted)+polyline(ellipse(130,81,35,7),dotted)+label(130,114,'不同高度的截线');
sketch.catalog=marks(3,i=>box(11+i*82,46,72,35,muted)+label(47+i*82,69,['图的编码','筛选重号','核对结型'][i]))+path('M83 63 h10 M165 63 h10');
sketch.residue=path('M24 66 H236')+marks(3,i=>circle(60+i*70,66,4,ink)+label(60+i*70,93,['r − 4','r','r + 4'][i]))+path('M130 52 Q95 25 60 52 m4 -8 -4 8 9 -1 M132 54 C102 18 162 18 137 53 m1 -8 -1 8 7 -4');
sketch.oriented=crossing(70,60,0,true)+path('M110 60 h38 m-6 -5 6 5 -6 5')+crossing(193,60,2,true)+label(70,105,'箭头向下')+label(193,105,'入端接出端');
sketch.ports=crossing(130,64,0)+label(101,36,'3')+label(157,36,'2')+label(101,102,'0')+label(157,102,'1');
sketch.matrix=path('M62 22 h-8 v80 h8 M197 22 h8 v80 h-8')+faint('M60 64 H198')+faint('M129 27 V97')+label(95,50,'a')+label(163,50,'b')+label(95,86,'c')+label(163,86,'d');
sketch.slope=box(37,22,185,84,muted)+path('M37 106 129.5 22 M129.5 106 222 22')+circle(37,106,3,ink)+circle(222,22,3,ink)+label(131,125,'横向 1 周，纵向 2 周');
sketch.word=path('M38 70 h59 l55 -30 M152 45 101 73',muted)+[38,98,152].map((x,i)=>circle(x,i===2?40:70,3,ink)).join('')+label(65,61,'a')+label(117,42,'b')+label(145,80,'b⁻¹');
sketch.loops=polyline(ellipse(95,62,35,30))+polyline(ellipse(165,62,35,30))+circle(130,62,4,ink)+label(91,66,'a')+label(168,66,'b');
sketch.cofactor=marks(3,i=>marks(3,j=>circle(92+i*37,30+j*32,3,ink)))+path('M73 30 H185 M92 16 V105',dotted)+box(112,47,72,62,muted)+label(48,67,'删去')+label(206,82,'子阵');
sketch.rii=path('M59 20 V112 M123 20 C123 47 24 42 39 71 S123 85 123 112')+over('M59 39 V55')+over('M59 75 V91')+path('M165 22 V110 M204 22 V110');
sketch.weight=circle(65,60,25)+circle(159,60,25)+circle(211,60,16)+label(65,110,'1')+label(181,110,'δ');
sketch.laurent=path('M22 70 H238')+marks(7,i=>path('M'+(42+i*29)+' 65 v10'))+[1,3,4].map((i,j)=>circle(42+i*29,70,4,[ink,paper,ink][j])).join('')+label(130,104,'幂次沿整数轴平移');
sketch.matching=box(28,30,76,72,dotted)+box(153,30,76,72,dotted)+path('M48 40 V92 M84 40 V92 M173 40 C173 65 208 65 208 40 M173 92 C173 67 208 67 208 92')+label(67,120,'直通')+label(191,120,'折返');
sketch.glue=box(56,24,72,82,muted)+box(128,24,72,82,muted)+path('M61 44 Q92 67 128 46 T197 47 M61 88 Q95 62 128 85 T197 84')+circle(128,46,3,paper)+circle(128,85,3,paper)+label(128,125,'沿接缝追踪端点');
sketch.fox=path('M32 76 h64 l55 -37 55 37')+circle(32,76,3,ink)+circle(96,76,3,ink)+circle(151,39,3,ink)+circle(206,76,3,ink)+label(64,65,'u')+label(150,98,'v 的贡献从 u 之后计');
sketch.attached=polyline(ellipse(74,62,33,32))+polyline(ellipse(109,62,33,32))+path('M152 62 h22 m-6 -5 6 5 -6 5')+circle(212,62,25,'#edece8')+label(92,116,'相交的邻域')+label(210,116,'沿边界粘盘');
sketch.surgery=group('translate(-27 4) scale(.75)',sketch.torus)+path('M140 57 H173 m-7 -5 7 5 -7 5')+polyline(ellipse(201,64,19,31),'fill="#eee"')+label(124,114,'选定的斜率在填入后围住一张盘');
sketch.half=path('M26 49 H236 M26 85 H236')+marks(5,i=>circle(44+i*40,49,3,ink))+marks(4,i=>circle(64+i*40,85,3,paper))+label(124,27,'整数')+label(124,115,'相差半格');
sketch.swap=crossing(67,58,0)+path('M110 58 h37 m-6 -5 6 5 -6 5')+crossing(190,58,1)+label(130,108,'固定四个端点，交换上下');
if (!check) mkdirSync(out,{recursive:true});
for (const [id,art] of Object.entries(sketch)) {
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 132" width="260" height="132"><style>.label{font:12px system-ui,sans-serif;fill:'+ink+';stroke:none}</style><rect width="260" height="132" fill="white"/><g fill="none" stroke="'+ink+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+art+'</g></svg>\n';
  const file=out+id+'.svg';
  if(check) assert.equal(readFileSync(file,'utf8').replaceAll('\r\n','\n'),svg,'stale: '+id);
  else writeFileSync(file,svg);
}
if (check) assert.equal(readdirSync(out).filter(f=>f.endsWith('.svg')).length,Object.keys(sketch).length);
console.log(Object.keys(sketch).length+' reading illustrations');
