"""Build original knowledge/source fragments and attach only actually audited Lean names."""
import json,runpy,hashlib
from pathlib import Path
P=Path(__file__).parent
ROOT=P.parents[2]
a=runpy.run_path(str(P/'author-content.py'))
chapters=a['chapters']; lessons=a['lessons']; ref=a['ref']; sec=a['sec']; step=a['step']; figure=a['figure']
H,C,F,M,R=[a[k] for k in ['H','C','F','M','R']]
refs={k:a[k] for k in a if k.startswith('r') and isinstance(a[k],dict)}
lookup={l['id']:l for l in lessons}
lookup['loops-and-gluing']['sections'][4]['body'] += ' 下方 Lean 只验证“交换子为单位”等价于“两个给定元素交换”的群论步骤；正方形的拓扑粘合与绕数识别仍在正文另行论证。'
lookup['exterior-peripheral']['sections'].insert(4,sec('integer-peripheral-proof','完整代数模型：首选纬线是核的本原生成元','proof','已经用 Mayer–Vietoris 识别 H₁(E)=ℤ 并固定 μ↦1 后，若任意纬线 λ₀↦k，边界映射就是 hₖ(a,b)=a+kb。若 hₖ(a,b)=0，则 a=−kb，所以 (a,b)=b(−k,1)；反向包含直接代入即可。于是核恰是 ℤ(−k,1)。hₖ 又满射，因为 n=hₖ(n,0)，故 ℤ²/ℤ(−k,1)≅ℤ。所有纬线候选的第二坐标为1，要落入核就唯一地要求第一坐标为−k。这完整证明了给定整数外围映射后的零标架校正；Lean 验证这一代数模型，不代替前面的拓扑识别。',r'\ker h_k=\mathbb Z(-k,1),\qquad h_k(a,1)=0\iff a=-k',[refs['rext']]))
for s in lookup['dehn-filling-group']['sections']:
 if s['id']=='group-proof':
  s['body'] += ' 这里行列式 +1 只表示抽象整数基的补全。定向三维粘合需要反转两块的诱导边界定向；依所用边界坐标，可将第二列改成 −δ 并把核心写成 c⁻¹，消元后同一个正规商结论不变。'
lookup['dehn-filling-group']['sections'].insert(3,sec('slope-orientation','无向斜率：共同变号为何给同一个关系','proof','外围 μ、λ 来自同一环面，所以在纽结群中互相交换，尽管整个纽结群可以非交换。因此 μ⁻ᵖλ⁻ᑫ=(μᵖλᑫ)⁻¹。任何正规子群包含一个元素当且仅当包含它的逆元，故共同变号产生同一个正规闭包。下方 Lean 只使用外围两元素的 Commute 假设来证明逆元恒等式，没有错误地假设整个纽结群交换。',r'\mu^{-p}\lambda^{-q}=(\mu^p\lambda^q)^{-1}',[refs['rslope']]))
# Match the compiled Lean slide convention e2 <- e1 + e2.
l=lookup['framed-link-homology']
for s in l['sections']:
 if s['id']=='handle-slide':
  s['body']='在一个实际合法的柄滑动中，将第二基向量改为 e₁+e₂、第一个保持 e₁，对应 P=[[1,1],[0,1]]，新矩阵为 PᵀAP。对于 [[a,b],[b,c]]，结果为 [[a,a+b],[a+b,a+2b+c]]；Hopf (2,2) 例变为 [[2,3],[3,6]]，余核仍为 ℤ/3。能把矩阵做这种合同变化，不等于程序已经找到或验证了具体链环图上的滑动带；相同余核更不能证明 Kirby 等价。'
  s['formula']=r"A'=P^TAP=\begin{pmatrix}a&a+b\\a+b&a+2b+c\end{pmatrix}"
l['workedExample']['steps'][-1]['text']='对 Hopf (2,2) 用 e₂↦e₁+e₂ 得 [[2,3],[3,6]]；检查它仍有 Smith 因子1、3。'
l['workedExample']['steps'][-1]['formula']=r'P^TAP=\begin{pmatrix}2&3\\3&6\end{pmatrix}'
l['exercises'][2]['question']='对 [[a,b],[b,c]] 做 e₂↦e₁+e₂，为什么第二个新自交数是 a+2b+c？'

U={H:'https://pi.math.cornell.edu/~hatcher/AT/ATchapters.html',C:'https://math.uchicago.edu/~dannyc/books/3manifolds/3_manifolds_chapter_0.pdf',F:'https://math.uchicago.edu/~dannyc/courses/heegaard_2020/floer_theory_notes.pdf',M:'https://people.dm.unipi.it/martelli/Geometric_topology.pdf',R:'https://mathweb.ucsd.edu/~justin/Papers/knotes.pdf'}
S='sage-matrices-smith-reference';U[S]='https://doc.sagemath.org/html/en/reference/matrices/sage/matrix/matrix_integer_dense.html#sage.matrix.matrix_integer_dense.Matrix_integer_dense.smith_form'
rsmith=ref(S,'Matrix_integer_dense.smith_form()，方法说明与 3×3 示例','整数变换 U、V 的 UAV=D 约定及可复算标准形；自由部分由本文商群证明给出')
l['references'].append(rsmith)
for s in l['sections']:
 if s['id']=='smith-theorem':s['references']=[rsmith]

nodes=[];teaching={}
def select(lessonId,*ids):
 ls=lookup[lessonId]
 return [dict(title=s['title'],text=s['body'],**({'formula':s['formula']} if 'formula'in s else {}),**({'references':s['references']} if 'references'in s else {})) for s in ls['sections'] if s['id']in ids]
def node(id,name,english,kind,topic,statement,intuition,formula,pre,related,sourceRefs,experiment,steps,example,entry,scope,aliases=None,panels=None):
 nodes.append({'id':id,'name':name,'english':english,'kind':kind,'topic':topic,'statement':statement,'intuition':intuition,'formula':formula,'prerequisites':pre,'related':related,'sources':list(dict.fromkeys(U[r['sourceId']] for r in sourceRefs)),'lean':None,'experiment':experiment})
 if panels is None:panels=[['数学对象','math',formula or r'X\longmapsto\pi_1(X)'],['具体用途','math',r'H_1(M;\mathbb Z)']]
 teaching[id]={'aliases':aliases or[name,english],'figure':figure('原创公式图解：与正文及内嵌实验使用相同约定；图中的等号仅在所列前提下成立。',*panels),'steps':steps,'uses':{'summary':intuition,'example':example,'entry':entry},'references':sourceRefs,'proofScope':scope}

