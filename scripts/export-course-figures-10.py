#!/usr/bin/env python3
"""Reproducible course SVGs from the declared production ledger and a finite covering-graph walk."""
from pathlib import Path
import argparse, hashlib, json, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'data/knowledge/iteration-10'; OUT=ROOT/'apps/web/public/figures/iteration-10'
parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');args=parser.parse_args()
ledger_bytes=(DATA/'course-experiments.json').read_bytes();ledger=json.loads(ledger_bytes)
digest=lambda value:hashlib.sha256(value if isinstance(value,bytes) else value.encode()).hexdigest()
source_sha=digest(ledger_bytes); stale=[]
def emit(path,text):
 if args.check:
  if not path.exists() or path.read_text()!=text:stale.append(str(path.relative_to(ROOT)))
 else:path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(text.encode('utf-8'))
def dump(value):return json.dumps(value,ensure_ascii=False,indent=2)+'\n'
def el(parent,tag,attrs=None,text=None):
 node=ET.SubElement(parent,tag,{str(k):str(v) for k,v in (attrs or {}).items()});node.text=text;return node
INK='#203438';TEAL='#087e76';PURPLE='#7150bd';ORANGE='#b65d23';MUTED='#617277';LIGHT='#dce6e4'
def text(parent,x,y,value,size=18,color=INK,anchor='start',**attrs):
 return el(parent,'text',{'x':x,'y':y,'font-size':size,'fill':color,'text-anchor':anchor,**attrs},value)
def line(parent,x1,y1,x2,y2,**attrs):return el(parent,'line',{'x1':x1,'y1':y1,'x2':x2,'y2':y2,**attrs})
def document(id,title,description,height):
 root=ET.Element('svg',{'xmlns':'http://www.w3.org/2000/svg','width':'1040','height':str(height),'viewBox':f'0 0 1040 {height}',
  'role':'img','aria-labelledby':f'{id}-title {id}-desc'})
 el(root,'title',{'id':id+'-title'},title);el(root,'desc',{'id':id+'-desc'},description)
 el(root,'metadata',{'id':id+'-input'},dump({'source':'data/knowledge/iteration-10/course-experiments.json','sourceSha256':source_sha,'figureId':id}))
 el(root,'style',text='text{font-family:"Noto Sans CJK SC","Microsoft YaHei",Arial,sans-serif}')
 defs=el(root,'defs')
 for id,color in [('teal',TEAL),('purple',PURPLE),('orange',ORANGE)]:
  marker=el(defs,'marker',{'id':'arrow-'+id,'viewBox':'0 0 10 10','refX':'9','refY':'5','markerWidth':'5','markerHeight':'5','orient':'auto'})
  el(marker,'path',{'d':'M1 1L9 5L1 9Z','fill':color})
 el(root,'rect',{'width':1040,'height':height,'fill':'white'})
 text(root,30,38,title,25)
 return root
registry=[];fixtures={}
def finish(id,title,caption,height,root,lessons,theorems,convention,fixture,references):
 svg=ET.tostring(root,encoding='unicode')+'\n';emit(OUT/(id+'.svg'),svg)
 fixtures[id]={'sourceSha256':source_sha,**fixture}
 registry.append({'id':id,'number':48+len(registry),'title':title,'caption':caption,'lessonIds':lessons,'theoremIds':theorems,
  'path':'figures/iteration-10/'+id+'.svg','kind':'computed-diagram','computed':True,'convention':convention,
  'source':{'kind':'original','author':'KnotLab Iteration10','license':'MIT','referenceIds':references,
   'note':'原创程序化 SVG。精确有限输入与计算账本来自 course-experiments.json；位置参数及显示数据保存在 course-figure-fixtures.json。生成器和独立检查器均随包提供。'},
  'width':1040,'height':height,'sha256':digest(svg)})

