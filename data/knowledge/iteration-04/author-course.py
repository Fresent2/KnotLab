"""Historical first-pass authoring script, not a final-data regeneration command. Runtime JSON is canonical; do not replay this alone on the release tree."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
DATA=ROOT/'data/knowledge'
def load(name): return json.loads((DATA/name).read_text())
def save(name,value): (DATA/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
chapters=load('curriculum.json'); nodes=load('nodes.json'); teaching=load('teaching.json'); relations=load('relations.json'); sources=load('sources.json')
old={l['id']:l for c in chapters for l in c['lessons']}
H='hatcher-algebraic-topology-2002'; R='roberts-knotes-2015'; K='kauffman-state-models-1987'; U='uzh-fox-calculus-2018'; G='ozsvath-stipsicz-szabo-grid-book'
def ref(s,l,p):return dict(sourceId=s,locator=l,supports=p)
rfree=ref(H,'§1.2，印刷 pp.40–42：Free Products of Groups；本轮补读','自由字、约化和自由群；本课堆栈论证为原创展开')
rvan=ref(H,'§1.2，Theorem 1.20，pp.43–46；Proposition 1.26，p.50','粘合和附加二维胞腔对基本群的作用')
rwirt=ref(R,'§8.4，Theorem 8.4.4 与证明，pp.125–126；Iteration03 已核读','Wirtinger 群的几何识别；局部符号转换遵循本项目约定')
rbracket=ref(K,'§2，Definition 2.1、Proposition 2.2，pp.396–397；Lemmas 2.3–2.4，p.398；Theorem 2.6，p.399','括号态和、局部抵消与卷曲归一化')
rfox=ref(U,'§4.1，Definitions 4.1、4.4、Example 4.5、Proposition 4.6，PDF pp.1–2','群环及自由微分的定义；前缀算法、消去和基本公式在本课独立推导')
rrow=ref(U,'§4.1，Definition 4.9，pp.3–4；Observation 4.17，pp.8–9','关系字的 Fox 矩阵；原文正负交叉图示与本项目符号不同，公式由本项目关系字重算')
rmod=ref(G,'§11.5，pp.199–201；§11.5.1，Theorem 11.5.5','无限循环覆盖的一阶同调、甲板作用、绝对与相对 Alexander 模的区分')
rcof=ref(G,'§2.4.1，pp.29–30，Theorem 2.4.16；§11.5.1，pp.201–202','Fox 子式与 Alexander 不变量的联系；本项目只使用单结的经线 Wirtinger 输入')
def sec(i,t,k,b,f=None,refs=None,theorem=None,status=None):
 d=dict(id=i,title=t,kind=k,body=b)
 if f:d['formula']=f
 if refs:d['references']=refs
 if theorem:d['theoremId']=theorem
 if status:d['proofStatus']=status
 return d
def step(t,b,f=None):
 d=dict(title=t,text=b)
 if f:d['formula']=f
 return d
def ex(q,h,a):return dict(question=q,hint=h,answer=a)
def lesson(i,t,node,body,objectives,prerequisites,sections,formula,example,exercises,pitfall,refs):
 scope='正文分别标出完整代数推导与尚需经典拓扑证明的步骤；Lean 覆盖以统一定理页的实际编译和类型为准。当前自由绘图计算未自动获得完整实时 Lean 证书。'
 return dict(id=i,title=t,node=node,target='topology',body=body,objectives=objectives,prerequisites=prerequisites,sections=sections,question=exercises[0]['question'],answer=exercises[0]['answer'],formula=formula,basis=scope,lean=[],action='打开本课实验',references=refs,evidence=dict(kind='literature',scope=scope),workedExample=example,exercises=exercises,pitfall=pitfall)
new=[]
new.append(lesson('free-groups','自由群：先保留走路的顺序','free-group',
 '为什么穿过两个洞的路线不能只记“各绕了几圈”？这一节把有向字、约化、乘法和泛性质串起来，为从结图读群以及 Fox 微分建立共同语言。先把字当作可操作的有限数据，再说明它为什么定义一个群。',
 ['区分自由字、约化字和群元素','用堆栈实际约化字并证明结果不依赖消去顺序','从任意生成元赋值得到唯一群同态，理解自由群为什么适合编码闭路'],['based-loops'],[
 sec('free-geometric','几何直觉：绕洞的先后不能随意交换','explanation','在两个圆的楔和中，记沿第一个圆正向走一周为 x，沿第二个为 y。先走 x 再走 y 的路线读作 xy。把一段路原样倒走会相消；把 x 与 y 调换顺序却要穿过不存在的二维面。这个图像只用于解释字的来源，下面先在代数上构造自由群；楔和基本群与它相同的拓扑识别依赖 van Kampen，不能反过来偷作代数定义。',refs=[rfree,rvan]),
 sec('free-word-definition','有向字与允许的局部消去','definition','设 S 是生成元集合；为每个 x∈S 增加一个不同的形式符号 x⁻¹。字是这些符号的有限序列，空字记 1。形式逆把序列倒序并翻转每个符号的正负。一次自由消去只允许删去相邻 xx⁻¹ 或 x⁻¹x；也允许其逆操作插入这样一对。没有相邻逆字母的字叫约化字。这里的符号 x⁻¹ 还不是在某个预先给定群中算出的数，而是字母表的一部分。',r'(a_1\cdots a_m)^{-1}=a_m^{-1}\cdots a_1^{-1}',[rfree]),
 sec('free-normal-form','命题：每个自由字恰有一个约化代表','theorem','对有限字反复删除相邻逆字母一定终止；任意消去顺序都给出同一个约化字。因此插入或删除相邻逆对所生成的等价关系，其每个等价类恰有一个约化字。',refs=[rfree],theorem='free-word-normal-form',status='complete'),
 sec('free-normal-form-proof','证明：用一个可执行的堆栈控制所有消去顺序','proof','从左到右读取字母，维护一个约化堆栈：新字母与栈顶互逆时弹出栈顶，否则压入。所得 R(w) 必然约化。\n\n关键是对任意已约化栈 q，依次读 a、a⁻¹ 后恢复 q。如果 q 的末字母不是 a⁻¹，第一步压入 a，第二步立即弹出；若 q=q′a⁻¹，第一步弹出，而 q′ 的末字母不能是 a，否则原 q 未约化，第二步遂把 a⁻¹ 压回。交换 a 与 a⁻¹ 得到另一种逆对的同样结论。因此在字的任何位置插入或删除逆对都不改变最终堆栈。\n\n任何消去过程每次缩短长度二，故有限步停止于某个约化字 v。上段说明 R(w)=R(v)；约化字被堆栈逐字压入，所以 R(v)=v。这证明每条路径终点都是 R(w)，从而存在且唯一。',r'R(paa^{-1}q)=R(pq)',[rfree],theorem='free-word-normal-form',status='complete'),
 sec('free-group-operation','群结构不是额外猜测','definition','把约化字作为元素，定义 u·v=R(uv)，单位为空字，逆元为倒序反号。因为 R 只做允许的消去，R(R(u)v)=R(uv)=R(uR(v))，所以三字乘法的两种括号都得到 R(uvw)。空字不改变拼接；ww⁻¹ 从中间向外逐对相消为空字。结合律、单位律和逆元律因此全部成立，所得群记 F(S)。',r'(u\cdot v)\cdot w=R(uvw)=u\cdot(v\cdot w)',[rfree]),
 sec('free-universal-property','定理：自由群的泛性质','theorem','给定任意群 G 与集合映射 f:S→G，存在唯一群同态 F(S)→G 在每个生成元 x 上取 f(x)。无需假设这些像交换，也无需预先给生成元添加任何关系。',refs=[rfree],theorem='free-group-universal-property',status='complete'),
 sec('free-universal-proof','证明：逐字求值并检查等价关系','proof','把字 x₁^ε₁⋯xₘ^εₘ 送到 f(x₁)^ε₁⋯f(xₘ)^εₘ，按原次序相乘。任意相邻逆对的像为单位，因此该值在自由等价类上不变。它尊重拼接，所以给出同态；在单个生成元上显然是 f。若另一同态有同样的生成元像，由群同态保持乘积与逆元，它在每个字上的值都只能是上述乘积，故唯一。这里检查了存在、良定义、同态和唯一性四件不同的事。',refs=[rfree],theorem='free-group-universal-property',status='complete'),
 sec('free-to-geometry','进入实验：群字没有被交换化','explanation','打开正三叶结的自由绘图案例，在 Alexander 面板先停在 Wirtinger 关系字。观察 o u o⁻¹ v⁻¹：两个 o 在字中相隔 u，不能凭“指数和为零”直接消去。只有把所有经线送到 t 的交换化之后，它们才在指数中抵消。下一课将用正规闭包把关系加入自由群；本课的约化算法仅解决自由群的字问题，不解决任意呈示群的字问题。',refs=[rwirt])],
 r'F(S)=\{约化字\},\quad u\cdot v=R(uv)',
 dict(title='完整手算：一次约化与一次不能做的交换',input='w=x y y⁻¹ x⁻¹ z x x⁻¹，另比较交换子 c=x y x⁻¹ y⁻¹。',steps=[step('逐字记录堆栈','空栈→x→xy→x→空栈→z→zx→z；每一次出栈都只取消紧邻的逆对。',r'R(xyy^{-1}x^{-1}zxx^{-1})=z'),step('换一种消去顺序','先消去末端 xx⁻¹，再消去 yy⁻¹，随后 xx⁻¹；最终仍为 z。唯一性证明说明这不是偶然。'),step('检查交换子','c 中没有相邻逆字母，故它本身是长度4的约化字，不是单位。',r'xyx^{-1}y^{-1}\ne1\quad\text{in }F(x,y)'),step('验证一个合法赋值','送 x 到 (12)、y 到 (23) 得到 S₃ 中不交换的像，进一步解释不能先交换字母。')],conclusion='自由消去是可证明正确的局部规则；指数和只在随后交换化时才足够。'),
 [ex('基础题：约化 x y⁻¹ y x⁻¹ z⁻¹ z。','先找相邻 y⁻¹y，不要交换任何字母。','依次消去 y⁻¹y、xx⁻¹、z⁻¹z，得到空字，代表单位。'),ex('证明题：为什么非空约化交换子不能表示单位？','用唯一约化代表，不要以画出来很复杂为理由。','单位的唯一约化代表是空字，而 xyx⁻¹y⁻¹ 已约化且非空；唯一性排除二者相等。'),ex('计算题：求 (x y⁻¹ z)⁻¹。','求逆会同时反转次序和每个符号。','z⁻¹ y x⁻¹；原字与该字拼接后从中间开始全部相消。')],
 '自由群不是自由交换群。一般群表示里的新关系能令非空约化字成为单位；本课唯一正规形只适用于尚未添加关系的自由群。',[rfree,rvan,rwirt]))
new.append(lesson('group-presentations','群表示与正规闭包：关系究竟杀死什么','group-presentation',
 '写出 ⟨x,y∣r=1⟩ 不是把符号列表贴在图旁。它规定自由群的一个具体商，并包含所有关系的共轭与乘积。本课把商的泛性质讲清楚，再用三叶群的消元说明“等价表示”为什么需要双向论证。',
 ['定义正规闭包并说明为何不能只商普通循环子群','把局部共轭等式变成关系字','以明确的互逆同态验证一次生成元消去'],['free-group'],[
 sec('presentation-question','几何直觉：改变接入路径会产生共轭','explanation','一个附加圆盘的边界在局部基点读为 r；从全局基点先走路径 w 到局部，再沿边界一周再返回，读成 wrw⁻¹。如果圆盘允许 r 缩掉，它也允许所有 wrw⁻¹ 缩掉。关系会随接入路径改变而共轭，这正是正规闭包的几何原因；同一个局部盘不可能只在某个唯一基点才有效。',refs=[rvan]),
 sec('presentation-definition','生成元、关系字与正规闭包','definition','在自由群 F(S) 中，R 是指定的关系字集合。正规闭包 N=⟪R⟫ 是包含 R 的最小正规子群，也就是所有有限乘积 w₁r₁^ε₁w₁⁻¹⋯wₖrₖ^εₖwₖ⁻¹，εᵢ=±1。空乘积给单位；拼接保乘积；倒序取逆仍是这种形式；再共轭只把每个 wᵢ 换成新的接入字。因此这个集合是正规子群，而且任何包含 R 的正规子群必须包含它。',r'\langle S\mid R\rangle=F(S)/\langle\!\langle R\rangle\!\rangle',[rfree,rvan]),
 sec('presentation-universal','命题：关系赋值的充要条件','theorem','给每个 x∈S 指派 G 中的 gₓ。该赋值延拓为 ⟨S∣R⟩→G 的群同态，当且仅当每个关系字代入后值为单位；若存在，则唯一。',refs=[rfree],theorem='presentation-universal-property',status='complete'),
 sec('presentation-universal-proof','证明：先自由延拓，再检查商的核','proof','自由群泛性质给唯一 φ:F(S)→G。若每个 r∈R 映到1，则 φ(wr^εw⁻¹)=φ(w)1φ(w)⁻¹=1，故整个 N 位于 ker φ。定义商上的映射 [u]↦φ(u)：若 [u]=[v]，则 uv⁻¹∈N，其像为1，所以值相同，映射良定义并尊重乘法。反过来，若商上的同态存在，每个 r 在商中已经是1，其像当然为1。唯一性来自商由生成元像生成。',refs=[rfree],theorem='presentation-universal-property',status='complete'),
 sec('presentation-word','把等式改写成关系字时不能交换','example','本项目正交叉写作 v=o u o⁻¹，所以关系字取 r=o u o⁻¹ v⁻¹。它等于1与原等式完全等价：右乘 v 得 r v=v，化简为 o u o⁻¹=v；反向则把右边移回。负交叉写 v=o⁻¹ u o，对应 r=o⁻¹ u o v⁻¹。三个标签可以重复；若 u=v，关系成为 o 与 u 交换的条件，不能直接误删。',r'r_+=ouo^{-1}v^{-1},\qquad r_-=o^{-1}uov^{-1}',[rwirt]),
 sec('presentation-elimination','完整推导：消去一个有定义关系的生成元','proof','设 P=⟨x,y,z∣z=xyx⁻¹，x=yzy⁻¹⟩。将 z 的定义代入第二式得 x=yxyx⁻¹y⁻¹；右乘 yx 得 xyx=yxy。于是 Q=⟨x,y∣xyx=yxy⟩。\n\n定义 P→Q，把 x,y 送到同名字母，把 z 送到 xyx⁻¹；两个 P 关系在 Q 中成立。定义 Q→P，把 x,y 送到同名字母；刚才的等式推导验证 Q 关系在 P 中成立。两个复合在 x,y 上恒等，而 P 中 z=xyx⁻¹，所以在 z 上也恒等。这证明两表示同构，且明确保留了经线标签。第三条三叶关系必须另证由前两条推出；旧课程给出相应 Lean 代数引理。',r'\langle x,y,z\mid z=xyx^{-1},\ x=yzy^{-1}\rangle\cong\langle x,y\mid xyx=yxy\rangle',[rwirt],theorem='trefoil-group',status='complete'),
 sec('presentation-abelianization','交换化为何把非线性关系变成整数向量','explanation','若目标群交换，φ(wrw⁻¹)=φ(r)，共轭字不再带额外信息。自由群 F(x₁,…,xₙ) 到交换群的每个同态只取决于每个字母的指数和，因此它的交换化是 ℤⁿ；关系 rᵢ 变成一个指数向量。商掉这些向量得到 G 的交换化，下一节用 Hurewicz 把它识别为结外部的第一同调。Fox 微分会保留更多的前缀信息，而不只保留总指数。',r'G^{\rm ab}=\mathbb Z^n/\langle\mathrm{exp}(r_1),\ldots,\mathrm{exp}(r_m)\rangle',[rfree]),
 sec('presentation-experiment','实验：同一张图的两个不同层次','explanation','在正三叶结的 Alexander 面板记录三个关系字；先按本课做群消元，再对原三元表示每行取总指数。两种过程中生成元编号可能改变，比较的是明确映射下的群及其交换化，不是屏幕字母是否相同。请保留原关系字，以便下一节逐字 Fox 微分。',refs=[rwirt])],
 r'G=F(S)/\langle\!\langle R\rangle\!\rangle',
 dict(title='完整手算：群呈示与交换化不能混用',input='P=⟨x,y∣xyx=yxy⟩。',steps=[step('写成单位关系','两侧移到同一边，保留逆序。',r'r=xyx(yxy)^{-1}=xyxy^{-1}x^{-1}y^{-1}'),step('计算指数向量','x 的总指数为 1+1−1=1，y 为 1−1−1=−1。',r'\mathrm{exp}(r)=(1,-1)'),step('交换化','在 ℤ² 中商掉(1,−1)，所以两个基向量同类。映射(a,b)↦a+b 的核正是该关系子群。',r'P^{\rm ab}\cong\mathbb Z'),step('说明原群还没有被化成整数','取 x↦(12)、y↦(23)，两者满足 xyx=yxy，但不交换。这个非交换像证明 P 本身不是 ℤ。')],conclusion='加关系、消去生成元和交换化是三种不同操作；每一步都须保留定义与适用条件。'),
 [ex('基础题：为什么 ⟨x,y∣x=1⟩ 中 yxy⁻¹ 也为1？','把 x=1 代入，或用正规闭包定义。','yxy⁻¹=y1y⁻¹=1。若只商掉普通子群⟨x⟩，一般不能得到合法群商。'),ex('证明题：仅把一个生成元从屏幕上删掉是否足以证明群不变？','需要说明它可由其他生成元唯一表达，以及新旧关系如何互推。','不够。应构造互逆的生成元赋值；上文给出 z=xyx⁻¹ 情形的完整双向证明。'),ex('综合题：o=u=v 时，r₊ 的 Fox 导数一定为零吗？','先在自由群中约化 r₊，下一课再逐字微分核对。','r₊=xx x⁻¹x⁻¹=1，因此所有 Fox 导数为零；逐项计算也必须把同一列的贡献相加到零。')],
 '有限群表示的输出不解决群同构问题。即使两个表示生成元个数不同，它们也可能表示同一个群；即使交换化相同，原群也可能不同。',[rfree,rvan,rwirt]))
new.append(lesson('diagram-wirtinger','从任意有效单结图读 Wirtinger 表示','wirtinger-presentation',
 '一条结弧为什么能给补空间中的群生成元？本课先准确追踪从下穿到下穿的最大弧，再在每个交叉写一个共轭关系。计算步骤适用于本轮输入范围内的一般单分支图；把组合呈示识别为真实结群的几何定理单独列出，避免混淆软件输出与拓扑证明。',
 ['沿真实方向追踪最大 Wirtinger 弧并正确处理上穿','从每处交叉读出 o、u、v 与符号','说明零交叉和重复标签的边界，理解群呈示的几何来源'],['group-presentation','pd','knot-exterior'],[
 sec('wirtinger-arc-definition','几何对象：彩色弧是经线环路的标签','definition','先把图在每个下穿点切开，得到从一次下穿出发到下一次下穿结束的最大有向弧，中间可以穿过多个上穿点。每条弧的生成元不是沿结本身走的路径，而是在结外部绕该弧一周的经线环路，借固定接入路径连到公共基点。图上颜色只表示这一组外部环路的标签。无交叉单圆没有下穿点，仍有一个经线生成元，群表示为 ⟨x∣ ⟩。',refs=[rwirt]),
 sec('wirtinger-tracing','组合算法：出射端、盘外弧、对径端','explanation','每个四端口交叉先找下穿股的出射端。沿唯一的有向盘外弧到达下一个交叉入射端；若到达上穿股，就从其对径出射端继续；若到达下穿股，当前最大弧结束。对所有下穿出射端重复这一过程，并记录每个经过的端口与盘外弧属于哪个生成元。合法单分支 n 交叉图有 n 个下穿事件，故 n>0 时有 n 条最大弧。追踪中重复进入同一已访问端口却没有遇到下穿，必须报告结构异常，不能任意截断。',r'p\mapsto\mathrm{arc}(p)\mapsto\mathrm{opposite}(\mathrm{arc}(p))',[rwirt]),
 sec('wirtinger-local','固定局部方向与关系字','definition','设 o 为上穿弧标签，u 为下穿入弧标签，v 为下穿出弧标签。交叉符号 ε 由数学平面中有向切向量 det(v_over,v_under) 的符号给出；屏幕 y 朝下必须先翻回数学坐标。本项目程序生成元是几何正经线的逆；在图上方基点和路径从左到右约定下，v=o^ε u o⁻ε，故关系字 r=o^ε u o⁻ε v⁻¹。别的教材可能交换共轭方向；应核对局部图与变量取逆，而不能把教材中的“正交叉”文字直接套到端口编号。',r'r_c=o_c^{\varepsilon_c}u_c o_c^{-\varepsilon_c}v_c^{-1}=1',[rwirt]),
 sec('wirtinger-theorem','Wirtinger 定理与冗余关系的精确范围','theorem','对 S³ 中驯单结的正则平面图，取上述每条最大弧的经线生成元和每个交叉的共轭关系，所得呈示群同构于 π₁(S³∖K)。当交叉数 n>0 时，可以删除任意一条交叉关系而不改变群。这里要求真实平面图、交叉上下穿和方向一致；任意四价抽象图或任意 n×n 矩阵不满足这些几何前提。',refs=[rwirt],theorem='wirtinger-presentation',status='outline'),
 sec('wirtinger-proof-route','几何证明提纲：上下半空间和一个外侧圆盘','proof','把每条下穿弧短暂推到投影面下方，其余最大弧留在上方。上方补空间可收缩到带 n 个生成元的图；在每个下穿处补回通道时，van Kampen 加入一个共轭关系。最后剩余的外侧三维块不再增加基本群关系，这给出群呈示。\n\n冗余性来自把所有交叉小圆盘围在一个大圆盘中，用互不相交的接入弧把各小边界连到外侧。切开得到的带孔平面给出“若干共轭关系字的乘积等于外边界字”的恒等式；外边界在上方可缩，所以任一关系由其余关系推出。完整证明还须组织开覆盖、形变收缩和基点路径，本节明确标为证明提纲。后面的 Fox 余子式推导会把这一几何结论作为具名依赖，不把程序追踪算作该定理的证明。',refs=[rwirt,rvan],theorem='wirtinger-presentation',status='outline'),
 sec('wirtinger-trefoil-labelled','实际三叶标签与三条关系','example','旧预设 σ₁³ 通过端口追踪并按 x、y、z 排列得到 C₁:x=yzy⁻¹，C₂:z=xyx⁻¹，C₃:y=zxz⁻¹。在第一处，上穿是 y、下穿入为 z、下穿出为 x；第二、三处也应逐项核对。自由绘图工作台会从当前图重新编号，它可能显示 x₁、x₂、x₃ 的循环重标。后面的矩阵必须依当前列序填写，不能为了像教材矩阵而悄悄更换弧身份。',r'r_1=yzy^{-1}x^{-1},\quad r_2=xyx^{-1}z^{-1},\quad r_3=zxz^{-1}y^{-1}',[rwirt]),
 sec('wirtinger-abelian-circle','完整证明：单分支把所有经线交换化为同一生成元','proof','每个关系在交换化中成为 [u]=[v]，因为 [o] 与 −[o] 抵消。沿唯一结分支依次经过全部下穿事件，这些等式把所有最大弧的类连成一个循环，于是交换化由一个类 m 生成。还要排除有限阶关系：把每个经线送到整数1，每个关系的指数总和 ε+1−ε−1=0，所以得到到 ℤ 的同态。反向把1送到 m，两复合均为恒等，故交换化为 ℤ。n=0 时本来就是单生成元自由群，结论相同。',r'\langle x_1,\ldots,x_n\mid r_c\rangle^{\rm ab}\cong\mathbb Z', [rwirt],theorem='wirtinger-abelianization',status='complete'),
 sec('wirtinger-boundaries','重复标签和无交叉是正常情况','explanation','一个 RI 卷曲可能让 o、u、v 是同一个标签，此时关系字约化为空字；不能因为三个角色不同就新造三个生成元。无交叉圆要保留一个生成元和零关系。多分支时，交换化通常是每分支一份 ℤ；本轮新 Fox–Alexander 路径限制单分支，不能继续把所有关系当作单结的方阵余子式定理使用。',refs=[rwirt])],
 r'\pi_1(S^3\setminus K)=\langle x_1,\ldots,x_n\mid o_c^{\varepsilon_c}u_co_c^{-\varepsilon_c}v_c^{-1}\rangle',
 dict(title='完整手算：从三叶的弧追踪到 Fox 输入',presetId='trefoil',input='使用项目固定正三叶 σ₁³ 的真实端口图；生成元顺序 x、y、z。',steps=[step('在下穿处切弧','由 C₁ 下穿出弧 x 开始，沿方向经过上穿但不中断，到下一次下穿结束。对三个起点均操作，得到 x、z、y 三条弧，再按 x、y、z 排列输出。'),step('逐交叉填三个角色','C₁:(o,u,v)=(y,z,x)，C₂:(x,y,z)，C₃:(z,x,y)，三处 ε=+1。'),step('写关系字','末尾乘下穿出弧的逆元，得到三条可逐字求导的输入。',r'(yzy^{-1}x^{-1},\ xyx^{-1}z^{-1},\ zxz^{-1}y^{-1})'),step('检查交换化','三行依次给 z−x=0、y−z=0、x−y=0，只有两个独立关系。',r'\mathbb Z^3/\langle(-1,0,1),(0,1,-1),(1,-1,0)\rangle\cong\mathbb Z')],conclusion='从真实弧到生成元，再到关系字和列标签，整个追踪链必须保持一致。'),
 [ex('基础题：为什么沿上穿点不结束一个 Wirtinger 弧？','弧被切开的地方是下穿断口；沿上方股并没有跨过被移走的短下穿段。','按定义，最大弧由相邻下穿事件界定。上穿点只在共轭关系中提供 o，不能额外切断生成元。'),ex('计算题：C₁=(o,u,v)=(y,z,x) 的 ε 改为−1，关系字是什么？','只改变共轭方向，仍把 v⁻¹ 放末尾。','y⁻¹ z y x⁻¹；它的交换化总指数仍为0，Fox 各列却会改变。'),ex('证明题：所有弧在交换化中相同，为什么还要构造到 ℤ 的映射？','只有一个生成元的群也可能是有限循环群。','该映射把生成元送到1，从而排除任何非零整数倍等于0的额外关系。')],
 '着色的结弧并非基本群中的闭路本身。输出一个群呈示不会自动判断两个结群同构，也不会自动恢复首选纬线的群字。',[rwirt,rvan]))
new.append(lesson('fox-calculus','Fox 微分：从自由字读出一整行多项式','fox-derivative',
 '普通求导把 x 当作交换变量，Fox 微分却保留走到每个字母之前的路径。本节从群环开始，独立推导乘积、逆元、相邻消去、基本公式与前缀指数算法，再把正负交叉变成能核对每一项来源的矩阵行。',
 ['在群环中正确使用 Fox 乘积规则，区分群元素与任意群环元素','证明自由消去不改变微分，并推导 Fox 基本公式','逐字计算正负 Wirtinger 行，包括同一生成元重复出现的情形'],['free-group','group-presentation','wirtinger-presentation'],[
 sec('fox-geometric','几何直觉：沿提升的路径记录每条边','explanation','在无限循环覆盖中，走过程序生成元 x=μ⁻¹ 会从第 k 层到第 k+1 层；几何正经线 μ 从第 k 层到第 k−1 层。记平移一层为 t。若当前字母是 xⱼ，它贡献本层的正向 xⱼ 边；若是 xⱼ⁻¹，则贡献下一层那条正向边的负号。Fox 导数记录“哪些 xⱼ 边被走过，以及它们位于哪一层”，所以会产生 Laurent 多项式而不是只产生整数次数。先按代数规则证明这一算法，再在覆盖课程解释它的拓扑来源。',refs=[rfox,rmod]),
 sec('fox-group-ring','群环不是把非交换字母提前交换','definition','群环 ℤ[F] 的元素是有限形式和 ∑n_g g，系数为整数、基向量由自由群元素 g 标记。加法合并同一 g，乘法按群乘法分配，故 xy 和 yx 在一般情形是两个不同基向量。增广 ε:ℤ[F]→ℤ 将每个群元素送到1。群同态 xᵢ↦t 诱导环同态 ab:ℤ[F]→Λ=ℤ[t,t⁻¹]，这一步才使所有经线字母交换。',r'\mathbb Z[F]=\left\{\sum_g n_g g:\#\{g:n_g\ne0\}<\infty\right\}',[rfox]),
 sec('fox-rules','定义：左 Fox 导数','definition','对生成元 xⱼ，Dⱼ:ℤ[F]→ℤ[F] 是 ℤ 线性映射。在群元素 u,v∈F 上规定 Dⱼ(1)=0，Dⱼ(xᵢ)=δᵢⱼ，Dⱼ(uv)=Dⱼ(u)+uDⱼ(v)。这不是普通 Leibniz 公式：第一项没有右乘 v。对任意群环元素 a,b，线性延拓后的正确公式是 Dⱼ(ab)=Dⱼ(a)ε(b)+aDⱼ(b)。误把 ε(b) 省略会在 b 不是单个群元素时出错。',r'D_j(uv)=D_j(u)+uD_j(v),\qquad D_j(ab)=D_j(a)\epsilon(b)+aD_j(b)',[rfox],theorem='fox-product-rule',status='complete'),
 sec('fox-inverse','逆元公式与存在性','proof','由 1=uu⁻¹ 及乘积规则，0=Dⱼ(u)+uDⱼ(u⁻¹)，左乘 u⁻¹ 得 Dⱼ(u⁻¹)=−u⁻¹Dⱼ(u)。特别地 Dⱼ(xᵢ⁻¹)=−xᵢ⁻¹δᵢⱼ。对任意有向字 a₁⋯aₘ 定义 Dⱼ 为各前缀 a₁⋯a_{k−1} 乘 Dⱼ(a_k) 的和。把拼接字的和分成 u 部分和 v 部分，第二部分统一左乘 u，立刻得到乘积规则。因而规则给出一个明确构造，而非只列出希望满足的性质。',r'D_j(u^{-1})=-u^{-1}D_j(u),\qquad D_j(a_1\cdots a_m)=\sum_{k=1}^m a_1\cdots a_{k-1}D_j(a_k)',[rfox],theorem='fox-inverse-rule',status='complete'),
 sec('fox-cancellation','完整证明：微分下降到自由群','proof','考察插入相邻 xᵢxᵢ⁻¹。它们在插入处前缀为 p，微分的两份贡献是 pδᵢⱼ 与 pxᵢ(−xᵢ⁻¹δᵢⱼ)，和为0；插入之后的前缀多了 xᵢxᵢ⁻¹，在自由群中仍为1，所以后续贡献不变。对逆序 xᵢ⁻¹xᵢ，两贡献为 −pxᵢ⁻¹δᵢⱼ 与 pxᵢ⁻¹δᵢⱼ，也为0。任意自由等价由这类插入消去生成，因此前缀定义在等价字上取同一群环值，确实定义自由群上的导数。唯一性由逐字展开强制决定每项。\n\n若某个 Lean 模块只构造了形式字上的交换化导数，并证明了相邻消去兼容，它还需要显式构造商映射才能声称形式化对象就是 Mathlib 的 FreeGroup。本课纸面证明与代码中实际对象分别标记。',r'D_j(px_ix_i^{-1}q)=D_j(pq)=D_j(px_i^{-1}x_iq)',[rfox],theorem='fox-free-cancellation',status='complete'),
 sec('fox-fundamental','命题：Fox 基本公式','theorem','对有限生成自由群 F(x₁,…,xₙ) 的每个元素 w，在群环中有 w−1=∑ⱼDⱼ(w)(xⱼ−1)。乘法次序必须如此：xⱼ−1 在导数的右边。',r'w-1=\sum_{j=1}^n D_j(w)(x_j-1)',[rfox],theorem='fox-fundamental-identity',status='complete'),
 sec('fox-fundamental-proof','证明：每一步都是相邻前缀的差','proof','对正字母 xᵢ，右边只剩 1·(xᵢ−1)，等于左边。对负字母 xᵢ⁻¹，唯一项为 −xᵢ⁻¹(xᵢ−1)=xᵢ⁻¹−1。对一般字 w=a₁⋯aₘ，写 p₀=1、p_k=a₁⋯a_k。用每个字母刚证明的等式与前缀公式，右边变成 ∑_k p_{k−1}(a_k−1)=∑_k(p_k−p_{k−1})。中间所有项相消，余下 p_m−p₀=w−1。由于上节已证明自由消去兼容，该结论不依赖所选字代表。',r'\sum_{k=1}^m(p_k-p_{k-1})=p_m-p_0=w-1',[rfox],theorem='fox-fundamental-identity',status='complete'),
 sec('fox-prefix','直接可执行的交换化前缀公式','definition','令 h_k 是前 k 个字母的总指数，h₀=0。正字母 xᵢ 在位置 k 的贡献是 t^{h_{k−1}}δᵢⱼ；负字母 xᵢ⁻¹ 的贡献是 −t^{h_{k−1}−1}δᵢⱼ=−t^{h_k}δᵢⱼ。每次读完字母后把 h 更新 ±1。只需整数指数和精确整数系数；不需要数值求导，也不需要令 t 取若干浮点值。若同一生成元出现多次，它们全部累加到同一列。',r'\operatorname{ab}D_j(w)=\sum_{a_k=x_j}t^{h_{k-1}}-\sum_{a_k=x_j^{-1}}t^{h_k}',[rfox]),
 sec('fox-positive-row','正交叉的四个前缀贡献','proof','对 r₊=o u o⁻¹ v⁻¹，四个字母前的指数依次为0、1、2、1。正 o 贡献 e_o；正 u 贡献 te_u；负 o 因读完后指数为1，贡献 −te_o；末尾负 v 因读完后指数为0，贡献 −e_v。合并得 (1−t)e_o+te_u−e_v。若 o=u 或 u=v，仍要先把四项放进其真实列再相加；公式无需三个角色互不相同。',r'\operatorname{ab}D(r_+)=(1-t)e_o+t e_u-e_v',[rrow],theorem='fox-wirtinger-row',status='complete'),
 sec('fox-negative-row','负交叉及行和零','proof','对 r₋=o⁻¹ u o v⁻¹，四项依次为 −t⁻¹e_o、t⁻¹e_u、e_o、−e_v，所以得到 (1−t⁻¹)e_o+t⁻¹e_u−e_v。统一写成 (1−t^ε)e_o+t^εe_u−e_v。各列系数和是 1−t^ε+t^ε−1=0；重复标签只改变项在哪一列相加，仍不改变总和。另由 Fox 基本公式交换化得 (t−1)∑D̄ⱼ(r)=t⁰−1=0；Λ 是整环且 t−1≠0，故相同结论成立。',r'\operatorname{ab}D(r_-)=(1-t^{-1})e_o+t^{-1}e_u-e_v,\qquad\sum_jJ_{cj}=0',[rrow],theorem='fox-row-sum-zero',status='complete'),
 sec('fox-live-experiment','实验：让一格矩阵说清楚自己的来历','explanation','打开三叶或八字绘图，进入 Alexander 的 Fox 步骤，选择某个关系及生成元。先自己写前缀指数表，再与界面的每个字母贡献核对。把一个交叉改成负号后，预测哪些前缀从 t 变成 t⁻¹；重新计算，检查同一列是否合并。输入图更改时旧矩阵应失效，这也是实验正确性的组成部分。',refs=[rrow])],
 r'\operatorname{ab}D(r_c)=(1-t^{\varepsilon_c})e_{o_c}+t^{\varepsilon_c}e_{u_c}-e_{v_c}',
 dict(title='完整手算：三叶第一条关系与重复标签',presetId='trefoil',input='r=y z y⁻¹ x⁻¹，列顺序 x、y、z。',steps=[step('列出逐字指数','初始 h=0；依次读 y、z、y⁻¹、x⁻¹，读完指数为1、2、1、0。'),step('写逐项贡献','y 给第 y 列 +1；z 给第 z 列 +t；y⁻¹ 给第 y 列 −t；x⁻¹ 给第 x 列 −1。',r'\overline{D}(r)=-e_x+(1-t)e_y+te_z'),step('核对行和','各列求和得到 −1+(1−t)+t=0；全字总指数也为0。',r'J_{1\bullet}=(-1,1-t,t)'),step('重新测试重复角色','若 o=u=v=x，则四项为1、t、−t、−1，合并成零；不可把它们错误存成三个独立列。',r'D_x(xx x^{-1}x^{-1})=1+t-t-1=0'),step('负交叉对照','r=y⁻¹ z y x⁻¹ 的行是(−1,1−t⁻¹,t⁻¹)，并非把整个正行简单乘−1。')],conclusion='每个矩阵元素都来自真实字母位置与前缀指数；规则的证明解释了为何相邻消去不会改变结果。'),
 [ex('基础题：计算 Dₓ(x⁻²) 并交换化。','把 x⁻² 写成两个负字母；第二项前缀为 x⁻¹。','Dₓ(x⁻²)=−x⁻¹−x⁻²，交换化为 −t⁻¹−t⁻²。'),ex('计算题：对 w=x y x⁻¹，计算交换化后的两列并验证基本公式。','三个字母前缀指数为0、1、2；负x贡献−t。','D̄ₓ=1−t，D̄_y=t。总和为1，乘t−1得到t−1，恰是ab(w)−1。'),ex('证明题：为何群环元素 a,b 的乘积规则必须有 ε(b)？','展开 a=∑n_g g、b=∑m_h h，再对每个 gh 用群元素规则。','第一部分为∑g,h n_g m_h D(g)=D(a)∑h m_h=D(a)ε(b)；第二部分为aD(b)。'),ex('综合题：取 o=u≠v 的正交叉，局部矩阵行剩什么？','将 e_o 与 e_u 视作同一列再相加。','(1−t+t)e_o−e_v=e_o−e_v。该行不含t，正好对应关系 o=v 的导数。')],
 '不要把 Fox 微分写成普通交换多项式求导。特别要区别“自由群上的导数”“形式字上的已证明算法”与“TypeScript 程序已被 Lean 全面验证”这三种不同主张。',[rfox,rrow,rmod]))
new.append(lesson('alexander-module','无限循环覆盖与 Alexander 模：为什么会出现 t','alexander-module',
 '结外部的 H₁ 总是 ℤ，为什么 Alexander 多项式还能区分三叶与平凡结？答案是先沿总绕数展开成无限循环覆盖，再研究其 H₁，并保留层与层之间的平移。本课明确区分普通同调、Alexander 模及从模抽取的多项式。',
 ['解释 t 是甲板平移而不是任意引入的数字','区分绝对 Alexander 模与含自由部分的相对模','从提升链的边界推导 Fox 矩阵，并说明多项式保留和丢失了什么'],['abelianization-h-one','knot-exterior','group-ring','fox-derivative'],[
 sec('module-geometric','几何直觉：切开、复制、按整数层粘回','explanation','取定向 Seifert 曲面，把结外部沿它切开；将所得块按整数 k∈ℤ 复制，第 k 块的正侧粘到第 k+1 块的负侧。沿程序生成元 x=μ⁻¹ 使路径向前一层，沿几何正经线 μ 向后一层，绕数为零的闭路能够回到原层。这给出无限循环覆盖的直观模型；严谨构造可由基本群到 ℤ 的经线指数同态的核对应的覆盖得到。这里的 t 表示整体把每层移到下一层的甲板变换。',refs=[rmod]),
 sec('module-definition','定义：把甲板作用保留在 H₁ 中','definition','令 E=S³∖int N(K)，φ:π₁(E)→ℤ 将程序生成元 x=μ⁻¹ 送到1、几何正经线 μ 送到−1。对应 ker φ 的连通覆盖记 Ẽ→E，选 t 为向前一层的甲板生成元。定义绝对 Alexander 模 A_K=H₁(Ẽ;ℤ)，并令 t·[γ]=[tγ]。有限和 ∑a_k t^k 通过线性组合平移循环而作用，所以 A_K 是 Λ=ℤ[t,t⁻¹] 模。它与 H₁(E)=ℤ 是不同空间的同调。',r'A_K=H_1(\widetilde E;\mathbb Z),\qquad t\cdot[\gamma]=[t\gamma]',[rmod]),
 sec('module-chain-complex','提升群呈示的胞腔：一个无限图被有限矩阵控制','explanation','从 n 个经线生成元、m 个关系字构造呈示二维胞腔复形 P：一个顶点，n 个有向一胞腔，m 个沿关系字附着的二胞腔。程序生成元 x=μ⁻¹ 映到1，故覆盖的顶点是整数层；每个生成边从 k 到 k+1。选择每类胞腔的一份提升作为 Λ 基，得到 C₂=Λᵐ、C₁=Λⁿ、C₀=Λ。边界 ∂₁(e_j)=t−1。\n\n一个提升关系字的边界，正字母在其前缀层贡献 +t^h e_j，负字母贡献 −t^{h−1}e_j。这正是交换化 Fox 导数。若 J 的行标关系、列标生成元，则链边界矩阵是 Jᵀ，而软件展示的关系行矩阵是 J；行列角色不可混写。',r'\Lambda^m\xrightarrow{J^{\mathsf T}}\Lambda^n\xrightarrow{(t-1,\ldots,t-1)}\Lambda',[rmod,rrow]),
 sec('module-homology','为何呈示复形足以计算这一个 H₁','proof','P 的基本群按构造是给定呈示群；Wirtinger 定理把它与 π₁(E) 识别，并对应经线指数同态。两覆盖的基本群因此都识别为 ker φ。第一维 Hurewicz 给 H₁≅(ker φ)ᵃᵇ，且经线共轭诱导的作用对应甲板平移，所以二者作为 Λ 模同构。这里只用基本群与一阶同调，不需要声称整个 P 与 E 同伦等价，更不需要假设 P 的高阶同伦群为零。证明依赖 Wirtinger、覆盖分类与 Hurewicz；这些高级拓扑输入在本轮仍有未形式化部分。',r'A_K\cong\ker\partial_1/\operatorname{im}J^{\mathsf T}',[rmod],theorem='alexander-cover-chain-model',status='conditional'),
 sec('module-kernel','引理：核中的差基','theorem','设 n≥1。Λ 是整环，t−1 非零，故向量 (a₁,…,aₙ) 属于 ker(t−1,…,t−1) 当且仅当 ∑a_j=0。固定最后一列后，e₁−eₙ,…,e_{n−1}−eₙ 是此核的 Λ 基。',r'\ker\partial_1=\bigoplus_{j=1}^{n-1}\Lambda(e_j-e_n)',[rmod],theorem='alexander-boundary-kernel-basis',status='complete'),
 sec('module-kernel-proof','完整证明：没有暗中除以 t−1','proof','边界值为 (t−1)∑a_j。因为 Λ 无零因子，等于0便推出系数和为0；这一步是消去非零因子，不是声称 t−1 是单位。如果和为0，则 aₙ=−∑_{j<n}a_j，所以向量等于 ∑_{j<n}a_j(e_j−e_n)，证明生成。若这类线性组合为0，观察前 n−1 个坐标分别得到所有 a_j=0，证明线性无关。n=1 时核为0，对应空基。',refs=[rmod],theorem='alexander-boundary-kernel-basis',status='complete'),
 sec('module-relative','特别区分：完整 Fox 矩阵通常呈示相对模','definition','J 的行作为关系直接商掉 Λⁿ，得到的是相对模 H₁(Ẽ,p⁻¹(x₀);ℤ)，不是直接等于绝对模 A_K。它仍含来自边界像 (t−1)Λ 的一个自由方向。通过上面的差基先进入 ker ∂₁，再商掉关系，才得到绝对模。对于程序经线生成元全部映到t的单结情形，删除一列正是用这个核基写坐标；“删一列”有链复形依据，不是任意裁剪矩阵的技巧。',r'0\longrightarrow A_K\longrightarrow H_1(\widetilde E,p^{-1}(x_0))\longrightarrow(t-1)\Lambda\longrightarrow0',[rmod]),
 sec('module-order','从模到多项式：关系的行列式记录什么','definition','若一个挠 Λ 模具有 r×r 方阵 Q 的呈示，det Q 给出其零阶 Fitting 理想的生成元，改变基只乘一个单位 ±tᵏ。一般矩形呈示必须考虑所有合适大小子式生成的理想；Λ 不是域，也不是主理想整环，不能随意套用实数矩阵的对角化。从 A_K 抽出的 Alexander 多项式是一个不变量，但通常不能恢复整个模，更不能恢复结本身。',r'\Delta_K(t)\doteq\det Q(t),\qquad\doteq\text{ denotes multiplication by }\pm t^k',[rcof,rmod]),
 sec('module-unknot','完整算例：平凡结为什么得到1','example','平凡结的外部为实心环面，其无限循环覆盖同胚于 D²×ℝ，形变收缩到一条直线，故 H₁=0。代数上只有一个经线、没有关系，链边界是 Λ→Λ 的乘(t−1)，核为0，所以绝对模也为0。零模由空矩阵呈示，空行列式约定为1。因此 Δ_U=1 同时来自几何与精确矩阵；它不是因为“没有数据就输出0”。',r'A_U=0,\qquad\det(\varnothing)=1,\qquad\Delta_U(t)=1',[rmod]),
 sec('module-live','实验：从变化的图回到不变的模','explanation','从平凡结图开始计算，再添加一个合法 RI 卷曲。生成元与关系数会增加，Fox 矩阵也改变，但归一化 Alexander 值保持1。这个现象说明呈示矩阵不是最终拓扑对象；其经过适当基本变换所描述的模才是理论中稳定的对象。课程只用已验证的具体图比较，不把一次数值相等充当一般拓扑不变性证明。',refs=[rcof])],
 r'A_K=\ker\partial_1/\operatorname{im}\partial_2,\qquad\partial_2=J^{\mathsf T}',
 dict(title='完整手算：从三维关系向量到两维核坐标',presetId='trefoil',input='正三叶第一条 Fox 行 r=(-1,1−t,t)，删除第三列。',steps=[step('确认它是循环','三个坐标之和为 −1+(1−t)+t=0，所以 ∂₁(r)=0。'),step('选核基','b₁=e₁−e₃、b₂=e₂−e₃，任意和为零的向量由前两项唯一决定。'),step('在核基中写关系','−b₁+(1−t)b₂ 的第三坐标为1−(1−t)=t，因此它正是原关系向量。',r'(-1,1-t,t)=-b_1+(1-t)b_2'),step('解释删列','去掉第三坐标不是丢弃一条独立关系，而是在正确的核基中记录同一关系的两个坐标。',r'[r]_{(b_1,b_2)}=(-1,1-t)')],conclusion='覆盖的层平移产生t，Fox导数产生边界，核基解释删列；矩阵运算因此有明确拓扑对象。'),
 [ex('基础题：为什么所有生成边的边界都是 t−1？','看从第0层出发的定向经线提升，其终点在哪一层？','它从0到1，链边界为终点减起点，即 t·v₀−v₀=(t−1)v₀。'),ex('证明题：为什么不能把相对模 coker Jᵀ 直接叫作绝对 Alexander 模？','计算无交叉平凡结时两者分别是什么。','平凡结 J 没有关系，coker Jᵀ=Λ，而绝对 H₁=ker乘(t−1)=0；相对模仍保留一个自由方向。'),ex('综合题：若 n=1，差基公式给出什么？','没有 j<n，直和指标集为空。','核是零模；没有基向量，正好与乘(t−1)在整环上单射一致。')],
 't 是覆盖平移；普通 H₁(E)=ℤ、绝对 Alexander 模、相对 Alexander 模与它们的多项式阶必须分开。单个多项式不是结补空间的完整分类。',[rmod,rcof,rrow]))
new.append(lesson('fox-alexander-matrix','Fox–Alexander 矩阵：从每一行到精确余子式','alexander-matrix',
 '现在把前面几课合在一起：由真实单结图得到经线字，逐字 Fox 微分组成矩阵；明确解释为何可删一行一列，再用纯整数 Laurent 运算求行列式。最后把原始答案放进 ±tᵏ 的单位等价类，再检查规范代表。',
 ['把每一行、每一列、每一项绑定到真实交叉及弧','在标准单结 Wirtinger 假设下解释删行列，不误用到任意群表示','复算三叶的2×2余子式、归一化，并与Burau/Seifert方法比较'],['fox-derivative','alexander-module','wirtinger-presentation'],[
 sec('matrix-data','输入合同：先有有效图，再有矩阵','definition','输入是已通过平面旋转系统、定向弧、非空与单分支检查的有向结图。n>0 时，以最大 Wirtinger 弧为列、实际交叉为行，J_{cj}=ab(∂r_c/∂x_j)。每行保存关系字与前缀贡献，且先核对全字的总指数为0、行系数和为0。无交叉单圆独立处理：一个生成元、没有关系，删去生成元后是空矩阵。',r'J_{cj}=\operatorname{ab}\left(\frac{\partial r_c}{\partial x_j}\right)',[rrow,rcof]),
 sec('matrix-cofactor-theorem','标准单结的余子式定理','theorem','设 D 是驯单结的正则平面图，n>0；J 是所有经线统一映到t的 n×n Wirtinger–Fox 矩阵。删除任一行与任一列，所得(n−1)×(n−1)方阵行列式都代表同一 Alexander 单位类 ±tᵏΔ_K(t)。本结论依赖真实 Wirtinger 几何与单结经线结构。一般有限群表示应使用对应 Alexander 理想；不能随手删一行一列后宣称得到了纽结多项式。',r'\Delta_K(t)\doteq\det J^{\widehat c,\widehat j}',[rcof,rwirt],theorem='alexander-cofactor-theorem',status='conditional'),
 sec('matrix-delete-row-proof','先解释删行：它是一个冗余关系','proof','由 Wirtinger 的平面冗余关系定理，任意一条 r_c 属于其余关系的正规闭包。把它写成其余关系及其逆的共轭乘积。对其中一项 w rᵢ w⁻¹ 求 Fox 导数，再将所有关系送到1，来自 D(w) 与 D(w⁻¹) 的贡献抵消，只剩 ab(w)·ab(D(rᵢ))；逆关系多一个负单位。乘积规则遂把被删除行表示成其余行的 Λ 线性组合。所以删除它不改变边界像。\n\n这一步完整证明了“正规冗余推出Fox行冗余”的代数桥接。为何真实平面图有该正规冗余，仍依赖上一课标出的几何证明提纲。不要把行和为零误当成删任一关系的证明：行和约束的是列方向。',r'\overline D(wr_iw^{-1})=t^{\phi(w)}\overline D(r_i)',[rcof,rwirt],theorem='fox-relator-consequence',status='complete'),
 sec('matrix-delete-column-proof','再解释删列：它是在边界核中改用基','proof','上一课证明 ker ∂₁ 由 e_j−e_n（j<n）自由生成。每条 Fox 行的坐标和为0，因此其在该核基中的坐标就是删去第n列后剩余的坐标。删除一个冗余关系后，n−1个关系给出方阵Q，且 A_K≅coker(Qᵀ)。同理可以选择任一列当作参考经线；两套核基间是 Λ 上可逆的整数基变换，行列式为±1。因而删列只改变同一模的呈示。',r'A_K\cong\operatorname{coker}\left((J^{\widehat c,\widehat n})^{\mathsf T}\right)',[rmod,rcof],theorem='alexander-cofactor-theorem',status='conditional'),
 sec('matrix-determinant','纯环运算求行列式：无需假装 Λ 是域','definition','行列式定义为 ∑_{σ∈S_m}sgn(σ)∏ᵢQ_{iσ(i)}，只用加法、乘法和整数负号，因此在 Λ 上合法。规模有限时可按已选列集合动态规划：每次追加一列，记录把它插入前缀排列产生的逆序数。空矩阵只有空排列，空乘积为1；零行或相同两行给出0；交换两行翻转符号。本轮计算保存精确整数系数和整数指数，若超过预算便拒绝，不以浮点拟合代替。',r'\det Q=\sum_{\sigma\in S_m}\operatorname{sgn}(\sigma)\prod_{i=1}^mQ_{i,\sigma(i)}',[rcof]),
 sec('matrix-trefoil','真实标签下三叶的完整矩阵','example','取上一课固定三叶关系字与列顺序 x,y,z。C₁ 的行是(−1,1−t,t)；C₂ 的四项是 e_x+t e_y−t e_x−e_z，合并为(1−t,t,−1)；C₃ 同理为(t,−1,1−t)。三行分别合计0。若当前绘图的标签不同，应使用其实际矩阵，并通过显式行列置换比较，不能覆写成这个固定例子。',r'J=\begin{pmatrix}-1&1-t&t\\1-t&t&-1\\t&-1&1-t\end{pmatrix}',[rrow]),
 sec('matrix-trefoil-determinant','手算2×2余子式，保留原始符号','proof','删除第三行和第三列，Q=[[-1,1−t],[1−t,t]]。行列式按 ad−bc 为 −t−(1−t)²=−t−1+2t−t²=−1+t−t²。最低指数0、最高指数2，中心为1；乘t⁻¹得 −t⁻¹+1−t，在1处值为−1。再乘−1得到 t⁻¹−1+t，其系数反演对称且在1处为1。每次变化只是乘单位，没有修改原始系数来强行制造对称。',r'\det Q=-1+t-t^2,\qquad(-t^{-1})\det Q=t^{-1}-1+t',[rrow],theorem='trefoil-fox-cofactor',status='complete'),
 sec('matrix-unit-normalization','规范代表与失败条件','definition','对非零p(t)，记最低、最高支撑指数为 m、M。若可用整数指数平移得到对称代表，中心必须是(m+M)/2；该值非整数时不能把半次幂偷偷塞进本项目的整数Laurent结构。先移到中心0，核对每对±指数系数相同，再核对p(1)=±1，最后只调整总符号到1。零多项式、不对称或p(1)不为±1都应当触发算法/输入异常，而不是继续显示单结规范值。',r'\Delta(t)=\Delta(t^{-1}),\qquad\Delta(1)=1',[rcof]),
 sec('matrix-three-methods','Fox、Burau、Seifert 为什么可以比较','explanation','Fox 从经线呈示的提升链求 A_K；Burau 描述穿孔圆盘无限循环覆盖的一阶相对同调在辫作用下如何变化，闭包把两端粘合，得到相应呈示；Seifert 方法沿曲面切开覆盖，用两侧推离映射给矩阵 S−tSᵀ。三条路最终描述同一结的 Alexander 数据，但原始矩阵、大小和行列式的单位因子会不同。完整一般等价还涉及覆盖粘合与 Seifert 曲面的几何构造，本课列为后续证明任务；当前程序用独立实现交叉核对合法样例，不能把样例一致升级为一般定理的机证。',refs=[rmod,ref('morton-alexander-1998','§2–2.1，pp.2–3，Theorem 1；此前核读','闭辫Burau与Alexander的几何联系'),ref('gardner-seifert-notes','§6.2，Theorem 6.2.1，pp.1、5；此前核读','Seifert矩阵给出Alexander多项式')]),
 sec('matrix-live','实验：真正改变输入，重新解释输出','explanation','先载入三叶，读出完整 Fox 矩阵并自己删不同的合法行列，比单位归一化后的值。再打开八字，比较 Fox 与原有闭辫 Burau。最后改一个上下穿：旧结果必须撤下，新矩阵来自新关系字。图被修改后还显示旧多项式不算成功实验，即使那个旧值恰好看起来熟悉。',refs=[rrow])],
 r'\Delta_K(t)\doteq\det J^{\widehat c,\widehat j},\qquad\Delta_K(1)=1',
 dict(title='完整手算：三叶换一个余子式会发生什么',presetId='trefoil',input='使用本课3×3矩阵，分别删第三行第三列与第一行第二列。',steps=[step('第一种选择','Q₁=[[-1,1−t],[1−t,t]]。',r'\det Q_1=-1+t-t^2'),step('第二种选择','Q₂=[[1−t,−1],[t,1−t]]。',r'\det Q_2=(1-t)^2+t=1-t+t^2'),step('解释差别','这两个原始行列式相差单位−1，不是计算矛盾。',r'\det Q_2=-\det Q_1'),step('分别规范化','两个表达式都移指数中心到0，再调整在1处的符号。',r'\Delta(t)=t^{-1}-1+t'),step('独立Seifert检查','固定已核对的三叶 S=[[-1,0],[1,−1]]，S−tSᵀ=[[t−1,−t],[1,t−1]]，行列式同样为1−t+t²。')],conclusion='比较多项式必须比较单位类或统一规范代表；真实交叉和弧编号决定中间矩阵。'),
 [ex('基础题：为什么空矩阵的行列式为1而不是0？','行列式的排列求和中只有一个空排列；空乘积取乘法单位。','det(∅)=1。这使零模的阶和平凡结Alexander规范值都是1，也与递归展开的边界相容。'),ex('计算题：归一化 −t²+t−1。','先看指数中心，再看在1处的值；只能乘±tᵏ。','乘−t⁻¹得到t−1+t⁻¹。原多项式在1处为−1，负号不能省略。'),ex('证明题：一行的系数和为零，是否足够证明任意一行可删除？','行和零说明矩阵乘全1列为0；它没有给行之间的依赖。','不够。删关系行还需Wirtinger几何冗余或其他独立证明。列核与行冗余是不同逻辑步骤。'),ex('综合题：一般群表示 ⟨a,b∣a²=b³⟩ 能直接令a,b都映到t吗？','先检查关系在该赋值下是否映到1。','不能，因为t²≠t³。其到ℤ的标准满射取a↦t³、b↦t²；这时应重新构造Alexander理想，不能套全部经线映t的删列规则。')],
 '新算法只对当前预算内的有效单分支图承诺单结Fox余子式流程。多分支、任意有限群表示、首选纬线自动提取与一般Seifert曲面构造需要另外的数学和实现。',[rrow,rmod,rcof,rwirt]))
# Substantively deepen six existing lessons without removing their historical section IDs.
def deepen(i,sections,objectives=None,prereqs=None):
 l=old[i]; ids={s['id'] for s in sections};l['sections']=[s for s in l.get('sections',[]) if s['id'] not in ids]+sections
 if objectives:l['objectives']=objectives
 if prereqs is not None:l['prerequisites']=prereqs
 l['references']=list({r['sourceId']+'|'+r['locator']:r for r in l.get('references',[])+[r for s in sections for r in s.get('references',[])]}.values())
 return l
l=deepen('read-diagram',[
 sec('iteration04-topological-object','第一层：先说清研究哪个空间和哪条曲线','definition','拓扑空间是在一个集合上指定开集，使任意并、有限交仍为开集；连续映射把开集拉回开集。同胚是连续双射且逆映射连续。纽结不是单独的一张圆的图片，而是 S³ 中一个圆的嵌入 K:S¹→S³；嵌入要求它与其像同胚，本课程限制光滑或分段线性驯结，排除野结。链环是有限个互不相交嵌入圆的并。参数起点或绘图速度可改，但空间中的上下穿相对位置是对象的一部分。',refs=[ref(R,'§2.1–2.3，pp.14–21；此前核读','驯结、图与Reidemeister背景')]),
 sec('iteration04-ambient-isotopy','第二层：环境同痕是允许的运动','definition','两个结 K₀,K₁ 环境同痕，是指存在连续族 H_t:S³→S³（0≤t≤1），每个 H_t 都是同胚，H₀=id，并且 H₁(K₀)=K₁；定向结还要求诱导方向相容。仅有连续映射 K_t 或闭路同伦并不够，因为它可能使曲线穿过自身。环境同痕推动整个空间，所以始终保留不相交性。单个任意同胚也不自动给出从恒等开始的这种运动。',r'H_0=\mathrm{id},\quad H_t\in\mathrm{Homeo}(S^3),\quad H_1(K_0)=K_1',[rvan]),
 sec('iteration04-projection-definition','正则图必须记录什么','definition','选有向投影平面。正则投影只允许有限个横截双交点，不允许三重交点、切触、重叠或恰落在折线顶点上的歧义交点。交点处还要给出哪股在上方；二维轮廓本身没有这个信息。方向箭头让我们读有向切向量和交叉符号，独立圆环必须另外记录。自由绘图先构造闭合折线，再确认所有上下穿，才成为可计算的结图。',refs=[ref(R,'§2.1–2.3，pp.14–21；此前核读','一般位置投影与图数据')]),
 sec('iteration04-reidemeister-statement','从空间运动到平面规则的桥梁','theorem','两张驯结的正则图表示同一环境同痕类，当且仅当可通过有限次平面同痕与三类 Reidemeister 变换互相到达。每个局部变换必须在没有额外弧的盘中进行并固定盘外；任意两张多项式相同的图并不因此获得一个 Reidemeister 变换序列。',refs=[ref(R,'§2.1–2.3，pp.14–21；此前核读','Reidemeister定理的精确用途')],theorem='reidemeister-theorem',status='outline'),
 sec('iteration04-reidemeister-proof-scope','证明提纲：一般位置过程的三个临界事件','proof','从环境同痕取一族投影，扰动到一般位置后，除有限个参数时刻外都是正则图。孤立的临界事件分别是一个小卷曲出生/消失、两段切触产生/消去一对交叉、一段穿过另一交叉位置；局部展开给 RI、RII、RIII。反方向可逐个把合法局部变换实现为空间中的小范围同痕，再复合。这个解释说明定理为何合理；对一般位置扰动、临界事件穷尽性和局部实现的完整严密证明，本课保留为经典定理的证明提纲，不计入完整拓扑形式化。',refs=[ref(R,'§2.1–2.3，pp.14–21；此前核读','空间同痕与局部图变换')],theorem='reidemeister-theorem',status='outline'),
 sec('iteration04-first-drawing','第三层：从空白画布做第一个实验','example','在“绘制纽结”里逐点画一个没有自交的多边形，显式闭合。检查分支数为1、交叉数为0、PD 交叉列表为空但独立圆环数为1。Jones 的唯一空状态有一圈，贡献 A⁰δ⁰=1。结群为一个经线生成的 ℤ，Alexander 用空矩阵行列式1。随后画一个合法 RI 卷曲：未归一化 bracket 与 writhe 会改变，两个规范多项式应仍为1。若折线未闭合或产生切触，请先修图，不要把拒绝提示当作算法已认定是平凡结。',r'\langle U\rangle=1,\quad V_U(t)=1,\quad\Delta_U(t)=1',[rbracket,rcof]),
 sec('iteration04-exterior-homeomorphism','命题：环境同痕保留补空间同胚型','theorem','若 H₁:S³→S³ 把 K₀ 送到 K₁，则限制映射 H₁:S³∖K₀→S³∖K₁ 是同胚。因此基本群、同调以及保留相应外围结构的拓扑信息都是研究结的候选工具。',refs=[rvan],theorem='ambient-isotopy-complement-homeomorphism',status='complete'),
 sec('iteration04-exterior-proof','证明：限制映射和逆映射同时存在','proof','若 x∉K₀ 但 H₁(x)∈K₁=H₁(K₀)，由 H₁ 单射得到 x∈K₀，矛盾，所以限制映射确实落在目标补空间。任取 y∉K₁，同理 H₁⁻¹(y)∉K₀，因而限制映射为双射。H₁ 与 H₁⁻¹ 的限制都连续，故为同胚。此结论只说明环境同痕推出补空间同胚；反向的结补空间识别理论需要额外定理，本课未证明。',refs=[rvan],theorem='ambient-isotopy-complement-homeomorphism',status='complete')],
 ['区分空间结、平面轮廓与带上下穿的正则图','说清环境同痕比闭路同伦多要求什么','从空白画布构造无交叉单圆，并核对两个多项式为1'],[])
l['pitfall']='二维轮廓不能自动确定上穿股。连续拖动若经过自交、切触或交叉改变，不一定保持原结型；旧计算和上下穿确认必须按当前对象重新核对。'
l['exercises']=l.get('exercises',[])+[ex('基础题：空的PD交叉列表是否代表空链环？','还要看独立圆环数。','不是。无交叉平凡结与空图都有空交叉列表，但前者独立圆环数为1、后者为0；本项目非空归一化拒绝空图。'),ex('证明题：为什么闭路可缩不能推出这个嵌入圆是平凡结？','普通闭路同伦不要求中间映射保持嵌入。','缩点同伦可以穿过自身并在终点失去单射性；结的同痕全过程须保持嵌入。')]
l['workedExample']=dict(title='完整手算：从一条闭合多边形出发',input='画出一个凸五边形，按次序连边并闭合；没有交叉。',steps=[step('对象计数','一条闭合分支、0个交叉、1个独立圆环。'),step('Jones态和','没有A/B选择，只有一个空状态。',r'2^0=1,\quad A^0\delta^{1-1}=1'),step('方向校正','交叉符号和为空和0，归一化因子为1。',r'(-A^3)^0\cdot1=1'),step('群和Alexander','一个经线生成元、没有关系；循环覆盖没有一维同调，空矩阵行列式为1。',r'\pi_1(E(U))=\mathbb Z,\quad\Delta_U=1'),step('进入手术','首选纬线在平凡结外部界定盘；∞经线填充回到S³，0填充得到S¹×S²，第一同调分别0与ℤ。')],conclusion='没有交叉仍是一个非空数学对象；图、群、态和、矩阵和手术使用一致的边界约定。')
deepen('four-ports',[
 sec('iteration04-ports-data','一个交叉的最小完整局部数据','definition','在数学平面中绕交叉逆时针标0、1、2、3。对径(0,2)、(1,3)分别是同一股；每股恰一入一出。over=0表示(0,2)上穿，over=1表示(1,3)上穿。盘外弧从一个出射端连接到一个入射端，每个端口只出现一次。圆环没有端口，单独保存。只存四个数字而不存方向和上穿对，无法恢复后续计算需要的图。',r'\operatorname{opp}(p)=p+2\pmod4',[ref('bar-natan-topics-2020','Week2，PDF pp.1–2；此前核读','PD组合结构与平滑计算')]),
 sec('iteration04-opposite-involution','引理：对径对应是无不动点对合','theorem','在四端口集合 ℤ/4 上，opp(opp(p))=p，且 opp(p)≠p。因此沿同一股穿过交叉两次会回到原端口，但一次通过不会停在原端口。',r'\operatorname{opp}^2=\mathrm{id},\qquad\operatorname{opp}(p)\ne p',theorem='opposite-port-involution',status='complete'),
 sec('iteration04-opposite-proof','证明：整数模4计算','proof','两次增加2等于增加4，在模4下为0，所以得到恒等。若增加2仍等于原值，则4整除2，这是不可能的。这里仅证明四端口局部代数；它本身不证明整张图的平面性或三维可实现性。',r'(p+2)+2\equiv p\pmod4',theorem='opposite-port-involution',status='complete'),
 sec('iteration04-ports-smoothing','平滑必须按上穿信息选择配对','definition','固定这套端口时，through={(0,3),(1,2)}，turn={(0,1),(2,3)}。over=0时A取through、B取turn；over=1时交换。平滑不是直接沿对径穿过交叉，而是删除交叉并把相邻端点配对。对径配对用于沿原结追踪，A/B配对用于沿平滑态数圈，两种任务不能混用。',r'A_0=\{03,12\},\ B_0=\{01,23\},\quad A_1=B_0,\ B_1=A_0',[rbracket]),
 sec('iteration04-port-relabeling','命题：一致重标号不改变闭环数','theorem','给所有端口一个双射，并同时搬运盘外弧、局部平滑配对、入射方向和上穿信息。所得状态连通图与原状态图同构，因此其闭环数相同、对应状态的Laurent贡献也相同。仅修改端口编号而不搬运配对不属于一致重标号。',refs=[rbracket],theorem='pd-relabeling',status='complete'),
 sec('iteration04-port-relabel-proof','证明：双射搬运每一条边','proof','状态连通图的顶点是端口，边分成盘外弧和局部平滑配对。重标双射把每条边{p,q}送到{f(p),f(q)}，逆双射把新边送回，故路径与其反向都一一对应。两个顶点可连通当且仅当它们的像可连通，因此连通分支集合双射。每端口在两类边中各出现一次，所以非空连通分支是圈；另存独立圆环数不变。A/B选择及权重被同时搬运，a−b和k均不变，贡献相同。',r'k(s)=k(f_*s),\qquad A^{a-b}\delta^{k-1}=A^{a-b}\delta^{k(f_*s)-1}',[rbracket],theorem='pd-relabeling',status='complete'),
 sec('iteration04-pd-start','实际PD：从入射下穿端开始读','explanation','本项目PD元组从入射下穿端开始，逆时针读到四条盘外弧编号。换起点会改变元组表面形式，所以比较PD时必须同时记录循环端口变换。拖动几何控制点若改变了交叉次序，要重新生成组合图；不能只更新画面继续沿用旧PD。自由绘图的PD面板应与当前计算输入属于同一版本。',refs=[ref('bar-natan-topics-2020','Week2，PDF pp.1–2；此前核读','PD与真实连通结构')])],
 ['把几何交叉转成带方向的四端口','严格区分原股追踪、A平滑和B平滑的配对','证明一致端口/弧重标号为何不改变状态圈数'],['projection','pd'])
deepen('state-sum',[
 sec('iteration04-state-count','命题：n处交叉有2ⁿ个完整平滑态','theorem','给每个交叉独立选择A或B，一个完整态是从n元素交叉集到{A,B}的函数。状态数为2ⁿ，包括n=0时唯一的空状态。局部选择数相同并不说明两种状态的圈数相同。',r'\mathcal S(D)=\{A,B\}^{C(D)},\qquad|\mathcal S(D)|=2^{|C(D)|}',[rbracket],theorem='smoothing-state-count',status='complete'),
 sec('iteration04-state-count-proof','证明：对最后一个交叉分成两个不相交集合','proof','n=0时只有空函数，计数为1。对n+1个交叉，按最后一处选择A或B分成两个互不相交类；删除最后一处选择后，每类都与n交叉状态集双射。因此N(n+1)=2N(n)，由归纳得到N(n)=2ⁿ。此证明只计数选择，圈数还须由每个状态的实际连通结构计算。',r'N(0)=1,\quad N(n+1)=2N(n)',[rbracket],theorem='smoothing-state-count',status='complete'),
 sec('iteration04-state-polynomial-expansion','一态也能贡献多个Laurent项','explanation','状态s先给单项权重A^{a−b}，但圈因子δ^{k−1}通常展开成很多项。由二项式定理，δ^{k−1}=(-1)^{k−1}∑_{j=0}^{k−1}C(k−1,j)A^{2(k−1)−4j}。因此选中最终某个指数并不只对应一个状态；应列出所有满足该指数条件的状态及各自带符号系数，再精确相加。最终系数为零时，贡献状态仍存在。',r'A^{a-b}\delta^{k-1}=\sum_{j=0}^{k-1}(-1)^{k-1}\binom{k-1}{j}A^{a-b+2(k-1)-4j}',[rbracket]),
 sec('iteration04-state-term-ledger','完整追踪三叶的消失项A¹','example','三叶AAA给−A；AAB、ABA、BAA各给+A；ABB、BAB、BBA各给−A；BBB的δ²展开给+A。总系数是−1+3−3+1=0。故最终bracket没有A项，不等于“没有状态产生A”。在绘图面板选择状态再选择其展开项，计算账本应能解释这次抵消，而不是仅展示最终简式。',r'[A^1]\langle3_1\rangle=-1+3-3+1=0',[rbracket]),
 sec('iteration04-state-invariance-scope','这个态和定理到底证明了什么','explanation','逐态求和与展开顺序无关，是有限集合重排的组合论；RI/RII/RIII不变性还要证明局部关系；从局部变换到空间纽结的不变性还要用Reidemeister定理。这三个层次分别记录在证明注册表。自定义图可用通用端口态和计算；只有另有可信闭辫来源时，才能把闭辫配对算法作为第二条独立核对。',refs=[rbracket])],
 ['完整列出每个状态和真实圈数','从圆环因子推导每个Laurent系数并追踪抵消','分清有限态和恒等式与完整拓扑不变性'],['smoothing','bracket','port-circle-count'])
deepen('jones-normalize',[
 sec('iteration04-jones-well-defined','定理：有向链环的Jones归一化','theorem','对非空驯有向链环的正则图D，按本项目A/B与交叉符号约定，f_D(A)=(-A³)^{-w(D)}⟨D⟩在环境同痕下不变。令A=t^{-1/4}得到V_L(t)。单分支时指数为整数；多分支可能含半整数次幂。这里的“良定义”是结或链环的同痕类不依赖选哪一张图，不是仅指程序对同一输入重复得到同一答案。',r'V_L(t)=\left.(-A^3)^{-w(D)}\langle D\rangle\right|_{A=t^{-1/4}}',[rbracket,ref(R,'§4.4，Definition 4.4.1、Theorem 4.4.2，pp.55–57；此前核读','Jones归一化与变量替换')],theorem='jones-topological-invariance',status='conditional'),
 sec('iteration04-jones-ri-detailed','完整代数步骤：正负RI分别抵消','proof','正卷曲使bracket乘−A³，同时使w增加1。因此新f为(-A³)^{-(w+1)}(-A³)⟨D⟩=(-A³)^{-w}⟨D⟩。负卷曲使bracket乘−A⁻³=(-A³)⁻¹，同时w减少1；新f为(-A³)^{-(w−1)}(-A³)⁻¹⟨D⟩，同样等于原f。A是Laurent环中的单位，故任意整数w的幂律合法，包括w为负。该步骤的Lean恒等式不要求图是闭辫，但把卷曲确实识别为这两个乘子仍需局部图计算。',r'f_{D_+}=f_D=f_{D_-}',[rbracket],theorem='ri-normalization-compensation',status='complete'),
 sec('iteration04-jones-r2-r3','RII与RIII如何衔接','proof','RII窗口的两个交叉展开成四项，带δ的项与两条额外项抵消，得到原贯通配对；两个交叉符号相反，所以w不变。RIII的局部等式可在Temperley–Lieb配对代数里用e_i²=δe_i、e_ie_{i+1}e_i=e_i和远处交换关系展开验证；匹配相同边界配对后才能接回共同的窗外。两图只是多项式偶然相等，不能反过来证明窗口合法。\n\n本节保留旧RII与局部代数Lean依据。完整一般RIII的图实现、所有定向版本与一般Reidemeister桥接尚未全部形式化；因此全Jones拓扑不变性在注册表里不能按邻近的局部恒等式标成A。',refs=[rbracket],theorem='jones-topological-invariance',status='conditional'),
 sec('iteration04-jones-mirror-bijection','镜像的状态双射与变量取逆','proof','镜像把每个上下穿交换，所以同一几何配对原来叫A时现在叫B。给状态s逐处交换A/B得到镜像状态s*，该映射是对合；实际平滑圈没有改变，所以k(s*)=k(s)，而a−b变为其负数。δ(A⁻¹)=δ(A)，故镜像bracket等于原bracket作A↦A⁻¹。与此同时w变号，归一化后仍满足f_m(A)=f(A⁻¹)，于是V_m(t)=V(t⁻¹)。',r'V_{mK}(t)=V_K(t^{-1})',[rbracket],theorem='jones-mirror',status='complete'),
 sec('iteration04-jones-information','手性实验的逻辑与限制','example','本项目正三叶给V=t+t³−t⁴，镜像给t⁻¹+t⁻³−t⁻⁴，两者不同。因此假如三叶与其镜像环境同痕，不变量必须相同，产生矛盾，故本例具有手性。Alexander规范值却同为t⁻¹−1+t，说明它在本例不能区分镜像。反向逻辑不成立：两个结Jones或Alexander相同，都不能据此判定它们等价。',refs=[ref(R,'§3.2，pp.27–28；§4.4，pp.55–57；此前核读','不变量反证逻辑及三叶例')])],
 ['分别验证正负卷曲的writhe补偿','把RI、RII、RIII与Reidemeister桥接组织成良定义性证明','用状态双射推出镜像变量反演并解释手性判据'],['r2-bracket','writhe','curl-normalization'])
deepen('alex-minor',[
 sec('iteration04-burau-fixed','为什么I−B本身奇异','explanation','每个正Burau块[[1−t,t],[1,0]]的行和为1，负块亦然；所以B·1=1，(I−B)·1=0。对k股辫，I−B至少有一个已知核方向，直接取整个行列式只会得到0。删行列不能仅由“矩阵奇异”来决定具体不变量，还必须有闭包公式的拓扑依据。',r'B\mathbf1=\mathbf1,\qquad(I-B)\mathbf1=0',[ref('bnv-polynomial-time-2019','§4.2，pp.8–9；此前核读','本项目Burau块和第一主余子式')]),
 sec('iteration04-burau-cofactor-scope','闭辫余子式与Fox余子式的两个来源','definition','原工作台从可信闭辫β形成I−B(β)，使用已核对的第一主余子式约定。自由绘图从实际Wirtinger关系形成J，再用单结经线与冗余关系定理删行列。这两矩阵不是同一个矩阵，一般大小也不同。对同一已验证闭辫图，两个独立实现的规范结果应一致；对没有闭辫来源的自由图，只能报告Fox结果，不能勾选不存在的Burau独立核对。',refs=[rcof,ref('morton-alexander-1998','§2、Theorem1，pp.2–3；此前核读','闭辫Alexander公式')]),
 sec('iteration04-burau-division','为什么不随意除以t−1','explanation','有些教材使用约化Burau矩阵并附带(1−t)/(1−tᵏ)的因子；本项目使用未约化矩阵的指定余子式，两公式必须连同表示约定一起换算。不能先见到一个分母就把Laurent多项式环当成域。若采用Bareiss实现，也必须逐步确认整除；本轮Fox内核使用有明确规模上限的精确环运算。',refs=[ref('morton-alexander-1998','§2.1，Theorem1；此前核读','约化/未约化表示约定'),rcof]),
 sec('iteration04-burau-figure-eight-compare','八字结的跨算法核对任务','example','本课保留四层Burau矩阵的逐格算例，最终原始余子式为−t⁻²+3t⁻¹−1，乘t得3−t−t⁻¹。现在打开自由绘图的八字案例，在Fox面板记录实际四弧关系和3×3余子式。它的原始式可能与Burau不同，但移中心并调整符号后必须同为3−t−t⁻¹。再用已核对的Seifert例作纸笔对照；这些有限例的吻合是回归证据，不是一般算法等价的完整形式证明。',r'\Delta_{4_1}(t)=3-t-t^{-1}',[rcof,ref('sage-knots-reference','alexander_polynomial 的八字闭辫示例；此前核读','独立软件公开例值')]),
 sec('iteration04-burau-empty','空矩阵、零主元和换行符号','explanation','一股空辫得到0×0余子式，行列式为1；零主元不说明行列式为0，例如[[0,1],[1,0]]的行列式是−1。若算法换行寻找主元，必须同时翻转符号。负指数也是普通Laurent指数，例如det[[t⁻¹,1],[1,t]]=1−1=0。测试这些边界可以抓出把环算法误写成浮点高斯消去的错误。',r'\det\begin{pmatrix}0&1\\1&0\end{pmatrix}=-1,\quad\det(\varnothing)=1',[rcof])],
 ['理解I−B的固定向量并正确取既有余子式','区分闭辫Burau与一般图Fox矩阵的适用假设','手算八字结并比较单位等价的独立结果'],['alexander-fixed-vector','alexander-matrix'])
deepen('alex-unit',[
 sec('iteration04-unit-support','完整证明：Laurent整数环的单位只有±tᵏ','proof','设非零Laurent多项式p的最低最高指数为m、M，q为n、N。整数无零因子，乘积最低项系数是各自最低项系数之积，最高项同理，所以pq的支撑端点为m+n、M+N。若pq=1，两者都为0，相减得(M−m)+(N−n)=0。两个宽度非负，故各为0：p=a tᵐ、q=b t⁻ᵐ，ab=1，于是a=b=±1。反过来±tᵐ显然有逆。',r'\Lambda^\times=\{\pm t^k:k\in\mathbb Z\}',[rcof],theorem='laurent-integer-units',status='complete'),
 sec('iteration04-unit-unique-detailed','完整证明：对称且在1为1的代表唯一','proof','设p、q非零且同单位类，q=εtᵏp，ε=±1，并都满足反演对称、在1处为1。若p的支撑端点为m、M，对称性给m=−M；q的端点为m+k、M+k，对称性给m+k=−M−k，与前式相减得2k=0，故k=0。再代入t=1得1=ε·1，故ε=1、q=p。该论证证明存在时的唯一性；任意Laurent多项式不一定有这种代表，存在性需要Alexander理论。',r'q=\varepsilon t^k p,\quad p(t)=p(t^{-1}),\ q(t)=q(t^{-1}),\ p(1)=q(1)=1\Longrightarrow q=p',[rcof],theorem='alexander-unit-normalization',status='complete'),
 sec('iteration04-unit-invalid','不要为了对称而修改错误数据','example','p=1+2t的支撑中心是1/2，不能用整数次幂移到中心0，而且p(1)=3；它不满足本轮单结规范条件。p=t⁻¹+1+t虽然已经对称，却在1处为3，同样应拒绝。p=−t⁻²+3t⁻¹−1的中心为−1、在1处为1，乘t合法得到八字规范值。算法应返回具体失败理由，而不是把系数平均成一个“对称答案”。',r't(-t^{-2}+3t^{-1}-1)=3-t-t^{-1}',[rcof]),
 sec('iteration04-unit-seifert-burau-link','继续到手术：同一个曲面还有另一个用途','explanation','Seifert曲面不仅给Alexander矩阵的一个呈示，也在边界环面上选出首选零链接纬线。因此从本课继续学习 exterior-peripheral、primitive-slopes 与 dehn-filling-group 是同一数学主线：先理解覆盖中的模，再把经纬线关系用于填充。多项式相同不能判断手术流形相同；手术需要外围数据，而不仅是Δ。',refs=[ref('martelli-geometric-topology-2025','§11.3.2，p.356；此前核读','Seifert曲面与首选纬线')])],
 ['证明Laurent整数环单位与规范代表唯一性','独立检查对称性和在1的值并拒绝异常结果','解释Fox、Burau、Seifert原始式为何允许不同单位因子'],['alexander-module','alexander-unit-normalization'])
# Explicitly match the retained finite-preset labels to the new general tracer.
for l in new:
 if l['id'] in ['diagram-wirtinger','fox-alexander-matrix']:
  l['sections'].append(sec('general-tracer-labels','一般图追踪器的实际标签对照','example','保留的有限预设按x、y、z排序；新一般图追踪器按下穿出发事件给x₁、x₂、x₃。在同一σ₁³图上，显式对应为x=x₁、y=x₃、z=x₂。按新列序，三行为(−1,t,1−t)、(1−t,−1,t)、(t,1−t,−1)。新矩阵删第三行第三列得1−t+t²；旧列序删第三列是另一个参考经线，给−1+t−t²，两者单位等价。当前自定义图应使用屏幕实际生成的标签，不能强制套这套固定对应。',r'J_{\rm general}=\begin{pmatrix}-1&t&1-t\\1-t&-1&t\\t&1-t&-1\end{pmatrix}',[rrow]))
# Precisely matched Lean bridges: the module proves the common-meridian abelianized calculus.
fox=next(l for l in new if l['id']=='fox-calculus')
fox['sections'].insert(8,sec('fox-abelianized-product','已形式化的精确版本：交换化后的乘积规则','theorem','设F(S)为自由群，R为交换环，t∈R为给定单位，φ把每个正生成元送到t。交换化Fox导数D̄ⱼ满足D̄ⱼ(uv)=D̄ⱼ(u)+φ(u)D̄ⱼ(v)。本项目Lean从有向字的递归定义与自由消去兼容性构造到Mathlib.FreeGroup的下降，证明的正是这个交换系数版本；非交换群环中的一般Fox定理仍须另行形式化。',r'\overline D_j(uv)=\overline D_j(u)+\phi(u)\overline D_j(v)',[rfox],theorem='abelianized-fox-product-rule',status='complete'))
fox['sections'].insert(9,sec('fox-abelianized-fundamental','已形式化的精确版本：交换化基本公式','proof','把前文逐前缀相消的证明施加到交换环R：每个字母的值为t或其逆，局部差等于该字母导数乘(t−1)。相加即得φ(w)−1=(∑ⱼD̄ⱼ(w))(t−1)。这里生成元集合有限，保证求和是有限和；在Λ中取φ(w)=t^{exp(w)}便得到程序使用的检查等式。Mathlib.FreeGroup上的乘积与逆元规则已经单独构造，因而这一条代码不只是在一张固定三叶矩阵上验算。',r'\phi(w)-1=\left(\sum_j\overline D_j(w)\right)(t-1)',[rfox],theorem='abelianized-fox-fundamental-identity',status='complete'))
lean_by_section={
 'fox-abelianized-product':['KnotLab.FoxDerivative.groupDerivative_mul'],
 'fox-abelianized-fundamental':['KnotLab.FoxDerivative.group_fundamental_identity'],
 'fox-positive-row':['KnotLab.FoxDerivative.wirtinger_positive'],
 'fox-negative-row':['KnotLab.FoxDerivative.wirtinger_negative','KnotLab.FoxDerivative.wirtinger_row_sum'],
}
for s in fox['sections']:
 if s['id'] in lean_by_section:s['lean']=lean_by_section[s['id']]
fox['lean']=sorted({x for v in lean_by_section.values() for x in v})
fox['evidence']['kind']='mixed'
fox['evidence']['scope']='非交换群环Fox理论有完整纸面推导；Lean实际证明共同经线交换化后的FreeGroup导数、正负局部行和行和零。两种范围分别注册。当前TypeScript执行未获得完整实时形式证书。'
# Add sources actually inspected; one requested course is recorded honestly as metadata-only.
new_sources=[
 dict(id=U,authors=['苏黎世大学 MAT723 课程讲义'],title='Introduction to Knot Theory — 4.1 Fox calculus',year=2018,url='https://user.math.uzh.ch/vorlesungen/mat723/fs19/web/1.Lecture%20notes/9.Fox%20calculus.pdf',readStatus='read',locators=['§4.1，Definitions 4.1、4.4、Example 4.5、Proposition 4.6，PDF pp.1–2','Definition 4.9，pp.3–4；Observation 4.17，pp.8–9'],supports=['群环、Fox导数与关系矩阵的标准定义','正负共轭关系的微分；符号依本项目重新推导'],lessonIds=[],nodeIds=[],licenseNote='仅链接原文；课程、证明与排版为原创组织，不随包分发该PDF或其图片。',readNote='2026-12-04实际核读所列PDF正文。扉页日期为16/04/2018，URL位于fs19课程目录；官方2019课程名录显示任课教师Krzysztof Putyra，但此PDF未单独署名，作者栏不推断个人作者。原文存在若干排印/索引笔误，项目按关系字独立推导而不逐字照录。未声称运行第三方软件。'),
 dict(id=G,authors=['Peter S. Ozsváth','András I. Stipsicz','Zoltán Szabó'],title='Grid Homology for Knots and Links — author preliminary version',year=None,url='https://web.math.princeton.edu/~petero/GridHomologyBook.pdf',readStatus='read',locators=['§2.4.1，印刷 pp.29–30，Theorem 2.4.16','§11.5–11.5.1，印刷 pp.199–202，Theorem 11.5.5、Corollary 11.5.6'],supports=['Fox矩阵、子式与Alexander不变量的联系','甲板作用与绝对/相对Alexander模的区别'],lessonIds=[],nodeIds=[],licenseNote='作者公开预版声明禁止未经许可改编或转载原稿；这里只链接来源并提供独立原创数学讲解，不附第三方全文或图片。',readNote='2026-12-04实际核读作者Princeton公开预版的题名、作者及指定段落。只记录本次读取版本的章节和印刷页，不猜测PDF发布日期，也不把书中未证明而转引的结论声称为本项目完整机证。书中Jacobi矩阵有行列转置约定；本项目始终行标关系、列标生成元，链映射用Jᵀ。'),
 dict(id='cha-geometric-topology-2026',authors=['Jae Choon Cha'],title='Math 422 Introduction to Geometric Topology — Spring 2026',year=2026,url='https://gt.postech.ac.kr/~jccha/intro-geom-top-2026-spring/',readStatus='metadata-only',locators=['官方索引：Chapter6自由群与表示；Chapter7 van Kampen；Chapter10 Wirtinger；Chapter11 Alexander'],supports=['列为后续逐章补读路线，不作为尚未核读证明的依据'],lessonIds=[],nodeIds=[],licenseNote='仅链接官方课程，不分发讲义或图片。',readNote='2026-12-04官方搜索索引核对章节目录和春季版本；直接打开课程首页及Chapter6/10/11正文返回访问错误，故本记录仅题录，不计已核读，不在证明正文作为依据。不能把其Chapter11默认说成Fox–Laurent余子式路线。')
]
for s in new_sources:
 sources=[x for x in sources if x['id']!=s['id']]+[s]
h=next(s for s in sources if s['id']==H)
for loc in ['§1.2，pp.40–42：Free Products of Groups（Iteration04补读）']:
 if loc not in h['locators']:h['locators'].append(loc)
if 'Iteration04实际补读' not in h['readNote']:h['readNote']+=' Iteration04实际补读作者Cornell ATch1.pdf §1.2印刷pp.40–42，核对自由积、约化字与自由群定义。'
source_url={s['id']:s['url'] for s in sources}
# Published graph nodes: definitions and key results, with hand-curated dependency kinds.
specs=[
 ('free-group','自由群与约化字','Free groups and reduced words','definition','自由群F(S)由生成元及形式逆的约化字组成；乘法是拼接后自由消去，并满足任意生成元赋值唯一延拓的泛性质。','走路次序保留下来，只有紧邻的折返可以直接消去。',r'F(S),\quad R(uv)',[],['group-presentation','fox-derivative'],'free-groups','group-presentation',rfree),
 ('group-presentation','群表示与正规闭包','Group presentations and normal closure','definition','群表示⟨S∣R⟩定义为自由群F(S)对关系字集合R的正规闭包取商；其同态由满足全部关系的生成元赋值唯一决定。','一个关系在任意接入路径下的共轭也必须成为单位。',r'\langle S\mid R\rangle=F(S)/\langle\!\langle R\rangle\!\rangle',['free-group'],['wirtinger-presentation','group-ring'],'group-presentations','wirtinger-presentation',rvan),
 ('group-ring','群环与经线交换化','Group rings and meridional abelianization','definition','群环ℤ[F]是以群元素为基的有限整数线性组合；经线同态xᵢ↦t诱导到Laurent环ℤ[t,t⁻¹]的环同态。','先保留非交换路径，再把每个前缀送到其覆盖层数。',r'\mathbb Z[F]\longrightarrow\mathbb Z[t,t^{-1}]',['free-group'],['fox-derivative','alexander-module'],'fox-calculus','fox-derivative',rfox),
 ('fox-derivative','Fox自由微分','Fox free differential calculus','construction','Fox导数在自由群元素上满足Dⱼ(uv)=Dⱼ(u)+uDⱼ(v)、Dⱼ(xᵢ)=δᵢⱼ，并由自由消去兼容性定义在自由群上。','导数记录路径在哪个前缀处使用指定生成边，因而能生成覆盖的边界矩阵。',r'D_j(uv)=D_j(u)+uD_j(v)',['free-group','group-ring'],['fox-product-rule','fox-fundamental-identity','fox-wirtinger-row'],'fox-calculus','alexander-matrix',rfox),
 ('fox-product-rule','Fox乘积与逆元公式','Fox product and inverse rules','proposition','对自由群F中的u,v，群环Fox导数满足Dⱼ(uv)=Dⱼ(u)+uDⱼ(v)及Dⱼ(u⁻¹)=−u⁻¹Dⱼ(u)。这里声明的是非交换群环版本。','后半段路径的每个贡献都必须先乘上前半段的路径前缀。',r'D_j(u^{-1})=-u^{-1}D_j(u)',['fox-derivative'],['fox-fundamental-identity','fox-wirtinger-row'],'fox-calculus','fox-wirtinger-row',rfox),
 ('fox-fundamental-identity','Fox基本公式','Fundamental identity of Fox calculus','proposition','对有限生成自由群F(x₁,…,xₙ)中的w，群环恒等式w−1=∑ⱼDⱼ(w)(xⱼ−1)成立；共同经线交换化版本另有精确Lean证明。','沿字的连续前缀相减，所有中间点成对抵消，只剩终点减起点。',r'w-1=\sum_jD_j(w)(x_j-1)',['fox-product-rule'],['fox-wirtinger-row','alexander-module'],'fox-calculus','alexander-matrix',rfox),
 ('fox-wirtinger-row','Wirtinger关系的Fox矩阵行','Fox row of a Wirtinger relator','proposition','若r=o^εu o⁻εv⁻¹，ε=±1，每个经线生成元映到t，则交换化Fox向量为(1−t^ε)e_o+t^εe_u−e_v。三个角色允许标签重复，贡献必须相加。','一个局部交叉产生四个前缀贡献，合并到真实弧列后得到稀疏关系行。',r'\overline D(r)=(1-t^\varepsilon)e_o+t^\varepsilon e_u-e_v',['fox-product-rule','wirtinger-presentation'],['alexander-matrix'],'fox-calculus','alexander-matrix',rrow),
 ('alexander-module','无限循环覆盖的Alexander模','Alexander module of the infinite cyclic cover','definition','对S³中定向单结，取经线指数同态核对应的覆盖Ẽ。A_K=H₁(Ẽ;ℤ)，并由甲板生成元t给出Λ=ℤ[t,t⁻¹]模结构；它不同于直接由Fox矩阵呈示的相对模。','普通H₁只记总绕数，覆盖先分开各层，再保留循环在层间平移的关系。',r'A_K=H_1(\widetilde E;\mathbb Z)',['abelianization-h-one','knot-exterior','group-ring'],['alexander-matrix','alexander-cofactor-theorem'],'alexander-module','alexander-matrix',rmod),
 ('alexander-matrix','Fox–Alexander矩阵','Fox–Alexander matrix','construction','对实际单结Wirtinger关系r_c，以交叉为行、经线生成元为列，J_cj=ab(∂r_c/∂x_j)；链边界矩阵为其转置Jᵀ，每行坐标和为零。','每一格都有关系字、字母位置和前缀层数作为可追踪来源。',r'J_{cj}=\operatorname{ab}(\partial r_c/\partial x_j)',['fox-wirtinger-row','alexander-module'],['alexander-cofactor-theorem','alexander-unit-normalization'],'fox-alexander-matrix','alexander-cofactor-theorem',rrow),
 ('alexander-cofactor-theorem','单结Wirtinger余子式定理','Wirtinger cofactor theorem for knots','theorem','对驯单结正则平面图的标准经线Wirtinger–Fox方阵，删除任一行与列所得行列式代表Alexander单位类；该命题不适用于任意群表示或未验证的抽象矩阵。','删行来自平面关系冗余，删列来自覆盖边界核的差基，二者理由不同。',r'\Delta_K(t)\doteq\det J^{\widehat c,\widehat j}',['alexander-matrix','wirtinger-presentation'],['alexander-unit-normalization','seifert-matrix-check'],'fox-alexander-matrix','alexander-unit-normalization',rcof)
]
for i,name,eng,kind,statement,intuition,formula,pre,related,lid,use,reference in specs:
 nodes=[n for n in nodes if n['id']!=i]
 nodes.append(dict(id=i,name=name,english=eng,kind=kind,topic='群与Alexander理论',statement=statement,intuition=intuition,formula=formula,prerequisites=pre,related=related,sources=[source_url[reference['sourceId']]],lean=None,experiment='alexander' if 'alexander' in i or 'fox' in i else 'wirtinger'))
 l=next(l for l in new if l['id']==lid)
 chosen=[s for s in l['sections'] if s.get('theoremId')==i]
 if i=='free-group':chosen=[s for s in l['sections'] if s['id'] in ['free-word-definition','free-normal-form-proof','free-group-operation','free-universal-proof']]
 if i=='group-presentation':chosen=[s for s in l['sections'] if s['id'] in ['presentation-definition','presentation-universal-proof','presentation-word']]
 if i=='group-ring':chosen=[s for s in l['sections'] if s['id'] in ['fox-group-ring','fox-rules','fox-prefix']]
 if i=='fox-derivative':chosen=[s for s in l['sections'] if s['id'] in ['fox-rules','fox-inverse','fox-cancellation','fox-prefix']]
 if i=='fox-product-rule':chosen=[s for s in l['sections'] if s['id'] in ['fox-rules','fox-inverse']]
 if i=='alexander-module':chosen=[s for s in l['sections'] if s['id'] in ['module-definition','module-chain-complex','module-homology','module-kernel-proof','module-relative']]
 if i=='alexander-matrix':chosen=[s for s in l['sections'] if s['id'] in ['matrix-data','matrix-delete-column-proof','matrix-trefoil','matrix-trefoil-determinant']]
 teaching[i]=dict(aliases=[eng,name,i],figure=dict(caption='本课原创公式图解；可从对应课程进入实际绘图与精确计算。',panels=[['定义与对象','math',formula],['下一步','math',r'\mathbb Z[F]\to\Lambda=\mathbb Z[t,t^{-1}]']]),steps=[dict(title=s['title'],text=s['body'],**({'formula':s['formula']} if s.get('formula') else {}),**({'references':s['references']} if s.get('references') else {})) for s in chosen],uses=dict(summary='在完整学习路径中解释从有向结图到群与精确Alexander计算的这一环。',example=l['workedExample']['title'],entry=use),references=[reference],proofScope='详见课程与统一定理页：非交换Fox理论、交换化形式化、经典拓扑输入与具体例题分别标记。')
# Deduplicate/reinforce explicit conceptual and proof dependencies without calling them Lean output.
new_edges=[
 ('free-group','group-presentation','prerequisite','先有自由字和泛性质，再给关系的正规闭包。'),
 ('group-presentation','wirtinger-presentation','prerequisite','交叉关系只有在群呈示定义下才确定一个商群。'),
 ('group-ring','fox-derivative','prerequisite','Fox导数的值位于群环，随后才交换化。'),
 ('fox-product-rule','fox-fundamental-identity','used-in-proof','前缀展开使基本公式成为望远镜求和。'),
 ('fox-fundamental-identity','alexander-matrix','used-in-proof','交换化基本公式说明关系行落入一维边界核。'),
 ('fox-wirtinger-row','alexander-matrix','computed-by','Alexander矩阵由逐交叉的真实局部行组装。'),
 ('wirtinger-presentation','alexander-module','used-in-proof','呈示群识别与经线映射确定覆盖的基本群。'),
 ('alexander-module','alexander-cofactor-theorem','used-in-proof','边界核的差基解释删列，模的方阵呈示解释行列式。'),
 ('alexander-cofactor-theorem','alexander-unit-normalization','prerequisite','先得到正确单位类，才有意义选择规范代表。'),
 ('alexander-module','meridian-longitude','applied-in','共同经线方向和Seifert曲面把覆盖学习连接到外围结构。'),
 ('van-kampen','wirtinger-presentation','used-in-proof','上下半空间粘合给局部共轭关系。'),
 ('van-kampen','surgery-group','used-in-proof','填充粘合将边界斜率加入正规关系。')]
# computed-by relation must have the result as subject.
new_edges=[('alexander-matrix','fox-wirtinger-row',k,d) if a=='fox-wirtinger-row' and k=='computed-by' else (a,b,k,d) for a,b,k,d in new_edges]
edge_keys={(r['from'],r['to'],r['type']) for r in relations}
for a,b,k,d in new_edges:
 if (a,b,k) not in edge_keys:relations.append(dict(**{'from':a,'to':b,'type':k},description=d));edge_keys.add((a,b,k))
# Keep the existing traditional eight chapters, add the six authored lessons at purposeful locations.
for chapter in chapters:
 additions=[l for l in new if (chapter['id']=='topology-bridge' and l['id'] in ['free-groups','group-presentations']) or (chapter['id']=='knot-exteriors' and l['id']=='diagram-wirtinger') or (chapter['id']=='alexander' and l['id'] in ['fox-calculus','alexander-module','fox-alexander-matrix'])]
 new_ids={l['id'] for l in additions};existing=[l for l in chapter['lessons'] if l['id'] not in new_ids]
 if chapter['id']=='knot-exteriors':chapter['lessons']=existing[:1]+additions+existing[1:]
 else:chapter['lessons']=additions+existing
all_lessons=[l for c in chapters for l in c['lessons']]
# Sources link only to actual direct references; references are not assigned across entire courses by proximity.
for source in sources:
 for l in all_lessons:
  rr=l.get('references',[])+[r for s in l.get('sections',[]) for r in s.get('references',[])]+[r for s in l.get('workedExample',{}).get('steps',[]) for r in s.get('references',[])]
  if any(r['sourceId']==source['id'] for r in rr) and l['id'] not in source['lessonIds']:source['lessonIds'].append(l['id'])
 for n in nodes:
  if any(r['sourceId']==source['id'] for r in teaching[n['id']].get('references',[])) and n['id'] not in source['nodeIds']:source['nodeIds'].append(n['id'])
for name,value in [('curriculum.json',chapters),('nodes.json',nodes),('teaching.json',teaching),('relations.json',relations),('sources.json',sources)]:save(name,value)
print(json.dumps(dict(lessons=len(all_lessons),nodes=len(nodes),relations=len(relations),newLessonIds=[l['id'] for l in new],authoredCharacters=sum(len(s['body']) for l in new for s in l['sections'])),ensure_ascii=False))