node('based-loops','基点闭路、同伦与结的同痕','Based loops, homotopy and isotopy','definition','代数拓扑预备','基本群用固定基点的连续闭路及端点固定同伦；结的同痕则要求每个中间圆仍为嵌入，二者不是同一个等价关系。','先确定闭路允许经过哪些点，才能判断一条经线是否可缩；这也是研究补空间而非只研究绳子本身的起点。',r'\pi_1(X,x_0)=\Omega(X,x_0)/\simeq',[],['van-kampen','knot-exterior'],[refs['rloops']],'peripheral',select('loops-and-gluing','three-equivalences','pi-one'), '三叶结作为 S³ 中的普通闭路可缩，但经线在 S³∖K 中具有非零链接数，不能跨过 K 缩成一点。','van-kampen','定义与基本群公理的几何说明；完整群公理构造与拓扑同伦理论采用 Hatcher，未声称已由本轮 Lean 建模。',['基点','闭路','路径同伦','环境同痕','homotopy','isotopy'],[['固定端点','math',r'\alpha(0)=\alpha(1)=x_0'],['同伦参数','math',r'F(s,0)=\alpha(s),\ F(s,1)=\beta(s)']])
node('van-kampen','van Kampen 粘合定理','Seifert–van Kampen theorem','theorem','代数拓扑预备','若 X=U∪V，U、V、U∩V 道路连通且 U、V 为含共同基点的开集，则 π₁(X) 是两部分群的自由积对交集两像差异的正规闭包取商。','边界上的同一条闭路从两边看必须相同；这个原则把拓扑粘合转为精确群关系。',r'\pi_1(U\cup V)\cong(\pi_1(U)*\pi_1(V))/N',['based-loops'],['torus-boundary','wirtinger-presentation','surgery-group'],[refs['rloops'],refs['rtorus']],'peripheral',select('loops-and-gluing','van-kampen-statement','van-kampen-proof','torus-from-square'),'正方形内部沿交换子附加后，两个自由生成元变成可交换生成元，得到环面群 ℤ²。','surgery-group','本条给出精确假设与细分证明机制，完整拓扑证明按 Hatcher Theorem 1.20；没有把后续 Lean 群恒等式标成 van Kampen 的形式化。',['van Kampen','范坎彭','自由积','正规闭包'],[['先有两部分','math',r'\pi_1(U)*\pi_1(V)'],['再识别交集','math',r'i_U(w)=i_V(w)']])
node('abelianization-h-one','第一同调与基本群的交换化','First homology and abelianization','theorem','代数拓扑预备','对道路连通空间 X，把闭路看成奇异一维循环得到满射 π₁(X)→H₁(X;ℤ)，其核为交换子子群；因此 H₁(X;ℤ)≅π₁(X)ᵃᵇ。','群关系在交换化后变成整数指数关系；这一过程保留环绕次数，却会丢失非交换的路径次序。',r'H_1(X;\mathbb Z)\cong\pi_1(X)^{\mathrm{ab}}',['based-loops'],['trefoil-abelianization','surgery-homology','linking-matrix'],[refs['rh1']],'wirtinger',select('abelianization-homology','abelianization-definition','hurewicz-one','hurewicz-mechanism','exponent-matrix'),'环面 H₁=ℤ²；三叶结外部与平凡结外部的 H₁ 都为 ℤ，但基本群不同。','trefoil-abelianization','第一维 Hurewicz 的拓扑证明使用有定位的链级证明思路；本轮 Lean 验证的是由它引出的具体代数表示商，不是本定理本身。',['交换化','Hurewicz','第一同调','H1','commutator'],[['非交换闭路','math',r'G=\pi_1(X)'],['消去交换子','math',r'G^{\mathrm{ab}}=G/[G,G]']])
node('torus-boundary','环面与实心环面的两个方向','Torus boundary and solid torus','definition','代数拓扑预备','边界环面 T²=S¹×S¹ 有基本群与第一同调 ℤ²；进入 D²×S¹ 后，经线方向界定圆盘而变为零，纬向方向生成 ℤ。','Dehn 填充的全部参数都记录在二维边界上；必须区别边界的两方向和内部只剩的一方向。',r'H_1(T^2)=\mathbb Z^2\longrightarrow H_1(D^2\times S^1)=\mathbb Z',['van-kampen'],['meridian-longitude','primitive-slope','dehn-filling'],[refs['rtorus'],refs['rslope']],'peripheral',select('loops-and-gluing','torus-from-square','solid-torus'),'在普通实心环面中 μ 被杀死；若这个实心环面是平凡结外部，其自身经线对应原结的首选 λ。','meridian-longitude','从平方胞腔的群表示与显式形变收缩推导；拓扑事实依 Hatcher，未由整数坐标代码代替。',['环面','实心环面','torus','solid torus'],[['边界两方向','math',r'\pi_1(T^2)=\langle\mu,\lambda\mid[\mu,\lambda]=1\rangle'],['进入内部','math',r'\mu\mapsto0,\quad\lambda\mapsto1']])
node('knot-exterior','紧纽结外部与补空间','Knot exterior and complement','definition','纽结群与外围结构','对 S³ 中的驯结 K，取闭管状邻域 N(K)≅S¹×D²，定义 E(K)=S³∖int N(K)。它是边界为 T² 的紧三维流形，并与 S³∖K 同伦等价。','保留一个真正可粘合的边界环面，才能把研究补空间的群与 Dehn 填充接起来。',r'E(K)=S^3\setminus\operatorname{int}N(K),\quad\partial E(K)=T^2',['based-loops','torus-boundary'],['meridian-longitude','wirtinger-presentation','dehn-filling'],[refs['rext'],refs['rper']],'peripheral',select('exterior-peripheral','exterior-definition','unknot-exterior'),'平凡结的外部仍为实心环面；三叶结的外部虽然同样边界为 T²，却有不同的基本群。','meridian-longitude','管状邻域存在与径向收缩是经典拓扑输入；实验是准确的抽象边界示意，不构造任意多面体补空间的三角剖分。',['外部','补空间','管状邻域','exterior','complement'],[['取掉邻域内部','math',r'S^3=E(K)\cup N(K)'],['保留公共边界','math',r'E(K)\cap N(K)=\partial N(K)\cong T^2']])
node('meridian-longitude','经线、首选纬线与外部同调','Meridian and preferred longitude','proposition','纽结群与外围结构','S³ 中定向单结的外部 H₁=ℤ，由正经线 μ 生成；首选纬线 λ 是零链接的纬线，边界包含映射的核为 ℤ[λ]。','边界的二维整数坐标进入外部后只保留经向坐标，正是单结手术同调只看分子 p 的原因。',r'i_*(a[\mu]+b[\lambda])=a[\mu]',['knot-exterior','abelianization-h-one'],['primitive-slope','surgery-homology','seifert-matrix-check'],[refs['rext'],refs['rper'],refs['rmv']],'peripheral',select('exterior-peripheral','peripheral-definition','exterior-h-one','mv-proof','surface-proof'),'若候选纬线 λ₀ 的链接数为 3，则 λ=λ₀−3μ 是首选纬线。λ 同调为零不意味着其基本群元素为单位。','surgery-homology','Mayer–Vietoris 前提下的整数映射和唯一性推导完整；拓扑序列、Seifert 曲面存在未在本轮形式化。',['经线','纬线','零标架','meridian','longitude','preferred longitude'],[['经线可检测','math',r'\operatorname{lk}(\mu,K)=1'],['首选纬线消失','math',r'\operatorname{lk}(\lambda,K)=0,\quad i_*[\lambda]=0']])
node('wirtinger-presentation','从弧与交叉构造 Wirtinger 表示','Wirtinger presentation','theorem','纽结群与外围结构','定向结图的每条最大下穿间弧给出一个经线生成元，每个交叉给出受方向约束的共轭关系；这些关系给出补空间基本群的表示。','点击一条弧就定位一个群生成元，点击交叉就定位相应关系，让结图与代数表示可以双向核对。',r'g_{\mathrm{out}}=g_{\mathrm{over}}^{\varepsilon}g_{\mathrm{in}}g_{\mathrm{over}}^{-\varepsilon}',['van-kampen','knot-exterior','meridian-longitude'],['trefoil-group','trefoil-abelianization'],[refs['rwirt'],refs['rcwirt']],'wirtinger',select('wirtinger-trefoil','wirtinger-arcs','wirtinger-theorem','geometric-proof'),'本项目 σ₁³ 的 C₂ 读为 z=xyx⁻¹；C₁ 读为 x=yzy⁻¹；C₃ 读为 y=zxz⁻¹。','trefoil-group','一般 Wirtinger 定理采用文献几何证明路线；本轮交互只支持平凡结与指定三叶预设，不宣称实现任意图提取器。',['Wirtinger','维尔廷格','knot group','共轭关系'],[['一个局部交叉','math',r'z=xyx^{-1}'],['交换化后','math',r'[z]=[y]']])
node('trefoil-group','三叶群表示的可逆消元','Trefoil presentation elimination','proposition','纽结群与外围结构','在任意群中，代入 z=xyx⁻¹ 后，关系 x=yzy⁻¹ 等价于 xyx=yxy；该辫关系还推出 y=zxz⁻¹。因此指定三叶 Wirtinger 表示可消去 z。','这里的 Lean 定理只证明一般群中的可逆代数变换；把原三条关系识别为纽结群仍使用 Wirtinger 的拓扑论证。',r'x=y(xyx^{-1})y^{-1}\iff xyx=yxy',['wirtinger-presentation'],['trefoil-abelianization','surgery-group'],[refs['rcwirt'],refs['rwirt']],'wirtinger',select('wirtinger-trefoil','trefoil-elimination','noncommuting-example'),'取 x=(12)、y=(23)、z=(13) 满足三条关系，却给出非交换的 S₃ 像，说明三叶群不是 ℤ。','trefoil-abelianization','代数等价、第三关系冗余及具体 S₃ 换位关系与不交换性有实际 Lean 声明；从图识别群以及呈示群到 S₃ 的满同态构造按正文和文献论证。',['三叶结群','trefoil group','xyx=yxy','Tietze消元'],[['三元表示','math',r'\langle x,y,z\mid x=yzy^{-1},z=xyx^{-1},y=zxz^{-1}\rangle'],['二元表示','math',r'\langle x,y\mid xyx=yxy\rangle']])
node('trefoil-abelianization','三叶交换化的无限循环商','Trefoil additive presentation quotient','theorem','纽结群与外围结构','整数群 ℤ² 对由 (1,−1) 生成的子群取商，与 ℤ 加法同构；总指数 (a,b)↦a+b 的核恰是该关系子群。','这一步补足“所有经线都相等”之后仍需排除有限阶关系的证明，是三叶 H₁ 计算的完整代数核心。',r'\mathbb Z^2/\langle(1,-1)\rangle\cong\mathbb Z',['abelianization-h-one','trefoil-group'],['surgery-homology'],[refs['rh1'],refs['rwirt']],'wirtinger',[
 step('识别关系向量','将 xyx=yxy 交换化得到 x−y=0，所以唯一整数关系由向量 (1,−1) 生成。',r'2x+y-x-2y=x-y'),
 step('完整计算核','总指数映射把 (a,b) 送到 a+b。若 a+b=0，则 (a,b)=a(1,−1)；反过来这种向量的总指数显然为零。',r'\ker[(a,b)\mapsto a+b]=\mathbb Z(1,-1)'),
 step('给出互逆映射','总指数满射，因为 n 是 (n,0) 的像。映射 n↦[(n,0)] 与商上总指数双向互逆，因此商为无限循环群。',r'[(a,b)]\mapsto a+b,\quad n\mapsto[(n,0)]')], '[(3,2)] 与 [(5,0)] 相同，因为两者差 (−2,2) 是 −2(1,−1)；两者都映到 5。','surgery-homology','Lean 直接构造这个加法商群的同构。它不自行证明 Hurewicz 或“几何三叶群等于该表示”两个拓扑桥接。',['三叶交换化','指数和','无限循环','trefoilAbelianEquiv'],[['关系子群','math',r'\langle(1,-1)\rangle'],['商映射','math',r'[(a,b)]\longmapsto a+b']])
