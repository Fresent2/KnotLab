"""Idempotent, authored Iteration06 textbook integration. Does not write theorem reviews.

All mathematical figures are original; source IDs refer to the inherited read record.
Run from the project root. Old lesson and section IDs remain valid.
"""
from pathlib import Path
import json
import runpy

ROOT = Path(__file__).resolve().parents[3]
DATA = ROOT / 'data/knowledge'
curriculum = json.loads((DATA / 'curriculum.json').read_text())
lessons = {l['id']: l for chapter in curriculum for l in chapter['lessons']}
paths = json.loads((DATA / 'learning-paths.json').read_text())
studies = json.loads((DATA / 'course-study.json').read_text())

def section(id, title, body, kind='explanation', formula=None, figures=None):
    result = dict(id='iteration06-' + id, title=title, kind=kind, body=body)
    if formula: result['formula'] = formula
    if figures: result['figures'] = figures
    return result

def enrich(lesson_id, introduction, opening, middle, closing, insert_after=None):
    lesson = lessons[lesson_id]
    lesson['body'] = introduction
    old = [s for s in lesson['sections'] if not s['id'].startswith('iteration06-')]
    split = next((i + 1 for i, s in enumerate(old) if s['id'] == insert_after), len(old))
    lesson['sections'] = opening + old[:split] + middle + old[split:] + closing

def attach(lesson, section_id, figures):
    next(s for s in lessons[lesson]['sections'] if s['id'] == section_id)['figures'] = figures

def exercise(lesson, question, hint, answer):
    records = lessons[lesson]['exercises']
    if not any(r['question'] == question for r in records):
        records.append(dict(question=question, hint=hint, answer=answer))

enrich('read-diagram',
 r'把一根绳子的两端接起来，我们得到的首先是空间中的对象；相机拍出的影子只是它的一种记录方式。本课从可以亲手编辑的三维折线出发，依次说明闭合、嵌入、环境同痕与正则投影。学完之后，你应该能指出一张结图保存了什么、丢失了什么，并解释为什么两幅看起来不同的图仍可能表示同一个结。',
 [section('space-question', '问题：闭合的绳子为什么不总能拉成圆？',
  r'先想象两种实验。第一种允许绳子穿过自己；第二种只允许在空间里弯曲、拉伸和移动，任何时刻都不能相撞。两种实验的答案完全不同：在$\mathbb R^3$中，每个闭路都可以作为连续映射缩到一点，但三叶结不能在保持嵌入的过程中变成平凡结。差别来自允许的运动条件，而不是绳子的长度、粗细或颜色。' + '\n\n' +
  r'软件把数学曲线保存为有序三维控制点，相邻点之间以直线相连，最后一点再接回第一点。圆滑的管道只是观察辅助手段。闭合检查只问有没有接回起点；嵌入检查还要问不同参数处是否真的占据同一个空间位置。两者同时满足，才是本课研究的分段线性结。', figures=['spatial-workplanes', 'crossing-versus-collision']),
  section('space-three-objects', '先建立三个层次：曲线、影子、结图',
  r'空间对象$K$有三个坐标。选定观察方向后，正交投影$\pi(K)$只有两个坐标，因此沿观察方向不同深度的两点可能落在同一位置。这种交叉不是空间碰撞。只有给影子的每个双点补上“哪一股更靠近观察者”，才得到带上下穿的结图$D$。' + '\n\n' +
  r'在三维实验室里，右图的断口由真实深度自动决定；改变深度可能改变上下穿，旋转相机只是改变你观察空间对象的方式。数学投影若随相机联动，则要重新提取交叉；若锁定投影，则相机可以继续旋转而右图保持不变。两种模式都不改变已存的空间点列。', figures=['geometry-projection'])],
 [section('space-coordinate-example', '坐标手算：相同的影子，两个不同的空间位置',
  r'取有向线段$p(s)=(-1+2s,0,1)$与$q(r)=(0,-1+2r,-1)$，其中$s,r\in[0,1]$。沿$+z$方向观察到$xy$平面，解$-1+2s=0$与$-1+2r=0$得到$s=r=1/2$。两投影都经过原点，但空间交点候选分别是$(0,0,1)$和$(0,0,-1)$，因此没有碰撞。深度差为$2$，第一股上穿。' + '\n\n' +
  r'若把第一股降到$z=-1$，两条空间线段就真正相交；若继续降到$z=-2$，新的端点配置再次不相交，却已经交换了这处上下穿。因此“修改前后都合法”并不能证明整个拖动过程保持结型。软件的普通坐标编辑不提供这样的同痕保证。', kind='example')],
 [section('space-lab', '实践：用两个工作平面画出第一条空间闭曲线',
  r'进入三维实验室，先选$XY$工作平面并设置$z=0$，逐点画出一段折线；将平面偏移改为$z=1$继续添加两个点，再回到$z=0$并闭合。检查坐标表中旧点的高度没有跟着平面移动。切换侧视图，确认看到的确实是不同高度，而不是同一个平面图的粗管道。' + '\n\n' +
  r'接着固定空间曲线，只改变观察方向。记录哪一方向产生有效投影、哪一方向出现重叠或顶点交叉。后者只说明这个影子不适合当前算法，不能据此断言空间曲线无效。最后导出空间JSON、重新导入并核对控制点；导入后必须重新检查，历史“有效”字段不能代替本次检查。'),
  section('space-next', '本节收获与下一步',
  r'现在你能区分闭路、嵌入的闭曲线和带上下穿的投影图，也知道哪些编辑只是新建几何对象。下一步沿着同一根绳子追踪分支，再给每个交叉写出方向和四端口数据。这样，连续的几何问题才会变成可计算的有限组合问题。')], 'iteration04-projection-definition')
exercise('read-diagram', r'综合题：把一条空间线段从另一条线段上方拖到下方，首尾两幅图都通过嵌入检查，能否认定结型不变？',
 r'检查中间时刻，而不是只比较两个端点；分别说出空间相交和投影交叉的区别。',
 r'不能。首尾合法只说明这两个对象是嵌入，线性拖动可能在中间穿过另一段。上面的高度例在$z=-1$发生真实相交。要声称环境同痕，必须验证整个连续过程无碰撞或给出有严格见证的局部变换；Jones偶然相等也不能补足这个几何证明。')

enrich('crossing-arrows',
 r'我们已经有真实空间曲线；现在要把它翻译成一份不会因画图习惯而歧义的记录。本课依次固定观察方向、投影平面的定向、深度与上下穿、曲线方向，最后才给交叉赋正负号。只看一个没有箭头的X形，不能完成这个过程。',
 [section('projection-basis', '从观察方向开始，而不是从屏幕的正负号开始',
  r'取正交单位向量$u,v,n$并要求$u\times v=n$。投影坐标是$\pi(p)=(\langle p,u\rangle,\langle p,v\rangle)$，深度为$h(p)=\langle p,n\rangle$。约定观察者位于$+n$侧，故深度较大的股上穿。数学平面中的第二坐标向上；浏览器的像素纵坐标向下，只在显示时变号，不能把屏幕行列式直接当成交叉符号。' + '\n\n' +
  r'投影两条线段时，先解两个线性方程得到各自的内部参数，再比较这两个插值点的深度。参数必须严格位于边的内部；在顶点处相遇、投影相切、重叠或深度几乎相同都需要拒绝或换角度，因为此时不能可靠地提取标准四端口交叉。', figures=['regular-projection-degeneracies']),
  section('projection-four-facts', '一个正则交叉需要四种独立信息',
  r'第一，交点位置告诉我们在哪个局部圆盘内观察；第二，循环端口顺序告诉我们哪些端点相邻；第三，上下穿选择告诉我们哪一对对径端口属于上股；第四，每股的方向告诉我们哪个端口入、哪个端口出。遗漏任意一种都会使后面的跟踪、平滑或群关系不确定。' + '\n\n' +
  r'原绳总是从一个端口走向对面的端口。A/B平滑则重新连接相邻端口，所以“数原分支”和“数平滑圈”是两种不同的遍历。右侧点选一个交叉时，应在左侧找到产生它的两段空间线段，再核对它们的深度差。', figures=['oriented-ports', 'pd-encoding'])],
 [section('projection-two-calculations', '手算：镜像、转动与反向必须分别处理',
  r'取上股切向量$a=(1,0)$、下股切向量$b=(0,1)$，得到$\det(a,b)=1$。把空间曲线关于投影平面镜像，会交换深度次序，因此新的行列式是$\det(b,a)=-1$。同时反转整条单结的方向得到$\det(-a,-b)=1$。若只反转链环的一个分支，则两分支间的交叉只反转一个向量，符号变号。' + '\n\n' +
  r'刚体旋转整个空间对象与投影基，二者的相对配置不变。仅改变投影方向时，新图可能有不同的交叉数和writhe；它仍表示同一个空间对象，不能把这件事误读为镜像。镜像是空间定向反转，观察角度改变则是换一个正交投影。', kind='example', figures=['crossing-signs'])],
 [section('projection-lab', '实验与误解检查',
  r'载入三维三叶结，选择一个交叉并读出两段的深度；锁定投影再旋转相机，确认曲线坐标和右图都没有修改。解除锁定后改变投影，先预测交叉数与writhe能否改变，再重新计算。最后使用真正的空间镜像操作作对照：Jones通常变为变量反演，单结的对称Alexander值却相同。相同不变量不能自动证明两条结等价。'),
  section('projection-next', '下一步：把局部数据拼成整张图',
  r'每个交叉现在有循环端口、方向和上下穿。用盘外弧连接这些端口，就能得到Diagram与PD编码。后续的Jones与Fox算法读取的是这份完整组合对象；它们不从管道阴影或屏幕颜色猜测数学结构。')], 'iteration04-arrows-numeric')

