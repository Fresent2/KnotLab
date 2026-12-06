"""Idempotent Iteration07 additions. Preserves every pre-existing lesson/section/exercise.
This author source never writes theorem review, Lean, knowledge nodes, or graph edges.
"""
from pathlib import Path
import json
from direction_errata import apply_direction_errata

ROOT = Path(__file__).resolve().parents[3]
DATA = ROOT / 'data/knowledge'
MARK = '（第七轮）'
CORE = ['read-diagram','local-moves','crossing-arrows','diagram-wirtinger','fox-calculus','alexander-module','fox-alexander-matrix','alex-unit']
def ref(source, locator, supports):
    return {'sourceId':source,'locator':locator,'supports':supports}
ROBERTS = ref('roberts-knotes-2015','§2.1–2.3，印刷pp.14–21；§8.4，Theorem8.4.4，pp.125–126','嵌入、结图与经线呈示的经典背景；本课数值运动与证据算法另列自身范围')
FOX = ref('uzh-fox-calculus-2018','§4.1，Definitions4.1、4.4与Proposition4.6，PDF pp.1–2；Observation4.17，pp.8–9','左Fox导数和逆字母规则；局部关系按本项目端口约定独立重算')
GRID = ref('ozsvath-stipsicz-szabo-grid-book','§11.5–11.5.1，印刷pp.199–202，Theorem11.5.5及Corollary11.5.6','覆盖的一阶同调、相对模与Fox呈示；本课逐胞腔推导不把引文中的未证明结论冒称原文已证')
HATCHER = ref('hatcher-algebraic-topology-2002','§1.2，Proposition1.26，p.50；§1.3，Theorem1.38，p.67及Proposition1.39，p.71；§2.A，Theorem2A.1，pp.166–168','附胞腔、覆盖与一阶Hurewicz；课程中的模同构还核对deck作用')
COLLINS = ref('collins-seifert-2007','2013-07-30修订版，§2.1，PDF pp.3–5，尤其p.5正推离定义','正法向与推离配对；原文推离第二个指标，本项目推离第一个指标，因此两矩阵互为转置')

def sec(key,title,body,kind='explanation',formula=None,figures=None,references=None,theorem=None,status=None):
    result={'id':'iteration07-'+key,'title':title,'kind':kind,'body':body}
    if formula: result['formula']=formula
    if figures: result['figures']=figures
    if references: result['references']=references
    if theorem: result['theoremId']=theorem
    if status: result['proofStatus']=status
    return result