node('primitive-slope','本原斜率与 Bézout 补基','Primitive slopes and integral basis completion','proposition','Dehn 手术','若整数 p、q 满足 gcd(|p|,|q|)=1，则存在整数 r、s 使 ps−qr=1；因此 (p,q) 可补成 ℤ² 的定向基。共同变号保持本原性。','简单边界经线需要一个本原整数向量；补成整数基说明为什么它能成为环面粘合矩阵的一列。',r'\gcd(|p|,|q|)=1\Longrightarrow\exists r,s\in\mathbb Z,\ ps-qr=1',['torus-boundary','meridian-longitude'],['dehn-filling','surgery-homology'],[refs['rslope'],refs['rper']],'dehn',select('primitive-slopes','slope-definition','primitive-theorem','bezout-proof','completion'),'对 (5,2)，第二列取 (2,1)；对 (2,4)，任意 2s−4r 都为偶数，不可能等于 1。','dehn-filling','Lean 覆盖本原性、共同变号及 Bézout 整数补基；曲线嵌入的参数证明在正文完成，未把整数定理扩大为所有环面曲线分类。',['本原','斜率','Bézout','Bezout','gcd','primitive'],[['可补基','math',r'\begin{pmatrix}5&2\\2&1\end{pmatrix}\in SL(2,\mathbb Z)'],['不能补基','math',r'2s-4r\ne1']])
node('dehn-filling','Dehn 填充与有理手术','Dehn filling and rational surgery','construction','Dehn 手术','向带环面边界的外部 E 粘入 D²×S¹，使新经线的像为本原斜率 pμ+qλ，得到 E(p/q)；用于纽结外部时即 p/q Dehn 手术。','同一个外部配上不同被填平的边界曲线，会产生不同的闭三维流形。',r'M_{p/q}(K)=E(K)\cup_\varphi(D^2\times S^1)',['knot-exterior','primitive-slope'],['surgery-group','surgery-homology','surgery-trace'],[refs['rfill'],refs['rslope']],'dehn',select('dehn-filling-group','filling-definition','infinity-proof'),'无穷斜率 μ 允许按原映射把邻域放回，因此恢复 S³；零斜率则填平首选 λ。','surgery-group','构造和无穷填充的几何论证按文献；实验显示边界参数和关系，没有任意填充三维流形的精确重建。',['Dehn filling','Dehn surgery','德恩手术','填充','粘合'],[['切除','math',r'E(K)=S^3\setminus\operatorname{int}N(K)'],['重新填入','math',r'\varphi(m_V)=p\mu+q\lambda']])
node('surgery-group','填充群的正规商公式','Fundamental group of a filling','theorem','Dehn 手术','设 G=π₁(E(K))，固定边界经纬线的像与基点路径。沿本原斜率 pμ+qλ 填充后，基本群为 G/⟪μᵖλᑫ⟫；不要求外围映射单射。','新实心环面的经线界定圆盘；其核心通过另一条边界关系与原群元素识别，因此只剩一条正规关系。',r'\pi_1(M_{p/q}(K))\cong G/\langle\!\langle\mu^p\lambda^q\rangle\!\rangle',['van-kampen','dehn-filling','meridian-longitude'],['surgery-homology','trefoil-group'],[refs['rloops'],refs['rfill']],'dehn',select('dehn-filling-group','surgery-group-theorem','group-proof','zero-versus-general'),'平凡结 5/2 填充给 ⟨μ,c|μ⁵=1,c=μ²⟩，消去 c 得 ℤ/5；一般结的 λ 不能先在群中删去。','surgery-homology','完整给出 van Kampen 前提下的代数消元；整个拓扑基本群公式尚未在本项目 Lean 中建模。外围共同变号引理单独可以形式核验。',['正规闭包','filling group','μᵖλᑫ','手术群'],[['粘合前','math',r'G*\langle c\rangle'],['粘合关系','math',r'\gamma=1,\quad c=\delta']])
node('surgery-homology','单结手术同调的循环商','Cyclic quotient in surgery homology','theorem','Dehn 手术','在已识别 H₁(E)=ℤ[μ] 且 [λ]=0 的前提下，填充关系为 p[μ]=0。其代数商 ℤ/pℤ 与 ZMod |p| 同构，p=0 时为 ℤ。','先确认拓扑前提，再由精确整数商得到自由或有限循环群；q 在这个不变量中消失但仍影响手术斜率。',r'\mathbb Z/p\mathbb Z\cong\begin{cases}\mathbb Z/|p|\mathbb Z,&p\ne0,\\\mathbb Z,&p=0.\end{cases}',['meridian-longitude','abelianization-h-one','surgery-group'],['linking-matrix','primitive-slope'],[refs['rhom'],refs['rh1']],'dehn',select('dehn-homology-examples','hypotheses','homology-theorem','homology-proof','same-homology'),'p=0 给 ℤ；p=±1 给零群；p=5 给 ℤ/5。Poincaré 同调球与 S³ 都有 H₁=0，却不同胚。','linking-matrix','Lean 构造 ℤ 对 p 的整数倍子群取商与 ZMod |p| 的真实同构，包含零和负数；外部同调识别、填充和 Hurewicz 的拓扑桥接仍依文献。',['手术同调','H1 surgery','ZMod','fillingQuotientEquiv'],[['首选纬线条件','math',r'[\lambda]=0'],['整数商','math',r'p[\mu]+q[\lambda]=0\iff p[\mu]=0']])
node('linking-matrix','整数标架链接矩阵与边界同调','Integral linking matrix and boundary homology','theorem','Kirby 与四维入门','对 S³ 中的整数标架链环 L，矩阵的对角为标架、非对角为两两链接数；手术边界的 H₁ 是该整数矩阵的余核 ℤⁿ/Aℤⁿ。','每一次填充都贡献一条经线的线性关系；多条分支的纬线相互链接，产生非对角条目。',r'A_{ii}=f_i,\quad A_{ij}=\operatorname{lk}(K_i,K_j),\quad H_1(M_L)=\operatorname{coker}A',['meridian-longitude','surgery-homology'],['smith-normal-form','hopf-surgery-homology','surgery-trace'],[refs['rext'],refs['rhandles']],'surgery-matrix',select('framed-link-homology','framing-definition','linking-matrix-theorem','cokernel-proof'),'正 Hopf 的链接数为 +1，标架 (2,2) 给 [[2,1],[1,2]]；无链接环没有非对角项。','smith-normal-form','拓扑关系矩阵的推导以经线同调基和粘合定理为前提；精确 Smith 算法与固定余核 Lean 同构不能替代这个几何识别。',['linking matrix','framing','标架','链接矩阵','coker'],[['两分支输入','math',r'A=\begin{pmatrix}f_1&\ell\\\ell&f_2\end{pmatrix}'],['关系','math',r'f_1\mu_1+\ell\mu_2=0,\quad\ell\mu_1+f_2\mu_2=0']])
node('smith-normal-form','Smith 标准形与自由、挠部分','Smith normal form and cokernel','algorithm','Kirby 与四维入门','整数可逆 U、V 若满足 UAV=D=diag(d₁,…,dᵣ,0,…)，dᵢ>0 且逐项整除，则 coker A≅ℤⁿ⁻ʳ⊕⊕ℤ/dᵢ；不能仅由 det A 得到全部结构。','可逆整数行列变换分别更换目标基和关系基，既显示自由部分，也显示有限循环因子。',r'UAV=D,\qquad\operatorname{coker}A\cong\mathbb Z^{n-r}\oplus\bigoplus_i\mathbb Z/d_i',['abelianization-h-one','linking-matrix'],['hopf-surgery-homology','singular-surgery-homology'],[rsmith],'surgery-matrix',[
 step('为什么保留余核','V 在整数上可逆，所以 AV 的像与 A 的像相同；U 将目标群及该像同时同构过去，因而余核同构类型不变。'),
 step('读取对角商群','每个非零对角数 dᵢ 只约束自己的坐标模 dᵢ；零对角不增加关系，留下一个无限循环坐标。',r'\operatorname{coker}D=\bigoplus_i\mathbb Z/d_i\oplus\mathbb Z^{n-r}'),
 step('检验是否真正标准','将非零对角取正，并确认每项整除下一项；对角化本身并不足够。例如 diag(2,3) 的 Smith 形是 diag(1,6)，而不是原矩阵。'),
 step('检查计算凭据','实验保存整数矩阵 U、V 和变换步骤，直接核验 UAV=D；奇异例的零项必须保留在自由秩中。')], 'diag(2,4) 与 diag(1,8) 行列式同为8，但分别给 ℤ/2⊕ℤ/4 与 ℤ/8。','hopf-surgery-homology','给出标准形已求得时的完整商群解释。浏览器通用整数算法通过独立算例与变换证据校验；一般算法的正确性/终止性未整体形式化。',['Smith','SNF','史密斯','整数矩阵','挠群','自由部分'],[['有限与自由','math',r'\operatorname{diag}(4,0)\rightsquigarrow\mathbb Z/4\oplus\mathbb Z'],['同阶而不同构','math',r'\mathbb Z/2\oplus\mathbb Z/4\not\cong\mathbb Z/8']])
