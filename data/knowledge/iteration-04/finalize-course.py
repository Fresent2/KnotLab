"""Small editorial completion passes; safe to replay on the current course data."""
import json
from pathlib import Path
D=Path(__file__).resolve().parents[1]
def read(n):return json.loads((D/n).read_text())
def write(n,v):(D/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
c=read('curriculum.json');ls={l['id']:l for ch in c for l in ch['lessons']}
def append_step(i,step):
 l=ls[i];existing=l['workedExample']['steps']
 if not any(x['title']==step['title'] for x in existing):existing.append(step)
ls['local-moves']['prerequisites']=['projection','knot-link-components']
for x in ls['local-moves']['sections']:
 if x['id']=='iteration03-sign-algebra':x['theoremId']='crossing-determinant-identity';x['proofStatus']='complete'
 if x['id']=='iteration03-certificate-proof':x['theoremId']='certificate-sound';x['proofStatus']='complete'
 if x['id']=='iteration03-invariant-logic':x['theoremId']='invariant-separation';x['proofStatus']='complete'
ls['four-ports']['workedExample']=dict(title='完整手算：标准三叶C₁的四端口与PD',input='实际标准σ₁³ Diagram；C₁的over=0、incoming=[true,true,false,false]，完整PD为[[3,1,4,6],[1,5,2,4],[5,3,6,2]]。',steps=[dict(title='先读原股而不是平滑',text='over=0说明(0,2)上穿，(1,3)下穿；0、1入射，2、3出射，所以原结在盘内沿0→2及1→3。',formula=r'\operatorname{opp}(0)=2,\quad\operatorname{opp}(1)=3'),dict(title='找到PD起点',text='入射下穿端是p=1，从p=1、2、3、0逆时针读弧号，得到[3,1,4,6]；这解释PD不是按端口0机械开始。'),dict(title='切换到A平滑',text='over=0时A配对为(03)(12)，B配对为(01)(23)；二者都不同于原股(02)(13)。',formula=r'A=\{03,12\},\quad B=\{01,23\}'),dict(title='一次完整重标号',text='把每个端口同时改p↦p+1，原来的上穿股(02)成为(13)，A配对也运输成(01)(23)。如果只改端口数字而仍把over写0，记录的将不是同一局部图。'),dict(title='接回盘外',text='按完整弧表追踪AAA为两圈，ABA为一圈；单独C₁的四元组不决定全图圈数。')],conclusion='端口、PD起点、上穿和盘外连接共同决定计算；每个显示字段必须来自同一份图版本。',presetId='trefoil',figure=dict(caption='原创四端口示意帮助区分沿原股和沿平滑配对。实际编号以本例PD及方向表为准。',panels=[['原交叉','cross-positive','同一股连接对径端口。'],['A平滑','through','标准正层的A配对。'],['B平滑','turn','标准正层的B配对。']]))
append_step('oriented-sign',dict(title='再检查退化边界',text='若下穿向量改成(2,0)，两列共线，行列式为0；此时是无效正则交叉，不能分配±1。',formula=r'\det((1,0),(2,0))=0'))
append_step('writhe-sum',dict(title='镜像与只改一处',text='把三叶全部交叉切换，三个正号变三个负号，w从3到−3；只切换一处则从3到1。两种变化都必须使旧计算账本失效。',formula=r'w(mD)=-w(D),\quad w(D_{\rm one\ switch})=3-2=1'))
append_step('cut-braid',dict(title='核对一个真实矩阵条目',text='第一层只在1、2位置嵌入G₊，因此第一行是(1−t,t,0)，第三行仍为(0,0,1)。第二层才会改第2、3列。',formula=r'B_1=\begin{pmatrix}1-t&t&0\\1&0&0\\0&0&1\end{pmatrix}'))
# Use a genuinely defined normalization instead of relying on the course body alone.
for x in ls['curl-correction']['sections']:
 if x['id']=='iteration04-curl-target':x['kind']='definition';x['formula']=r'f_D(A)=(-A^3)^{-w(D)}\langle D\rangle'
if not any(x['id']=='iteration04-cut-component-proof' for x in ls['cut-braid']['sections']):
 ls['cut-braid']['sections'].append(dict(id='iteration04-cut-component-proof',title='闭包路线命题：截面点的轨道就是分支',kind='proof',body='从截面第i点沿辫走一周，回来落在π(i)。同列闭包迫使下一周从π(i)出发，之后为π²(i)，直到回到i。一个分支访问的截面点恰为这一置换循环；不同循环不会共享股，且每个分支都穿过截面，所以对应是双射。这复用前课的分支计数命题，给“切开再闭合”一个可计算的完整结论；它不声称置换已记录全部辫信息。',formula=r'\mu(\widehat\beta)=\#\operatorname{cycles}(\pi_\beta)',theoremId='braid-permutation-count',proofStatus='complete',references=ls['cut-braid']['references'][:1]))
if not any(x['id']=='iteration04-burau-closure-theorem' for x in ls['alex-minor']['sections']):
 ls['alex-minor']['sections'].insert(1,dict(id='iteration04-burau-closure-theorem',title='使用的闭包定理与尚未补齐的几何证明',kind='theorem',body='对本项目约定的未约化Burau矩阵B(β)，当β的闭包是单结时，I−B删除第一行第一列所得行列式代表Alexander多项式的单位类。此处要求可信闭辫来源、正确块与词序，并使用经典闭包识别。证明路线是以穿孔截面的循环覆盖同调记录辫作用，再用闭合关系形成I−B，最后删除与公共经线方向相应的一行列；完整覆盖粘合与基比较仍为证明提纲。不能仅用B固定全1向量推导此定理，也不能把任意矩阵的一项余子式都称Alexander。',formula=r'\Delta_{\widehat\beta}(t)\doteq\det\big((I-B(\beta))^{\widehat1,\widehat1}\big)',theoremId='burau-alexander-closure',proofStatus='outline',references=ls['alex-minor']['references'][:1]))
if not any(x['id']=='iteration04-burau-zero-proof' for x in ls['alex-minor']['sections']):
 ls['alex-minor']['sections'].append(dict(id='iteration04-burau-zero-proof',title='为什么完整行列式为零：不使用除法的证明',kind='proof',body='I−B每行和为0，故最后一列等于前n−1列的负和。行列式对最后一列线性，把这负和逐项展开，每一项都含一列与前面已有列重复，交替性令每项为0；所以det(I−B)=0。n=1时矩阵就是[0]，结论同样成立。这个证明只使用交换环上的行列式多重线性，避开把Laurent环当成域。',formula=r'\det(I-B)=0',theoremId='alexander-fixed-vector',proofStatus='complete',references=ls['alex-minor']['references'][:1]))
# Correctly name the previously read bracket propositions.
for l in ls.values():
 for x in l.get('sections',[]):
  for r in x.get('references',[]):r['locator']=r['locator'].replace('Lemmas 2.3–2.4，p.398','Lemma 2.3、Propositions 2.4–2.5，p.398')
# Exercise type labels are explicit learning tasks; avoid making up more nearly identical calculations.
for l in ls.values():
 for idx,x in enumerate(l.get('exercises',[])):
  q=x['question']
  if q.startswith(('基础题：','计算题：','证明题：','综合题：')):continue
  if any(w in q for w in ['证明','为什么不能','为何不能','是否推出']):kind='证明题'
  elif any(w in q for w in ['实验','比较','预测','工作台','画']):kind='综合题'
  elif any(w in q for w in ['计算','求','多少','几条','几个','矩阵','代入','行列式']):kind='计算题'
  else:kind='基础题'
  x['question']=kind+'：'+q
write('curriculum.json',c)
# Keep teaching reference backlinks synchronized; all 75 historical IDs remain unchanged.
sources=read('sources.json');nodes=read('nodes.json');teaching=read('teaching.json')
for source in sources:
 source['lessonIds']=[l['id'] for l in ls.values() if any(r['sourceId']==source['id'] for r in l.get('references',[])+[r for x in l.get('sections',[]) for r in x.get('references',[])]+[r for x in l.get('workedExample',{}).get('steps',[]) for r in x.get('references',[])])]
 source['nodeIds']=[n['id'] for n in nodes if any(r['sourceId']==source['id'] for r in teaching[n['id']].get('references',[])+[r for x in teaching[n['id']].get('steps',[]) for r in x.get('references',[])])]
write('sources.json',sources)
print('Editorial completion saved')