S={}
S['read-diagram']=[
sec('space-path-question','新的问题：两个合法模型之间，经过了什么？',
r'设你把同一个控制点从 $V_0$ 改到 $V_1$，其余点保持不动。旧的嵌入检查回答“提交后的折线是否自交”；现在还要回答“按指定路径移动时是否曾经自交”。这是两个不同的量词：端点检查只看 $\tau=0,1$，连续运动要求每个 $\tau\in[0,1]$ 都合法。先后两次得到相同的 Jones 或 Alexander 值，也不能填补中间时刻的空白。'+'\n\n'+
r'本轮从一类明确运动开始：$V(\tau)=(1-\tau)V_0+\tau V_1$，相邻点 $A,B$ 不动，两条运动边为 $[A,V(\tau)]$ 与 $[V(\tau),B]$，其余边固定。界面中的验证模式只处理其声明的单点直线运动类别；自由编辑仍可用于建模，但不自动获得同一见证。',references=[ROBERTS]),
sec('space-path-definition','把时间参数也写入数学对象',
r'对原折线的每个固定参数点，规定它在一条边上的仿射比例不随时间改变，得到映射 $F:|K|\times[0,1]\to\mathbb R^3$。例如相邻边上的点写成 $F(s,\tau)=(1-s)A+sV(\tau)$。连续性由这个公式直接得到，但单射性需要另外证明：不同分支或不相邻边上的两个参数点不能在同一时刻重合。'+'\n\n'+
r'“路径中的每条曲线都是嵌入”是曲线同痕的条件；把它延拓为整个周围空间的环境同痕还要使用适当的同痕延拓定理。本轮几何检查器首先给指定运动的有限充分条件及其见证，没有把一般延拓定理或数值投影同时放进 Lean 认证。读者应逐层记录结论，而不是把所有绿色状态统称为“结型已形式化证明”。',
kind='definition',formula=r'F(s,\tau)=(1-s)A+s\bigl((1-\tau)V_0+\tau V_1\bigr)',references=[ROBERTS]),
sec('space-midpoint-counterexample','手算反例：起点和终点均嵌入，中途却穿过另一分支',
r'取 $A=(-2,0,0)$、$V_0=(0,0,-1)$、$B=(2,0,0)$，把 $V_0$ 移到 $V_1=(0,0,1)$。另一分支包含固定边 $Q=(0,-1,0)$ 到 $R=(0,1,0)$。完整的两个闭分支与其余点在图的输入记录中保存；它们在起点、终点均通过嵌入检查。'+'\n\n'+
r'运动点为 $V(\tau)=(0,0,2\tau-1)$，固定边参数点为 $(1-r)Q+rR=(0,2r-1,0)$。令两者相等，得到 $\tau=r=1/2$，共同点是原点。只检查两个端点会漏掉它；若采样时刻恰好不包含 $1/2$，采样也会漏掉它。碰撞发生在不同分支之间，即使该点是运动分支的顶点，也不属于“相邻边允许共享顶点”的例外。',
kind='example',figures=['motion-intermediate-collision']),
sec('space-evidence-ladder','实验：按证据层次记录一次操作',
r'在空间实验中先保存起始模型，选择验证局部变形，分别尝试安全、阻挡和临界案例。记录输入点、目标点、状态、阻挡边及精确时间（若有），再改变观察视角，确认这些数学字段未随相机变化。对被阻挡的操作，检查当前模型仍是原模型。'+'\n\n'+
r'最后把同一模型投影、提取四端口图并计算多项式。你的记录应区分四行：运动充分条件是否被核验；当前投影证据是否完整；组合代数是否重算；当前 Fox 主张是否真正收到本机 Lean 回执。后面三行不能倒推第一行。下一课将把这条连续运动压成两个扫掠三角形，再说明为何必须逐个检查固定边。')
]
S['local-moves']=[
sec('motion-swept-triangle','从无限多个时刻到两个扫掠三角形',
r'对固定端点 $A$ 和线性移动的 $V(\tau)$，边 $[A,V(\tau)]$ 的所有点组成三角形 $\operatorname{conv}\{A,V_0,V_1\}$。这里三角形不是图上凭直觉圈出的安全区域，而是由运动公式精确确定的集合。另一条相邻边对应 $\operatorname{conv}\{B,V_0,V_1\}$；三角形相交不自动表示同一时刻两边碰撞，因为扫掠集合暂时忘掉了时间。'+'\n\n'+
r'若两扫掠三角形都与所有不允许接触的固定边不交，则这部分碰撞在任何时刻都不可能发生。还必须检查零长边、运动的两条相邻边之间的退化，以及在 $A,B$ 处与固定邻边的允许端点接触。只查三角形内部、漏掉边界，不能构成完整充分条件。',
kind='definition',figures=['motion-swept-safe']),
sec('motion-barycentric-proof','逐步推导：重心坐标如何恢复碰撞时刻',
r'把三角形中的一点写成 $X=aA+bV_0+cV_1$，其中 $a,b,c\ge0$ 且 $a+b+c=1$。若 $b+c>0$，取 $s=b+c$ 与 $\tau=c/(b+c)$，便有 $X=(1-s)A+sV(\tau)$，因此它确实在某时刻的运动边上。反过来，运动边参数给出 $a=1-s$、$b=s(1-\tau)$、$c=s\tau$，均非负且和为1。'+'\n\n'+
r'当 $b+c=0$ 时只剩固定点 $A$，此时不能除以零恢复唯一时间；它在所有时刻都出现。若相交点来自一条固定边，还要核对该固定边的参数在 $[0,1]$。至此得到的是明确的时空碰撞候选；允许邻接端点、边退化和其他边对仍须按输入结构分别处理。',
formula=r's=b+c,\qquad \tau=\frac{c}{b+c},\qquad X=(1-s)A+sV(\tau)'),
sec('motion-safety-contract','“通过”“碰撞”“不确定”回答不同的问题',
r'安全案例把五边形顶点 $V=(0,2,0)$ 抬到 $(0,2,1)$，其余点为 $(-2,0,0),(2,0,0),(2,-2,0),(-2,-2,0)$。对这份完整输入，检查器核对两扫掠三角形及必要邻接条件，才给出通过。图中的颜色只是区分两个真实三角形；没有根据起终点多项式相同来决定状态。'+'\n\n'+
r'临界案例把同一顶点改到 $(1/2,5/2,10^{-12})$，扫掠三角形非常接近退化。若当前保守策略无法给出所需严格裕度，结果是不确定，而不是已经发现碰撞。精确有理数运算可以避免符号舍入，但不会自动补足一个实现尚不处理的几何类别；阈值、复杂度上限和支持范围必须一起阅读。',
figures=['motion-boundary-uncertain']),
sec('motion-local-global-boundary','局部充分条件与全局 Reidemeister 定理的接口',
r'一份通过的运动见证绑定原模型、被移动顶点、目标点、固定边集合及算法版本。它可以解释这一条指定路径为何满足检查条件，不能认证任意拖动、多个点同时移动或未保存的另一条路径。两次已核验的小运动可以顺序执行；第二次必须以第一次的真实终点重新构造输入，不能复用旧的三角形。'+'\n\n'+
r'Reidemeister 定理解决的是空间同痕与平面局部变换之间的一般桥梁。这里的三角扫掠方法为一种空间操作提供可复核条件，没有证明所有同痕都能由本工具操作产生，也没有把完整 Reidemeister 定理简化成有限采样。课程继续沿用统一定理页中的实际证明状态。',
references=[ROBERTS],theorem='reidemeister-theorem',status='conditional'),
sec('motion-lab-three-cases','实验任务：先预测，再读取阻挡见证',
r'分别加载三个运动案例，在提交前用纸笔预测结果。安全例应能解释每个三角形位于哪里；碰撞例应先算出 $\tau=1/2$；临界例应说明为什么“不确定”不能反证该运动非法。完成后撤销和重做安全操作，比较起终点坐标，不把相机重置当成几何撤销。'+'\n\n'+
r'尝试仅旋转观察相机，再查看原见证；尝试修改另一个控制点，再检查旧见证是否仍适用。前一操作不改变数学路径，后一操作改变了固定障碍集合。由此可理解为什么见证必须绑定完整输入，而不是只保存一个布尔值。')
]
S['crossing-arrows']=[
sec('projection-evidence-contract','投影证据必须保存哪些可重算的量',
r'一个交叉证据首先指出两条真实空间边及其稳定端点 ID，再给出边参数 $s,r$、同一个二维交点、两边插值深度、上下穿、方向和四端口的逆时针次序。只保存交叉图标或一个正负号不够：这些字段应能从原坐标和同一个投影基重新推导。'+'\n\n'+
r'正交基采用 $u\times v=n$，平面坐标为 $(p\cdot u,p\cdot v)$，深度为 $p\cdot n$。对有限精度输入，本轮核验的是所保存 binary64 数的精确有理解释及该线性投影；三角函数得到的数值基并不因此变成代数上恰好正交的符号基。必须检查其定向和允许误差，不能把这份证据称为所有邻近角度的证明。',
kind='definition',references=[ROBERTS]),
sec('projection-local-hand-calculation','局部手算：参数、深度、端口和符号用同一输入',
r'本图使用一份独立的局部有理输入，不冒称整条三叶：上边从 $(-2,0,1)$ 指向 $(2,0,1)$，下边从 $(0,-2,-1)$ 指向 $(0,2,-1)$，基为标准 $(x,y,z)$。投影交点是原点，解得 $s=r=1/2$，深度为 $1$ 与 $-1$，故第一条边上穿。按两条有向切向量计算行列式得16，为正交叉。'+'\n\n'+
r'图选择东端为端口0，再逆时针编号北1、西2、南3。因此入端是2和3，出端是0和1，上穿端口是0、2。按本项目 PD 规则从入射下穿端3开始逆时针读，端口顺序是3、0、1、2；这些数字是本图的局部端口号，不是完整闭结的全局弧编号。端口起点可以循环重标，但上穿奇偶、方向和配对必须一起运输。',
kind='example',figures=['projection-evidence-ports'],formula=r'\det\begin{pmatrix}4&0\\0&4\end{pmatrix}=16>0'),
sec('projection-completeness','为什么逐条核对现有交叉仍然不够',
r'假设有人提供两条真实边的正确交叉参数，却故意漏掉另一个交叉。逐条检查所提供的记录会全部通过，但得到的 Diagram 已不是原模型的投影。完整性要求重新枚举所有应检查的空间边对，对投影内部横截相交、无交、允许邻接以及退化分别给出一致结果。'+'\n\n'+
r'图中的三条局部边共有三对：水平边分别与两条竖边相交，竖边之间平行且分离。只报告左交叉的清单仍含一个完全正确的记录，却不完整。独立核验器必须同时拒绝漏项、重复项、伪造边 ID、过小深度差以及与原顺序不一致的端口；它不能直接信任生产提取器声称的“交叉总数”。',
figures=['projection-pair-completeness']),
sec('projection-stability-boundary','一个有效方向与方向邻域不是同一结论',
r'固定输入与固定基的证据回答“此处有什么交叉”。在若干相近角度重复通过，可以作为稳定性实验，但有限样本不等于所有中间角度都满足横截和深度条件。若要认证一个角度邻域，还必须给出对整个邻域成立的参数、距离和行列式下界。'+'\n\n'+
r'例如深度差在当前角度为正，旋转后可能变小；交点参数也可能靠近端点。某个邻近方向被拒绝并不说明原空间结自交，只说明该方向没有得到当前规则所需的正则图。寻找邻近正则投影只改变数学投影设置，不能移动空间曲线去掩盖退化。'),
sec('projection-evidence-lab','实验：把证据看作可被反驳的有限对象',
r'在三叶上导出当前投影证据，选一个交叉手算其边参数与深度差。保留原文件，再分别删除一条记录、交换上下穿、修改一个端点 ID。正确的核验应拒绝篡改；恢复原输入后应重新计算并核验，而不是导入历史“已接受”字段。'+'\n\n'+
r'最后锁定投影，只旋转观察相机，确认同一数学投影的记录保持一致；再主动改变投影角度，确认旧证据不被挂接到新输入。新图可以有不同的交叉数、PD 或 writhe，规范不变量的相等是后续代数检查，不是投影证据完整性的替代品。')
]
S['diagram-wirtinger']=[
sec('wirtinger-handles','把经线的接柄改变写成一个可检验的共轭',
r'取共同基点 $*$、一条从 $*$ 到小经线起点的路径 $a$，以及链接数为 $+1$ 的几何正经线圈 $\mu$。正经线基点环路是 $g=a\mu a^{-1}$，程序生成元则为 $x=g^{-1}$；两者都不是结上彩色弧本身。若先走基点闭路 $h$ 再沿 $a$，新接柄为 $ha$，新的正经线基点环路是 $(ha)\mu(ha)^{-1}=hgh^{-1}$；程序标签相应变成 $hx h^{-1}$。这一等式只用路径连接和逆路径，不把结上的两条弧相加。'+'\n\n'+
r'图仅表现基点路径的改变及其绕障碍方式，不声称给出整条结外部的胞腔分解。在图上方基点、路径从左到右及当前交叉符号下，几何关系是 $\mu_v=\mu_o^{-\varepsilon}\mu_u\mu_o^\varepsilon$；对各基点环路取逆，程序标签才满足 $v=o^\varepsilon uo^{-\varepsilon}$。接柄改变的共轭解释与全局呈示完备性应分开核查。',
figures=['meridian-handle-change'],references=[ROBERTS,HATCHER]),
sec('wirtinger-actual-label-ledger','与空间三叶一致的三条关系，不能暗换标签',
r'在本轮保留的空间三叶样例，第一交叉的上穿、下穿入、下穿出分别为 $(x_3,x_2,x_1)$，且符号为正。于是第一关系为 $x_1=x_3x_2x_3^{-1}$；其余两条为 $x_2=x_1x_3x_1^{-1}$ 与 $x_3=x_2x_1x_2^{-1}$。这三个字来自同一份有向 Diagram，而不是把另一幅教材图的标签搬过来。'+'\n\n'+
r'第一关系写成等于单位的字是 $r_1=x_3x_2x_3^{-1}x_1^{-1}$。以列顺序 $(x_1,x_2,x_3)$ 做 Fox 计算，第一行必须为 $(-1,t,1-t)$。如果将 $x_2,x_3$ 对调，关系字与矩阵列必须同时置换；最终多项式恰好相同不足以证明中间标签正确。',
kind='example',references=[FOX]),
sec('wirtinger-completeness-checklist','完整群呈示还需要说明空间是如何拼回去的',
r'局部共轭关系证明“这些关系在真实结群中成立”，却尚未证明它们已经列出全部关系。完整的 Wirtinger 识别还要指定上方的自由经线区域、下穿通道的附着、基点接入路径，并说明剩余的高维块不再增加基本群关系。统一定理页已给出这些步骤的完整自然证明，并将几何正经线与程序逆向生成元的转换写全；本段只说明每一步的用途，不能据此把全部拓扑识别称为已形式化。'+'\n\n'+
r'同样，删除某条关系不能仅因“交叉数等于弧数”而成立。须有一个来自真实平面分解的关系恒等式，证明被删除的关系属于其他关系的正规闭包。进入 Fox 课程时，这项几何冗余会诱导关系行的 Laurent 线性依赖；不能反过来从某个矩阵秩猜出完整群呈示。',
references=[ROBERTS,HATCHER],theorem='wirtinger-presentation',status='conditional'),
sec('wirtinger-handle-experiment','实验：反向、镜像与重标号分别改变什么',
r'先记录空间三叶第一关系的三种弧角色，再真正镜像空间模型。镜像例第一关系变成 $x_1=x_3^{-1}x_2x_3$，上穿程序生成元的指数变为负；其 Fox 行不是把每个系数简单乘以负一，而是 $(-1,t^{-1},1-t^{-1})$。下一课将逐字推导这个差别。'+'\n\n'+
r'若只给弧改名，几何未变，应给出明确的生成元双射并运输全部关系。若反转分支方向，经线和交叉方向的约定也要统一更新。实验的目标是解释哪个数学操作发生了，不能把所有文本变化都归结为“软件重新排了号”。')
]
S['fox-calculus']=[
sec('fox-negative-lift','镜像三叶的第一行：从负层号开始手算',
r'取真实镜像样例的第一关系 $r=x_3^{-1}x_2x_3x_1^{-1}$，列按 $(x_1,x_2,x_3)$ 排列。当前高度依次是 $0,-1,0,1,0$。第一步负字母从0退到 $-1$，贡献 $-t^{-1}e_3$；第二步贡献 $t^{-1}e_2$；第三步贡献 $e_3$；最后一步从1退回0，贡献 $-e_1$。'+'\n\n'+
r'合并相同生成元列得到 $(-1,t^{-1},1-t^{-1})$，总和为0。这个例子说明负指数来自真实向后的一层，并不是为了让结果对称而手工补出的项。图中的每一行都保存了字母、原高度、新高度和贡献，可与程序的逐字账本对照。',
kind='example',formula=r'\operatorname{ab}D r=(-1,t^{-1},1-t^{-1})',figures=['fox-prefix-lift'],references=[FOX]),
sec('fox-translated-lifts','选择另一份提升，为什么只会乘一个单位',
r'将同一个提升关系圆盘的起点从第0层移到第 $k$ 层，所有前缀高度同时增加 $k$。每个正或负贡献因此都乘 $t^k$，整行也乘 $t^k$。若反转圆盘定向，边界链再乘 $-1$。这解释了关系行中的一类单位变化，而不是只说“答案差一个幂也行”。'+'\n\n'+
r'更一般地，把总指数为0的关系 $r$ 改成共轭 $wrw^{-1}$。Fox 乘积与逆元公式中，来自 $w$ 和 $w^{-1}$ 的两部分在交换化后相消，余下 $t^{h(w)}\operatorname{ab}Dr$。这里使用了 $\operatorname{ab}(r)=1$；对总指数不为0的任意字，不能无条件套用这个简化。',
formula=r'\operatorname{ab}D(wrw^{-1})=t^{h(w)}\operatorname{ab}Dr\quad(h(r)=0)',references=[FOX]),
sec('fox-telescope-again','链条件的完整小推导：每一步只留下首尾',
r'令第 $j$ 步以前的高度为 $h$。若这步是正字母，其一链贡献为 $t^he_i$，再取边界得到 $t^h(t-1)=t^{h+1}-t^h$。若是负字母，贡献为 $-t^{h-1}e_i$，边界为 $t^{h-1}-t^h$。两种情况都恰好是“终点层的顶点减起点层的顶点”。'+'\n\n'+
r'沿整条字相加，所有中间顶点成对抵消，只剩 $t^{h(r)}-1$。关系总指数为0时，边界为0，所以每条 Fox 关系链落在 $\ker\partial_1$。这是对任意有限字的逐步推导，不只验证一条三叶关系；但“矩阵确实来自结外部”仍需要上一课的几何呈示与下一课的覆盖识别。',
formula=r'\partial_1\!\left(\sum_j(\operatorname{ab}D_jr)e_j\right)=t^{h(r)}-1',references=[FOX]),
sec('fox-prefix-experiment','实验：篡改一个负字母的层号，会在哪一步暴露？',
r'打开镜像三叶的 Fox 逐字账本，先遮住最终矩阵，只读四个字母并手填五个高度。故意把首个负字母贡献误写为 $-e_3$，再核对每一步的首尾边界：这时第一步已不等于 $t^{-1}-1$，不必等到行列式结果才发现错误。'+'\n\n'+
r'恢复正确层号，再将整个关系起点移到第2层，预测整行乘 $t^2$。这一操作是提升基选择的纸笔实验，不要求编辑器提供一个不存在的“覆盖层拖动”按钮。真实实验仍读取同一关系字；算法回执检查有限代数数据，不把这段纸笔拓扑解释伪装成已形式化空间证明。')
]
S['alexander-module']=[
sec('cover-choose-lifts','选择提升基：为什么无限多个胞腔仍给有限矩阵',
r'从一顶点呈示复形出发，令程序经线生成元 $x_i=\mu_i^{-1}$ 映到整数1；几何正经线 $\mu_i$ 映到 $-1$。覆盖的顶点记为 $v_k$，第 $j$ 类正向边从 $v_k$ 到 $v_{k+1}$。选 $v_0$ 和每类从第0层出发的边作基，正向 deck 变换 $t$ 把所有下标加1；因此 $t^ke_j$ 真正表示第 $k$ 层的那一条边。'+'\n\n'+
r'一条总指数为0的关系提升后回到同一顶点，故可以附着一份提升二胞腔，再把它的所有整数平移一并附上。这给每个原胞腔一条 deck 轨道，而不是只保留有限几层。有限图只是轨道记号；无限覆盖并没有在第2层或第3层截断。',
kind='definition',figures=['lifted-cell-boundary'],references=[GRID,HATCHER]),
sec('cover-matrix-orientation','把列向量、关系行和左模约定同时固定',
r'本课把链群写成左 $\Lambda=\mathbb Z[t,t^{-1}]$ 模，链的坐标写成列向量。软件表格 $J$ 的第 $i$ 行是第 $i$ 个关系的 Fox 系数，因此第 $i$ 个二维基胞腔的边界是这一行的转置；线性映射 $\partial_2$ 的矩阵是 $J^{\mathsf T}$。把“关系放在行里”直接说成边界矩阵为 $J$ 会交换定义域和值域。'+'\n\n'+
r'以三叶第一关系为例，$\partial_2(f_1)=-e_1+te_2+(1-t)e_3$。平移后的 $tf_1$ 的边界为 $-te_1+t^2e_2+(t-t^2)e_3$，恰好是 $t\partial_2(f_1)$。这一等变性使有限矩阵描述无限多个胞腔，而不需要逐层重新计算。',
formula=r'\Lambda^m\xrightarrow{\,J^{\mathsf T}\,}\Lambda^n\xrightarrow{\,(t-1,\ldots,t-1)\,}\Lambda',references=[FOX,GRID]),
sec('cover-chain-zero','链条件不是矩阵碰巧相乘为零',
r'几何上，二维胞腔的边界是一条闭合提升路径，沿路径相加的有向边端点会成对抵消。因此 $\partial_1\partial_2=0$。代数上，上一课对每个关系证明了 $\sum_j(\operatorname{ab}D_jr)(t-1)=t^{h(r)}-1=0$，逐行便得到同一个链条件。'+'\n\n'+
r'两种解释应指向同一个关系字和同一个提升起点。人为写一个行和为零的矩阵，也会满足这个乘积恒等式，但未必来自所研究的空间。链条件证明边界确实是循环；它本身没有证明这个复形的同调就是指定结的 Alexander 模。',
formula=r'\partial_1\partial_2=(t-1,\ldots,t-1)J^{\mathsf T}=0',references=[FOX,GRID]),
sec('cover-relative-to-absolute','相对模多出的自由方向可以显式看见',
r'直接商掉全部关系行得到 $M=\Lambda^n/\operatorname{im}J^{\mathsf T}$。边界映射下降为 $M\to(t-1)\Lambda$；其核才是绝对一阶同调。因为 $(t-1)\Lambda$ 是一个自由秩1模，可以选择某条经线边把它分裂，但这个选择并不提供一个天然指定的额外基。'+'\n\n'+
r'具体地，取 $e_n$，把 $(t-1)q$ 送到 $qe_n$ 的相对同调类。由于 $\Lambda$ 无零因子，$q$ 由 $(t-1)q$ 唯一决定；其边界正好回到 $(t-1)q$。于是可见 $M\cong A\oplus\Lambda$ 的一个选择性分裂。若直接把 $M$ 当作 $A$，就会保留一个不属于绝对 Alexander 模的自由方向。',
formula=r'0\longrightarrow A\longrightarrow M\longrightarrow(t-1)\Lambda\longrightarrow0',references=[GRID]),
sec('cover-identification-experiment','从呈示复形回到结外部：还要核对平移作用',
r'要把上面的 $A$ 认作结的 Alexander 模，需要将呈示复形与结外部的基本群识别，并对应经线指数同态。两个循环覆盖的基本群都对应该同态的核；一阶 Hurewicz 给出核的交换化。还须检查由程序生成元 $x=\mu^{-1}$ 的共轭诱导的作用对应同一个正向 deck 平移，否则只能得到阿贝尔群同构，尚未得到所需的 $\Lambda$ 模同构。'+'\n\n'+
r'统一定理页分别保存覆盖分类与覆盖链模型的当前完整论证和范围。本课不声称呈示复形与整个结外部同伦等价，也不把高阶同伦群自动设为零。实验时在三叶原始行及其乘 $t$ 的行上逐项核对链条件，再对照实际 Fox 账本；这能检查约定，却不能替代这些一般识别步骤。',
references=[GRID,HATCHER],theorem='alexander-cover-chain-model',status='conditional')
]
S['fox-alexander-matrix']=[
sec('matrix-kernel-coordinates','删列可以反向恢复：给出明确的两个映射',
r'当所有程序生成边 $x_i$ 的边界均为 $t-1$ 时，$\ker\partial_1$ 中的向量满足坐标和为0。选择 $b_i=e_i-e_n$，映射 $(c_1,\ldots,c_{n-1})\mapsto(c_1,\ldots,c_{n-1},-\sum c_i)$ 将 $\Lambda^{n-1}$ 同构到这个核；反向映射就是删除最后坐标。两次复合都为恒等，因此删列没有丢失循环信息。'+'\n\n'+
r'三叶第一行 $(-1,t,1-t)$ 被写成 $-b_1+tb_2$；删掉末列后保留的 $(-1,t)$ 仍能唯一恢复第三项 $1-t$。但这个论证只解释删列。删一条关系行还要用真实 Wirtinger 关系的冗余，不能把两个操作混成一个“裁剪技巧”。',
figures=['alexander-kernel-basis'],formula=r'(c_1,\ldots,c_{n-1})\longmapsto\sum_{i<n}c_i(e_i-e_n)',references=[GRID]),
sec('matrix-relator-change','关系改变如何传递到 Fox 行',
r'设两个关系 $r,s$ 的经线指数都是0。Fox 乘积公式经交换化后给出 $D(rs)=Dr+Ds$；把 $r$ 共轭为 $wrw^{-1}$ 则使该行乘 $t^{h(w)}$；取逆关系使该行乘 $-1$。因此明确的关系恒等式可以转成矩阵行之间的 Laurent 线性关系。'+'\n\n'+
r'这也说明证明顺序的重要性：先从空间或群论得到可删除关系的恒等式，再对它求导。只在一个具体 $t$ 值发现矩阵秩下降，不能反向推出群关系的正规冗余。每一步的系数、方向和单位都必须记录，否则任意删行后的行列式可能根本不对应同一个模。',
formula=r'\operatorname{ab}D(rs)=\operatorname{ab}Dr+\operatorname{ab}Ds\qquad(h(r)=h(s)=0)',references=[FOX]),
sec('matrix-small-counterexample','一个行和零的矩阵仍可能有不等价余子式',
r'考虑 $J=\left(\begin{smallmatrix}1&-1\\2&-2\end{smallmatrix}\right)$。每行和都是0，且秩为1；但删去第一行第一列得到 $-2$，删去第二行第一列得到 $-1$。在 $\mathbb Z[t,t^{-1}]$ 中，2不是单位，所以这两个余子式不单位等价。这个反例直接排除了“行和零加秩正确便足够”的错误推理。'+'\n\n'+
r'标准单结余子式定理之所以更强，是因为矩阵来自具有特定冗余和经线结构的真实平面 Wirtinger 呈示。使用一般呈示时应回到对应的初等理想和模阶；本实验界面仍维持单结输入边界，不将反例矩阵送入结计算器伪装成一张图。',
kind='example',formula=r'(-2)\not\doteq(-1)\quad\text{in }\mathbb Z[t,t^{-1}]',references=[GRID]),
sec('matrix-comparison-experiment','实际三叶：逐项复算再比较单位类',
r'真实空间三叶删除最后行列得到 $\left(\begin{smallmatrix}-1&t\\1-t&-1\end{smallmatrix}\right)$，行列式为 $1-t(1-t)=1-t+t^2$。最小、最大指数为0与2，乘 $t^{-1}$ 得 $t^{-1}-1+t$，在1处取值为1。每个负号、删行列索引和单位移动都来自当前账本。'+'\n\n'+
r'实验先比较这一原始余子式与镜像的原始余子式，再比较规范结果。若换关系提升导致一行乘 $t^k$，原始行列式可改变，但规范单位类应一致。相等结果仍只是对本输入的核对；一般余子式定理的完整性、未形式化的拓扑前提及当前 Fox Lean 证书范围，分别在统一定理页和证书面板说明。',
references=[GRID,FOX],theorem='alexander-cofactor-theorem',status='conditional')
]
S['alex-unit']=[
sec('seifert-positive-normal','正推离沿曲面法向，不沿屏幕的上方',
r'固定有向曲面 $F$ 及与环境定向相容的正法向 $n$。局部把曲面写成 $z=0$ 且正法向为 $+z$ 时，曲线上一点的正推离是沿 $+\varepsilon n$ 离开曲面。旋转相机不会改变这个方向；屏幕上“向上挪一点”一般不等于正推离。图只画局部曲面片和两段基曲线，不冒充闭合的全局基环。'+'\n\n'+
r'本项目记 $S_{ij}=\operatorname{lk}(\alpha_i^+,\alpha_j)$。Collins 的引用版本把第二个指标推离，记 $M_{ij}=\operatorname{lk}(\alpha_i,\alpha_j^+)$，在相同曲面与基方向下有 $S=M^{\mathsf T}$。阅读不同来源时应先转换这个约定，再比较矩阵；不能复制数值后默默更换推离的指标。',
figures=['seifert-normal-push-off'],references=[COLLINS]),
sec('seifert-pairing-provenance','要计算一个矩阵条目，必须交出哪些几何数据',
r'一项可复核的 $S_{ij}$ 至少需要：曲面上的实际有向闭环 $\alpha_i,\alpha_j$，沿途一致的正法向，足够小的推离参数，推离后两闭环确实不交的检查，以及从同一对曲线提取的正则投影和混合交叉符号账本。然后才可用混合交叉符号和的一半计算链接数。'+'\n\n'+
r'抽象圈带图的整数循环只提供经过哪些带、以什么方向经过；它未必已经给出空间中的闭环、法向或推离。即使某个手填矩阵的行列式与 Fox 相同，也不能反推这些几何数据已经构造。本轮保留通用圈带、循环基和构造亏格；这张图不提供未计算的配对值。',
kind='definition',references=[COLLINS]),
sec('seifert-basis-change','在已给配对的前提下，换基必须同时改两侧',
r'假设已经真正得到配对矩阵 $S$，把新的基写为旧基的整数线性组合，系数作矩阵 $P$ 的列，其中 $\det P=\pm1$。双线性性逐项给出新矩阵 $S^{\prime}=P^{\mathsf T}SP$，所以 $S^{\prime}-t(S^{\prime})^{\mathsf T}=P^{\mathsf T}(S-tS^{\mathsf T})P$。取行列式，额外因子为 $(\det P)^2=1$。'+'\n\n'+
r'这是在配对已经定义并且新旧曲线确实代表所述同调基的前提下的代数推导。它不负责从一幅任意圈带图构造配对，也不证明两个不同 Seifert 曲面只相差这种同秩换基。一般稳定等价需要额外几何步骤，不能从此小公式宣布全部 Seifert–Alexander 识别已经完成。',
formula=r'S^{\prime}=P^{\mathsf T}SP,\qquad\det(S^{\prime}-t(S^{\prime})^{\mathsf T})=\det(S-tS^{\mathsf T})',references=[COLLINS]),
sec('seifert-provenance-experiment','实验：把已知数据与仍缺的几何分开登记',
r'对空间三叶记录当前实际 Seifert 圈数、带数、构造亏格和图循环基；另列固定教材矩阵的来源、基约定与推离指标。可以复算这个矩阵的行列式，但应把“当前图生成的数据”和“给定固定矩阵的代数复算”写成两个来源明确的记录。'+'\n\n'+
r'再假想把法向反转：推离方向会改变，矩阵条目不能靠屏幕线色预测。只有保存真正的基环与法向并重新计算，才可给出具体新值。完成本题的标准是指出下一步需要什么证据，而不是编造一个看起来像三叶的整数矩阵。')
]