node('hopf-surgery-homology','Hopf 标架 (2,2) 的完整余核证明','Framed Hopf cokernel is Z/3','example','Kirby 与四维入门','对 A=[[2,1],[1,2]]，存在行列式为 1 的整数 U、V 使 UAV=diag(1,3)；其列像商群 ℤ²/im A 与 ℤ/3 同构。','本例既显示整数 Smith 变换，也构造完整加法商群同构，是三维手术第一同调的可核对代数案例。',r'\mathbb Z^2/\operatorname{im}\begin{pmatrix}2&1\\1&2\end{pmatrix}\cong\mathbb Z/3',['linking-matrix','smith-normal-form'],['singular-surgery-homology','handle-slide'],[refs['rhandles'],rsmith],'surgery-matrix',select('framed-link-homology','hopf-proof')+[
 step('构造模三不变量','把 (a,b) 送到 a+b mod3；A 的两列和均为3，所以该映射在列像上为零，诱导商上的映射。',r'(a,b)\longmapsto a+b\pmod3'),
 step('核的精确刻画','若 a+b=3k，可取整数解 u=a−k、v=2k−a，使 (2u+v,u+2v)=(a,b)。所以核恰为 A 的列像；该模三映射又是满射，故得到商同构。',r'u=a-k,\quad v=2k-a')], 'A(1,0)=(2,1) 与 A(0,1)=(1,2) 都映到0；(1,0) 的商类映到1并生成三个元素。','handle-slide','Lean 同时核验具体矩阵分解、U/V 的整数可逆性，以及这个列像商群到 ZMod3 的同构。几何边界同调等于该余核仍依前一条拓扑定理。',['Hopf','Z/3','hopfCokernelEquiv','三阶循环'],[['可核对因子','math',r'U=\begin{pmatrix}0&1\\-1&2\end{pmatrix},\ V=\begin{pmatrix}1&-2\\0&1\end{pmatrix}'],['标准形','math',r'UAV=\operatorname{diag}(1,3)']])