enrich('local-moves',
 r'我们需要回答一个比“这两幅图的多项式相同吗”更早的问题：允许用什么动作改变结图？本课以空局部圆盘为共同语言，解释RI、RII、RIII如何来自空间中不穿线的运动，并把局部合法性、代数保持性与全局Reidemeister定理分成三个清楚的证明层次。',
 [section('moves-three-layers', '为什么要先规定合法动作',
  r'若允许任意交换上下穿，三叶结也可能变成平凡结，因此不变量不应在所有编辑下保持。我们只要求它在同痕允许的动作下保持。局部变换把这个要求变成有限的检查：选一个圆盘，两张图在盘外完全一致，盘边有相同的有向端点，盘内恰是指定模板。' + '\n\n' +
  r'第一层是几何：这两段绳子确实能在一个小球内不相撞地互相变成。第二层是计算：局部替换后，态和或群呈示发生什么变化。第三层是全局：任意环境同痕是否都能分解成有限次这样的替换。第三层正是Reidemeister定理，它需要一般位置论证，不能由几个动画或程序测试代替。', figures=['reidemeister-moves', 'empty-local-disk'])],
 [section('moves-read-each', '逐一读懂三个局部事件',
  r'RI把一小段弧拱起并在投影中形成一个卷曲；空间里仍是一条不自交的弧，投影交叉数相差1，writhe相差$\pm1$。RII把两股分离或靠近，在影子中出现或消失一对交叉；同一股必须在两处都位于另一股上方，否则不是这类可直接拉开的模板。两个交叉符号相反，所以writhe不变。' + '\n\n' +
  r'RIII移动一股越过另外两股的交叉。三股的高、中、低关系必须一致，端点固定，交叉总数不变。图中看见三重投影点的临界时刻，不代表三条空间曲线相撞：三股可以处在不同深度。其余方向版本需要同步读箭头，不能只看无向形状。'),
  section('moves-implication', '一个小证明：为什么数值相同不能认证变换',
  r'设$I$已经被证明在合法变换下保持。如果$D$能合法变成$D\prime$，则反复应用保持性得到$I(D)=I(D\prime)$。因此$I(D)\ne I(D\prime)$可以反证不存在这样的变换。但是等值只满足一个必要条件；除非另外证明$I$是完全不变量，否则不能反推等价。' + '\n\n' +
  r'这也解释了软件的职责：RI先检查空圆盘和模板，随后才比较两侧的bracket、Jones和Alexander。比较通过是额外的计算核对；不是把“结果相同”重新定义成“动作合法”。普通拖点只改变当前几何，没有同样的局部见证。')],
 [section('moves-lab', '实验：亲手检查一个正RI窗口',
  r'打开二维绘图三叶例，先找一段没有其他曲线靠近的直边，用局部RI工具选择窗口。写下变换前的交叉数$c$、writhe$w$与bracket$B$。插入正卷曲后应得到$c+1$、$w+1$与$-A^3B$；Jones校正因子恰再乘$-A^{-3}$，总乘积为1。消去当前见证应精确恢复旧点列。把窗口移到另一股附近，观察为何几何检查会拒绝。'),
  section('moves-next', '本节到Jones证明的接口',
  r'下一单元不尝试枚举所有空间运动，而是在每个合法局部窗口内证明代数恒等式，再引用Reidemeister定理把局部结论提升为拓扑不变性。项目内完整证明、条件推导、经典定理提纲的状态会分别显示。')], 'iteration03-move-hypotheses')

enrich('state-sum',
 r'为什么把每个交叉改成两种没有交叉的配对，最后能得到一个多项式？关键不是猜出公式，而是规定一个可终止的递推，再把所有展开叶子按真实平滑圈计权。本课完整连接局部平滑、全局状态、圆环因子和三叶八态计算，让你能解释最终每个系数来自哪里。',
 [section('states-question', '从一个局部规则到有限的计算树',
  r'一张含$n$个交叉的图，在任意一个交叉处有两种平滑。每次平滑都减少一个交叉，因此反复展开一定在$n$层内结束；叶子只剩互不相交的圆。我们规定单圆值为1、每多一个分离圆乘$\delta=-A^2-A^{-2}$，并给A平滑权$A$、B平滑权$A^{-1}$。这些规则解释了算法为什么终止，也解释了空图与非空单圆不能混用。' + '\n\n' +
  r'一个完整状态不是“某一次选择”，而是同时指定所有交叉的选择。设$s$含$a(s)$个A与$b(s)$个B，平滑后有$k(s)$圈；沿展开树到这片叶子所积的交叉权为$A^{a(s)-b(s)}$，叶子的圆权为$\delta^{k(s)-1}$。把全部叶子相加才得到bracket。', figures=['smoothing-ab', 'extra-loop-factor']),
  section('states-recursion', '递推与态和为何是同一件事',
  r'按交叉数归纳。无交叉非空图只剩$k$圈，唯一空状态贡献$\delta^{k-1}$，与圆环规则一致。假设少于$n$个交叉时成立，选一个交叉$c$。所有状态恰分成$s(c)=A$和$s(c)=B$两组；去掉$c$的选择后，分别一一对应两张平滑图的状态。第一组的权比平滑图多一个$A$，第二组多一个$A^{-1}$，故态和满足原递推。' + '\n\n' +
  r'反过来，任何满足递推和圆环初值的函数，都可沿相同的有限树展开到相同叶子，所以只能等于此态和。这给出存在性与唯一性。它还没有证明RI、RII、RIII不变性；那是接下来用局部恒等式解决的另一项任务。')],
 [section('states-eight-diagrams', '同一张真实三叶图的全部八个状态',
  r'下面的八幅小图不是手工臆画：它们由同一份实际Diagram的四端口平滑与闭环追踪生成。先读状态字，再沿每个闭环完整走一圈，核对$k(s)$；图下的圈数由同一个组合对象计算，并与独立的闭环计数比较。八幅图共同组成一幅教学图，不把八种状态计成八个独立教材主题。' + '\n\n' +
  r'手算时不要只看有几个B来决定圈数；一般图中同样的A/B数量可能有不同连接方式。三叶的特殊对称性允许分组，但每一行仍要先由真实连接决定。展开$\delta^2$时还会出现系数2，所以一个状态也可能贡献多个Laurent单项式。', figures=['smoothing-states-trefoil'])],
 [section('states-lab', '算完以后再让机器检查',
  r'先把八行写在纸上，并保留每行的$A^{a-b}$、$\delta^{k-1}$和展开后的项。按指数合并，特别核对正负的$A$项怎样相消。再进入三叶绘图的Jones账本，逐态选中图形，确认你数的是平滑圈而不是原图分支。把同样步骤应用到八字结的16态；态数翻倍源于多一个二元选择，数学规则没有变化。'),
  section('states-next', '为什么下一课还要引入writhe',
  r'bracket对RII、RIII保持，却会在RI时乘一个明确的卷曲因子。为了把图的数值变成结的数值，我们需要测量每次RI产生了多少有符号卷曲。writhe恰好记录这一变化，下一课将把二者配成互相抵消的因子。')], 'iteration04-state-count-proof')