def ex(kind,q,h,a): return {'question':kind+MARK+'：'+q,'hint':h,'answer':a}
E={}
E['read-diagram']=[
ex('概念题','同一折线的两个有效位置具有相同 Jones 值，能否证明指定直线拖动安全？','分别写出端点检查、所有时刻嵌入与不变量比较的量词。',r'不能。端点检查只断言 $F_0,F_1$ 为嵌入；安全要求对所有 $\tau$ 都是嵌入，而相同 Jones 值也不能补足这个全称条件。中途碰撞例在 $\tau=1/2$ 已有不同分支参数点重合。有限不变量相同既不能认证这条运动，也不能独自判定两个结相同。'),
ex('手算题',r'对 $V(\tau)=(0,0,2\tau-1)$ 与 $Q+r(R-Q)=(0,2r-1,0)$，求全部相交参数。','逐坐标比较，注意两条参数都属于闭区间。',r'比较第二坐标得 $2r-1=0$，第三坐标得 $2\tau-1=0$，所以唯一解为 $r=\tau=1/2$，公共点为 $(0,0,0)$。两参数都在区间内部；这是两个分支之间的碰撞，因此不能按同一折线相邻边的公共顶点规则豁免。'),
ex('证明题','证明任意预先选定的有限采样时刻，都不能单独认证所有单点直线运动无碰撞。','把唯一碰撞时刻安排在两个相邻采样时刻之间。',r'有限集合在 $(0,1)$ 中总有未被采到的数 $\tau_*$。令运动点的第三坐标为 $\tau-\tau_*$，固定障碍边位于 $z=0$ 且经过运动点的投影位置。唯一接触发生在 $\tau_*$；可用远离该局部区域的边闭合分支，使采样位置均合法。故“有限样本都合法”不能蕴含全程无碰撞。检查三角扫掠集合使用连续几何条件，逻辑上不同于增加若干样本。'),
ex('实验题','运行中途碰撞案例后，旋转观察相机，再尝试改变另一个固定点。分别说明旧记录是否仍属于同一数学输入。','区分纯观察状态与构成障碍集合的坐标。',r'锁定数学投影且只旋转观察相机时，原点、目标点和全部固定边都不变，运动见证所述对象不变。修改另一固定点会改变障碍集合，必须重新检查；即便新的末端模型合法，旧碰撞记录或安全记录也不能直接继承。应记录真实状态和输入变化，不把相机截图相似视为输入相同。')
]
E['local-moves']=[
ex('概念题','“不确定”是否等于发现了碰撞？若某三角形对不相交，是否就证明整个运动安全？','分别检查状态含义和未检查的边对。',r'不确定表示当前充分条件、裕度或支持类别未能完成认证，并非已经给出相交参数。单独一对三角形与边不相交只排除了这一对障碍；还须检查另一个扫掠三角形、所有固定边、两运动邻边、允许端点和退化。完整输入与完整检查范围不能用一个局部成功结果代替。'),
ex('手算题',r'三角形重心坐标为 $(a,b,c)=(1/2,1/8,3/8)$，恢复运动边参数 $s$ 和时间 $\tau$；再处理 $(1,0,0)$。','先计算 $b+c$，不要在第二种情形除以零。',r'第一种情形 $s=b+c=1/2$，$\tau=c/(b+c)=3/4$。代入得 $X=(1/2)A+(1/2)V(3/4)$，核对 $V_0,V_1$ 的系数分别为 $1/8,3/8$。第二种情形 $s=0$，点是固定端点 $A$，所有时间都表示它，不能从该点恢复唯一时间。'),
ex('证明题',r'证明若一个固定闭线段与 $\operatorname{conv}\{A,V_0,V_1\}$ 不相交，它不会碰到任一运动边 $[A,V(\tau)]$。','先证明运动边每个点都属于该三角形，再用反证法。',r'任意运动边点为 $(1-s)A+s(1-\tau)V_0+s\tau V_1$，三个系数非负且和为1，故属于所述闭三角形。若某时刻固定边与运动边相交，公共点也属于三角形与固定边的交，矛盾。这里使用闭三角形，故边界接触也被涵盖；它只证明这一固定边与这一运动边的排除，不宣称其余条件自动满足。'),
ex('实验题','对安全案例完成验证、提交、撤销与重做。第二次移动为何要重新构造扫掠三角形？','列出第一次终点成为第二次起点后的三个顶点。',r'第一步的三角形由固定邻点、原控制点与第一目标点组成。再次移动时，起点已是第一次的实际终点，若邻点或固定障碍也发生变化，则输入更多部分已经改变。应重新从当前模型构造三角形并核对所有边；重放一段已有路径也需绑定对应起点，不能把第一次通过的布尔标志泛化到任意后续操作。')
]
E['crossing-arrows']=[
ex('概念题','为什么一份交叉列表中的每条记录都正确，列表仍可能不是正确投影？','考虑删除一个真实交叉而保持其他记录不变。',r'逐条正确只说明已列记录是真交叉，没有证明全部真交叉都被列出。三边示例有两个真实交叉，只保留其中一个仍能通过局部参数核对。可靠核验必须重扫所有允许边对，比较完整结果集合，并检查重复、伪造与退化；“每条都对”是可靠性的一部分，“没有漏项”是另一部分。'),
ex('手算题',r'在局部有理交叉例中，求 $s,r$、深度差、正负号及从入射下穿端开始的端口顺序。','先用标准数学坐标求交，再按图中东0北1西2南3编号。',r'水平边投影为 $(-2+4s,0)$，竖边为 $(0,-2+4r)$，故 $s=r=1/2$。深度差为 $1-(-1)=2$，有向切向量行列式为16，故为正。下穿竖边从南向北，入射端是3；逆时针读取的局部 PD 端口顺序是 $(3,0,1,2)$。SVG纵轴翻转只是显示，不改变这个结论。'),
ex('证明题','证明把四端口同时循环重标不会改变其数学交叉；为什么不能只改端口数字？','把配对、入出标记与上穿集合都沿同一个置换运输。',r'循环置换保持四端口的环序与对径关系；把所有弧端、方向和上穿集合一并置换，得到原局部数据的同构。因此表示的是同一个有向交叉。若只改数字却保留旧的上穿奇偶或旧配对，可能把不同股接在一起或交换上下穿；该操作就不再是重标，而是修改数学对象。'),
ex('实验题','导出一个至少两交叉的真实投影，删除一条证据，再改变观察角度。应分别检验什么？','先固定数学投影验证完整性，再区分相机和数学基。',r'删除记录后，独立核验应通过重新枚举发现漏项并拒绝，而不是仅验证剩余记录。锁定投影时纯观察角度变化不改变这份证据对应的线性投影；主动改变数学投影基则产生新输入，必须重新提取和核验。只有前一种相机变化允许继续展示同一数学记录，不能混淆两种角度。')
]
E['diagram-wirtinger']=[
ex('概念题',r'几何正经线的基点环路为何是 $g=a\mu a^{-1}$，程序标签为何另取 $x=g^{-1}$，而不能把彩色弧当成群元素？','先核对基点，再区分正几何经线与当前程序的反向约定。',r'彩色弧是被移除的结的一部分，不是补空间里的基点闭路。小正经线 $\mu$ 的起点通常不在公共基点；接柄 $a$ 把它运输到基点，得到正几何环路 $g=a\mu a^{-1}$。当前 Diagram 的符号约定使用反向程序标签 $x=g^{-1}$，不能省略这一步。不同接柄引入共轭；方向选择则解释为何正几何关系与程序关系的共轭指数相反。'),
ex('手算题',r'已知 $g=a\mu a^{-1}$、$x=g^{-1}$，新接柄为 $ha$，分别求 $g^{\prime}$ 和 $x^{\prime}$；再令 $h=o^{-1}$ 写程序标签公式。','先展开逆路径，再对整个正几何环路取逆；这里 $o$ 表示程序上穿生成元。',r'由 $(ha)^{-1}=a^{-1}h^{-1}$ 得 $g^{\prime}=ha\mu a^{-1}h^{-1}=hgh^{-1}$。程序标签须另取逆，得到 $x^{\prime}=(g^{\prime})^{-1}=hxh^{-1}$。若 $h=o^{-1}$，则程序公式是 $x^{\prime}=o^{-1}xo$，与 $\varepsilon=-1$ 的程序局部共轭形式一致。不能将正几何环路 $g$ 直接称作程序标签，也不能把 $hxh^{-1}$ 误写为 $h^{-1}xh$。'),
ex('证明题',r'设所有生成元同时改为 $y_i=h x_i h^{-1}$。证明每个关系字的值变为原值的同一共轭。','先对一个正或负字母验证，再沿字长归纳消去中间 $h^{-1}h$。',r'正字母按定义变为共轭；负字母也有 $y_i^{-1}=h x_i^{-1}h^{-1}$。相邻两个替换项之间的 $h^{-1}h$ 相消，归纳得 $r(y)=h\,r(x)\,h^{-1}$。因此原关系等于1时新关系仍为1。该证明处理统一的基点路径改变，不替代各交叉接柄的全局几何构造。'),
ex('实验题','比较正三叶与镜像样例第一关系及其 Fox 行，说明发生的是镜像还是单纯改名。','查看关系中上穿经线的指数是否改变，并保留列顺序。',r'正例为 $x_3x_2x_3^{-1}x_1^{-1}$，镜像例为 $x_3^{-1}x_2x_3x_1^{-1}$，对应行分别为 $(-1,t,1-t)$ 和 $(-1,t^{-1},1-t^{-1})$。这是符号与空间上下关系改变的结果，不是仅置换生成元列。实验应核对真实空间镜像输入和弧角色，不能只观察两个公式是否长得相似。')
]
E['fox-calculus']=[
ex('概念题',r'负字母在高度 $h$ 出发，为何贡献 $-t^{h-1}e_j$ 而不是 $-t^he_j$？','所走的是哪一条正向边的反方向？',r'正向边 $t^{h-1}e_j$ 从第 $h-1$ 层指向第 $h$ 层。负字母从第 $h$ 层退到第 $h-1$ 层，恰好反向走这条边，所以取其负号。$-t^he_j$ 的起终层反而是 $h+1$ 到 $h$，与实际路径不符；这个错误会在边界望远镜求和中显现。'),
ex('手算题',r'逐字求 $x_3^{-1}x_2x_3x_1^{-1}$ 的高度与三列 Fox 行，再把起点平移到第2层。','负项先退层，合并同一生成元的两项。',r'高度为 $0,-1,0,1,0$，贡献依次为 $-t^{-1}e_3,t^{-1}e_2,e_3,-e_1$，所以行是 $(-1,t^{-1},1-t^{-1})$。平移到第2层后为 $(-t^2,t,t^2-t)$，等于整行乘 $t^2$。两行的坐标和都为0，但逐项层号才解释其共同来源。'),
ex('证明题',r'对总指数为0的 $r$，用Fox规则证明 $\operatorname{ab}D(wrw^{-1})=t^{h(w)}\operatorname{ab}Dr$。','保留来自 $w$ 的两项，直到交换化后再相消。',r'乘积规则给 $D(wrw^{-1})=Dw+wDr+wrD(w^{-1})$，逆元公式给 $D(w^{-1})=-w^{-1}Dw$。交换化后 $\operatorname{ab}(r)=1$，第一项与最后一项恰好抵消，余下 $t^{h(w)}\operatorname{ab}Dr$。若 $h(r)\ne0$，相消项带额外因子，故题设不可删除。'),
ex('实验题','把真实镜像关系的首项误记为负的第0层边，先不算行列式，找出最早的不一致。','比较单步一链的边界与路径首尾顶点差。',r'错误首项 $-e_3$ 的边界是 $1-t$，而这一步实际从第0层到第 $-1$ 层，所需边界为 $t^{-1}-1$。第一步已经不一致，随后任何强行对称化都不能修复来源。恢复 $-t^{-1}e_3$ 后，再与逐字账本及真实 Fox 行核对；实验检查的是有限导数数据，不能声称已经形式化无限覆盖。')
]
E['alexander-module']=[
ex('概念题',r'三个生成边、两个关系胞腔时，若关系作行，$J$ 和 $\partial_2$ 的矩阵尺寸各是什么？','看映射的定义域和值域，并固定列向量。',r'$J$ 是 $2\times3$，每行对应一个关系的三项边界系数。$\partial_2$ 从 $\Lambda^2$ 到 $\Lambda^3$，在列向量约定下矩阵为 $3\times2$，即 $J^{\mathsf T}$。$\partial_1$ 为 $1\times3$，因此链乘积尺寸是 $(1\times3)(3\times2)$。尺寸检查能及时发现把软件行表误称为链映射矩阵的问题。'),
ex('手算题',r'已知 $\partial_2(f)=-e_1+te_2+(1-t)e_3$，求 $\partial_2(tf)$ 与二者的一阶边界。',r'使用左 $\Lambda$ 线性性，每条生成边的边界都是 $t-1$。',r'有 $\partial_2(tf)=-te_1+t^2e_2+(t-t^2)e_3$。原行系数和为 $-1+t+1-t=0$，平移行系数和为 $-t+t^2+t-t^2=0$，故再取边界都为0。平移不是新增一种关系类型，只是同一二维胞腔轨道中的另一份提升。'),
ex('证明题',r'证明 $M\to(t-1)\Lambda$ 的分裂可由 $(t-1)q\mapsto[qe_n]$ 给出。','先说明 $q$ 唯一，再核对映射的复合；不要把分裂称作天然唯一。',r'Laurent整数环无零因子且 $t-1\ne0$，所以 $(t-1)q$ 唯一确定 $q$，映射定义良好并且 $\Lambda$ 线性。关系边界都落在 $\ker\partial_1$，故边界映射可下降到 $M$；$[qe_n]$ 的边界是 $(t-1)q$，复合为恒等。选择另一条经线边可得到另一分裂，不能据此指定一个与所有基选择无关的额外自由生成元。'),
ex('实验题','在实际三叶账本中检查链条件后，列出把结果称作结的 Alexander 模还需哪三种识别。','考虑群、覆盖以及deck平移的作用，而非再检查更多数值。',r'需要把当前呈示群识别为结外部基本群，并使经线指数同态一致；通过覆盖理论识别对应核的循环覆盖；最后用一阶 Hurewicz 并核对程序生成元 $x=\mu^{-1}$ 的共轭与正向 deck 平移相容，得到 $\Lambda$ 模而非仅阿贝尔群的同构。行和零只证实关系链闭合；统一证明页处理这些一般识别步骤，不能用有限算例代替。')
]
E['fox-alexander-matrix']=[
ex('概念题','删一列与删一行分别依赖什么，能否只凭每行和为零一起执行？','分别检查循环的坐标与关系的冗余。',r'删列依赖 $\ker\partial_1$ 的差基：坐标和为0使被删坐标由其余坐标恢复。删行依赖这一关系由其他真实关系生成的冗余，属于另一项群与拓扑结论。每行和零不保证任意删行后的余子式单位等价；正文的 $2\times2$ 反例给出 $-2$ 与 $-1$，直接说明不能把两个理由混同。'),
ex('手算题',r'在 $b_1=e_1-e_3,b_2=e_2-e_3$ 中表示 $(-1,t,1-t)$，再求三叶的删末行末列余子式。','先恢复第三坐标，再按二维行列式的减号计算。',r'向量为 $-b_1+tb_2$，展开第三项为 $1-t$。余子矩阵是 $\left(\begin{smallmatrix}-1&t\\1-t&-1\end{smallmatrix}\right)$，行列式为 $(-1)(-1)-t(1-t)=1-t+t^2$。乘 $t^{-1}$ 得对称规范式 $t^{-1}-1+t$；规范化改变单位而不改变系数来伪造对称。'),
ex('证明题',r'证明正文两个余子式 $-2$ 与 $-1$ 在 Laurent 整数环中不单位等价。',r'使用单位只有 $\pm t^k$，也可以在 $t=1$ 处检验。',r'若 $-2=\pm t^k(-1)$，在 $t=1$ 处代入便得到 $-2=\pm1$，矛盾。因此行和零和秩为1并未保证两余子式等价。该例不是一个声称来自结图的 Fox 矩阵，而是用于检验错误代数推理的明确反例；不能据它否定具有额外几何前提的标准单结余子式定理。'),
ex('实验题','对正三叶和镜像记录原始余子式、删除索引及单位规范步骤，不只记录最终多项式。','逐项保留最小/最大指数、平移幂和符号。',r'先从各自实际关系与矩阵读取固定删除最后行列的结果，记录原式，再按支撑中心与在1处取值计算单位。正三叶本例原式是 $1-t+t^2$，平移幂为 $-1$，符号不变。镜像数据应从实际负关系重算，不从正例抄系数。最终规范式相同反映 Alexander 的这项镜像行为，但不能据此断言两个空间结同痕。')
]
E['alex-unit']=[
ex('概念题','圈带图已有整数循环基，为什么还不能填写所有 Seifert 矩阵条目？','找出图循环尚未提供的空间和法向数据。',r'抽象循环基只记录带的连接与链方向，未必已经给出曲面中的实际有向闭环、连续正法向、无碰撞的正推离和每对闭环的完整混合交叉账本。缺少其中任一步，链接数来源就不完整。固定教材矩阵可供代数复算，但不能借其多项式吻合反填当前任意图的几何配对。'),
ex('手算题',r'对给定固定矩阵 $S=\left(\begin{smallmatrix}-1&0\\1&-1\end{smallmatrix}\right)$ 与 $P=\left(\begin{smallmatrix}1&1\\0&1\end{smallmatrix}\right)$，求 $P^{\mathsf T}SP$。','先右乘得到新第二列，再左乘；不要只做行变换。',r'$SP=\left(\begin{smallmatrix}-1&-1\\1&0\end{smallmatrix}\right)$，故 $P^{\mathsf T}SP=\left(\begin{smallmatrix}-1&-1\\0&-1\end{smallmatrix}\right)$。这里 $P$ 的第二列表示新第二基为旧第一基加旧第二基。结果是已给配对的换基计算，不声称本题重新构造了某个空间曲面的正推离。'),
ex('证明题',r'在 $\det P=\pm1$ 的假设下，证明换基不改变 $\det(S-tS^{\mathsf T})$。','先把新表达式写为左右同一个基变换，再取行列式。',r'由 $S^{\prime}=P^{\mathsf T}SP$ 得 $(S^{\prime})^{\mathsf T}=P^{\mathsf T}S^{\mathsf T}P$，因此 $S^{\prime}-t(S^{\prime})^{\mathsf T}=P^{\mathsf T}(S-tS^{\mathsf T})P$。行列式乘法给额外因子 $(\det P)^2=1$，所以两式相同。这只比较同一已定义配对的整数换基，没有证明一般曲面之间的稳定等价或任意输入的矩阵构造。'),
ex('实验题','在三叶 Seifert 面板与固定教材矩阵之间，制作一份来源对照记录。哪些数据可以标为当前输入实算？','把圈、带、循环基与空间推离配对分别登记。',r'当前输入实算包括有向圈、交叉带、Euler特征、构造亏格、图循环基以及该输入的 Fox 多项式。固定教材矩阵应记录文献、基与推离指标；它的行列式可以精确复算，但不是面板从当前空间基环自动计算的矩阵。正推离示意图没有提供链接数，真人理解效果也未经试用，不能把这两类缺失证据填为通过。')
]