node('singular-surgery-homology','奇异 Hopf 矩阵仍留下无限循环群','Singular Hopf cokernel is Z','example','Kirby 与四维入门','A=[[1,1],[1,1]] 的像为对角子群 {(n,n)}；差坐标 (a,b)↦a−b 的核正是该像，故 ℤ²/im A≅ℤ。','零行列式不是计算失败；它告诉我们至少有一个自由方向，Smith 形把这个方向准确保留下来。',r'\operatorname{coker}\begin{pmatrix}1&1\\1&1\end{pmatrix}\cong\mathbb Z',['linking-matrix','smith-normal-form'],['hopf-surgery-homology'],[refs['rhandles'],rsmith],'surgery-matrix',[
 step('直接读像','矩阵将 (u,v) 送到 (u+v,u+v)，因此像包含于对角子群；任意 (n,n) 由 (n,0) 映得，故两者相等。'),
 step('找到商坐标','差坐标 a−b 在对角子群上消失；若 a−b=0，则 (a,b) 位于对角子群，因此它的核没有多余元素。',r'\ker[(a,b)\mapsto a-b]=\{(n,n):n\in\mathbb Z\}'),
 step('构造互逆','差坐标满射，n 由 (n,0) 给出；商映射与 n↦[(n,0)] 互逆，得到无限循环群。',r'\mathbb Z^2/\operatorname{im}A\cong\mathbb Z'),
 step('与标准形对照','第二行减第一行、第二列减第一列，得到 diag(1,0)。1 对应零因子，0 对应自由 ℤ。',r'\operatorname{SNF}(A)=\operatorname{diag}(1,0)')], '[(4,1)] 映到3，且等于 [(3,0)]，因为差 (1,1) 属于关系子群。','smith-normal-form','Lean 构造奇异固定矩阵的列像余核与 ℤ 的加法同构；它不把该同调群当成边界流形分类。',['奇异矩阵','free rank','singularHopfCokernelEquiv','自由秩'],[['关系方向','math',r'(1,1)'],['留下的坐标','math',r'[(a,b)]\longmapsto a-b']])
node('surgery-trace','二柄附加与交叉形式','Two-handle trace and intersection form','theorem','Kirby 与四维入门','从 B⁴ 沿 n 分支整数标架链环附加二柄得到 $W_L$，其边界为手术流形 $M_L$，$H_2(W_L)$=ℤⁿ，在自然核心曲面基下交叉形式矩阵为链接矩阵 A。','同一张带整数的链环图，同时描述一个三维边界与一个四维二柄体；这解释了 Kirby 图的双重角色。',r'\partial W_L=M_L,\qquad Q_{W_L}=A',['linking-matrix','dehn-filling'],['handle-slide'],[refs['rhandles'],refs['rlw']],'surgery-matrix',select('framed-link-homology','trace-intersection','intersection-proof','kirby-perspective'),'单个标架2的平凡结给一阶交叉形式 [2]；Hopf (2,2) 给 [[2,1],[1,2]]，其边界 H₁ 为 ℤ/3。','handle-slide','交叉形式的几何证明为明确标注的证明思路，采用 Calegari Lemma1.5。只适用从 B⁴ 加二柄的情形；一般 Kirby 图与四维流形几何未自动构造。',['二柄','2-handle','交叉形式','intersection form','surgery trace'],[['四维附加','math',r'B^4\cup_{S^1\times D^2}(D^2\times D^2)'],['边界替换','math',r'S^1\times D^2\rightsquigarrow D^2\times S^1']])
node('handle-slide','受限柄滑动的矩阵合同','Algebraic congruence for a handle slide','proposition','Kirby 与四维入门','对 A=[[a,b],[b,c]] 与 P=[[1,k],[0,1]]，整数矩阵恒等式 PᵀAP=[[a,ak+b],[ak+b,ak²+2bk+c]] 成立，且 P 的逆为把 k 改为 −k。','这个精确恒等式描述 e₂↦ke₁+e₂ 的基变换；几何柄滑动若合法，会产生相应代数效果。',r'P^TAP=\begin{pmatrix}a&ak+b\\ak+b&ak^2+2bk+c\end{pmatrix}',['linking-matrix','surgery-trace'],['hopf-surgery-homology'],[refs['rkirby']],'surgery-matrix',select('framed-link-homology','handle-slide')+[
 step('逐项用双线性展开','第一基向量保持 e₁，所以第一对角仍为 a；混合项 Q(e₁,ke₁+e₂)=ka+b；第二对角展开为 k²a+2kb+c。'),
 step('核对整数可逆性','先把 e₂ 加上 ke₁，再减去 ke₁ 即恢复原基。因此 P(k)P(−k)=I；该变换保持矩阵余核的同构类型。',r'P(k)P(-k)=I'),
 step('限定几何结论','矩阵合同不提供滑动带的位置、方向或链环嵌入信息。没有一个实际合法的几何操作作为前提，不能从这条恒等式推断任意两个 Kirby 图等价。')], '对 a=c=2、b=1、k=1 得 [[2,3],[3,6]]；它的 Smith 因子仍为1、3。','hopf-surgery-homology','Lean 证明任意整数 a,b,c,k 的矩阵合同恒等式和显式逆。实际几何 handle slide 的存在与合法性没有被这个代数定理证明。',['handle slide','柄滑动','P^TAP','slide_congruence'],[['基变换','math',r'e_2\mapsto ke_1+e_2'],['整数逆','math',r'P(k)^{-1}=P(-k)']])

# Typed pedagogical edges. Formal dependencies must continue to come from elaborated Lean data.
relations=[]
relationRemovals=[]
def edge(fr,to,ty,description,references=None):
 d={'from':fr,'to':to,'type':ty,'description':description}
 if references:d['references']=references
 relations.append(d)