enrich('jones-normalize',
 r'bracket已经把几何转成了可计算的Laurent多项式，但一个小卷曲就会改变它。Jones归一化的设计问题是：能否同时记录卷曲产生的代数因子和方向变化，再把这两种变化精确抵消？本课先证明这种抵消，再说明经典Reidemeister定理在“结的不变量”这句话中承担哪一步。',
 [section('jones-why', '纠正一个可预测的误差',
  r'假设对正RI已经计算出$B\prime=-A^3B$，而交叉符号和变成$w\prime=w+1$。寻找校正因子$c(w)$，使$c(w+1)(-A^3)=c(w)$。取$c(0)=1$，递推便给$c(w)=(-A^3)^{-w}$；负RI对应递推的逆过程，因此无需再猜一个新规则。' + '\n\n' +
  r'于是定义$f_D(A)=(-A^3)^{-w(D)}\langle D\rangle$。bracket和writhe必须来自同一个有向Diagram；若修改投影后沿用旧的$w$或旧bracket，这个抵消关系就失去依据。这也是软件在输入改变后撤下旧结果的数学原因。', figures=['writhe-compensation']),
  section('jones-proof-map', '完整论证的四个环节及其依赖',
  r'首先证明态和满足局部递推，确定bracket的存在与唯一性。其次在合法局部窗口证明RI的$-A^{\pm3}$因子及RII、RIII保持性；局部恒等式可对盘外任意配对线性展开，因此能够放回整张图。第三检查writhe在RI改变$\pm1$、RII和RIII不变，得到$f_D$在三类动作下保持。最后调用Reidemeister定理：表示同一温顺有向链环的正则图可以经有限次平面同痕及三类动作连接。' + '\n\n' +
  r'最后一个几何输入不能从态和恒等式推出；一般位置和所有局部方向情形也不能被若干固定例值取代。定理页会分别列明自然语言论证、引用的经典定理及实际Lean覆盖范围。阅读时应沿这些依赖检查，而不是看到绿色计算值就跳过条件。', figures=['temperley-lieb-composition'])],
 [section('jones-two-projections', '同一空间三叶结的不同投影该比较什么',
  r'保持全部空间控制点不变，选两个有效观察方向并分别保存投影。交叉数、PD编码、writhe和bracket都可以不同，因为它们属于图。对每幅图分别做归一化，所得Jones应该一致。这里比较的是同一空间对象的不同图，不是任意拖点后的两个新空间对象。' + '\n\n' +
  r'把空间三叶结真正镜像后，全部交叉的上下穿对换，A/B状态互换且writhe变号，得到$V_{\overline K}(t)=V_K(t^{-1})$。对正三叶，本项目约定$V_K=t+t^3-t^4$，故镜像为$t^{-1}+t^{-3}-t^{-4}$。二者不同足以排除保持空间定向的同痕；对称Alexander值在这个例子中无法区分手性。', kind='example', figures=['mirror-trefoil'])],
 [section('jones-lab', '实验：先分类观察量，再计算',
  r'在纸上列两栏：“这张图的数据”和“空间结的不变量”。把交叉数、writhe、PD、bracket放进第一栏，把归一化Jones和单结Alexander放进第二栏。然后在三维实验室只旋转观察方向，逐个检查预测。出现非正则投影时先换角度，不能把报错当作不变量改变。有限个成功算例是理解和排错的证据，一般保持性仍依赖上面的证明链。'),
  section('jones-next', '下一步为什么看补空间',
  r'Jones可以排除许多等价关系，却不是完整分类器。另一个思路是研究绳子周围的空间：有哪些路径绕着它无法收缩，路径怎样相乘？这会引出基本群，随后由同一个结图读出Wirtinger关系，形成第二条从几何到代数的路线。')], 'iteration04-jones-ri-detailed')

enrich('loops-and-gluing',
 r'到这里，我们一直把纽结当作一条曲线。现在把它固定为不能穿过的障碍，转而研究周围可走的路径。基本群记录这些路径的可变形性，van Kampen定理再把大空间拆成容易理解的小空间。本课用圆周、两圆楔和与环面串起定义、计算和粘合的逻辑。',
 [section('fundamental-question', '为什么研究周围空间而不是绳子的长度',
  r'无论圆形结还是三叶结，其本身作为拓扑空间都同胚于$S^1$。单独研究这条曲线的抽象拓扑，无法看出它如何嵌在三维空间中。补空间$S^3\setminus K$却记住了周围路径如何绕过它：结的环境同痕限制成补空间同胚，而同胚会把闭路和闭路同伦一并带过去。' + '\n\n' +
  r'先固定基点$x_0$。从$x_0$出发绕一圈又返回的路径可以自交、可以往回走，因为它是研究空间的探针，不是待分类的纽结。允许它在补空间中连续变形，但禁止穿过固定障碍$K$。把端点固定的同伦等价类收集起来，才得到基本群的元素。', figures=['basepoint-loops', 'meridian-loop']),
  section('fundamental-operation', '群运算为什么成立：时间分配可以变，路径类不变',
  r'闭路的乘积先走$\alpha$再走$\beta$：把前半段时间分给$\alpha$，后半段分给$\beta$。不同括号只改变三条路径各占多少时间，线性改变分段时间点给出端点固定的同伦，因此结合律在同伦类中成立。常值路径是单位；反向路径$\alpha^{-1}(s)=\alpha(1-s)$是逆元，因为来回走的路径可把已走出的长度连续缩短到0。' + '\n\n' +
  r'连续映射$f:(X,x_0)\to(Y,y_0)$把$\alpha$送到$f\circ\alpha$，也把同伦送到同伦，因此诱导群同态$f_*$. 若$f$有连续逆，诱导同态也有逆。由此，非同构的基本群可以排除空间同胚；同构的基本群通常不足以反过来分类全部空间。', figures=['path-homotopy'])],
 [section('vankampen-use', '先检验假设，再把局部群粘起来',
  r'使用二开集形式的van Kampen时，写清$X=U\cup V$，两者开且道路连通，交集$U\cap V$也道路连通，基点在交集中。分别计算$\pi_1(U)$、$\pi_1(V)$和$\pi_1(U\cap V)$，再写交集包含映射。结论把两个局部群作自由积，并把同一交集闭路的两个像强制识别。只列三个群的名字而不写包含映射，通常算不出正确答案。' + '\n\n' +
  r'为什么要取正规闭包？交集关系可以在任何基点闭路的中途插入，因此它的所有共轭也必须成为单位。为什么覆盖要足够好？任意闭路的紧致参数区间可细分为落在$U$或$V$的小段；把细分点用交集路径接回基点，就得到自由积中的字。核的完整分析还需对同伦方形作细分，逐格消去边界并核对中间路径。下面把这一机制保留为有明确假设的证明提纲；不把省略的网格核计算冒称已全部完成。', figures=['van-kampen-cover'])],
 [section('fundamental-lab', '三次手算，检查你是否记住了粘合映射',
  r'先看两圆楔和，一维骨架的基本群是自由群$F(a,b)$，非空约化字$aba^{-1}b^{-1}$不等于单位。接着沿这个交换子附上一张圆盘，得到环面并增加关系$ab=ba$，基本群变为$\mathbb Z^2$。最后把环面的一个因子填成圆盘，空间变为实心环面并剩一个自由的循环方向。' + '\n\n' +
  r'每一步都要指出是哪张盘、沿哪条边界附着，不能只说“填进去一些东西”。下一课在每个结图交叉附近重复这种局部粘合思路，得到经线之间的共轭关系。'),
  section('fundamental-next', '从抽象定义回到当前纽结',
  r'我们现在有一个会随空间同胚保存的代数对象，也有一种从局部构造全局群的工具。Wirtinger算法的任务正是选出合适的经线路径，并把交叉邻域的粘合关系写成有限群呈示。')], 'pi-one')

