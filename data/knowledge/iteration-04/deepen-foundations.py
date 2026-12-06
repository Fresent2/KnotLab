"""Add continuous foundational lectures while preserving original lesson IDs and examples."""
import json
from pathlib import Path
D=Path(__file__).resolve().parents[1]
def read(n):return json.loads((D/n).read_text())
def write(n,v):(D/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
c=read('curriculum.json');ls={l['id']:l for ch in c for l in ch['lessons']};sources=read('sources.json')
R='roberts-knotes-2015'; K='kauffman-state-models-1987'
def s(i,t,k,b,f=None,th=None,status=None,refs=None,lean=None):
 o=dict(id='iteration04-'+i,title=t,kind=k,body=b)
 if f:o['formula']=f
 if th:o['theoremId']=th
 if status:o['proofStatus']=status
 if refs:o['references']=refs
 if lean:o['lean']=lean
 return o
def ref(i,l,p):return dict(sourceId=i,locator=l,supports=p)
def e(q,h,a):return dict(question=q,hint=h,answer=a)
def st(t,b,f=None):
 o=dict(title=t,text=b)
 if f:o['formula']=f
 return o
def add(i,ss,goals,pre,example=None,exercise=None):
 l=ls[i];ids={x['id'] for x in ss};l['sections']=[x for x in l.get('sections',[]) if x['id'] not in ids]+ss
 l['objectives']=goals;l['prerequisites']=pre
 if example:l['workedExample']=example
 if exercise:
  questions={x['question'] for x in l.get('exercises',[])}
  l['exercises']=l.get('exercises',[])+[x for x in exercise if x['question'] not in questions]
 # Every citation is inherited from a previously read direct source unless a precise new locator is supplied.
 for x in ss:
  if not x.get('references'):x['references']=l['references'][:1]

add('follow-components',[
 s('components-geometric','先问是一条绳，还是几条绳','explanation','在空间中，一个纽结是圆周的一份嵌入；有μ个分支的链环是μ份不相交圆周的嵌入。投影可能把两个远处绳段画到同一位置，但上下穿说明它们在空间里仍分离。追踪时在交叉处沿原来的股直通，不能拐到另一条股；纸面围出的“洞”不是分支。无交叉独立圆没有任何交叉记录，却仍然必须计作一条分支。'),
 s('components-successor','组合定义：沿方向走的后继','definition','每个交叉有两个入射端口、两个出射端口，对径端口属于同一原股。对一个入射端口，先沿对径股到出射端，再沿盘外有向弧走到下一入射端，这给有限入射端集合上的后继映射。合法Diagram要求每个端口恰被一条盘外弧使用，且入出相容，因此后继有唯一前驱，是一个置换。它的循环给所有经过交叉的分支，再加上独立圆数。这里用入射端作状态可避免把同一条无向圈的两个行走方向重复计数。',r'\mu=\#\operatorname{cycles}(\mathrm{successor})+c_{\rm isolated}'),
 s('components-braid-theorem','闭辫分支计数命题','theorem','n股辫的每条股从一个顶端走到一个底端，构成端点置换π。把同列底端接回顶端后，闭包的分支与π的循环一一对应；π中的固定点也计一个循环。',r'c(\widehat\beta)=\#\operatorname{cycles}(\pi_\beta)',th='braid-permutation-count',status='complete'),
 s('components-braid-proof','证明：闭包让一次走路变成迭代置换','proof','从顶端i出发沿辫走到底端π(i)，闭合弧把它送到顶端π(i)；再沿辫走到π²(i)。直到最小正整数r使πʳ(i)=i时，整条闭包路线第一次回到最初的顶端。它经过的顶端恰是i所在的循环。不同循环不共享任何顶端或股，故给不同分支；每一条分支至少经过某个顶端，故没有遗漏。空辫的置换是恒等，每个顶端是一个循环，所以n股空辫是n个圆，而不是空图。',th='braid-permutation-count',status='complete'),
 s('components-signs','为何忽略正负号仍能数分支','explanation','σᵢ和σᵢ⁻¹都交换第i、i+1个端点，只是上下穿相反。因此端点置换只记交换位置，不记正负。这个遗忘足以数分支，却丢失了链接信息：σ₁²和空的两股辫都有恒等置换，前者的正Hopf两分支彼此链接，后者不链接。分支数是计算Jones等不变量之前的结构检查，不能替代它们。'),
 s('components-experiment','在同一图上实际追踪','example','先打开空白绘图画一个单圆，确认没有交叉而μ=1。再加载三叶案例，选一个方向箭头沿原股走，经过六次交叉出现位置后回到起点。最后在旧闭辫工作台选Hopf，数出两条路线。对照下一节端口表，记录“经过交叉次数”和“交叉数”不同：一次自交会被同一分支经过两次。')],
 ['用方向与对径端口追踪分支','完整证明闭辫置换循环计数','检查无交叉圆与无参与股的边界'],['knot-link-components','braid'],exercise=[e('证明题：在三股辫中加入一股完全不参与交叉的新股，分支数如何变化？','把端点置换扩展一个固定点，并检查闭合弧。','多一个固定点和一条独立闭合路线，所以恰增加1；不能在保存辫数据时删除它。')])

add('crossing-arrows',[
 s('arrows-local-data','同一个X形轮廓可以承载两种上下穿','explanation','平面上两段线相交只确定四个局部方向。要表示空间链环，还须指定其中哪一股从上面经过；绘图界面以连续短桥和下穿断口表示这一信息。空间高度没有由二维轮廓自动恢复，所以新发现的交叉必须由用户确认。方向是另一项数据：沿每个分支选一条走向，随后每个局部股都有一致箭头。'),
 s('arrows-sign-definition','固定平面方向后的符号定义','definition','使用数学平面的x向右、y向上定向。沿有向上穿股与下穿股分别取非零切向量u、v，横截性意味着det(u,v)≠0。本项目令ε=sign det(u,v)。正向缩放切向量只把行列式乘一个正数，不改符号；因此箭头速度和线段长度不是额外数学选择。屏幕y向下时必须先翻回数学y坐标，否则每个符号会被误读成相反。',r'\epsilon=\operatorname{sgn}(u_xv_y-u_yv_x)'),
 s('arrows-reversal','命题：反向与镜像怎样改变符号','theorem','反转恰一条局部股的方向使交叉符号取反；同时反转两条方向则不变。保持箭头而交换上下穿，或保持上下穿而反转平面定向，也使符号取反。该命题以横截交叉为前提。',r'\det(-u,v)=-\det(u,v),\quad\det(-u,-v)=\det(u,v),\quad\det(v,u)=-\det(u,v)',th='crossing-sign-reversal',status='complete'),
 s('arrows-reversal-proof','证明：把三个不同操作分别代入','proof','行列式对每一列线性，故第一列乘−1使结果乘−1，两列都乘−1使结果乘(−1)²=1。交换上下穿就是交换行列式的两列，由交替性得到负号。若反转投影平面坐标，例如T(x,y)=(x,−y)，则det(Tu,Tv)=det(T)det(u,v)=−det(u,v)。横截性保证原值和新值都非零，所以这些等式立即给符号结论。反转单结的整体方向会同时反转每个交叉处两股，故所有交叉符号都不变。',th='crossing-sign-reversal',status='complete'),
 s('arrows-numeric','用坐标消除视觉猜测','example','取上穿切向u=(2,1)，下穿v=(−1,2)，行列式为2·2−1·(−1)=5，故为正号。交换上下穿后取(v,u)，得到−5。若错误地直接用屏幕坐标，两个向量会成为(2,−1)、(−1,−2)，也给−5；这说明坐标翻转不能与真正的镜像混淆。若v=(4,2)，行列式为0，只能报告非横截退化，不能给“零号交叉”。'),
 s('arrows-pd','端口记录为何需要方向','explanation','四个端口的循环顺序描述局部平面嵌入，对径配对描述原股，上穿标记选择其中一股；入出方向才允许沿图追踪并定义writhe及Wirtinger入、出下穿弧。只保存一串未定向PD数字会遗失这些语义。下一节将把几何箭头转换成有向弧，计算面板始终引用同一确认版本。')],
 ['区分轮廓、上下穿和分支方向三种数据','通过行列式计算正负并检验反向规则','识别屏幕坐标反射和非横截退化'],['pd'],
 example=dict(title='完整手算：一个交叉的四种操作',input='数学平面上穿u=(2,1)、下穿v=(−1,2)。',steps=[st('原图','det(u,v)=4+1=5，交叉为正。',r'\epsilon=+1'),st('只反向上穿','把u改为(−2,−1)，得到−4−1=−5。',r'\epsilon_{\rm one\ reversal}=-1'),st('反向整个单结','两股同时反向，两个负号抵消。',r'\det(-u,-v)=5'),st('交换上下穿','箭头不动但两列换位，得到−5。',r'\epsilon_{\rm switched}=-1')],conclusion='两个操作即使恰好都改变符号，也不能据此说它们是同一空间变换。'))

ls['braid-ports']['body']=ls['braid-ports']['body'].replace('本版只接受闭辫与证书JSON','本轮自定义JSON会重建并验证组合图；其他软件的裸PD仍需转换')
add('braid-ports',[
 s('braid-definition','辫是带单调高度的路径系统','definition','n股辫由n条互不相交的空间路径组成，每条路径的高度坐标从顶到底严格单调，端点落在固定的n个顶端与n个底端。通常把相邻股交换记σᵢ，逆交换记σᵢ⁻¹，1≤i<n。闭包按同列连接底端与顶端。一般纽结图并不自带辫的高度函数，所以自由绘图的算法直接读取图，不先假装得到辫词。',r'\beta=\sigma_{i_1}^{\epsilon_1}\cdots\sigma_{i_m}^{\epsilon_m},\qquad1\le i_r<n'),
 s('braid-disks','切开交叉小圆盘','definition','在每个横截交叉周围取一个足够小且彼此不相交的圆盘。圆周与图相交四次，按数学平面逆时针排成端口0、1、2、3；对径两点属于同一原股。圆盘外每段有向绳，从某交叉的出射端通向下一交叉的入射端，给一条有向弧。选择圆盘大小只要不吞入其他交叉或顶点，就不改变这一组合关联。',r'\bar p=p+2\pmod4'),
 s('braid-pd-definition','项目PD从入射下穿端开始读取','definition','给每条盘外弧一个独立标签。对每个交叉，找到入射下穿端，将其作为起点逆时针读取四个端口所连的弧标签，形成四元组。本约定中起点和方向有明确含义；其他软件可能采用不同起点、顺序或弧编号。PD必须与有向弧表、上下穿和独立圆数量一起解释，不能只靠一个无说明的四元组猜符号。'),
 s('braid-relabel','重标号命题与证明','proof','设把弧标签作双射ρ，把每个交叉的端口循环重标号，并同时运输其对径、入出、上下穿和弧端点。原图每一步“盘内配对—盘外弧”在新图中有唯一对应；逆双射给反向对应。因此原股路线、每个平滑态的闭环以及交叉符号都一一对应。A/B选择也必须按同一局部几何运输，不能只移动数字而固定旧的上穿槽位。于是圈数、writhe及完整态和不变。',r'k(\rho_*s)=k(s),\qquad w(\rho_*D)=w(D)',th='pd-relabeling',status='complete'),
 s('braid-small-example','一交叉图怎样暴露独立圆信息','example','两股正辫[1]的闭包有一个交叉、一个分支，它是带一个卷曲的平凡结。若另加第三股而仍用词[1]，前两股的全部端口与弧可保持完全相同，但还多一个不经过交叉的圆。这两个输入的交叉PD可能相同，完整Diagram却不同；其bracket相差δ，归一化Jones也带额外圆因子。故保存时不能丢弃strands或isolatedCircles。'),
 s('braid-validator','进入计算前检查什么','explanation','每个交叉须有四个互异端口；对径端口为一入一出；每个出射端和每个入射端恰好被一条盘外弧使用；所有端口的循环顺序来自同一平面约定；独立圆数为非负整数。这些检查排除许多错码，但任意抽象旋转系统不自动保证平面可实现性。本轮自由绘图从已检验的实际横截平面折线提取数据，几何合法性与组合合法性是两道不同检查。')],
 ['从闭辫和自由图理解统一Diagram数据','完整读取PD及独立圆信息','证明合法运输重标号不改计算而识别裸换号错误'],['braid','pd'],
 example=dict(title='完整手算：相同交叉表，为什么结果仍可能不同',input='比较n=2,w=[1]与n=3,w=[1]。',steps=[st('计算端点置换','前者π=(12)只有一个循环；后者π=(12)(3)有两个。',r'\mu_2=1,\quad\mu_3=2'),st('核对交叉局部','两者都只有σ₁一个正交叉；其四端口和前两股盘外连接同型。'),st('加上独立圆','第三股从未进入交叉盘，它的闭包在完整Diagram中以独立圆记账。',r'k_3(s)=k_2(s)+1'),st('比较状态权','每个状态交叉权重相同，多出的独立圆令圈因子多乘δ。',r'\langle D_3\rangle=\delta\langle D_2\rangle')],conclusion='输入版本键必须包括独立圆与方向；只用交叉数或PD列表作为缓存键会混淆这两个合法输入。'))

add('invariant-test',[
 s('invariant-definition','先定义等价关系再定义不变量','definition','设X是要研究的对象集合，∼是指定等价关系。取一个可比较的集合Y，函数I:X→Y若满足K∼L必有I(K)=I(L)，就叫关于∼的不变量。以经典环境同痕为等价关系，与只允许某类RII改写为等价关系，是两个不同问题；对后者不变不自动推出对前者不变。',r'K\sim L\Longrightarrow I(K)=I(L)'),
 s('invariant-separation','不等值排除等价：完整逻辑证明','proof','假设I是不变量且I(K)≠I(L)。若K∼L，由不变量定义得到I(K)=I(L)，与假设矛盾，所以K不等价于L。这里用到了“不变量”这一一般结论；单独运行一次程序得到不同数值，不会自动证明该程序在全部允许变换下保持。相等值的情况不能反用这个证明，因为函数可以把多个等价类送到同一值。',r'I(K)\ne I(L)\Longrightarrow K\not\sim L',th='invariant-separation',status='complete',lean=['KnotLab.LessonExamples.differentValuesExclude']),
 s('invariant-counterexample','为何等值没有逆命题','example','把所有结都送到常数0，是一个完全合法但毫无判别能力的不变量。更有内容的例子是分支数：平凡结与三叶结都送到1，Jones却分别为1与t+t³−t⁴。这个例子直接证明“分支数相同则同痕”是错误命题。用多个不变量联合比较可以增强判别力，但有限一批计算仍不自动构成完整分类。'),
 s('invariant-certificates','值、合法变换和形式证书分别回答什么','explanation','值相同回答“这一项检验未区分”；一条由合法Reidemeister动作组成的明确路径回答“存在等价见证”；Lean检查器接受当前路径回答“该见证满足其形式化规则”。后两者都依赖实际输入和规则范围。编译过的通用代数引理可支撑算法解释，却不会凭空把当前任意手绘图的全部TypeScript运算变成已形式验证。'),
 s('invariant-worked','先用最便宜的不变量，再用更精细者','example','比较三叶和Hopf时分支数1与2已不同，不必先枚举全部平滑态。比较正三叶和镜像时分支数都1，Alexander都t⁻¹−1+t，所以继续比较Jones。对t¹的系数分别1与0即可证两式不同；无须寻找近似数值t来抽样。最后仍须调用Jones的经典不变性，把“系数不同”转成“不同痕”。')],
 ['准确写出不变量的定义和逆否判别','区分等值计算、同痕路径与实时形式证书','选择足够且便于核查的判别项'],['knot-link-components','jones'],
 example=dict(title='完整手算：从分支数到一个Jones系数',input='比较平凡结U、正三叶K、镜像三叶mK及Hopf H。',steps=[st('分支数表','U、K、mK都是1；H是2，故H与前三者都不能同痕。'),st('Alexander表','U为1；K和mK均为t⁻¹−1+t，可排除U与三叶，却未区分两个镜像。'),st('Jones的最少证据','V_K=t+t³−t⁴，V_mK=t⁻¹+t⁻³−t⁻⁴，只比较t¹系数。',r'[t]V_K=1\ne0=[t]V_{mK}'),st('调用不变性','若K与mK同痕则两个Jones多项式全部系数相同，矛盾。')],conclusion='每个不等价结论都写出所用不变量和一个明确差异；未区分的情况如实保留。'))

add('ab-smoothing',[
 s('smoothing-two-pairings','四端口为何恰有两种平面平滑','definition','在交叉盘边界按逆时针排列0、1、2、3。去掉原来的交叉后，要求用两条彼此不交的弧在盘内连接全部四端点，只有(01)(23)与(03)(12)两种配对。第三种完美配对(02)(13)仍会在盘内相交，不能叫平滑。平滑并非沿原股走；它确实改变盘内的连通方式。',r'P=(01)(23),\qquad Q=(03)(12)'),
 s('smoothing-a-b','A和B是几何标签，不是固定方向','definition','A、B命名由有定向投影平面和上下穿约定确定，不依赖给链环选的方向。项目标准正辫层A=Q、B=P，负辫层两种名称交换。交换上下穿后，相同几何配对会从A改叫B；整体把图旋转并运输端口时，名称仍须按原几何意义运输。每处A给权A，每处B给权A⁻¹。'),
 s('smoothing-expansion','在一个指定交叉展开为什么正确','proof','从完整状态集合中按该交叉取A还是B分成两部分。取A的每个状态删除这一位后，与平滑图D_A的完整状态一一对应；它比对应状态多一个A权重，剩余交叉选择和最终圈数相同。取B的部分同理，多一个A⁻¹权重。两部分不交且覆盖全部状态，所以求和得到局部展开式。它是从态和定义推导的恒等式，不需要猜测最后纽结类型。',r'\langle D\rangle=A\langle D_A\rangle+A^{-1}\langle D_B\rangle',th='state-expansion-order',status='complete'),
 s('smoothing-order','多交叉展开次序的严格理由','proof','若交叉集合为C，状态就是函数s:C→{A,B}。无论先按哪一处划分，再按哪一处划分，最后叶子都恰好包含每个函数一次。状态的交叉权重是交换Laurent环中的乘积，换展开顺序不会改乘积；平滑图只依赖全部局部配对，不依赖执行次序。所以逐交叉递归与一次枚举2ⁿ个状态给同一态和。',th='state-expansion-order',status='complete'),
 s('smoothing-two-contexts','同一局部按钮会合圈，也会分圈','explanation','“A比B多一个圈”不是普遍定理。圈数取决于盘外怎样连接四端。对正三叶其余两处为A，AAA有两圈，ABA有一圈；若改动其余状态，切换可能反向增加圈。应先画完整平滑图，再交替追踪局部配对与盘外弧；按钮旁的局部图只能说明连接方式，不能单独决定总圈数。'),
 s('smoothing-lab','从自己画的交叉做同一个实验','example','在绘图工作台确认三叶图，打开Jones面板，选C₂看A、B两种局部配对。固定其余选择为A，先在纸上预测AAA和ABA的圈数，再打开完整状态核对。拖动几何后必须重新以当前确认的交叉顺序解释状态字，旧的第三位不能偷偷指向新发现的交叉。')],
 ['识别仅有的两种盘内非交配对','从状态分拆完整证明skein展开和次序无关','通过实际完整平滑图确定圈数'],['pd','smoothing'])

add('whole-state',[
 s('state-definition','从局部按钮到完整函数','definition','固定n个有序交叉C₁,…,Cₙ。一个完整状态s给每个Cᵢ指定A或B，记为长度n的状态字。状态由选择本身定义，不由算出的圈数或Laurent贡献定义：AAB和ABA即使给相同值，也必须作为两个状态分别相加。n=0时仍有唯一空函数，所以无交叉圆也有一个状态。',r'\mathcal S(D)=\{A,B\}^{\{1,\dots,n\}}'),
 s('state-count-proof','状态数为2ⁿ的证明','proof','n=0时只有空状态，共1=2⁰个。若n个交叉有2ⁿ个状态，则增加一个指定交叉后，每个旧状态有恰好两个延伸：末位A或末位B；不同旧状态或不同末位都不会重合。因此状态数翻倍为2·2ⁿ=2ⁿ⁺¹，归纳完成。这个计数不假设交叉正负相同，也不假设原图只有一个分支。',r'|\mathcal S(D)|=2^n',th='smoothing-state-count',status='complete',lean=['KnotLab.FoxDerivative.smoothing_state_count']),
 s('state-loop-graph','数圈是一个二正则图问题','definition','把每个交叉端口视作顶点，盘外弧给一类边，当前平滑配对给另一类边。每个端口恰邻接一条各类边，故所得无向多重图每个顶点度为2，其每个连通分支是一条交替闭环。两端点之间有平行边也合法，代表最短的闭环。统计这些连通分支，再加无端口独立圆，就得到k(s)。不要直接把两 involution 的复合循环数当圈数：它可能分别记录同圈两个方向。',r'k(s)=b_0(\Gamma_s)+c_{\rm isolated}'),
 s('state-switch-proof','为何只改一处时圈数恰差1','proof','把待切换的交叉盘内部删去。其余已经平滑的图是平面上的不相交闭圈和两条连接四个边界端点的路径。把平面补一点成为球面，交叉盘外侧也是一个圆盘，因此这两条外部路径只能实现两种非交配对中的一种，不能实现交替端点的交叉配对。若盘内取与外部相同的配对，会形成两个圈；取另一种则把两条路径连成一个圈。其余闭圈完全不变，故两状态总圈数相差1。平面性是此论证的实质假设；不应原样推广到虚结或任意高属旋转系统。',r'|k(s_A)-k(s_B)|=1',th='smoothing-circle-change',status='complete'),
 s('state-independent-labels','状态字与圈号都不是拓扑名字','explanation','交叉重新排序时，应把状态函数按对应关系运输；圈号可任意重命名，但每条圈包含的弧集合随之一起变化。计算结果只用圈数，不用“第一圈”这个显示编号。选圈高亮是检查路线的工具，并非把某条平滑圈当成原结的一条分支。'),
 s('state-budget','指数增长怎样影响可操作的实验','explanation','12交叉共有4096个状态，逐态保存图与项已有实际成本。增加一个交叉会将状态数翻倍；这解释为什么工作台需要预算检查、后台Worker与取消机制。预算拒绝表示此算法未执行完成，不表示该纽结没有多项式。精确结果只应在所有状态确实计入且当前输入未改变时发布。')],
 ['把完整状态严格定义为函数并证明2ⁿ计数','按交替连通分支数圈且补上独立圆','证明平面单处切换圈数±1并理解复杂度'],['smoothing','pd'],
 example=dict(title='完整手算：三叶八态中的圈数校验',input='正三叶σ₁³，状态按C₁、C₂、C₃排列。',steps=[st('列尽全部状态','AAA；AAB、ABA、BAA；ABB、BAB、BBA；BBB，共1+3+3+1=8。',r'2^3=8'),st('追踪而非猜测','AAA贯通闭合得到两圈；仅一处B把两圈接通成一圈。',r'k(AAA)=2,\quad k(AAB)=k(ABA)=k(BAA)=1'),st('继续逐处切换','两处B时回接堆叠产生额外圈，得到两圈；三处B时得到三圈。',r'k(ABB)=k(BAB)=k(BBA)=2,\quad k(BBB)=3'),st('做局部一致性检查','立方体相邻状态只差一个字母，上述每对相邻圈数都差1；该检查发现错误但不能替代全部实际追踪。')],conclusion='此表连到下一节的δ圈权，再到完整8态求和。'))

add('loop-weight',[
 s('loop-ring','Laurent环允许负指数，但不允许任意除法','definition','本节系数环是Λ_A=ℤ[A,A⁻¹]，元素是有限和∑aₘAᵐ，aₘ为整数、m可为负。相加时合并相同指数；相乘时系数相乘、指数相加。A有逆A⁻¹，但A+A⁻¹这类一般多项式未必可逆。工作台用BigInt保存系数，不把负幂转换为浮点近似。',r'(2A^3-A^{-1})(A-A^{-1})=2A^4-2A^2-1+A^{-2}'),
 s('loop-normalization','给第一个圆定值，之后只数额外圆','definition','对非空链环约定单圆值⟨○⟩=1，并定义δ=−A²−A⁻²。若D旁添一个分离的无交叉圆，规则要求⟨D⊔○⟩=δ⟨D⟩。这里每一个“额外圆”都相对于已经存在的非空图；空图不是把k=0强行代入同一公式。',r'\langle\bigcirc\rangle=1,\qquad\delta=-A^2-A^{-2}'),
 s('loop-power-proof','k圈的圈权为什么是δ的k−1次方','proof','k=1时圈权为1=δ⁰。若k圈的值为δᵏ⁻¹，再添一圈按规则乘δ，成为δᵏ。因此对所有k≥1归纳得到δᵏ⁻¹。把一个完整状态的每处权相乘得Aᵃ(A⁻¹)ᵇ=Aᵃ⁻ᵇ，再乘已经证明的圈权，得Aᵃ⁻ᵇδᵏ⁻¹。原输入的独立圆在每个状态都存在，所以必须进入同一个k。',r'W(s)=A^{a(s)-b(s)}\delta^{k(s)-1}',th='extra-loop-normalization',status='complete'),
 s('loop-disjoint-proof','添独立圆为什么对整个态和乘δ','proof','D与D⊔○拥有完全相同的交叉集合，故状态逐项一一对应；对应状态的a、b相同，圈数从k变为k+1。于是每个新状态权都是旧权乘δ，有限求和可把公共因子δ提到外面。这个证明同时解释已有独立圆的存储字段怎样影响算法，不要求D的有交叉部分连通。',r'\langle D\sqcup\bigcirc\rangle=\delta\langle D\rangle',th='extra-loop-normalization',status='complete'),
 s('loop-two-normalizations','与每圈δ的文献记号如何换算','explanation','另一常见规则把空图定为1、每圈定为δ，那么k圈权是δᵏ。对非空图，这个未约化态和等于本项目态和乘δ。由于δ不是单位，不能在任意Laurent式上随意做除法；只能在已经知道来自该态和且确实有δ因子时解释换算。独立比较先读单圆取值，再读变量约定。'),
 s('loop-compute','完整展开δ²而不是把它写成两项','example','三圈状态用δ²=(−A²−A⁻²)²=A⁴+2+A⁻⁴，中间系数2来自两种交叉乘积。若该状态有a−b=−3，则贡献A−3δ²=A+2A⁻³+A⁻⁷。这个2不是浮点误差或重复状态，而是同一状态中圈因子的二项式系数。',r'A^{-3}\delta^2=A+2A^{-3}+A^{-7}')],
 ['掌握精确Laurent加乘及负指数','归纳证明额外圆权与态和的乘法规则','区分空图、单圆和不同bracket归一化'],['bracket','smoothing'],
 example=dict(title='完整手算：一圈、两圈、三圈',input='无交叉的1、2、3个独立圆，各自只有一个空状态。',steps=[st('一圈','k=1，a=b=0，权为δ⁰=1。',r'\langle U_1\rangle=1'),st('两圈','多一个额外圆，乘δ。',r'\langle U_2\rangle=-A^2-A^{-2}'),st('三圈','再乘δ，用分配律展开四个乘积。',r'\langle U_3\rangle=A^4+2+A^{-4}'),st('比较两种记法','若把每圈定为δ，前三个值会分别变成δ、δ²、δ³，不能拿它们与本项目逐项直接比较。')],conclusion='第一个圈给基准1，后续每个圈给δ；算法不会用δ⁻¹定义空图。'))

add('regular-isotopy',[
 s('regular-definition','正则同痕控制了哪些图变换','definition','这里的正则同痕由平面同痕、Reidemeister II与III生成，不允许RI。bracket从图式定义，目标先证明在这些操作下保持。平面同痕不改变端口旋转系统及状态圈；RII、RIII则需真正展开局部计算。一个多项式的偶然相等不能充当局部变换合法性的定义。'),
 s('regular-tl','把局部图放进一个可相乘的代数','definition','固定一个矩形窗口的上下边界点，用盘内非交配对作基。上下堆叠为乘法；每次形成内部闭圈就删除该圈并乘δ。贯通配对记I，i、i+1位置的回接记eᵢ。直接追踪堆叠得eᵢ²=δeᵢ，相邻回接得eᵢeᵢ₊₁eᵢ=eᵢ，远离的回接互不干扰因而交换。这些关系表达实际配对与内部圈，并非任意指定的数值规则。',r'e_i^2=\delta e_i,\quad e_ie_{i+1}e_i=e_i,\quad e_ie_j=e_je_i\ (|i-j|>1)'),
 s('regular-r2','RII的四项抵消','proof','令X=AI+A⁻¹e，逆交叉X⁻=A⁻¹I+Ae。分配律给XX⁻=I+A²e+A⁻²e+e²。以e²=δe合并，e的系数成为A²+A⁻²+δ=0，因此乘积是I。反向次序相同。若接上同一窗外配对，闭包评价对线性组合是线性的，故两幅完整图的bracket相等；外部必须确实相同。',r'(AI+A^{-1}e)(A^{-1}I+Ae)=I',th='r2-bracket',status='complete',lean=['KnotLab.TL.r2_laurent']),
 s('regular-r3-local','RIII局部恒等式的完整展开','proof','取相邻回接e、f，设X=aI+be、Y=aI+bf。用e²=δe、efe=e展开得XYX=a³I+(2a²b+ab²δ+b³)e+a²bf+ab²(ef+fe)。交换e、f得到YXY；两式之差为(a²b+ab²δ+b³)(e−f)。代a=A、b=A⁻¹后，该系数等于A+A⁻¹δ+A⁻³=0，所以局部三股展开相等。此处完整证明的是已给定配对关系下的代数等式；把所有几何RIII窗口归入这些配对及接回外部，是另外的几何步骤。',r'XYX-YXY=(a^2b+ab^2\delta+b^3)(e-f)=0',th='bracket-r3-invariance',status='conditional'),
 s('regular-r1-failure','RI为何不在正则同痕之内','example','正卷曲的一个平滑多出独立圆，另一个没有；得到Aδ+A⁻¹=−A³。负卷曲得到A+A⁻¹δ=−A⁻³。于是单圆和添一个正卷曲的圆bracket分别1与−A³，虽然它们是经典环境同痕的同一个结。这个明确反例说明必须引入writhe校正，而不能直接把bracket当经典纽结不变量。',r'\langle D_+\rangle=-A^3\langle D\rangle,\quad\langle D_-\rangle=-A^{-3}\langle D\rangle'),
 s('regular-proof-boundary','本课证明覆盖与下一课连接','explanation','本课RII局部计算已有审计Lean支撑；一般图RIII不变性在形式化注册表仍有几何桥接义务。读者现在可以逐项手验局部RIII代数，不必把一句“经典理论成立”当整个证明。下一章分别证明writhe在RII/RIII下保持、在RI下改变±1，再把两个变化组合。')],
 ['用实际配对解释Temperley–Lieb乘法关系','完整展开RII四态及局部RIII代数等式','准确指出RI反例和通用拓扑形式化边界'],['tl','r2-algebra','bracket'])

add('oriented-sign',[
 s('sign-oriented-geometric','有向交叉的两个输入向量','definition','固定数学平面方向，先找上穿股再找下穿股，沿各自箭头取得u、v。ε=sgn det(u,v)只取±1，且仅在横截时定义。端口标签、颜色和线条倾斜角度都不能代替“谁在上、朝哪里走”这两项输入。自由绘图中点击切换上下穿与点击反转分支方向是不同操作。',r'\epsilon(c)=\operatorname{sgn}\det(v_{\rm over},v_{\rm under})'),
 s('sign-transform-proof','三条行列式恒等式的逐步解释','proof','设u=(a,b)、v=(c,d)，det(u,v)=ad−bc。反向上穿得(−a)d−(−b)c=−(ad−bc)；两股反向得(−a)(−d)−(−b)(−c)=ad−bc；交换上下穿得cb−da=−(ad−bc)。横截性让这些非零整数或实数的符号确定。计算用折线的切向可以按正倍数缩放而不改结论。',r'\det(-u,v)=-\det(u,v),\quad\det(v,u)=-\det(u,v)',th='crossing-sign-reversal',status='complete'),
 s('sign-knot-reversal','为何反转单结整体方向不改writhe','proof','单结的一处自交两股都来自同一个定向分支。反转整个分支时，两条局部切向同时乘−1，上段证明符号不变。对每个交叉逐一成立，故符号和不变。多分支链环只反转一个分支时，混合交叉只有一股反向，其符号会改变；因此不能把单结的论证原样套到只反向某个链环分支的操作。',th='crossing-sign-reversal',status='complete'),
 s('sign-mirror','镜像的符号与状态如何同时改变','explanation','本项目镜像操作保持平面几何连接，交换所有上下穿。每处ε取反，所以w取反；同一几何平滑的A/B名称也交换。只改符号数组却不改上下穿数据，会让writhe和bracket来自两张不同的图，是无意义的归一化。数据版本键因此必须包含完整交叉结构、方向和上穿选择。'),
 s('sign-checks','用退化例检验自己的读图规则','example','若上穿u=(1,0)、下穿v=(0,1)，ε=+1；若v=(0,−1)，ε=−1；若v=(2,0)，行列式为0，须回到几何修改投影或控制点。不能为了让计算继续，擅自把最后一种归为正交叉。相邻线段的共同端点同样不是一处横截交叉。')],
 ['用坐标行列式稳定读出交叉符号','证明单结反向与镜像的不同效应','拒绝切触和不相容的符号数据'],['pd','crossing-sign-reversal'])

add('writhe-sum',[
 s('writhe-definition','writhe是图式上的整数','definition','给非空有向链环的正则图D，令w(D)=∑ε(c)，求和遍历全部真实交叉，包括自交与混合交叉。没有交叉时为空和0。w记录当前投影图的代数交叉数；它不是只由空间纽结同痕类决定的量，因为RI可以增减一个卷曲。',r'w(D)=\sum_{c\in C(D)}\epsilon(c)'),
 s('writhe-r1','RI改变一项，RII增添一对相反项','proof','在RI窗口外所有交叉保持不变，窗口内增加一个符号ε，因此w新=w旧+ε。RII形成一对横截交叉，两股在小圆盘内先相遇再分开；按照同一两股的上、下位置与箭头，两个局部交叉的行列式符号相反。也可逐一定向版本检查：反转某条股会同时翻转这两处符号，仍互相抵消。因此合法RII保持w。这里使用同一合法局部窗口，不能仅凭远处两交叉符号相反就认定可消去。',r'w(D_{\rm RI,\epsilon})=w(D)+\epsilon,\qquad w(D_{\rm RII})=w(D)',th='writhe-regular-isotopy',status='complete'),
 s('writhe-r3','RIII保持三个股对的交叉符号','proof','RIII把一股从另外两股的一处交叉旁滑过；三对股在前后各交叉一次。按股对匹配三个交叉，哪股在上及各股方向前后保持。变形中每个匹配交叉可在保持该对股横截的局部坐标里连续追踪，其行列式不能不经过零而改变符号。RIII的退化瞬间是三个交叉位置合一，不是某一对股切向相切。故三项逐项保持，盘外项也保持，w不变。',th='writhe-regular-isotopy',status='complete'),
 s('writhe-zeros','零值只表示正负贡献抵消','example','三叶标准图三个正交叉，w=3。镜像是三个负交叉，w=−3。八字闭辫[1,−2,1,−2]依次给+1、−1、+1、−1，所以w=0；它的Jones不是1，不能据w=0断言为平凡结。相反，添三个正卷曲的平凡结也有w=3，说明w=3同样不负责识别三叶。'),
 s('writhe-bookkeeping','把writhe放进计算账本','explanation','计算时先逐处列出符号表，再取整数和，最后使用同一输入版本的bracket乘(−A³)⁻ʷ。若用户切换一个交叉，原符号ε变−ε，w改变−2ε；若生成镜像，全部符号翻转，w变−w。使用旧bracket配新w，或反过来，都应由版本失效机制阻止。',r'w(D\text{ with one switch})=w(D)-2\epsilon')],
 ['逐交叉精确求符号和','证明w在RI、RII、RIII下的相应变化','解释writhe为何必须与当前bracket一起使用'],['writhe','crossing-sign-reversal'])

add('curl-correction',[
 s('curl-target','校正要同时跟踪两个变化','explanation','要消除RI对bracket的影响，不能只“除去一个卷曲”而不记录其符号。设D外部固定，D₊、D₋分别插入正、负卷曲。交叉展开改变bracket，方向符号改变writhe；校正函数必须把这两种变化相互抵消。因为A和−1是Laurent环的单位，(−A³)的任意整数次幂都有明确意义。'),
 s('curl-positive','正卷曲的两态逐项合并','proof','在正卷曲的局部图，A平滑留下原弧并多出一独立圆，B平滑只留下原弧。固定相同窗外，对两态分别乘Aδ和A⁻¹并相加。代δ=−A²−A⁻²，有Aδ+A⁻¹=−A³−A⁻¹+A⁻¹=−A³，所以⟨D₊⟩=−A³⟨D⟩。本地多出的圈是额外圈；原结外部保证完整链环非空。',r'A\delta+A^{-1}=-A^3',th='curl-normalization',status='complete'),
 s('curl-negative','负卷曲必须单独检查','proof','交换上下穿后两种配对的A/B角色交换，负卷曲的乘子为A+A⁻¹δ。展开为A−A−A⁻³=−A⁻³，所以⟨D₋⟩=−A⁻³⟨D⟩。另一方面w(D₊)=w(D)+1，w(D₋)=w(D)−1。这四条等式把所需几何数据完整列出。',r'A+A^{-1}\delta=-A^{-3}',th='curl-normalization',status='complete'),
 s('curl-cancel','正负RI校正的完整代数证明','proof','定义f_D=(−A³)⁻ʷᴰ⟨D⟩。正卷曲给f_D₊=(−A³)⁻ʷ⁻¹(−A³)⟨D⟩=(−A³)⁻ʷ⟨D⟩。负卷曲给f_D₋=(−A³)⁻ʷ⁺¹(−A⁻³)⟨D⟩；由于(−A³)(−A⁻³)=1，结果也为f_D。没有改变任何系数来“修正”答案，只是乘上由符号和确定的单位。此段完成的是RI补偿；全Jones不变性还需RII、RIII与Reidemeister桥接。',r'f_{D_+}=f_D=f_{D_-}',th='ri-normalization-compensation',status='complete'),
 s('curl-redundant','带多余卷曲的实际回归案例','example','在空白画布画一个带单个卷曲的闭合折线，确认上下穿使交叉为正，计算bracket应为−A³、w=1、Jones=1。切换唯一交叉后应得到−A⁻³、w=−1、Jones仍为1。Fox关系此时三个角色会使用同一弧生成元，局部行(1−t)+t−1=0；删成空矩阵得Alexander=1。这是重复生成元不能被错误覆盖的最小测试。')],
 ['分别手算正负卷曲的两态和','完整证明单位归一化的RI补偿','用同一带卷曲平凡图联查Jones与Fox边界'],['extra-loop-normalization','writhe'])
ls['curl-correction']['pitfall']='本轮自由绘图可画出带卷曲的图并重算；它不等于已经提供任意RI拖动的合法性检测或当前图Lean证书。旧闭辫RII证书功能继续保留。'

add('jones-variable',[
 s('variable-formal','换元是指数映射，不是数值拟合','definition','内部f_D在整数Laurent环ℤ[A,A⁻¹]中精确保存。显示Jones时令A=t⁻¹⁄⁴，故单项cAᵐ送到ct⁻ᵐ⁄⁴。指数保留为分子分母的精确有理数，系数c保持不变。即使最终单结只出现整数t指数，程序也不应提前把所有中间A指数除4并四舍五入。',r'cA^m\longmapsto ct^{-m/4}'),
 s('variable-mod-four','同一图的所有规范项具有相同模4指数','proof','状态s的一项指数为E=a−b+2(k−1)−4j−3w，因为δᵏ⁻¹的第j项指数为2(k−1)−4j。改变一处A为B使a−b减2；平面单处平滑切换使k改变±1，所以E改变量为−2±2，模4为0。任意两个状态可以逐位切换到达，而同一δ幂内部各项差4，所以全部规范项具有同一模4指数。此处使用的是实际平面图；任意抽象配对不自动具备圈数±1性质。',r'E(s,j)=a-b+2(k-1)-4j-3w',th='jones-knot-exponent-integrality',status='complete'),
 s('variable-oriented-state','用有向平滑求出这一余类','proof','取每处保持箭头连接的Seifert平滑态。依本项目约定，正交叉选A、负交叉选B，所以a−b=w。设最终有s个定向圈，原图有μ个分支、n个交叉。每次有向重接交换两条路线的后继：若两股原属于不同分支便合并，若属同一分支便分裂，所以分支数每次改变±1，最终s≡μ+n(mod2)。又w≡n(mod2)，故s−1−w≡μ−1(mod2)。代入上一段E=2(s−1−w)−4j，得到E≡2(μ−1)(mod4)。',r'E\equiv2(\mu-1)\pmod4',th='jones-knot-exponent-integrality',status='complete'),
 s('variable-exponents','单结整数幂与链环半整数幂的结论','theorem','对经典有向μ分支链环，Jones的t指数属于ℤ+(μ−1)/2；特别μ=1时均为整数，μ为偶数时均为半整数。这个结论由前两段完整证明：−E/4的余类为−(μ−1)/2，与+(μ−1)/2模整数相同。项相消只能删去已有指数，不会创造新的余类。',r'V_L(t)\in t^{(\mu-1)/2}\mathbb Z[t,t^{-1}]',th='jones-knot-exponent-integrality',status='complete'),
 s('variable-standard','逐项转换三叶与Hopf','example','正三叶规范A式为A⁻⁴+A⁻¹²−A⁻¹⁶，把−4、−12、−16分别乘−1/4得到t+t³−t⁴。正Hopf规范式为−A⁻²−A⁻¹⁰，得到−t¹⁄²−t⁵⁄²。两分支的半整数幂符合刚证明的余类，不是计算损坏。比较外部来源时要同时说明镜像选择、单圆值1以及A=t⁻¹⁄⁴，不能只比裸系数列表。')],
 ['精确执行A到t的Laurent指数替换','完整证明单结整数幂与链环指数余类','统一外部例值的镜像、变量和归一化约定'],['jones','smoothing-circle-change','writhe'])

add('mirror-jones',[
 s('mirror-definition','镜像交换全部上下穿','definition','固定投影轮廓及各分支方向，对每个交叉把上穿股与下穿股交换，得到镜像图mD。它可由反射空间模型实现。这个操作与仅反转分支方向不同：镜像逐处交换两个行列式输入，因而w(mD)=−w(D)；单结整体反向则不改每处符号。',r'w(mD)=-w(D)'),
 s('mirror-state-proof','构造完整状态之间的双射','proof','给D的每个状态s，把每处A/B名称互换得到镜像状态s*。交换上下穿恰好使同一几何配对的A/B名称互换，所以平滑后的实际曲线没有变化，k(s*)=k(s)；a(s*)−b(s*)=−(a(s)−b(s))。该操作做两次回到s，故是双射。又δ(A⁻¹)=δ(A)，于是对应状态权满足W_m(s*)(A)=W_D(s)(A⁻¹)，有限相加即得镜像bracket关系。',r'\langle mD\rangle(A)=\langle D\rangle(A^{-1})',th='mirror',status='complete'),
 s('mirror-normalized-proof','把writhe校正与换元一起运输','proof','镜像writhe为−w，故f_m(A)=(−A³)ʷ⟨D⟩(A⁻¹)。另一方面f_D(A⁻¹)=(−A⁻³)⁻ʷ⟨D⟩(A⁻¹)，两个前因子相同，因为−A⁻³是−A³的逆。因此f_m(A)=f_D(A⁻¹)。再令A=t⁻¹⁄⁴，A反演恰好对应t反演，得到V_m(t)=V_D(t⁻¹)。证明同时使用状态双射、δ反演不变和w变号三项，漏掉任一项都不足以推出Jones结论。',r'V_{mK}(t)=V_K(t^{-1})',th='mirror',status='complete'),
 s('mirror-chirality','三叶的手性判别与其确切依赖','proof','原三叶V=t+t³−t⁴，镜像V=t⁻¹+t⁻³−t⁻⁴。两式在t¹处的系数分别1和0，因此不等。若原结与镜像环境同痕，Jones经典不变性强迫两式相等，矛盾，故三叶有手性。这是利用不变量的逆否命题。此结论的代数比较可以独立机证，但一般拓扑不变性依赖的经典定理仍须在注册表区分其形式化范围。',th='jones-chirality-test',status='complete'),
 s('mirror-alexander','为什么此例的Alexander没有判别出来','example','三叶两镜像的对称规范Alexander都为t⁻¹−1+t。计算相同只表示这个不变量在此例未区分，不表示两个结同痕。八字的Jones为t²−t+1−t⁻¹+t⁻²，本身反演对称；单凭这个多项式也不能证明八字无手性，仍需明确的几何等价见证。文献中的有手性而Jones反演对称的例子进一步说明逆命题不能成立。'),
 s('mirror-drawing-experiment','自己修改图，再比较当前输入','explanation','先在自由画布完成三叶图并确认三个上下穿，保存原始JSON，计算两个多项式。点击镜像会翻转全部上穿选择并使旧计算失效，再运行同样算法。比对当前两份PD及关系字，确认它们来自两个实际图；保留相同几何位置并不表示同一组合结图。最后反转整个分支方向，预测并核对两个单结不变量保持。')],
 ['通过状态双射完整推导镜像公式','用明确系数差证明三叶手性','区分Jones未区分、Alexander未区分与几何等价'],['mirror','jones','crossing-sign-reversal'])

# Fix old scope sentences after activating the separate general-diagram path.
l=ls['alex-unit']
for section in l.get('sections',[]):
 section['body']=section['body'].replace('项目实时路径用未约化Burau','保留的闭辫工作台路径用未约化Burau；自由绘图使用实际Wirtinger关系的Fox矩阵。闭辫路径使用')
if l.get('workedExample'):
 l['workedExample']['conclusion']=l['workedExample']['conclusion'].replace('当前工作台实际计算仍采用Burau余子式','保留的闭辫工作台使用Burau余子式；自由绘图工作台使用Fox余子式')
for section in ls['fox-calculus']['sections']:
 if section['id']=='fox-cancellation':
  section['body']=section['body'].replace('若只在形式字模型里证明这一步，仍应显式构造与自由等价关系相容的下降，才能说导数定义在自由群上。','本轮Lean已为共同经线交换化后的导数构造与自由等价关系相容的Mathlib.FreeGroup商下降；这覆盖交换系数版本，尚不等于完整非交换群环Fox导数的形式化。')
# All exact lesson/node citation backlinks are regenerated from actual references.
write('curriculum.json',c)
teaching=read('teaching.json');nodes=read('nodes.json')
for source in sources:
 source['lessonIds']=[l['id'] for l in ls.values() if any(r['sourceId']==source['id'] for r in l.get('references',[])+[r for x in l.get('sections',[]) for r in x.get('references',[])]+[r for x in l.get('workedExample',{}).get('steps',[]) for r in x.get('references',[])])]
 source['nodeIds']=[n['id'] for n in nodes if any(r['sourceId']==source['id'] for r in teaching[n['id']].get('references',[])+[r for x in teaching[n['id']].get('steps',[]) for r in x.get('references',[])])]
write('sources.json',sources)
print('Added continuous foundation lectures to',sum(any(x['id'].startswith('iteration04-') for x in l.get('sections',[])) for l in ls.values()),'courses')