edge('based-loops','van-kampen','prerequisite','粘合定理的输入是两部分及交集的基点基本群，先需要理解闭路及端点固定同伦。',[refs['rloops']])
edge('van-kampen','torus-boundary','used-in-proof','将正方形的二维内部沿交换子附加，得到环面基本群的表示。',[refs['rtorus']])
edge('torus-boundary','primitive-slope','applied-in','H₁(T²)=ℤ² 提供斜率的两个整数坐标；本原向量才代表单次简单闭曲线。',[refs['rslope']])
edge('knot-exterior','meridian-longitude','prerequisite','经线与纬线属于纽结外部的公共边界环面，进入外部的同调像决定首选零标架。',[refs['rext']])
edge('van-kampen','wirtinger-presentation','used-in-proof','用桥弧补空间的自由生成元和下穿通道的二维关系组织交叉共轭。',[refs['rwirt']])
edge('trefoil-group','wirtinger-presentation','example-of','三叶结是 Wirtinger 表示的具体算例：固定 σ₁³ 三个交叉读出三元表示，再作可逆消元。',[refs['rcwirt']])
edge('trefoil-abelianization','trefoil-group','computed-by','三叶交换化可由其群表示计算：对 xyx=yxy 取指数和得到关系向量 (1,−1)，再精确求整数商。',[refs['rh1']])
edge('abelianization-h-one','trefoil-abelianization','used-in-proof','第一维 Hurewicz 将几何 H₁ 问题转成已经明确的群表示交换化。',[refs['rh1']])
edge('meridian-longitude','primitive-slope','prerequisite','只有选定首选经纬基后，数字 p/q 才有确定含义；改纬线会改变参数。',[refs['rslope']])
edge('primitive-slope','dehn-filling','prerequisite','新实心环面的经线须映为本原简单曲线；非本原向量不能成为同胚矩阵的一列。',[refs['rper']])
edge('dehn-filling','surgery-group','implies','借助 van Kampen 和补基，新核心生成元可消去，只剩斜率的正规闭包关系。',[refs['rloops'],refs['rfill']])
edge('meridian-longitude','surgery-homology','used-in-proof','经线生成外部 H₁、首选纬线像为零，使填充关系简化成 p[μ]=0。',[refs['rhom']])
edge('surgery-homology','surgery-group','computed-by','手术后第一同调可由手术群计算：对正规商交换化，得到对斜率指数向量的整数商；不能在非交换群里提前删去 λ。',[refs['rh1'],refs['rhom']])
edge('linking-matrix','surgery-homology','generalizes','在整数手术范围内，链接矩阵把单结的一阶关系 [p] 推广到多分支，并增加链接数给出的非对角项；一般有理多分支手术仍需另行处理。',[refs['rhandles']])
edge('linking-matrix','smith-normal-form','computed-by','链接矩阵的余核由 Smith 标准形计算，需要读取完整整数标准因子、自由秩和挠部分。',[rsmith])
edge('hopf-surgery-homology','smith-normal-form','example-of','Hopf (2,2) 是 Smith 余核计算的具体算例：UAV=diag(1,3)，再给出到 ZMod3 的完整商群同构。',[rsmith])
edge('singular-surgery-homology','smith-normal-form','example-of','Hopf (1,1) 是奇异标准形的算例：零标准因子保留一个自由 ℤ，而非返回有限阶0。',[rsmith])
edge('linking-matrix','surgery-trace','applied-in','从 B⁴ 加二柄时，同一矩阵是自然核心曲面基下的交叉形式。',[refs['rhandles']])
edge('surgery-trace','handle-slide','applied-in','实际柄滑动引起二阶同调自然基变化，矩阵因此按 PᵀAP 变化。',[refs['rkirby']])
edge('hopf-surgery-homology','handle-slide','example-of','Hopf (2,2) 是柄滑动代数效果的算例：基变换得到 [[2,3],[3,6]]，其余核仍为 ℤ/3；这并未验证几何滑动带。',[refs['rkirby']])
edge('seifert-matrix-check','meridian-longitude','applied-in','Seifert 曲面截去领圈后的边界给出首选零链接纬线，不是任意管道平行线。',[ref(M,'§11.3.2，Proposition 11.3.4，p.356','Seifert 曲面与首选纬线')])
edge('trefoil-eight-states','trefoil-group','analogy','同一标准三叶图既支持态和，也支持弧生成元；两种计算保留的信息不同，不能互相代替证明。')
edge('jones-chirality-test','surgery-homology','analogy','两个不变量相同都不足以推出对象等价；Jones 和 H₁ 各自只有已说明的区分能力。')
relationRemovals=[{'from':fr,'type':ty,'to':to} for fr,ty,to in [
 ('knot-exterior','definition-of','meridian-longitude'),
 ('wirtinger-presentation','example-of','trefoil-group'),
 ('trefoil-group','computed-by','trefoil-abelianization'),
 ('surgery-group','computed-by','surgery-homology'),
 ('surgery-homology','generalizes','linking-matrix'),
 ('smith-normal-form','example-of','hopf-surgery-homology'),
 ('smith-normal-form','example-of','singular-surgery-homology'),
 ('handle-slide','example-of','hopf-surgery-homology')]]

# Mapping exact algebraic declarations to course proof steps; only attach those in the actual audit.
formalMap={
 'loops-and-gluing':{'torus-from-square':['torus_commutator_iff']},
 'abelianization-homology':{'abelianization-definition':['conjugation_abelianizes'],'trefoil-abelian-proof':['trefoil_additive_relation','trefoil_relation_kernel','trefoilAbelianEquiv']},
 'exterior-peripheral':{'integer-peripheral-proof':['peripheralHom','peripheral_kernel','peripheralQuotientEquiv','preferred_longitude_unique']},
 'wirtinger-trefoil':{'trefoil-elimination':['trefoil_wirtinger_iff','trefoil_third_relation'],'trefoil-abelianization':['wirtinger_abelianizes','trefoil_abelian_relation','trefoilAbelianEquiv'],'noncommuting-example':['trefoil_noncommuting_permutations']},
 'primitive-slopes':{'slope-definition':['Primitive','primitive_neg_iff','slope_neg_relation'],'completion':['bezout_completion'],'parameter-cases':['primitive_five_two','nonprimitive_two_four']},
 'dehn-filling-group':{'slope-orientation':['peripheral_slope_inverse'],'zero-versus-general':['filling_kills_iff']},
 'dehn-homology-examples':{'homology-proof':['filling_relation','filling_kills_iff','fillingQuotientEquiv','filling_class_zero_iff'],'homology-theorem':['zeroFillingEquiv','unit_filling_trivial','filling_relations_neg']},
 'framed-link-homology':{'hopf-proof':['hopf_smith_factorization','hopf_unimodular','hopfCokernelEquiv'],'handle-slide':['slide_congruence','slide_inverse']}}
nodeMap={'trefoil-group':'trefoil_wirtinger_iff','trefoil-abelianization':'trefoilAbelianEquiv','primitive-slope':'bezout_completion','surgery-homology':'fillingQuotientEquiv','hopf-surgery-homology':'hopfCokernelEquiv','singular-surgery-homology':'singularHopfCokernelEquiv','handle-slide':'slide_congruence'}
audit=json.loads((ROOT/'data/knowledge/lean-audit.json').read_text())
audited={d['name'] for d in audit['declarations']}
for lessonId,sectionMap in formalMap.items():
 lesson=lookup[lessonId]
 for section in lesson['sections']:
  names=['KnotLab.Surgery.'+n for n in sectionMap.get(section['id'],[])]
  section['lean']=[n for n in names if n in audited]
  if not section['lean']:section.pop('lean',None)
 lesson['lean']=list(dict.fromkeys(n for s in lesson['sections'] for n in s.get('lean',[])))
 if lesson['lean']:
  lesson['evidence']['kind']='mixed'
  lesson['basis']='已关联可核查的 Lean 代数证明：'+lesson['basis']
  lesson['evidence']['scope']=lesson['basis']
for n in nodes:
 name='KnotLab.Surgery.'+nodeMap[n['id']] if n['id']in nodeMap else None
 if name in audited:n['lean']=name