# Append before each lesson's final synthesis, retaining all historical IDs/order.
curriculum=json.loads((DATA/'curriculum.json').read_text())
apply_direction_errata(curriculum)
study=json.loads((DATA/'course-study.json').read_text())
by={l['id']:l for c in curriculum for l in c['lessons']}
proof_route=next(s for s in by['diagram-wirtinger']['sections'] if s['id']=='wirtinger-proof-route')
proof_route['body']=proof_route['body'].replace(
    '完整证明还须组织开覆盖、形变收缩和基点路径，本节明确标为证明提纲。',
    '本节只保留证明结构；统一定理页已组织开覆盖、附柄与基点路径，并分别补全 Wirtinger 识别和关系冗余的自然证明。本段仍明确标为课堂提纲，形式化范围另行列明。')
delete_row=next(s for s in by['fox-alexander-matrix']['sections'] if s['id']=='matrix-delete-row-proof')
delete_row['body']=delete_row['body'].replace(
    '为何真实平面图有该正规冗余，仍依赖上一课标出的几何证明提纲。',
    '为何真实平面图有该正规冗余，依赖统一定理页已补全的 Wirtinger 关系冗余自然证明；上一课只提供该证明的课堂提纲。')
baseline=json.loads((DATA/'iteration-06/textbook-audit.json').read_text())
for lesson_id in CORE:
    lesson=by[lesson_id]
    old=[s for s in lesson['sections'] if not s['id'].startswith('iteration07-')]
    final=next((i for i,s in enumerate(old) if s['id'].startswith('iteration06-') and s['id'].endswith('-next')),len(old))
    lesson['sections']=old[:final]+S[lesson_id]+old[final:]
    lesson['exercises']=[e for e in lesson['exercises'] if MARK not in e['question']]+E[lesson_id]
    st=study['lessons'][lesson_id]
    st['completion']['sectionCount']=len(lesson['sections'])
    st['completion']['lectureCharacters']=sum(len(s['body']) for s in lesson['sections'])
    st['completion']['markedOutlineSections']=[s['id'] for s in lesson['sections'] if s.get('proofStatus')=='outline']
    st['completion']['markedConditionalSections']=[s['id'] for s in lesson['sections'] if s.get('proofStatus')=='conditional']
    st['completion']['reviewedIteration']=7
    st['delivery']='textbook-deepened-iteration07'
    st['experimentHref']='#spatial?example='+('mirror-trefoil' if lesson_id=='fox-calculus' else 'trefoil')
    st['experimentLabel']='打开同一空间输入的可修改实验'
    st['remainingGap']='本轮补充指定运动、投影证据或覆盖链的连续推导与实际账本；统一定理页记录一般识别的当前证明状态。数值几何、有限组合回执与一般拓扑结论分别说明。真人教师0人、学生0人。'
    st['depths'][0]['goal']=S[lesson_id][0]['body'].split('\n\n')[0]
    st['depths'][0]['targetSection']=S[lesson_id][0]['id']
    st['depths'][2]['goal']='先完成本轮手算和反例，再打开同一输入的实验；每道新增概念、手算、证明与实验题都有独立目标及解答。'
    st['depths'][2]['targetSection']=S[lesson_id][-1]['id']