enrich('diagram-wirtinger',
 r'一个交叉为什么产生共轭，而不是普通的加减关系？关键是生成元并非结上的弧，而是从共同基点出发、绕弧一圈再返回的经线路径。本课先把这些路径和它们的“接柄”画清楚，再解释下穿前后的经线为什么相差绕上股的共轭，最后连接实际Diagram的生成元与关系字。',
 [section('wirtinger-meridians', '从一条彩色弧到补空间中的闭路',
  r'在三维结外部取一个基点$x_0$。对图中的一条最大弧，从$x_0$走到弧附近，沿一个小圆绕弧一周，再沿原路返回。中间的小圆是经线，来回的连接路径是接柄。二者一起才构成以$x_0$为基点的闭路，也才是基本群中的元素。把弧涂成颜色只是标出这份选择；颜色本身不是群元素。' + '\n\n' +
  r'“最大弧”从一次下穿走到下一次下穿，途中经过上穿时继续沿同一根绳子。这样每次下穿才需要新标签，交叉的上股则有一个保持贯通的标签。无交叉的单圆没有切点，但仍给出一个生成元，而不是零个生成元。', figures=['meridian-loop', 'trefoil-generators']),
  section('wirtinger-why-conjugation', '共轭记录的是接柄绕过了谁',
  r'设交叉的上股程序经线生成元为$x_o$，下穿入、出弧的程序生成元为$x_i,x_j$；这里$x=\mu^{-1}$，$\mu$为几何正经线。把下股附近的小经线从交叉前移到交叉后，并调整其基点接柄，接柄必须从上股的一侧绕到另一侧。绕行相当于先走$x_o^{\varepsilon}$，再走$x_i$，最后沿反向接柄走$x_o^{-\varepsilon}$。因此$ x_j=x_o^{\varepsilon}x_i x_o^{-\varepsilon}$，其中$\varepsilon$由固定的方向约定决定。' + '\n\n' +
  r'本项目程序生成元采用几何正经线的逆，在图上方基点、路径从左到右时采用所列左共轭；交叉符号为$\det(v_{\rm over},v_{\rm under})$的符号。程序实际关系字写成$x_o^{\varepsilon}x_i x_o^{-\varepsilon}x_j^{-1}$。若换书时使用相反经线方向或相反观看方向，要先转换约定，不能把两套符号公式直接混用。', figures=['wirtinger-conjugation'])],
 [section('wirtinger-global-bridge', '从每处交叉到整个补空间：哪一步还需要拓扑',
  r'局部共轭关系说明写出的关系在补空间里成立，但这还不够证明它们给出整个基本群。还要说明经线生成所有闭路，以及除了这些交叉关系之外不再需要额外关系。几何Wirtinger定理通过适当的把手或开集分解完成这两点；van Kampen负责把局部信息粘合起来。' + '\n\n' +
  r'因此有三个可以分别检查的对象：算法从当前图追踪出的弧；这些弧给出的抽象有限群呈示；这个群与真实结外部基本群的同构。Lean中一个自由群恒等式或Fox矩阵证书可以覆盖其中明确的代数步骤，却不能自动补上第三个拓扑识别。阅读定理页时要核对完整陈述是否包含它。'),
  section('wirtinger-trace-example', '手算三叶：按当前标签逐条追踪',
  r'以本项目实际图追踪的$x_1,x_2,x_3$为准，第一条关系为$x_3x_2x_3^{-1}x_1^{-1}=1$，第二条为$x_1x_3x_1^{-1}x_2^{-1}=1$，第三条为$x_2x_1x_2^{-1}x_3^{-1}=1$。第一条说$x_1=x_3x_2x_3^{-1}$，不是把三个生成元简单相加。' + '\n\n' +
  r'先在图中点选每条关系的下穿，核对哪条弧是入、哪条是出。再交换化：共轭因子消掉，三条关系分别只认同三个经线，因此所有经线成为同一个生成元。每个经线都送到$1\in\mathbb Z$的指数同态说明这个生成元没有有限阶；所以单结群的交换化是$\mathbb Z$。这一步解释了下一单元为何能沿整数层建立覆盖。', kind='example')],
 [section('wirtinger-lab', '实验：标签可以变，几何意义要保持',
  r'打开三叶的Alexander账本，选中一个矩阵格，先回到对应关系与彩色最大弧。反转整个单结方向后重新追踪，观察生成元次序与关系字可能改变。不要逐字符比较两个呈示来判断结是否改变；应理解重标、换基和关系变换。多分支图仍能产生经线呈示，但本轮单结Alexander算法不会把它当作一般链环算法。'),
  section('wirtinger-next', '从群字走向矩阵',
  r'每条关系现在是一段按顺序走过的字。Fox微分会逐字记录“第几次经过哪个生成边，以及此前走到了覆盖的哪一层”，将同一个字变成一整行Laurent多项式。这正是下一课的任务。')], 'wirtinger-local')

enrich('fox-calculus',
 r'普通求导把$x$与$y$看作可以交换的变量，无法记录一条路径先绕哪根绳子。Fox微分保留这个顺序：每次经过一个生成边，都把到达它之前的前缀一起记下来。本课从群环与增广映射讲起，再推导乘积、逆元、自由消去和基本公式，最后逐字计算实际Wirtinger关系的一行。',
 [section('fox-need-prefix', '为什么单纯数每个字母出现几次还不够',
  r'自由字$xyx^{-1}y^{-1}$中$x$和$y$的总指数都是0，但它通常不是自由群的单位。如果仅保留指数和，就已经做了交换化，丢掉了路径的先后顺序。Fox导数在读到每个字母时保存此前的整个群字，因而可以分辨同一个字母出现在不同位置的贡献。' + '\n\n' +
  r'群环$\mathbb Z[F]$允许有限整数线性组合$\sum n_g g$。加法合并相同群元素的系数，乘法使用群乘法并作分配；当$F$非交换时，群环一般也非交换。增广映射$\epsilon(\sum n_g g)=\sum n_g$把每个群元素送到1。左Fox导数对一般群环元素满足$\partial_j(ab)=\partial_j(a)\epsilon(b)+a\partial_j(b)$；当$a,b$都是群元素，才简化为常用的路径乘积公式。', figures=['fox-prefix'])],
 [section('fox-prefix-worked', '逐字手算：每一项都带着此前的层号',
  r'计算正交叉关系$r=x_3x_2x_3^{-1}x_1^{-1}$，并把全部程序经线生成元送到$t$。开始时层号为0。读到$x_3$，向第3列贡献$1$，层号变1；读到$x_2$，向第2列贡献$t$，层号变2；读到$x_3^{-1}$，先回到层1，向第3列贡献$-t$；读到$x_1^{-1}$，先回到层0，向第1列贡献$-1$。' + '\n\n' +
  r'合并后第1、2、3列分别是$-1,t,1-t$。负字母的指数是“进入前层号减1”，因为一条逆向边的基准正向提升从下一层出发。遗漏这一个减1，会把所有逆元贡献放到错误的层，导致行和不再为零。用$-1+t+(1-t)=0$做快速检查，但行和为零只是必要条件，不能替代逐字来源。', kind='example',
  formula=r'\overline{\partial r}=\bigl(-1,\ t,\ 1-t\bigr)', figures=['alexander-boundary']),
  section('fox-cancellation-intuition', '为什么消掉相邻逆字母不会改动导数',
  r'假设字中在前缀$p$后插入$x_jx_j^{-1}$。正字母贡献$p$，逆字母贡献$px_j(-x_j^{-1})=-p$，二者相消；后面任何字母的前缀都因$x_jx_j^{-1}=1$回到原值。因此导数与选择哪个自由字代表同一群元素无关。这是从“对字符串的算法”下降到“自由群上的数学函数”的关键步骤。' + '\n\n' +
  r'再看基本公式$w-1=\sum_j\partial_j(w)(x_j-1)$。每个正向或反向字母的贡献乘上$x_j-1$后，都是相邻两个前缀的差；整段路径的内层前缀互相抵消，只留下末前缀$w$和首前缀1。这也解释了为什么链边界的边界为零。')],
 [section('fox-lab', '实验：先查一格，再查整行',
  r'在三叶账本选择第1条关系的第3列，你应看见两项$1$和$-t$，而不是一个凭公式填入的$1-t$。切到第2列，只出现$t$。然后检查另一个关系中的重复生成元：同一列的所有出现都要相加。若当前图在真实Fox证书预算内，可以提交主张，核对接受后的声明范围；主动改错一个矩阵系数，应得到真正的拒绝。'),
  section('fox-next', '矩阵已经出现，但它呈示哪个空间？',
  r'Fox微分给出了有限矩阵，却还没有自动定义Alexander多项式。下一课要识别矩阵是哪个覆盖链复形的边界，为什么要先取边界核，以及删列、删行分别对应什么数学操作。只有这一步讲清，余子式才不再是机械公式。')], 'fox-prefix')