# Each code pointer names the claim it actually establishes; never assign by list position.
teaching['trefoil-group']['steps'].insert(1,step('单独核验第三关系','在 xyx=yxy 的假设下，取 z=xyx⁻¹，可用相邻逆元消去算得 zxz⁻¹=y。这证明第三关系冗余，与后面的非交换置换像是两件事。',r'(xyx^{-1})x(xyx^{-1})^{-1}=y'))
teaching['primitive-slope']['steps'].append(step('共同变号的整数核对','Int.gcd 忽略两个整数的共同符号，因此 (−p,−q) 本原当且仅当 (p,q) 本原。它只说明整数本原性，嵌入曲线的识别仍需正文几何论证。',r'\gcd(-p,-q)=\gcd(p,q)'))
teaching['surgery-homology']['steps'].insert(3,step('代数简化：首选纬线的像已为零','在任意加法交换群中，假设 longitude=0，整数倍分配给出 p•μ+q•longitude=p•μ；因此杀死该关系等价于 p•μ=0。此处把零像作为显式前提。',r'p[\mu]+q[\lambda]=p[\mu]\quad([\lambda]=0)'))
teaching['surgery-homology']['steps'].insert(4,step('精确循环商：零和负数也包括在内','对整数群除以 p 的所有整数倍构成的子群，Mathlib 给出到 ZMod |p| 的加法同构；当 p=0 时 ZMod0 就是 ℤ。这里的等价只涉及整数商，不识别三维流形。',r'\mathbb Z/(p\mathbb Z)\simeq_+\operatorname{ZMod}|p|'))
teaching['hopf-surgery-homology']['steps'].append(step('完整商同构','模三总指数映射满射，因为任一余数可由第一坐标给出。其核已经证明恰是完整两列关系的像，所以诱导 ℤ²/im A 到 ZMod3 的加法同构。',r'[(a,b)]\longmapsto a+b\pmod3'))
stepMap={
 'trefoil-group':{'完整消元证明：从三元到二元':'trefoil_wirtinger_iff','单独核验第三关系':'trefoil_third_relation','同调不够：一个真正非交换的像':'trefoil_noncommuting_permutations'},
 'trefoil-abelianization':{'完整计算核':'trefoil_relation_kernel','给出互逆映射':'trefoilAbelianEquiv'},
 'primitive-slope':{'为什么一条本原经线可以补成粘合矩阵':'bezout_completion','共同变号的整数核对':'primitive_neg_iff'},
 'surgery-homology':{'代数简化：首选纬线的像已为零':'filling_relation','精确循环商：零和负数也包括在内':'fillingQuotientEquiv'},
 'hopf-surgery-homology':{'完整算例：标架 (2,2) 的正 Hopf 链环':'hopf_smith_factorization','构造模三不变量':'hopfResidue','核的精确刻画':'hopf_kernel','完整商同构':'hopfCokernelEquiv'},
 'singular-surgery-homology':{'直接读像':'singularHopfRelations','找到商坐标':'singular_hopf_kernel','构造互逆':'singularHopfCokernelEquiv','与标准形对照':'singular_hopf_factorization'},
 'handle-slide':{'逐项用双线性展开':'slide_congruence','核对整数可逆性':'slide_inverse'}}
for id,mappings in stepMap.items():
 for st in teaching[id]['steps']:
  full='KnotLab.Surgery.'+mappings[st['title']] if st['title']in mappings else None
  if full in audited:st['basis']=full

sources=[]
licenseNote='仅链接作者/机构原文；课程、证明组织与图解为本项目原创，不随包再分发第三方 PDF、扫描页或原图。'
def lessonReferences(lesson):
 return lesson.get('references',[])+[r for section in lesson.get('sections',[]) for r in section.get('references',[])]+[r for st in lesson.get('workedExample',{}).get('steps',[]) for r in st.get('references',[])]
def teachingReferences(item):
 return item.get('references',[])+[r for st in item.get('steps',[]) for r in st.get('references',[])]
def source(id,authors,title,year,locators,supports,readNote):
 usedLessons=[l['id'] for l in lessons if any(r['sourceId']==id for r in lessonReferences(l))]
 usedNodes=[n['id'] for n in nodes if any(r['sourceId']==id for r in teachingReferences(teaching[n['id']]))]
 sources.append({'id':id,'authors':authors,'title':title,'year':year,'url':U[id],'readStatus':'read','locators':locators,'supports':supports,'lessonIds':usedLessons,'nodeIds':usedNodes,'licenseNote':licenseNote,'readNote':readNote})
source(H,['Allen Hatcher'],'Algebraic Topology — Chapters 1 and 2',2002,['§1.1，pp.25–28、34；§1.2，pp.43–46、50','§2.2，Mayer–Vietoris，pp.149–152','§2.A，Theorem 2A.1 及证明，pp.166–168'],['基点闭路、van Kampen 与胞腔附加','环面与实心环面群的桥接计算','第一同调、交换化及 Mayer–Vietoris'], '2026-12-03 核读 Cornell 作者站独立 Chapter1/2 PDF 的所列段落，尤其实际检查 Theorem2A.1 的满射与核证明；不是通读整书。章节 PDF 未给本次修订日期，按原书2002年记录。')
source(C,['Danny Calegari'],'3-Manifolds — Chapter 0: Constructions and Examples',2024,['§2.3–2.4，pp.16–20','§2.5，pp.21–22，Figures20–21 与 Example2.11'],['链接数、经纬坐标与 p/q 手术','平凡结手术和透镜空间命名','Wirtinger 三叶例及外围曲线'], '2026-12-03 核读作者当前下载的 Chapter0，首页版本2024-11-19。实际读取所列正文及三叶关系；课程把其 a,c,b 重标为本项目 x,y,z。未沿用不同版本的页码。')
source(F,['Danny Calegari'],'3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)',2023,['§1.1.1–1.1.3，pp.1–3','§1.1.4，Lemma1.5 及证明，pp.3–4','§1.1.5，p.4'],['纽结外部与边界同调','手术的循环同调及同调球边界例','整数标架、二柄、交叉形式与柄滑动'], '2026-12-03 实际核读 UChicago 作者链接下载的42页 PDF pp.1–4；PDF首页日期为2023-11-08。课程目录网页仍显示旧版本日期2020-02-25，故这里按下载文件实际日期记录，不声称核读 Floer 理论其余章节。')
source(M,['Bruno Martelli'],'An Introduction to Geometric Topology — Version 4',2025,['§10.1.1，pp.305–306','§11.2.3，pp.348–349','§11.3.1–11.3.3，pp.355–358','§11.3.5–11.3.6，pp.359–360'],['外部同调与首选纬线','Dehn 填充、零与无穷斜率','手术同调与 Lickorish–Wallace 证明路线'], '2026-12-03 核读 Pisa 作者 PDF，版权页标 Version4 of September2025；496个PDF页，印刷正文488页。实际读取本记录列出的段落，不把主页旧页数当作版本证据。课程只内化低维构造部分，不声称覆盖全书几何化。')
source(S,['SageMath Developers'],'SageMath Reference Manual — Integer matrices: smith_form', '10.10', ['Matrix_integer_dense.smith_form()：接口、UAV=D 与3×3示例'], ['整数 Smith 输出约定与独立标准形算例'], '2026-12-03 核读官方在线矩阵文档的 smith_form 方法及 range(9) 的3×3示例；本项目另给出奇异情形的自由部分证明，不照搬文档中对“finite”一词的泛化表述。')
sourceUpdates={R:{'locators':['§8.3，Exercises8.3.15–8.3.16，p.124','§8.4，Theorem8.4.4及证明，pp.125–126；Exercise8.4.25，p.129'],'supports':['本轮补读：Wirtinger 群表示及交换化'],'lessonIds':['abelianization-homology','wirtinger-trefoil'],'nodeIds':['wirtinger-presentation','trefoil-group','trefoil-abelianization'],'readNoteAppend':'Iteration03 实际补读作者2015稿§8.3–8.4指定段落；web PDF读取成功，单独下载一度返回503。仅新增核读范围，不重复计为另一作品。'}}