audit={
 'version':1,'iteration':7,'baselineIteration':6,'baselineSectionCount':baseline['sectionCount'],'baselineExercises':baseline['exercises'],
 'preservedLessons':[l['id'] for c in curriculum for l in c['lessons']], 'coreLessons':CORE,
 'newSectionCount':sum(len(v) for v in S.values()),'sectionCount':sum(len(l['sections']) for l in by.values()),
 'newExercises':sum(len(v) for v in E.values()),'exercises':sum(len(l['exercises']) for l in by.values()),'workedExamples':sum('workedExample' in l for l in by.values()),
 'assessment':'结构与代理审查不代表真人教学效果；教师0、学生0、真人试用0。',
 'lessons':[{'id':id,'newSectionIds':[s['id'] for s in S[id]],'newExerciseQuestions':[e['question'] for e in E[id]],'sectionCount':len(by[id]['sections']),'exerciseCount':len(by[id]['exercises']),'lectureCharacters':sum(len(s['body']) for s in by[id]['sections'])} for id in CORE]
}
for file,obj in [(DATA/'curriculum.json',curriculum),(DATA/'course-study.json',study),(DATA/'iteration-07/textbook-audit.json',audit)]:
    file.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:audit[k] for k in ['coreLessons','newSectionCount','sectionCount','newExercises','exercises','workedExamples']},ensure_ascii=False))