id='trefoil-mirror-information';title='同一影子的全镜像：哪些信息被保留？'
caption=r'同一份十二点折线保留点序与分支取向，只互换所有交叉的上下穿。两次真实计算给出 $V_D(t)=t+t^3-t^4$ 与 $V_{D^*}(t)=t^{-1}+t^{-3}-t^{-4}$；居中归一化的 Alexander 多项式相同。每根线表示一个非零整数系数，横坐标是 $t$ 的指数。本图只比较这一对明确输入，不宣称 Jones 总比 Alexander 更强。'
root=document(id,title,caption,620)
text(root,30,69,'实际输入：固定十二点正三叶 + 每个交叉同时互换上下穿；点序与分支方向保持。',17,MUTED)
rows=[('reference-trefoil','jones',ledger['cases'][0]['jonesT'],155,TEAL,'正三叶的 Jones','t + t³ − t⁴'),
      ('full-mirror-trefoil','jones',ledger['cases'][1]['jonesT'],295,PURPLE,'全镜像的 Jones','t⁻¹ + t⁻³ − t⁻⁴'),
      ('both','alexander',ledger['cases'][0]['result']['alexander']['normalized'],435,ORANGE,'两者的 Alexander','t⁻¹ − 1 + t')]
chart=[]
for case,route,terms,baseline,color,label,formula in rows:
 panel=el(root,'g',{'data-case':case,'data-route':route});text(panel,30,baseline-18,label,20,color);text(panel,30,baseline+15,formula,19)
 line(panel,278,baseline,952,baseline,stroke=MUTED,**{'stroke-width':1.3})
 text(panel,987,baseline+5,'指数',15,MUTED,anchor='middle')
 for exponent in range(-4,5):
  x=615+75*exponent;line(panel,x,baseline-4,x,baseline+4,stroke=MUTED,**{'stroke-width':1})
  text(panel,x,baseline+63,str(exponent),15,MUTED,'middle',**{'data-tick-exponent':exponent})
 for exponent,coefficient in terms:
  coefficient=int(coefficient);x=615+75*exponent;y=baseline-36*coefficient
  line(panel,x,baseline,x,y,stroke=color,**{'stroke-width':4,'data-exponent':exponent,'data-coefficient':coefficient,'data-stem':True})
  el(panel,'circle',{'cx':x,'cy':y,'r':6,'fill':color})
  text(panel,x if coefficient>0 else x+14,y-11 if coefficient>0 else y+6,
       ('+' if coefficient>0 else '')+str(coefficient),16,color,'middle' if coefficient>0 else 'start')
  chart.append({'case':case,'route':route,'exponent':exponent,'coefficient':coefficient,'x':x,'baseline':baseline,'y':y})
text(root,30,543,'镜像使 Jones 的指数取反；相同 Alexander 值在这个例子中无法区分两者。',18,TEAL)
text(root,30,578,'图表来自两条实际完整账本；有限例不能证明任意结的分类，也不能替代一般拓扑不变性。',16,MUTED)
finish(id,title,caption,620,root,['invariant-test'],['jones-chirality-test','alexander-unit-normalization'],
 r'$A=t^{-1/4}$；Jones 用 $(-A^3)^{-w(D)}$ 校正。Alexander 在 $\pm t^k$ 单位类中取当前程序的居中、在 $1$ 为正的代表。全镜像切换全部上下穿，不反转分支取向。',
 {'cases':[c['id'] for c in ledger['cases']],'pointCount':12,'sameGeometricPoints':True,'allCrossingsSwitched':True,
  'rows':chart,'horizontalZero':615,'exponentSpacing':75,'coefficientScale':36,
  'claimScope':'One explicit pair has equal normalized Alexander polynomials and different Jones polynomials.'},
 ['jones-original-1985','kauffman-state-models-1987','alexander-invariants-1928'])

id='cover-prefix-cycle';title='负字母为什么使用下降后的层号？'
caption=r'图是二生成元玫瑰图的无限循环覆盖的有限窗口，两个正向生成元都将层号加一；它尚未附加任何二胞腔。闭路 $xyx^{-1}y^{-1}$ 的层号依次为 $0,1,2,1,0$，链为 $(1-t)e_x+(t-1)e_y$。负向遍历采用被反向走过的正边的起层号，因此 $x^{-1}$ 给 $-t e_x$，而非 $-t^2 e_x$。'
root=document(id,title,caption,650)
text(root,30,70,'对象：二生成元图的循环覆盖，只画层 0、1、2；未附加 2 胞腔。',17,MUTED)
positions={0:300,1:565,2:830};vertex_y=175;positive_edges=[]
for layer in range(2):
 for generator,color,control,label_y in [('x',TEAL,75,118),('y',PURPLE,275,248)]:
  x1=positions[layer];x2=positions[layer+1];d=f'M{x1+16},{vertex_y} Q{(x1+x2)/2},{control} {x2-18},{vertex_y}'
  el(root,'path',{'d':d,'fill':'none','stroke':color,'stroke-width':3,'marker-end':'url(#arrow-'+('teal' if generator=='x' else 'purple')+')',
   'data-positive-generator':generator,'data-base-layer':layer,'data-from-layer':layer,'data-to-layer':layer+1})
  text(root,(x1+x2)/2,label_y,('' if layer==0 else 't ')+'e'+('ₓ' if generator=='x' else 'ᵧ'),20,color,'middle')
  positive_edges.append({'generator':generator,'baseLayer':layer,'fromLayer':layer,'toLayer':layer+1})
