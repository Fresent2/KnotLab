"""Explain the retained braid route and connect it to the general-diagram Fox route."""
import json
from pathlib import Path
D=Path(__file__).resolve().parents[1]
def read(n):return json.loads((D/n).read_text())
def write(n,v):(D/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
c=read('curriculum.json');ls={l['id']:l for ch in c for l in ch['lessons']}
def s(i,t,k,b,f=None,th=None,status=None,lean=None):
 d=dict(id='iteration04-'+i,title=t,kind=k,body=b)
 if f:d['formula']=f
 if th:d['theoremId']=th
 if status:d['proofStatus']=status
 if lean:d['lean']=lean
 return d
def add(i,sections,goals,prerequisites):
 l=ls[i];ids={x['id'] for x in sections};l['sections']=[x for x in l.get('sections',[]) if x['id'] not in ids]+sections
 l['objectives']=goals;l['prerequisites']=prerequisites
 for x in sections:x['references']=l['references'][:2]
add('cut-braid',[
 s('cut-disk','辫的截面是一张带穿孔圆盘','explanation','在辫的某一高度横切，n条股表现为圆盘中的n个点；在补空间中，这些点被删去，得到n穿孔圆盘。绕每个孔的小经线在基本群中给自由生成元。让截面沿辫高度移动，会使这些经线在末端成为自由群中的字。这是辫作用于自由群以及随后Burau矩阵的几何出发点；闭辫的接缝尚未粘上。'),
 s('cut-data','固定词序、股数和矩阵作用约定','definition','保存输入β=(n,[g₁,…,gₘ])，其中每个gᵣ=±i作用第i、i+1股。本项目从B₀=Iₙ开始按词序右乘Bᵣ=Bᵣ₋₁Gᵣ。矩阵行标起始基，列标当前坐标。换成列向量左乘的文献会逆转某些书写次序或转置矩阵，因此必须先统一作用约定，再比较结果。',r'B(\beta)=G_1G_2\cdots G_m'),
 s('cut-free-action','单层正交叉怎样给出Fox块','example','采用与本项目块相容的经线命名，一次相邻正交换把自由生成元(x,y)送到(xyx⁻¹,x)。对第一个字Fox微分并令x,y都映到t：x列贡献1−t，y列贡献t；第二个字的两导数为1、0。因此按“像生成元为行、原生成元为列”的Jacobi约定，交换化矩阵正是G₊。这说明Burau块与Fox不是互不相干的公式。完整辫作用与闭包公式仍需要几何识别和复合约定。',r'\overline J(xyx^{-1},x)=\begin{pmatrix}1-t&t\\1&0\end{pmatrix}'),
 s('cut-cover','为什么矩阵项含t和t⁻¹','explanation','把穿孔圆盘的所有经线送到1∈ℤ，取相应无限循环覆盖。路径前缀绕经线一次便移动一层，所以它在线性化后的边界坐标中贡献t；反向绕一周贡献t⁻¹。对相对一阶同调取n个提升边作基，得到未约化的n维形式；去掉已知公共方向后得到约化形式。两种矩阵的闭包公式不同，不能把未约化块与约化公式中的分母拼在一起。'),
 s('cut-closure','切开与闭合的数学问题不同','explanation','一条辫的矩阵只描述穿孔截面沿辫移动的作用。闭合要求把末端重新接到起端，随后产生I−B形式的关系；何种余子式给Alexander单位类由闭包定理保证。辫表示不同可以闭成同一个结，因而表示矩阵本身不是结的不变量。自定义图没有可信闭辫来源时，工作台使用实际图的Wirtinger–Fox路径，不宣称已经得到Burau对照。'),
 s('cut-fixed-vector-preview','一道连接到后续课的检查','example','每个正块两行和分别(1−t)+t=1、1+0=1，负块也如此，所以矩阵乘积保持全1向量。下一课逐格验证负块；再下一课按右乘解释如何更新两列。保留n股中的闲置股会保留一维恒等作用和对应闭包圆，不能为了缩小矩阵而删除它。')],
 ['解释穿孔圆盘自由群如何产生Burau块','统一右乘词序与未约化矩阵大小','区分辫作用、闭包公式与一般图Fox输入'],['free-group','fox-derivative','braid'])
add('generator-block',[
 s('block-definition','先在Laurent环中定义两块','definition','取Λ=ℤ[t,t⁻¹]。正块G₊=[[1−t,t],[1,0]]，负块G₋=[[0,1],[t⁻¹,1−t⁻¹]]。嵌入n×n矩阵时替换第i、i+1行列的2×2对角块，其余坐标用恒等作用；合法生成元须满足1≤i<n。逆元t⁻¹在环里本来存在，不是数值除零意义上的分母。',r'G_+=\begin{pmatrix}1-t&t\\1&0\end{pmatrix},\quad G_-=\begin{pmatrix}0&1\\t^{-1}&1-t^{-1}\end{pmatrix}'),
 s('block-positive-negative','完整证明G₊G₋=I','proof','第一行第一格为(1−t)·0+t·t⁻¹=1；第一行第二格为(1−t)·1+t(1−t⁻¹)=1−t+t−1=0。第二行第一格为1·0+0·t⁻¹=0，第二行第二格为1·1+0·(1−t⁻¹)=1。四格全部核对，得G₊G₋=I₂。不能只验行和就宣布两块互逆，因为许多非单位矩阵同样行和1。',r'G_+G_-=I_2',th='burau-inverse-block',status='complete'),
 s('block-negative-positive','反向乘法也逐格检查','proof','G₋G₊第一行直接取G₊第二行，得到(1,0)。第二行第一格为t⁻¹(1−t)+(1−t⁻¹)·1=t⁻¹−1+1−t⁻¹=0；第二格为t⁻¹·t+(1−t⁻¹)·0=1。于是G₋G₊也为I₂。嵌入相邻两坐标后，其余坐标作用仍为恒等，所以n股的同位置正负层仍互逆。',r'G_-G_+=I_2',th='burau-inverse-block',status='complete',lean=['KnotLab.LessonExamples.generatorRows_cancel']),
 s('block-fox-negative','从负交换的自由字再核一次','example','正交换的逆把(x,y)送到(y,y⁻¹xy)。第二个字对x的交换化导数是t⁻¹；对y的两项是−t⁻¹与1，合起来1−t⁻¹；第一个像y的行是(0,1)。因此Fox直接重算也给同一个G₋。这项手算同时验证了负字母应在前缀指数减1处贡献负号，不能把正块简单乘−1。',r'\overline J(y,y^{-1}xy)=\begin{pmatrix}0&1\\t^{-1}&1-t^{-1}\end{pmatrix}'),
 s('block-determinant','可逆性的另一个必要检查','example','detG₊=(1−t)·0−t·1=−t，detG₋=0·(1−t⁻¹)−1·t⁻¹=−t⁻¹，二者相乘为1。它们都是Λ的单位，符合可逆性；这里不能反过来仅以“行列式不是零”断言在任意环可逆。整数矩阵[2]的行列式非零，却没有整数逆。',r'\det G_+=-t,\qquad\det G_-=-t^{-1}')],
 ['逐格证明正负Burau块两侧互逆','用Fox前缀重新推导负块','区分环中非零行列式与单位行列式'],['group-ring','fox-product-rule','burau-inverse-block'])
add('row-column',[
 s('cell-matrix-definition','矩阵乘法从行与列的配对开始','definition','对同一交换环上的矩阵B、G，(BG)ᵣₛ=∑ₖBᵣₖGₖₛ。一个输出格由乘前B的一整行与G的一整列相乘求和。由于生成元块在其余坐标是恒等，右乘只改变第i、i+1两列，其他列照旧；这不意味着修改了B的两行。',r'(BG)_{rs}=\sum_k B_{rk}G_{ks}'),
 s('cell-positive-update','正层两格的完整推导','proof','固定B某一行中相邻两格为x、y。G₊第一列是(1−t,1)，所以新左格x(1−t)+y；第二列是(t,0)，所以新右格xt。因为系数环交换，可写((1−t)x+y,tx)。每一行都独立使用同样公式，故这个局部更新与整块右乘完全一致。',r'(x,y)G_+=((1-t)x+y,tx)'),
 s('cell-negative-update','负层与同时更新要求','proof','G₋第一列是(0,t⁻¹)，故新左格t⁻¹y；第二列是(1,1−t⁻¹)，故新右格x+(1−t⁻¹)y。两个表达式都使用同一份乘前x、y。若先把x覆写成新左格，再用它计算右格，得到的就不再是矩阵乘法，即使多数简单测试的数值碰巧相同。',r'(x,y)G_-=(t^{-1}y,x+(1-t^{-1})y)'),
 s('cell-inverse-trace','用任意符号x、y检查正负更新消去','proof','先正更新得u=(1−t)x+y、v=tx，再负更新的左格t⁻¹v=x，右格u+(1−t⁻¹)v=(1−t)x+y+(t−1)x=y。逆序同理：先u=t⁻¹y、v=x+(1−t⁻¹)y，再正更新得左格(1−t)t⁻¹y+x+(1−t⁻¹)y=x，右格tu=y。这一符号验证适用于任意Laurent多项式x、y，而非某一个数值矩阵。',th='burau-inverse-block',status='complete',lean=['KnotLab.LessonExamples.generatorRows_cancel']),
 s('cell-eight-context','把八字目标格放回完整矩阵版本','example','八字β=[1,−2,1,−2]的第三层完成后，第3行是(t⁻¹,0,1−t⁻¹)。第4层负块只作用第2、3列，故乘前x=0、y=1−t⁻¹。目标(3,2)为t⁻¹y=t⁻¹−t⁻²，(3,3)为(1−t⁻¹)²。两格加第1列t⁻¹仍为1。点击界面这一格时，应显示第4层、乘前两格和对应系数，不能只显示最终矩阵。')],
 ['从定义推导正负右乘的两列更新','识别原地覆写产生的错误','追溯八字结某格的每个指数与乘前输入'],['burau-inverse-block','alexander'])
add('burau-product',[
 s('product-definition','保存每一层的输入和输出','definition','设辫词有m层，对第r层记录(Bᵣ₋₁,Gᵣ,Bᵣ)，其中B₀=I、Bᵣ=Bᵣ₋₁Gᵣ。这样每一格都可追溯到上层的两个输入。相同辫词和股数给相同精确矩阵；相机旋转或选中不同交叉只改变观看状态，不改变这一数学输入。',r'B_r=G_1\cdots G_r'),
 s('product-fixed-theorem','命题：Burau矩阵固定全1向量','theorem','任意合法n股辫的未约化Burau矩阵B满足B·1=1，其中1=(1,…,1)ᵀ。因此n≥1时I−B有非零核向量，det(I−B)=0。这个结论解释为何要寻找余子式，但单靠它不决定哪一个余子式是Alexander。',r'B\mathbf1=\mathbf1,\qquad\det(I-B)=0',th='alexander-fixed-vector',status='complete'),
 s('product-fixed-proof','证明：单层检查与有限乘积归纳','proof','正块两行和为1，负块两行和也为1，恒等坐标当然如此，所以每个Gᵣ·1=1。B₀=I固定1；若Bᵣ₋₁固定1，则Bᵣ·1=Bᵣ₋₁(Gᵣ·1)=Bᵣ₋₁·1=1，归纳完成。在Λ的分式域中，1是非零向量，故I−B不可逆、行列式为0；因Λ嵌入该域，同一行列式在Λ中也为0。也可用“各列之和为零”的行列式多重线性直接证明。',th='alexander-fixed-vector',status='complete'),
 s('product-no-reordering','为何不能把正层和负层先分类再相乘','example','在三股中G₁只作用列1、2，G₂只作用列2、3，两者共享坐标2，通常不交换。把G₁G₂G₁G₂改成G₁²G₂²会改变每个后续输入，不能以乘积含相同四个因子为理由。辫关系GᵢGᵢ₊₁Gᵢ=Gᵢ₊₁GᵢGᵢ₊₁需要专门核对；远处生成元交换来自不相交坐标，二者是不同规则。'),
 s('product-trefoil-row','三叶末行逐层展开','example','单位矩阵末行为(0,1)。右乘一次正块得(1,0)，第二次得(1−t,t)，第三次左格=(1−t)²+t=1−t+t²，右格=t(1−t)=t−t²。最后一行相加为1。构成I−B并删除第一行第一列后，留下1−(t−t²)=1−t+t²；这与一般图Fox余子式可能在不同标签下差一个单位，但规范值相同。',r'(0,1)\to(1,0)\to(1-t,t)\to(1-t+t^2,t-t^2)'),
 s('product-comparison-boundary','两个路径比较什么，不能声称什么','explanation','Fox实现使用实际Diagram上的下穿弧和关系字；Burau实现使用可信闭辫的层作用。程序若验证该图确实是这条辫的闭包，就可比较两个独立矩阵算法的规范Alexander结果。修改任意一个手绘交叉后，即使画面仍像原预设，也应撤销旧Burau来源关联。多项式结果一致是回归证据；它不证明两个任意群呈示同构，也不等于整个TypeScript算法已形式化。')],
 ['按词序维护完整矩阵账本','证明固定向量和I−B奇异','理解三叶Fox/Burau的精确比较及其条件'],['burau-inverse-block','alexander-fixed-vector','alexander-matrix'])
# Align the worked Fox matrix with the actual general Diagram tracer.
l=ls['fox-alexander-matrix']; by={x['id']:x for x in l['sections']}
by['matrix-trefoil']['body']='取一般图追踪器对标准正三叶σ₁³实际提取的列顺序x₁、x₂、x₃。C₁为x₁=x₃x₂x₃⁻¹，行(−1,t,1−t)；C₂为x₂=x₁x₃x₁⁻¹，行(1−t,−1,t)；C₃为x₃=x₂x₁x₂⁻¹，行(t,1−t,−1)。每行系数和为0。自由绘图的标签取决于起点与遍历顺序，若当前图标签不同，必须先记录其实际对应再比较，不能把它覆写成这个固定矩阵。'
by['matrix-trefoil']['formula']=r'J=\begin{pmatrix}-1&t&1-t\\1-t&-1&t\\t&1-t&-1\end{pmatrix}'
by['matrix-trefoil-determinant']['body']='删除实际矩阵的第三行和第三列，Q=[[-1,t],[1−t,−1]]。按ad−bc得到1−t(1−t)=1−t+t²。最低指数0、最高指数2，中心为1；乘t⁻¹得到t⁻¹−1+t，已经在1处取值1。反演交换两个端项、中项不动，所以规范条件逐项成立。每次变化只乘单位，没有更改原始系数。统一实例trefoil-fox-cofactor及其Lean代码核对的就是这一个实际2×2矩阵。'
by['matrix-trefoil-determinant']['formula']=r'\det Q=1-t+t^2,\qquad t^{-1}\det Q=t^{-1}-1+t'
l['workedExample']['steps'][0]={'title':'第一种选择','text':'删除第三行第三列，Q₁=[[-1,t],[1−t,−1]]。','formula':r'\det Q_1=1-t+t^2'}
l['workedExample']['steps'][1]={'title':'第二种选择','text':'删除第一行第二列，Q₂=[[1−t,t],[t,−1]]。','formula':r'\det Q_2=-(1-t)-t^2=-1+t-t^2'}
# Precise current feature descriptions replace legacy single-route claims.
ls['alex-unit']['sections'][0]['body']=ls['alex-unit']['sections'][0]['body'].replace('项目实时路径用未约化 Burau 的第一主余子式','保留的闭辫工作台用未约化 Burau 的第一主余子式；自由绘图工作台从实际 Wirtinger 关系构造 Fox 余子式')
for x in ls['fox-calculus']['sections']:
 if x['id']=='fox-cancellation':
  x['body']=x['body'].split('\n\n')[0]+'\n\n本轮Lean已为共同经线交换化后的导数构造相邻消去兼容性，并通过Mathlib.FreeGroup的商结构完成下降；其对象确实是自由群。这里的纸面证明则在完整非交换群环中进行，仍比现有代码的系数范围更广，二者分别注册。'
# Add the checked figure-eight matrix source and its limited reading scope.
source=dict(id='bar-natan-van-der-veen-gaussian-2023',authors=['Dror Bar-Natan','Roland van der Veen'],title='Perturbed Gaussian generating functions for universal knot invariants — author draft',year=2023,url='https://katlas.math.toronto.edu/drorbn/AcademicPensieve/Projects/PG/PG@240212.pdf',readStatus='read',locators=['§8.4，印刷pp.43–44：八字结固定Seifert矩阵；p.44 Equation(22)'],supports=['八字结固定Seifert矩阵[[-1,0],[-1,1]]及规范Alexander值−t+3−t⁻¹'],lessonIds=[],nodeIds=[],licenseNote='仅链接作者稿；本项目手算、中文讲解与排版为原创，不随包分发原PDF或图片。',readNote='2026-12-04实际核读作者稿标题、作者、扉页日期December16,2023及§8.4pp.43–44。文件快照名PG@240212与稿内日期分别记录，不混作出版日期。只将本次核读用于固定八字Seifert例，不声称已核读或验证整篇新的量子拓扑构造。')
sources=read('sources.json');sources=[x for x in sources if x['id']!=source['id']]+[source]
ref=dict(sourceId=source['id'],locator=source['locators'][0],supports=source['supports'][0])
x=s('seifert-eight','八字固定Seifert矩阵的完整纸笔核对','example','Bar-Natan与van der Veen作者稿§8.4在所画曲面及基下给S=[[-1,0],[-1,1]]。先转置得[[-1,−1],[0,1]]，所以S−tSᵀ=[[t−1,t],[−1,1−t]]。行列式为(t−1)(1−t)+t=−(t−1)²+t=−t²+3t−1；乘t⁻¹得到3−t−t⁻¹。原稿使用含t¹⁄²的对称式，与这里2×2行列式乘t⁻¹一致。该例和实际Fox、Burau规范结果相同，但本轮未实现从任意手绘图自动生成Seifert曲面和基。',r'\det(S-tS^{\mathsf T})=-t^2+3t-1,\qquad\Delta=t^{-1}\det(S-tS^{\mathsf T})')
x['references']=[ref];ls['alex-minor']['sections']=[a for a in ls['alex-minor']['sections'] if a['id']!=x['id']]+[x]
# Explain the geometric link while keeping its substantial topological obligations explicit.
x=s('module-seifert-gluing','Seifert、Fox、Burau为何到达同一个模','explanation','Fox矩阵从带关系的胞腔复形提升到循环覆盖，记录提升关系的边界。Seifert方法则先沿曲面F切开外部，再把副本按层粘合；曲面上基环从正、负两侧进入切开空间的两个同调映射，通过链接配对可写为S与Sᵀ。相邻层由t连接，故粘合关系写成S−tSᵀ。Burau方法把外部按辫的穿孔截面分层，记录该覆盖上经线坐标沿辫的作用，闭合产生I−B。三个矩阵大小与基不必相同，它们经经典几何识别描述同一Alexander信息。证明这些识别需要Mayer–Vietoris、对偶配对及闭包定理，本轮在此给出结构性证明提纲，不把三个有限例结果相同当一般定理证明。',th='seifert-alexander-formula',status='outline')
x['references']=[dict(sourceId='gardner-seifert-notes',locator='§6.2，Theorem6.2.1及Corollaries6.2.2、6.2.4；此前核读',supports='Seifert矩阵给Alexander及其对称性'),dict(sourceId='bnv-polynomial-time-2019',locator='§4.2，pp.8–9；此前核读',supports='本项目未约化Burau块与第一主余子式')]
ls['alexander-module']['sections']=[a for a in ls['alexander-module']['sections'] if a['id']!=x['id']]+[x]
# Render Chinese inside TeX only as explicit text, keeping strict KaTeX checks meaningful.
ls['free-groups']['formula']=r'F(S)=\{\text{reduced words}\},\quad u\cdot v=R(uv)'
# Exact source backlinks include direct proof-step references, not only node headers.
teaching=read('teaching.json');nodes=read('nodes.json')
for source in sources:
 source['lessonIds']=[l['id'] for l in ls.values() if any(r['sourceId']==source['id'] for r in l.get('references',[])+[r for x in l.get('sections',[]) for r in x.get('references',[])]+[r for x in l.get('workedExample',{}).get('steps',[]) for r in x.get('references',[])])]
 source['nodeIds']=[n['id'] for n in nodes if any(r['sourceId']==source['id'] for r in teaching[n['id']].get('references',[])+[r for x in teaching[n['id']].get('steps',[]) for r in x.get('references',[])])]
write('curriculum.json',c);write('sources.json',sources)
print('All',len(ls),'lessons now have continuous sections;',len(sources),'catalogue sources')