enrich('alexander-module',
 r'结外部的一阶同调对所有单结都只是$\mathbb Z$；若只看它，我们已经把许多信息压掉了。新的办法是先沿经线总绕数把空间展开成无限多层，再研究展开空间的一阶同调，并记住整体向前一层的平移。这个带平移作用的群，就是Alexander模；变量$t$从这项几何动作而来。',
 [section('cover-why', '从有限的外部到有记忆的无限覆盖',
  r'程序生成元$x=\mu^{-1}$在交换化中给出1，几何正经线$\mu$给出$-1$，因而得到满同态$\varphi:\pi_1(E)\to\mathbb Z$。一个闭路的$\varphi$值记录总绕数；绕数为0的闭路组成正规子群$\ker\varphi$。覆盖空间分类定理把这个子群对应为连通覆盖$\widetilde E\to E$。这里需要$E$道路连通、局部道路连通且半局部单连通；紧致三维流形满足这些局部条件。' + '\n\n' +
  r'先用圆周覆盖$\mathbb R\to S^1$作模型：走一圈时，提升路径从整数$k$走到$k+1$，并没有闭合。对结外部也一样，只有总绕数0的闭路才能提升为闭路。覆盖的层号不能在投影后看到，所以同一个下层位置上有许多不同的提升点。', figures=['cyclic-cover']),
  section('cover-t-action', '一个群如何自然成为Laurent多项式模',
  r'选定甲板变换$t$，把每一层整体平移到下一层。它诱导同调群$H_1(\widetilde E;\mathbb Z)$上的可逆群同态。于是定义$(2t-t^{-1})\cdot a=2t_*(a)-(t_*^{-1})(a)$，更一般的有限Laurent和也如此作用。负指数来自逆平移，整数系数来自同调中的加法，不需要给$t$赋一个实数值。' + '\n\n' +
  r'一个矩阵关系例如$(1-t+t^2)a=0$，意思是第0、1、2层的三个平移循环以系数$1,-1,1$相加后成为边界。它不是说实数$t$满足二次方程，而是在说明一个模元素与它的平移之间的关系。', figures=['deck-action'])],
 [section('cover-chain-reading', '把无限多个胞腔压缩为有限个轨道',
  r'给呈示复形的一个顶点选择第0层提升，给每个生成边选择从第0层到第1层的提升。它们的所有整数平移都由乘$t^k$生成，因此无限多个边被有限个$\Lambda$基向量编码。每条边的终点减起点是$(t-1)v_0$，所以$\partial_1=(t-1,\ldots,t-1)$。关系提升闭合，其边界由Fox前缀规则得到。' + '\n\n' +
  r'软件按“关系为行、生成元为列”显示矩阵$J$；链复形把二胞腔系数列向量送到一胞腔系数列向量，所以真正的边界矩阵是$J^{\mathsf T}$。这一个转置十分重要：矩阵的视觉表格与线性映射的输入输出角色不能混写。', figures=['alexander-boundary']),
  section('cover-why-delete', '删列不是扔掉信息，而是给循环换坐标',
  r'对于$n$个经线，循环条件为$(t-1)(a_1+\cdots+a_n)=0$。整数Laurent环是整环，故坐标和为0。固定第$n$列后，前$n-1$个坐标唯一决定最后一项；基$b_j=e_j-e_n$恰好把这个约束自动编码。把关系行写在这组基下，其坐标就是原行去掉最后一列。' + '\n\n' +
  r'例如当前三叶第一行为$(-1,t,1-t)$，在$b_1=e_1-e_3,b_2=e_2-e_3$下等于$-b_1+tb_2$。第三坐标自动恢复为$1-t$。因此删列不是任意裁剪，而是先进入$\ker\partial_1$后使用真正的基。删行则还要依赖关系冗余，下一课单独处理。')],
 [section('cover-lab', '两种“零”不要混淆',
  r'平凡结的无限循环覆盖为$D^2\times\mathbb R$，其一阶同调是零模，但对应Alexander多项式是1。代数上，空矩阵呈示零模，而空行列式约定为1。若直接把完整Fox矩阵的余核当作绝对Alexander模，则无交叉单圆会错误地产生一个自由$\Lambda$方向；这正是绝对模与相对模必须区分的最小反例。'),
  section('cover-next', '下一课的任务',
  r'已经得到$A_K=\ker\partial_1/\operatorname{im}\partial_2$。接下来要用真实Wirtinger冗余行和差基，把它写成方阵呈示，再说明行列式为什么只确定到单位$\pm t^k$。完整结论依赖的覆盖、Hurewicz和几何Wirtinger输入都在定理页中标明。')], 'module-chain-complex')

# Keep the worked example aligned with the actual current Diagram labels.
module_example = lessons['alexander-module']['workedExample']
module_example['input'] = r'正三叶当前Diagram的第一条Fox行$r=(-1,t,1-t)$，删除第三列。'
module_example['steps'][0]['text'] = r'三个坐标之和为$-1+t+(1-t)=0$，因此$\partial_1(r)=0$。'
module_example['steps'][2]['text'] = r'$-b_1+tb_2$的第三坐标为$1-t$，因此恰好恢复原关系向量。'
module_example['steps'][2]['formula'] = r'(-1,t,1-t)=-b_1+tb_2'
module_example['steps'][3]['formula'] = r'[r]_{(b_1,b_2)}=(-1,t)'