for layer,x in positions.items():
 el(root,'circle',{'cx':x,'cy':vertex_y,'r':16,'fill':'white','stroke':INK,'stroke-width':2,'data-layer':layer})
 text(root,x,vertex_y+6,str(layer),17,INK,'middle')
text(root,246,181,'…',26,MUTED,'middle');text(root,886,181,'…',26,MUTED,'middle')
text(root,30,167,'正向提升边',20);text(root,30,198,'都从 k 到 k+1',16,MUTED)
text(root,30,296,'按顺序走四步',20)
walk_rows=[]
for step in ledger['coverWalk']['steps']:
 y=333+step['index']*57;g=step['generator'];color=TEAL if g=='x' else PURPLE
 label=g if step['exponent']>0 else g+'⁻¹';text(root,30,y+6,str(step['index']+1)+'.  '+label,22,color)
 x1=positions[step['fromLayer']];x2=positions[step['toLayer']];sign=1 if x2>x1 else -1
 line(root,x1+12*sign,y,x2-14*sign,y,stroke=color,**{'stroke-width':3,'marker-end':'url(#arrow-'+('teal' if g=='x' else 'purple')+')',
  'data-walk-step':step['index'],'data-from-layer':step['fromLayer'],'data-to-layer':step['toLayer'],
  'data-generator':g,'data-letter-exponent':step['exponent'],'data-base-layer':step['baseLayer']})
 for layer in [step['fromLayer'],step['toLayer']]:
  x=positions[layer];el(root,'circle',{'cx':x,'cy':y,'r':5,'fill':color});text(root,x,y+23,str(layer),14,MUTED,'middle')
 coefficient=('−' if step['exponent']<0 else '+')+('t ' if step['baseLayer']==1 else '')+'e'+('ₓ' if g=='x' else 'ᵧ')
 text(root,950,y+6,coefficient,21,color,'middle',**{'data-step-coefficient':step['index']})
 walk_rows.append({'index':step['index'],'y':y,'fromX':x1,'toX':x2,'coefficientLabel':coefficient})
text(root,30,583,'链：(1 − t)eₓ + (t − 1)eᵧ；边界：(1 − t)(t − 1) + (t − 1)(t − 1) = 0。',21,TEAL)
text(root,30,620,'闭的提升路径、非零链、附加 2 胞腔后非零同调类，是三个需要分别核验的判断。',16,MUTED)
finish(id,title,caption,650,root,['alexander-module'],['alexander-cover-chain-model'],
 r'左 $\mathbb Z[t,t^{-1}]$ 模，正向边 $t^k e_g$ 的边界是 $t^{k+1}v-t^k v$。示意坐标只表达层号与方向，所有字母、层号、贡献及链条件均为精确整数数据；不是结补空间的完整细胞分解。',
 {'positiveEdges':positive_edges,'layerPositions':positions,'walkRows':walk_rows,'word':ledger['coverWalk']['word'],
  'attachedTwoCells':[],'chain':ledger['coverWalk']['chain'],'scope':'A graph covering before adding relations; the SVG does not assert a nonzero knot Alexander homology class.'},
 ['fox-free-differential-calculus-ii-1954','hatcher-algebraic-topology-2002'])

emit(DATA/'course-figure-fixtures.json',dump(fixtures))
emit(DATA/'course-figure-catalogue.json',dump({'version':1,'iteration':10,'generator':'scripts/export-course-figures-10.py','figures':registry}))
if stale:raise SystemExit('Stale course figure outputs: '+', '.join(stale))
print(json.dumps({'mode':'check' if args.check else 'export','newFigures':len(registry),'figures':[{'id':f['id'],'number':f['number'],'sha256':f['sha256']} for f in registry]},ensure_ascii=False))