labs=[{'id':'peripheral','name':'纽结外部与经纬线','workspace':'surgery','node':'meridian-longitude','goal':'理解紧外部、管状邻域和首选经纬线的同调像。','steps':['先分别指出 K、N(K)、E(K) 与公共边界。','比较 μ 在邻域和外部中的不同角色。','用首选 λ 的零同调条件预测填充关系。'],'question':'为什么任意管道平行线不一定是首选纬线？'}, {'id':'wirtinger','name':'从弧到纽结群','workspace':'surgery','node':'trefoil-group','goal':'在已验证预设上将弧、交叉、生成元和关系双向定位。','steps':['选正三叶预设，逐条追踪 x、y、z。','点 C₂ 读 z=xyx⁻¹，再点 C₁ 代入。','检查第三关系冗余与交换化 ℤ。'],'question':'为什么 PD 六条短弧只对应三个 Wirtinger 生成元？'}, {'id':'dehn','name':'Dehn 斜率与同调','workspace':'surgery','node':'surgery-homology','goal':'同时核对本原曲线、粘合经线和整数同调关系。','steps':['依次输入(0,1)、(1,0)、(1,1)、(5,2)。','共同反转两数，观察无向斜率不变。','输入(2,4)，确认非本原输入被明确拒绝。'],'question':'为什么 q 影响曲线却不出现在单结 H₁ 的答案中？'}, {'id':'surgery-matrix','name':'整数标架与 Smith 标准形','workspace':'surgery','node':'linking-matrix','goal':'从几何预设和标架读出矩阵，计算自由部分与挠部分。','steps':['Hopf 标架(2,2)得到 diag(1,3)。','改成(1,1)，观察自由 ℤ。','比较无链接环(2,4)与(1,8)，说明同阶不意味着同构。'],'question':'为什么只计算 det(A) 不够？'}]

sourceMap=[]
for l in lessons:
 refsAll=lessonReferences(l)
 for sourceId in dict.fromkeys(r['sourceId'] for r in refsAll):
  rs=[r for r in refsAll if r['sourceId']==sourceId]
  supportedSections=[s for s in l['sections'] if any(r['sourceId']==sourceId for r in s.get('references',[]))]
  sourceMap.append({'type':'supported-by-source','sourceId':sourceId,'lessonId':l['id'],'nodeId':l['node'],'locators':list(dict.fromkeys(r['locator'] for r in rs)),'definitionSections':[s['id'] for s in supportedSections if s['kind']=='definition'],'theoremSections':[s['id'] for s in supportedSections if s['kind']=='theorem'],'proofSections':[s['id'] for s in supportedSections if s['kind']=='proof'],'experiment':l['experiment']['kind'],'exerciseQuestions':[e['question'] for e in l['exercises']],'formalDeclarations':list(dict.fromkeys(n for s in supportedSections for n in s.get('lean',[]))),'supportScope':'节 ID 只列直接引用该来源的小节；课级引文不自动分配给全部证明。实验与习题为本项目原创的学习连接，Lean 只覆盖所列声明的精确代数结论。'})
patchFile=P/'original-course-patches.json'
if patchFile.exists():
 originalPatches=json.loads(patchFile.read_text())['lessons']
 originalLessons={l['id']:l for c in json.loads((ROOT/'data/knowledge/curriculum.json').read_text()) for l in c['lessons']}
 labIds={'local-moves':'r2','state-sum':'states','jones-normalize':'states','alex-unit':'alexander'}
 for lessonId,patch in originalPatches.items():
  base=originalLessons[lessonId];sections=patch['sections']
  allRefs=[r for s in sections for r in s.get('references',[])]
  for sourceId in dict.fromkeys(r['sourceId'] for r in allRefs):
   rs=[r for r in allRefs if r['sourceId']==sourceId]
   supportedSections=[s for s in sections if any(r['sourceId']==sourceId for r in s.get('references',[]))]
   sourceMap.append({'type':'supported-by-source','sourceId':sourceId,'lessonId':lessonId,'nodeId':base['node'],'locators':list(dict.fromkeys(r['locator'] for r in rs)),'definitionSections':[s['id'] for s in supportedSections if s['kind']=='definition'],'theoremSections':[s['id'] for s in supportedSections if s['kind']=='theorem'],'proofSections':[s['id'] for s in supportedSections if s['kind']=='proof'],'experiment':labIds[lessonId],'exerciseQuestions':[e['question'] for e in base.get('exercises',[])],'formalDeclarations':list(dict.fromkeys(n for s in supportedSections for n in s.get('lean',[]))),'supportScope':'原四章本轮深化中直接引用该来源的节；既有习题和实验是学习连接，并非原文逐题引述。几何前提与 Lean 代数覆盖分别说明。'})
 for source in sources:
  source['lessonIds']=list(dict.fromkeys(source['lessonIds']+[row['lessonId'] for row in sourceMap if row['sourceId']==source['id']]))
# Backlinks are reconstructed from every rendered citation location, including proof steps.
# This works both against the clean Iteration02 input and an already merged Iteration03 tree.
finalLessons={l['id']:dict(l) for c in json.loads((ROOT/'data/knowledge/curriculum.json').read_text()) for l in c['lessons']}
finalLessons.update({l['id']:l for l in lessons})
for lessonId,patch in (originalPatches if patchFile.exists() else {}).items():
 finalLessons[lessonId]={**finalLessons[lessonId],**patch}
finalTeaching={**json.loads((ROOT/'data/knowledge/teaching.json').read_text()),**teaching}
allSourceIds={s['id'] for s in json.loads((ROOT/'data/knowledge/sources.json').read_text())}|{s['id'] for s in sources}
backlinks={id:{'lessonIds':[],'nodeIds':[]} for id in allSourceIds}
for lessonId,lesson in finalLessons.items():
 for id in dict.fromkeys(r['sourceId'] for r in lessonReferences(lesson)):
  backlinks[id]['lessonIds'].append(lessonId)
for nodeId,item in finalTeaching.items():
 for id in dict.fromkeys(r['sourceId'] for r in teachingReferences(item)):
  backlinks[id]['nodeIds'].append(nodeId)
newSourceIds={s['id'] for s in sources}
for source in sources:
 for key in ['lessonIds','nodeIds']:source[key]=backlinks[source['id']][key]
for id,links in backlinks.items():
 if id not in newSourceIds and (links['lessonIds'] or links['nodeIds']):
  sourceUpdates.setdefault(id,{})
  for key in ['lessonIds','nodeIds']:sourceUpdates[id][key]=links[key]
for filename,value in [('chapters.json',chapters),('nodes.json',nodes),('teaching.json',teaching),('relations.json',relations),('relation-removals.json',relationRemovals),('sources.json',sources),('source-updates.json',sourceUpdates),('labs.json',labs),('source-map.json',sourceMap),('formal-map.json',{'lessonSections':formalMap,'nodeDeclarations':nodeMap})]:
 (P/filename).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
print('authored',len(nodes),'nodes,',len(relations),'typed relations,',len(sources),'new works;',sum(bool(l['lean']) for l in lessons),'lessons attached to actual audit')