enrich('fox-alexander-matrix',
 r'删一行一列不是算法的起点，而是前面三项数学结构的结果：经线呈示描述结群，Fox导数描述覆盖边界，差基描述循环。现在再利用一条关系的冗余性，把Alexander模写成方阵呈示。我们将逐项说明何时可以这样做，并把三叶的每一个矩阵项和行列式符号算完。',
 [section('matrix-roadmap', '先画出整条推导链',
  r'输入必须是有效的单分支有向结图。下穿切分产生经线生成元，交叉产生关系；几何Wirtinger定理把这份呈示识别为外部的基本群。将全部程序经线生成元送到$t$后，Fox矩阵给循环覆盖的边界。进入$\partial_1$的核解释删列，删去一个确实冗余的交叉关系解释删行。方阵行列式才给Alexander阶的一个代表。' + '\n\n' +
  r'这条链上每一步都有条件：一般群呈示可能没有那条冗余关系；一般多分支链环需要保留多个经线方向或使用不同的一元理论；仅有零行和不保证任意删行都正确。因此软件当前的单结接口不会把所有可输入矩阵都叫作Alexander矩阵。', figures=['alexander-boundary'])],
 [section('matrix-row-column-distinction', '删行与删列解决的是两个不同问题',
  r'删列改变的是生成模的坐标：每行属于和为零的核，在差基$e_j-e_n$中记为前$n-1$项。删行改变的是关系集合：若一个关系在其余关系的正规闭包中，则Fox乘积规则把它的交换化导数表示成其他关系行的Laurent线性组合，所以删除它不改变关系子模。' + '\n\n' +
  r'后一项用到每条关系在经线指数同态下都映到1。若$r=uru^{-1}$一类共轭乘积表达式写得完整，求导后来自共轭前缀的多余项会因关系本身映到1而相消。没有正规冗余见证时，不能仅凭“矩阵看起来应该降一阶”作删除。这里的几何冗余定理与纯代数Fox推论在注册表中是不同的依赖。'),
  section('matrix-determinant-work', '三叶的2×2手算：每一个负号都保留',
  r'当前三叶矩阵的第一行为$(-1,t,1-t)$，第二行为$(1-t,-1,t)$，第三行为$(t,1-t,-1)$。按界面约定删最后一行和最后一列，得到$Q=\left(\begin{smallmatrix}-1&t\\1-t&-1\end{smallmatrix}\right)$。主对角积是1，副对角积为$t(1-t)$，所以$\det Q=1-t+t^2$。' + '\n\n' +
  r'为了选出对称代表，最小和最大指数为0、2，将其中心移到0要乘$t^{-1}$，得到$t^{-1}-1+t$。在$t=1$处为1，且变量反演后不变。这些检验验证本次输出满足单结必要条件；若某次错误矩阵恰也通过，仍须回到关系与Fox贡献查证。', kind='example')],
 [section('matrix-unit-why', '为什么原始行列式可以不同',
  r'改变胞腔提升可以让某行或某列乘$t^k$；改变方向或排列基会带来负号；可逆基变换使行列式乘一个环的单位。整数Laurent环的单位恰是$\pm t^k$，因此这些差异不改变单位类。对拥有对称代表且在1处非零的单结Alexander类，支撑区间中心确定平移，总和的符号再确定整体符号。' + '\n\n' +
  r'这不是允许任意修改多项式：如果两式的系数排列无法通过整体平移和总符号对应，它们就不在同一个单位类。算法不能通过平均系数或删除不对称项“修好”错误结果。'),
  section('matrix-lab', '实验：把Fox、Burau与Seifert的边界说清楚',
  r'在未编辑的固定三叶或八字例上，分别记录Fox与Burau的原始余子式及归一化值。原始式可能相差单位，规范值应一致。进入Seifert课程，只对已指定曲面、基和推离约定的固定矩阵复算；对一般手绘图，现阶段圈带与构造亏格实验不等于已经输出通用Seifert矩阵。下一单元将解释这项几何差别。')], 'matrix-delete-column-proof')

lessons['alex-unit']['title'] = 'Seifert 曲面：从有向平滑到 Alexander 规范代表'
enrich('alex-unit',
 r'一条结能否成为某个定向曲面的边界？Seifert算法给出一个可以从结图直接动手构造的答案。曲面既解释亏格，也让Alexander多项式与三维链接配对相连。本课先从真实平滑圈和半扭带开始，再区分构造亏格、最小亏格、循环基与真正的Seifert矩阵，最后回到单位归一化：若最小与最大指数为$m,M$，先乘$t^{-(m+M)/2}$把支撑中心移到0，再检查对称性和$\Delta(1)=1$，不随意修改系数。',
 [section('seifert-question', '为什么要给绳子配一张曲面',
  r'平面圆围住一张圆盘，但一般纽结不能在空间中围住嵌入圆盘。放宽为可以有柄的定向曲面，情况就不同：每条温顺有向结都有Seifert曲面。它把一维边界的缠绕转化成二维曲面的孔洞和三维中的推离链接，给出比单张投影更丰富的几何结构。' + '\n\n' +
  r'算法的第一步在每个交叉选择保持方向的平滑，使每条新曲线沿箭头连续行走。结果是一组互不相交的Seifert圈。给每个圈放一张盘，再在原交叉位置接回带适当半扭转的带；盘的高度和带的布局需要在三维里安排，保证曲面嵌入且边界还原原结。圈带示意记录组合关联，不冒充已重建的完整三维曲面。', figures=['seifert-smoothing', 'seifert-bands']),
  section('seifert-chi-example', '三叶手算：两个盘、三条带、一个边界',
  r'正三叶的有向平滑得到$s=2$圈；每个原交叉对应一条带，所以$c=3$。两个盘的Euler特征相加为2，每接一条1柄使Euler特征减1，因此$\chi=2-3=-1$。曲面连通，边界是原来的单结，故$b=1$。代入$\chi=2-2g-b$得到$-1=1-2g$，所以构造亏格$g=1$。' + '\n\n' +
  r'对Hopf链环，$s=2,c=2$且边界数$b=2$，得到$\chi=0,g=0$，是一张环带。对分裂双环，结果是两个圆盘，必须逐连通分支分别使用公式；把它们硬当作一张连通曲面会算出错误亏格。', kind='example', figures=['link-comparison']),
  section('seifert-cycles', '循环基来自哪里，为什么它还不是Seifert矩阵',
  r'把每张盘压成顶点、每条带压成边，得到圈带图。选一棵生成树，每条非树边与树上唯一连接路径拼成一个循环；三叶图有两条非树边，所以得到两个整数循环。任意图循环减去这些非树边分量后只剩树上的循环，而树没有非零循环，故它们构成整数循环基。' + '\n\n' +
  r'为了得到Seifert矩阵，还必须把这些循环实现为曲面上的真实闭曲线，沿选定正法向把第一条曲线推离曲面，再计算与另一条的空间链接数：$S_{ij}=\operatorname{lk}(\alpha_i^+,\alpha_j)$。抽象图只告诉你连接关系，不能独自确定这些空间配对。当前通用实验完成圈带、循环基和构造亏格，固定矩阵案例另有明确几何来源。', figures=['seifert-cycle-basis', 'push-off-pairing'])],
 [],
 [section('seifert-lab', '实验：构造亏格为什么不等于最小亏格',
  r'先在同一个三叶图上比较实际圈、带、图循环秩和Fox值，核对$2g+b-1=c-s+1$。再使用一个含冗余局部交叉的平凡结图：某张图的Seifert算法可能构造出正亏格曲面，但平凡结仍然围住另一张圆盘。纽结亏格是所有Seifert曲面亏格的最小值；一个具体构造只给上界。' + '\n\n' +
  r'最后在固定三叶矩阵$S=\left(\begin{smallmatrix}-1&0\\1&-1\end{smallmatrix}\right)$上算$S-tS^{\mathsf T}$及其行列式，检查单位规范与Fox值相同。这是在已给矩阵的前提下做精确代数；不能把它宣称为任意手绘结的自动推离算法。'),
  section('seifert-next', '同一张曲面还选出一条手术用纬线',
  r'把Seifert曲面靠近边界的部分推到管状邻域的边界环面上，得到首选纬线；它在外部同调中为零。下一单元将以经线和这条纬线为坐标，指定应该把实心环面的哪条经线粘到外部边界，从一条结构造新的三维流形。')], 'iteration05-seifert-oriented')

enrich('dehn-filling-group',
 r'把一个结的管状邻域挖掉，会留下一个带环面边界的三维流形。我们可以沿不同方式把实心环面粘回去，得到不同的闭三维流形。关键参数是新实心环面中可缩的经线，被粘到旧边界的哪条本原斜率。本课把这个几何动作逐步转译成基本群的正规商。',
 [section('filling-why-boundary', '为什么必须保留边界上的经纬线',
  r'结外部$E=S^3\setminus\operatorname{int}N(K)$的边界是环面。经线$\mu$在挖掉的管状邻域中围住小圆盘，却在外部一般不可缩；首选纬线$\lambda$沿结走一周，并由定向与零链接数条件固定。只知道外部的抽象基本群，若丢掉这两条外围元素，就不知道“杀死哪个字”代表哪种填充。' + '\n\n' +
  r'本原整数对$(p,q)$表示边界类$p\mu+q\lambda$；这里$\gcd(p,q)=1$，保证它是嵌入简单闭曲线，而不是一条曲线重复走多次。共同变号代表同一无向斜率。项目约定$\infty=(1,0)$是经线填充，$0=(0,1)$是纬线填充，不把非本原输入偷偷约分。', figures=['peripheral-torus', 'primitive-slope']),
  section('filling-vankampen', '粘入一个实心环面，为什么没有留下额外自由生成元',
  r'令新实心环面为$V=D^2\times S^1$，其基本群由核心$c$生成。选边界上的补斜率$\beta=r\mu+s\lambda$，使$ps-qr=\pm1$；于是填充斜率$\alpha=p\mu+q\lambda$和$\beta$构成环面整数基。在$V$中，$\alpha$被经线圆盘压成单位，$\beta$映为核心$c$或其逆。' + '\n\n' +
  r'给两边加上边界领圈以应用van Kampen，先得到$\pi_1(E)*\langle c\rangle$，再加关系$\alpha=1$与$\beta=c^{\pm1}$。第二条关系把新生成元$c$消去，只剩第一条。因此群为原群模去填充字$\mu^p\lambda^q$的正规闭包。这个推导同时解释了为何要写包含映射与为何取正规闭包。', figures=['dehn-filling'])],
 [section('filling-unknot-example', '平凡结算例：同一个外部，填充结果依赖斜率',
  r'平凡结外部也是实心环面，其群由原结的经线$\mu$生成，首选纬线$\lambda$在这个外部已经可缩。加入$\mu^p\lambda^q=1$便只剩$\mu^p=1$。当$p\ne0$时群是$\mathbb Z/|p|\mathbb Z$；当$p=0$时没有新关系，群仍为$\mathbb Z$。' + '\n\n' +
  r'但是$q$没有出现在这个群里，不代表$q$无关紧要；不同的透镜空间可以拥有相同的循环基本群。经线填充$(1,0)$用原管状邻域的方式粘回，恢复$S^3$；平凡结零填充则得到$S^2\times S^1$。对非平凡结，零手术通常没有这么简单的几何描述，不能从同样的第一同调$\mathbb Z$反推出同胚。', kind='example')],
 [section('filling-lab', '实践：先预测被杀死的字，再看群与同调',
  r'进入斜率实验，依次输入$(1,0)$、$(0,1)$、$(5,2)$。先验证每个输入本原，再写应杀死的外围字。平凡结例中把$\lambda=1$代入后核对群。随后打开三叶与Hopf手术实验：第一同调可以由交换化或整数链接矩阵计算，但并没有因此完成基本群判同构、三维流形分类或一般Kirby等价判定。'),
  section('filling-next', '从一条结到带标架链环',
  r'多分支整数手术把每个分支的标架放到矩阵对角线，把两分支链接数放到非对角线。Smith标准形描述这个整数矩阵的余核，即手术后第一同调。继续读最后一章时，应把三维边界、四维二柄迹与它们的同调对象分别记清。')], 'filling-definition')

# Original vector figures are attached to actual teaching constructions.
attach('local-moves', 'iteration03-sign-algebra', ['crossing-signs'])
attach('loops-and-gluing', 'torus-from-square', ['torus-cell'])
attach('alex-unit', 'iteration05-seifert-circle-band-theorem', ['seifert-bands'])
attach('framed-link-homology', 'intersection-proof', ['framed-link'])

core = ['read-diagram','crossing-arrows','local-moves','state-sum','jones-normalize',
        'loops-and-gluing','diagram-wirtinger','fox-calculus','alexander-module',
        'fox-alexander-matrix','alex-unit','dehn-filling-group']

# Reuse the exact already-read source locators near the new opening exposition.
# Original coordinate calculations, exercises and UI instructions are not claimed
# to be copied from these texts, nor are references treated as Lean dependencies.
supporting_sources = {
    'read-diagram': ['roberts-knotes-2015'],
    'crossing-arrows': ['roberts-knotes-2015','radko-knot-course-2005'],
    'local-moves': ['roberts-knotes-2015','kauffman-diagrammatics-2004'],
    'state-sum': ['kauffman-state-models-1987','roberts-knotes-2015'],
    'jones-normalize': ['kauffman-state-models-1987','roberts-knotes-2015'],
    'loops-and-gluing': ['hatcher-algebraic-topology-2002'],
    'diagram-wirtinger': ['roberts-knotes-2015','hatcher-algebraic-topology-2002'],
    'fox-calculus': ['uzh-fox-calculus-2018'],
    'alexander-module': ['ozsvath-stipsicz-szabo-grid-book'],
    'fox-alexander-matrix': ['ozsvath-stipsicz-szabo-grid-book','uzh-fox-calculus-2018'],
    'alex-unit': ['collins-seifert-2007'],
    'dehn-filling-group': ['hatcher-algebraic-topology-2002','martelli-geometric-topology-2025'],
}
for lesson_id, source_ids in supporting_sources.items():
    lesson = lessons[lesson_id]
    candidates = lesson.get('references', []) + [ref for part in lesson['sections'] for ref in part.get('references', [])]
    lesson['sections'][0]['references'] = [next(ref for ref in candidates if ref['sourceId'] == source_id) for source_id in source_ids]

for lesson_id, records in runpy.run_path(str(DATA / 'iteration-06/textbook_exercises.py'))['EXERCISES'].items():
    for question, hint, answer in records:
        existing = next((item for item in lessons[lesson_id]['exercises'] if item['question'] == question), None)
        if existing: existing.update(hint=hint, answer=answer)
        else: exercise(lesson_id, question, hint, answer)

# Keep the inherited worked-example step IDs/titles, but align its labels with
# the actual Diagram used by the course and newly generated geometric figures.
wirtinger_example = lessons['diagram-wirtinger']['workedExample']
wirtinger_example['input'] = r'使用当前真实正三叶Diagram，按 $x=x_1$、$y=x_2$、$z=x_3$ 记生成元。'
wirtinger_example['steps'][0]['text'] = r'每条最大弧从一个下穿出端口开始，沿方向经过上穿但不中断，直到下一次下穿。当前Diagram按 $x_1,x_2,x_3$ 输出；颜色和端口来源见本课实际图。'
wirtinger_example['steps'][1]['text'] = r'$C_1:(o,u,v)=(z,y,x)$，$C_2:(x,z,y)$，$C_3:(y,x,z)$，三处 $\varepsilon=+1$。'
wirtinger_example['steps'][2]['formula'] = r'(zyz^{-1}x^{-1},\ xzx^{-1}y^{-1},\ yxy^{-1}z^{-1})'
wirtinger_example['steps'][3]['text'] = r'三行依次给 $y-x=0$、$z-y=0$、$x-z=0$，只有两个独立关系。'
wirtinger_example['steps'][3]['formula'] = r'\mathbb Z^3/\langle(-1,1,0),(0,-1,1),(1,0,-1)\rangle\cong\mathbb Z'

# Seven units preserve all 38 course IDs and keep the inherited eight chapters.
stage_specs = [
 ('geometric-intuition','从空间曲线到纽结','为什么闭合不等于无结？',
  ['read-diagram','follow-components'],
  '先把数学对象说清，区分闭路、嵌入、空间碰撞与投影交叉；暂不要求群论或同调。',
  '能从空白空间画布画出不同深度的闭曲线，解释每项嵌入检查的含义。',
  '保存一个自己画的空间单圆和两个观察角度，指出曲线未变而影子已变。','unknot'),
 ('diagram-combinatorics','将空间几何写成组合数据','连续的绳子怎样变成有限输入？',
  ['crossing-arrows','oriented-sign','writhe-sum','braid-ports','four-ports','local-moves','invariant-test'],
  '固定投影定向和深度约定，再按对径端口追踪原分支；合法局部圆盘解释允许的图变换。',
  '能读出有向交叉、端口、弧和PD，区分普通编辑与具有见证的局部变换。',
  '从同一空间三叶生成正则投影，选一交叉核对深度、符号和四端口，再读出PD。','trefoil'),
 ('combinatorial-invariants','组合不变量与 Jones 多项式','为什么有限状态可以测量结型？',
  ['ab-smoothing','whole-state','loop-weight','state-sum','regular-isotopy','curl-correction','jones-normalize','jones-variable','mirror-jones'],
  '先亲手数平滑圈，再由递推得到态和；writhe校正把卷曲因子抵消，经典几何定理连接拓扑不变性。',
  '能完整手算三叶八态，解释RI校正，区分图的bracket与结的Jones。',
  r'独立算出$V=t+t^3-t^4$，比较同一空间结的两个投影与真正镜像。','mirror-trefoil'),
 ('groups-and-exteriors','为什么纽结与基本群有关','固定绳子后，周围哪些路径无法缩掉？',
  ['free-groups','group-presentations','loops-and-gluing','abelianization-homology','exterior-peripheral','diagram-wirtinger','wirtinger-trefoil'],
  '自由字保留路径次序，正规闭包处理关系，van Kampen把局部经线粘成全局群；明确经典证明与软件追踪的接口。',
  '能画基点经线、解释共轭、写三叶群并双向消元，证明单结经线交换化为整数群。',
  '从实际三叶生成元图写三条关系，再把三元呈示化为二元辫关系，核对两个方向的映射。','trefoil'),
 ('alexander-theory','从覆盖空间到 Alexander 多项式','变量t为什么代表向下一层移动？',
  ['fox-calculus','alexander-module','fox-alexander-matrix','cut-braid','generator-block','row-column','burau-product','alex-minor'],
  '先由经线指数构造循环覆盖，Fox前缀记录提升边界，差基解释删列，关系冗余解释删行；最后比较单位类。',
  '能逐字计算Fox行，解释绝对与相对模，求真实余子式并完成单结规范化。',
  '在八字例上比较Fox与Burau，指出它们的矩阵来源、单位差及一般拓扑识别的依赖。','figure-eight'),
 ('seifert-surfaces','Seifert 曲面与进一步几何结构','纽结能围住怎样的定向曲面？',
  ['alex-unit'],
  '这一单元是一节较长的连续讲义：由有向圈带构造曲面，继而讨论循环基、推离配对、固定矩阵与单位归一化。',
  '能从圈、带、边界求构造亏格，并解释为什么图循环基尚不足以给出Seifert矩阵。',
  '比较三叶、Hopf与分裂双环的圈带，复算有来源的固定矩阵；不把构造亏格当成最小亏格。','trefoil'),
 ('low-dimensional-manifolds','从纽结构造三维与四维流形','沿哪个边界斜率粘回实心环面？',
  ['primitive-slopes','dehn-filling-group','dehn-homology-examples','framed-link-homology'],
  '保留经线与首选纬线，先从van Kampen推群关系，再用交换化和整数链接矩阵算第一同调，最后看二柄迹。',
  '能检查本原斜率、写填充正规商、计算Smith余核，并明确这些不变量的分类限制。',
  '比较平凡结零/经线填充与Hopf(2,2)整数手术，解释同调相同为何不能判同胚。','hopf'),
]
paths['version'] = 2
paths['description'] = '人工策划的七单元先修路线。传统八章及所有历史课程ID保留；学习先修、证明依赖、文献与Lean依赖分别记录。'
paths['stages'] = [dict(id=id, number=i+1, title=title, subtitle=q, question=q,
    lessons=ids, motivation=motivation, outcome=outcome, capstone=capstone,
    example=example, experimentHref='#spatial?example='+example)
    for i,(id,title,q,ids,motivation,outcome,capstone,example) in enumerate(stage_specs)]
paths['goals'] = [
 dict(id='model-space', title='我想自己绘制三维纽结', why='从闭合与嵌入开始，再学习方向和正则投影。', targets=['read-diagram','crossing-arrows'], experimentHref='#spatial'),
 dict(id='calculate-jones', title='我想手算 Jones 多项式', why='先掌握四端口和平滑圈，再读态和与writhe校正。', targets=['jones-variable'], experimentHref='#draw?example=trefoil'),
 dict(id='understand-group', title='我想理解纽结基本群', why='从自由群和粘合进入补空间，最后推导交叉共轭关系。', targets=['wirtinger-trefoil'], experimentHref='#draw?example=trefoil'),
 dict(id='calculate-alexander', title='我想计算 Alexander 多项式', why='逐项补齐结外部、经线指数、循环覆盖、Fox边界和余子式的先修。', targets=['fox-alexander-matrix'], experimentHref='#draw?example=figure-eight'),
 dict(id='understand-seifert', title='我想理解 Seifert 曲面', why='在有向图与Alexander背景上学习圈带、循环基及推离配对。', targets=['alex-unit'], experimentHref='#draw?example=trefoil'),
 dict(id='learn-surgery', title='我想学习 Dehn 手术', why='从结外部的外围结构进入本原斜率和van Kampen正规商。', targets=['dehn-filling-group'], experimentHref='#surgery/dehn?p=5&q=2&preset=unknot'),
 dict(id='read-proofs', title='我想阅读完整数学证明', why='先理解允许的局部变换及不变量逻辑，再进入全库定理的准确状态与依赖。', targets=['invariant-test'], experimentHref='#proofs'),
]
route = [id for s in paths['stages'] for id in s['lessons']]
assert len(route) == len(set(route)) == len(lessons) == 38
for id, deps in paths['lessonPrerequisites'].items():
    assert all(route.index(dep) < route.index(id) for dep in deps), (id, deps)

for stage in paths['stages']:
    for id in stage['lessons']:
        study = studies['lessons'][id]
        study['stageId'], study['stageNumber'] = stage['id'], stage['number']
        study['nextLesson'] = route[route.index(id)+1] if route.index(id)+1 < len(route) else None
        study['prerequisiteLessons'] = paths['lessonPrerequisites'][id]
        if id in core:
            study['question'] = lessons[id]['body'].split('。')[0] + '？'
            study['delivery'] = 'textbook-deepened-iteration06'
            study['depths'][0]['targetSection'] = lessons[id]['sections'][0]['id']
            study['depths'][0]['goal'] = lessons[id]['body']
        if id in ['read-diagram','crossing-arrows','follow-components']:
            study['experimentHref'] = '#spatial?example=' + ('trefoil' if id == 'crossing-arrows' else 'unknot')
        sections = lessons[id].get('sections', [])
        completion = study['completion']
        completion['sectionCount'] = len(sections)
        completion['lectureCharacters'] = sum(len(s['body']) for s in sections)
        completion['reviewedIteration'] = 6

manifest = dict(version=1, iteration=6, coreLessons=core, preservedLessons=list(lessons),
  newSectionCount=sum(s['id'].startswith('iteration06-') for l in lessons.values() for s in l['sections']),
  sectionCount=sum(len(l['sections']) for l in lessons.values()),
  workedExamples=sum(bool(l.get('workedExample')) for l in lessons.values()),
  exercises=sum(len(l.get('exercises',[])) for l in lessons.values()),
  detailedExerciseSets=12, newDetailedExercises=48,
  assessment='教材结构和计算核对不代表真人教学效果；教师0人、学生0人、真人试用0场。',
  lessons=[dict(id=id, sectionCount=len(lessons[id]['sections']),
    lectureCharacters=sum(len(s['body']) for s in lessons[id]['sections']),
    newSectionIds=[s['id'] for s in lessons[id]['sections'] if s['id'].startswith('iteration06-')],
    figureIds=list(dict.fromkeys(f for s in lessons[id]['sections'] for f in s.get('figures',[])))) for id in core])
for name, value in [('curriculum.json',curriculum),('learning-paths.json',paths),('course-study.json',studies),('iteration-06/textbook-audit.json',manifest)]:
    (DATA / name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:manifest[k] for k in ['newSectionCount','sectionCount','workedExamples','exercises']},ensure_ascii=False))
