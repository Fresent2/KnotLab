"""Original Iteration-06 proof exposition; updates only explicit review records.

This is an authoring source, not a runtime proof checker.  The generated registry
is separately checked against actual elaborated Lean declarations.  Historical
Iteration-05 review files are never rewritten by this script.
"""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[3]
TARGET = ROOT / 'data/knowledge/iteration-06/theorem-review.json'
review = json.loads(TARGET.read_text())
baseline = json.loads((ROOT / 'evidence/iteration-06/curriculum/baseline-theorems.json').read_text())
old = {r['id']: r for r in baseline['records']}


def put(key, motivation, strategy, steps, *, dependencies=None, coverage=None,
        lean=None, obligations=None, pitfalls=None, figures=None):
    current = dict(review['reviews'].get(key, {}))
    current.update(naturalComplete=True, motivation=motivation, strategy=strategy,
                   proofSteps=[dict(id=f'{key}-i06-{i+1}', **s) for i, s in enumerate(steps)],
                   obligations=obligations or [], pitfalls=pitfalls or [])
    if dependencies is not None:
        current['dependencies'] = dependencies
    if coverage is not None:
        current['leanCoverage'] = coverage
    if lean is not None:
        current['leanNames'] = lean
    if figures:
        current['figureIds'] = figures
    review['reviews'][key] = current


def step(title, text, formula=None, lean=None, basis=None):
    result = dict(title=title, text=text)
    if formula:
        result['formula'] = formula
    if lean:
        result['lean'] = lean
    if basis:
        result['basis'] = basis
    return result


put('seam-component-count',
    '逐层平滑时，接缝内部可能已经形成圆环。若只保留外露端点，圆环会从画面消失；必须证明怎样把它们准确地计回来。',
    '先证明任意有限连通关系的分支分解，再把上下层配对的接缝图代入。关键是建立分支集合的双射，不能只比较某个图的计数。', [
    step('明确三个有限集合',
         r'记完整栈的顶点集为 $V$，原连通等价关系为 $\sim$，外露端点集为 $B$，端点映入图的函数为 $b:B\to V$。外部配对只在 $b(B)$ 上加边。记 $\approx$ 为加入这些边后生成的等价关系。原来不遇到 $b(B)$ 的 $\sim$ 类组成集合 $I$；在 $B$ 上，以 $b(i)\sim b(j)$ 和外部配对边生成等价关系 $\simeq$。'),
    step('内部类不会在闭合时被改变',
         r'取 $C\in I$。新增边的每个端点都在 $b(B)$，因而没有新增边接触 $C$。任何从 $C$ 出发的 $\approx$ 路径若第一次使用新增边，其先前部分必须已经把 $C$ 连到一个外露端点，这与 $C\in I$ 矛盾。因此 $C$ 仍恰是一个完整闭合分支，不会与另一内部类合并。'),
    step('其余分支与边界分支一一对应',
         r'对一个遇到外露端点的闭合分支，选其中一个 $b(i)$ 并送到 $[i]_{\simeq}$。若另选 $b(j)$，将一条连接路径按新增边分段：原图内的每段给出一次 $b(i_k)\sim b(i_{k+1})$，新增边给出一次外部配对，故 $i\simeq j$，映射与选择无关。反过来，每条生成 $\simeq$ 的原连通关系可展开成原图路径，每条外部边本来就在闭合图中；所以同一边界类只对应一个闭合分支。每个边界类都由某个端点代表，映射也满射。'),
    step('不交并给出所需加法',
         r'上述两类分支不相交且穷尽全部分支。因此得到实际集合双射 $V/{\approx}\cong I\sqcup(B/{\simeq})$。有限集合取基数便得到公式。把 $V,\sim,b$ 分别换成上下层的接缝顶点、接缝连通关系和外露端点包含映射，就得到本条结论；没有外露端点时右侧第二项为零，论证仍然成立。',
         r'\#(V/{\approx})=\# I+\#(B/{\simeq}).',
         ['KnotLab.Gluing.stackClosedComponentCount_eq'])],
    pitfalls=[r'“压缩前后圈数相同”只有另加内部圈数才成立；删除一条已脱离边界的圆环会使 bracket 少一个 $\delta$ 因子。'])

put('seam-boundary-partner',
    '压缩接缝以后为什么仍能用“两两配对”表示边界，而不会出现一个端点连到三个端点？这取决于原配对图的度数条件。',
    '从外露端点沿唯一出边追踪有限图；证明这条路必须在另一个外露端点终止，然后利用同一路径的反向追踪。', [
    step('把两层配对变为有度数控制的图',
         r'先将上下层所有端点作为不同顶点，配对给出层内边，接缝的对应端点再加接缝边。外露顶点只有一条配对边，度数为 $1$；接缝顶点有一条配对边及一条接缝边，度数为 $2$。上下层在加接缝边前不相交，因此不存在被误合并的层内边与接缝边。'),
    step('外露分支恰有两个端点',
         r'从外露点 $i$ 出发，第一步唯一；以后在度数 $2$ 的顶点沿未刚走过的另一条边继续。若在终止前首次重复顶点，则得到一个圈，并有从起点进入该圈的支路；首次入圈点便至少有三条相接边，矛盾。若重复的正是起点，则起点需两条边，也矛盾。顶点有限，所以追踪必在一个新的度数 $1$ 顶点 $j$ 终止。这个连通分支不能再有其他点或分支接入路径，否则接入点的度数也超过允许值。'),
    step('定义伙伴并验证唯一性和往返',
         r'定义 $p(i)=j$。上一段证明 $j\ne i$，且 $j$ 是该连通分支唯一的另一个外露端点。反向沿同一路径，从 $j$ 必到达 $i$；因为 $j$ 的分支也只有这两个端点，$p(j)=i$。于是 $p$ 无不动点且是对合，外露端点确实被分成二元组。',
         r'p(i)\ne i,\qquad p(p(i))=i.',
         ['KnotLab.Gluing.exteriorPartner_involutive'])],
    pitfalls=['此论证不能用于任意图。若某个接缝顶点有三条边，边界分支可以包含三个端点，就不再是配对。'])

put('seam-planarity',
    '伙伴关系仍是配对，并不自动保证它能画在平面上而没有交错。本条说明按正确边界次序粘接的平面配对确实保留平面性和连通语义。',
    '按接缝宽度归纳。每次只粘接圆周上相邻的两个端点；分析它们是否已经互为伙伴，证明局部剪接既不引入交叉，也保留剩余端点的连通关系。', [
    step('先说明边界次序为何重要',
         r'将两张圆盘沿待粘接边界展开成一张圆盘，使用上下层各自的圆周边界次序。两组接缝端点以相反方向列出，因此最内侧的一对 $a,b$ 在展平后的边界上相邻。此时可先删除这对端点，再处理余下接缝；余下端点的圆周相对次序保持不变。若把下边界方向写反，这个归纳入口就不成立。'),
    step('相邻剪接只有两种情形',
         r'若 $p(a)=b$，加入接缝边后，这条配对边闭成内部圈，删除 $a,b$ 不改变任何其他伙伴。若 $p(a)=c$、$p(b)=d$ 且 $c,d$ 不等于 $a,b$，删除 $a,b$，将两条边 $c-a$、$b-d$ 接成新边 $c-d$。其他配对边不变。沿原两条弧与紧贴相邻边界区间 $a-b$ 的细通道得到新弧；该区间没有第三个端点，通道可取得不遇到其他弧，故新弧没有交叉。'),
    step('逐条证明压缩与展开互逆',
         r'比较任意两个保留端点之间的路径。若原路径经过 $a,b$，用新边 $c-d$ 替换这段；不经过时原样保留。反向把新边展开成 $c-a-b-d$。在已成内部圈的情形，该圈从来不通到保留端点。由此，剪接后的连通关系恰等于加入这一接缝边后的连通关系在保留端点上的限制，而不是仅仅画法相似。'),
    step('对全部接缝作归纳',
         r'接缝宽度 $0$ 时没有操作，结论显然成立。宽度 $n+1$ 时先执行上述一次相邻剪接，再对剩余宽度 $n$ 使用归纳假设。每次保留圆周次序、无交错性和路径压缩/展开的等价，最终得到合法平面配对 $p_{\mathrm{out}}$，并且两个外露端点在完整栈连通，当且仅当它们相等或互为该配对的伙伴。',
         r'i\sim_{\partial}j\iff i=j\ \text{或}\ p_{\mathrm{out}}(i)=j.',
         ['KnotLab.Gluing.verticalMatching_represents'])],
    dependencies=['seam-boundary-partner'],
    pitfalls=['本条的“平面”指圆周有序端点的无交错配对。任意置换接缝编号可能改变这个结构，不能只核对端点个数。'])

put('seam-associativity',
    '程序不断把若干层压成一层。若不同括号顺序给出不同的内部圈数，逐层算法就不是一个可靠的代数乘法。',
    '把三层全部放在同一个有限图中。最终连通关系只取决于所有边；压缩时每个最终内部分支在失去最后一个保留端点的那一步恰好被计数一次。', [
    step('在共同顶点集上比较两种顺序',
         r'把三层顶点都保留为带层号的顶点，层内配对边记为 $E$，两条接缝边集记为 $S_1,S_2$。先后添加接缝得到的等价关系分别由 $(E\cup S_1)\cup S_2$ 与 $(E\cup S_2)\cup S_1$ 生成。任何有限路径都使用同一个总边集，所以两种关系相等。这一步不需要假定最终边界非空。'),
    step('压缩不会遗失仍能接入的路径',
         r'第一次压缩必须保留最终外露端点和另一条尚未粘接的接缝端点。由配对的精确边界表示，每条经过被压缩部分的路径可替换为一条压缩边；反向也能展开。因此第二次粘接后，最终外露端点的连通关系就是共同完整图上的关系限制。两边都是无不动点配对，且有相同的二元连通类，伙伴逐点相等。'),
    step('把内部圈分为早脱离和晚脱离两类',
         r'最终不遇到外露边界的每个分支有且只有以下两种情形：第一次压缩时就不遇到任何保留端点，因而当时计数；或者当时仍遇到保留端点，经过第二条接缝粘接后才完全脱离，因而第二次计数。第一类以后不可能接入任何新边，第二类没有在第一阶段计数，故既不重计也不漏计。换另一种括号顺序同样枚举完整图的全部内部分支。'),
    step('加上输入中已有的圈',
         r'三个输入可能各自携带先前已脱离边界的圈数 $c_U,c_M,c_L$。它们在任何后续粘接中都不改变。两种乘积的圈数均等于 $c_U+c_M+c_L$ 加完整三层图中新形成的内部分支数，而最终伙伴也已经相等，故带圈计数的整个对象相等。',
         r'(U\ast M)\ast L=U\ast(M\ast L).',
         ['KnotLab.Gluing.LoopMatching.stack_assoc'])],
    dependencies=['seam-component-count','seam-planarity'],
    pitfalls=['只证明外露伙伴相同不足以推出结合律；两条表达式还必须逐项计及完全在内部的圆环。'])

put('r2-universal-expansion',
    '局部RII恒等式必须能放进任意长度、任意合法股数的辫词中。非交换乘法要求保留前后文顺序，不能把不同位置的交叉随意交换。',
    '先算一对互逆交叉的两项展开，再利用乘法结合律嵌入前后文；最后使用检查器已经证明的证书语义。', [
    step('明确非交换值域及中央系数',
         r'令 $R=\mathbb Z[A,A^{-1}]$，$\delta=-A^2-A^{-2}$。在以相邻回接 $e_i$ 为生成元的自由 $R$ 代数中商去 $e_i^2=\delta e_i$。这里没有把不同的 $e_i$ 当作可交换元素；只有来自系数环 $R$ 的标量与所有元素交换。正负局部层分别展开为 $X_i=A\,1+A^{-1}e_i$ 和 $Y_i=A^{-1}1+A e_i$。'),
    step('逐项消去互逆对',
         r'按分配律乘开，贯通项系数为 $AA^{-1}=1$，两项混合贡献为 $(A^2+A^{-2})e_i$，最后一项为 $e_i^2=\delta e_i$。三项回接系数的和为零，因此 $X_iY_i=1$。反序乘积同样成立，因为所有出现的非标量项都是同一个 $e_i$，无须交换不同回接。',
         r'X_iY_i=1+(A^2+A^{-2}+\delta)e_i=1.',None),
    step('从乘积回到全部态和',
         r'每个交叉的两项展开相乘，反复使用分配律恰好枚举每层的一次二选一，并保留相同结果的重数。因此整段展开是按辫词顺序的乘积。若词为 $u\,g\,(-g)\,v$，其值为 $E(u)X_iY_iE(v)=E(u)E(v)=E(uv)$；负号在前时使用反序恒等式。没有移动前缀、后缀或其他回接的次序。',
         r'E(u\,g\,(-g)\,v)=E(u)E(v).',None),
    step('使用接受证书的准确结论',
         r'正式检查器的可靠性定理说：接受证书给出一个保持股数、合法生成元和前后文的实际RII插入或消去步骤。对插入应用上一恒等式的对称式，对消去直接应用恒等式，便得到提交前后整段辫词展开相等。结论只在此二次商代数成立；没有由本条自动得到一般RIII或任意空间纽结的完整不变性。',
         lean=['KnotLab.BraidState.universal_expansion_of_check'],basis='certificate-sound')],
    dependencies=['r2-algebra','certificate-sound','state-product-expansion'],
    pitfalls=['这里的“任意股数”只扩大RII所在辫词的宽度，不表示已经证明所有Reidemeister类型或任意手绘图的拓扑识别。'])

put('annular-state-sum',
    '实际程序有两种做法：逐层乘配对展开，或一次保留整张接线图并数圈。必须证明它们对每个态给出同一权重，才能把算法互相核对视为有数学依据。',
    '先给每个带内部圈的平滑态一个配对代数值，证明它保持拼接和闭合，再用有限分配律对所有状态求和。', [
    step('给一个开放平滑态赋值',
         r'设状态 $s$ 的A/B指数差为 $e(s)$，已经脱离上下边界的圈数为 $c(s)$，外露配对为 $p(s)$。在配对代数中定义 $T(s)=A^{e(s)}\delta^{c(s)}[p(s)]$。若拼接两个态 $s,t$ 新形成 $r$ 个内部圈，则新指数为 $e(s)+e(t)$，内部圈数为 $c(s)+c(t)+r$，配对基向量乘法也正好给出 $\delta^r[p(s)\ast p(t)]$。',
         r'T(s\ast t)=T(s)T(t).',['KnotLab.AnnularBraid.stateTerm_stack']),
    step('逐层分配与状态枚举一致',
         r'每层的贯通/回接二项与该交叉的两种平滑态逐项对应，权重由同一个A/B约定决定。空词只有一个恒等态。对词长归纳，把首层的两种选择分别乘以余下全部状态；这恰好列出所有二进制选择一次，故配对代数中的乘积展开等于 $\sum_s T(s)$。不同状态若碰巧得到相同配对，其系数相加，状态没有被删去。'),
    step('闭合一项时圈的指数正好相加',
         r'设对 $p(s)$ 作同列环带闭合得到 $b(s)$ 个圈。完整接线图的圈数为 $k(s)=c(s)+b(s)$，这是分支分解的双射结论。股数非零保证 $b(s)\ge1$，所以单圈归一化的闭合值是 $A^{e(s)}\delta^{c(s)}\delta^{b(s)-1}=A^{e(s)}\delta^{k(s)-1}$。这里必须用 $b(s)\ge1$，否则自然数截断减法不能随意拆开。',
         r'\operatorname{cl}(T(s))=A^{e(s)}\delta^{k(s)-1}.',None),
    step('线性闭合完成整张图的等式',
         r'闭合映射按配对基定义并线性延拓，因此它把有限和送到逐项闭合的和。把前三步合起来，逐层线性求值等于完整接线图按实际闭圈数加权的态和。合法生成元保证每层的端点索引存在；本定理没有把非法辫词或空链环的另行归一化偷偷包含进来。',
         r'\operatorname{cl}\!\left(\prod_{j=1}^{c}(\text{第 }j\text{ 层的两项})\right)=\sum_{s\in\{A,B\}^{c}}A^{e(s)}\delta^{k(s)-1}.',
         ['KnotLab.AnnularBraid.bracket_eq_wiredBracket'])],
    dependencies=['state-product-expansion','seam-bracket-weight','matching-algebra'],
    pitfalls=['无端口的贯通旁路闭合后也可能形成圆环；只数交叉附近看得见的圈会漏项。'])

put('port-circle-count',
    '四端口数据把长弧压成一条边，计算会更快。可靠性条件不是“画面差不多”，而是保留端口之间的全部连通关系，并单独保留无端口分支。',
    '将完整接线与压缩弧图都分解为内部类加边界类，再证明加入同一局部配对时两侧的边界等价关系完全相同。', [
    step('写清两个必要假设',
         r'记完整接线的连通关系为 $S$，端口映射为 $p:P\to V$，压缩弧生成的端口等价关系为 $A$。第一假设是 $A(i,j)\iff S(p(i),p(j))$，对所有端口成立；第二假设是记录的独立圈数 $q$ 等于完整接线中不遇到 $p(P)$ 的分支数。这两个条件都必须成立，单有每端口度数条件并不够。'),
    step('加入同一平滑配对',
         r'记选定平滑的局部配对边为 $L$。压缩图的分支是端口集上由 $A\cup L$ 生成的等价类。完整图中，一条使用接线与平滑边的路径，可以把每段接线内部路径压成一次 $A$ 关系；反向把 $A$ 关系展开成完整接线路径。因此，两侧在端口上的闭合等价关系相同。这个证明不要求端口映射单射；重复端口也必须由第一假设正确反映。'),
    step('把不遇到端口的分支加回来',
         r'使用分支分解，完整图加平滑后的总分支数等于原来不遇端口的分支数，加闭合端口等价类数。第一项按假设等于 $q$，第二项正是压缩算法数到的端口分支数，所以两种算法的总计数相同。对于真的平滑接线，每个顶点度数为二，这些分支就是平滑圆环；一般有限关系中的形式化结论本身只说连通分支数。',
         r'k_{\mathrm{full}}=q+\#\bigl(P/\langle A\cup L\rangle\bigr)=k_{\mathrm{compressed}}.',
         ['KnotLab.PortDiagram.smoothedCircleCount_eq'])],
    dependencies=['seam-component-count'],
    pitfalls=['若独立圈数少记一个，即使所有端口之间的连通关系正确，最终计数仍会少一个；条件不是多余的。'])

put('port-annular-count',
    '闭辫的真实接线包括每层交叉、层间接缝和环带闭合。把一般端口压缩定理用于它之前，还需要核对“补上平滑边”确实恢复同一个状态的完整接线。',
    '按边的种类比对完整接线和骨架加局部平滑，再应用一般端口压缩定理的两项明确前提。', [
    step('分解一张闭辫状态的全部边',
         r'固定合法有符号辫词及每个交叉的一次A/B选择。完整状态的边分三类：交叉小盘内的平滑边、层间同列接缝边、最上层和最下层的环带闭合边。未参与某个交叉的旁路仍保留其贯通边。骨架恰好删除第一类局部边，其他边不动。'),
    step('局部端口配对恢复选定状态',
         r'每个交叉有按逆时针记录的四端口。先按实际正负交叉识别其局部A/B权重与平滑几何，再给骨架加入选定的那两条相邻端口边。每个交叉盘内恢复的正是该状态的平滑边；盘外边原本就相同。逐边比较后，两张完整接线的连通关系相同，故闭圈数相同。'),
    step('应用一般压缩公式',
         r'现在使用前提：输入端口弧生成的等价关系等于骨架在端口上的关系限制，独立圈数等于骨架中无端口的分支数。一般端口压缩定理给出压缩图加局部配对的计数等于骨架加局部配对的计数；第二步又把后者识别为完整环带状态的计数。两式传递即得结论。无交叉闭辫的所有圆环都属于独立圈，仍按同一逻辑处理。',
         lean=['KnotLab.PortDiagram.smoothedCircleCount_eq_annular'],basis='port-circle-count')],
    dependencies=['port-circle-count','port-local-smoothing'],
    pitfalls=['这是带明确压缩前提的结论；它不宣称任意用户提交的弧列表自动符合真实闭辫骨架。'])

put('smoothing-state-check',
    '用户提交的圈数和多项式系数只是主张。检查器需要从自己重建的有限接线重新检查前提，才能让“接受”意味着真实数学结论。',
    '逐一解开检查器的成功分支；把有限布尔检查转换为关系等式，再调用已证明的计数和系数语义定理。', [
    step('成功返回迫使解析分支全部成功',
         r'由 $\operatorname{check}(c)=\mathrm{true}$，最外层失败分支不可能发生，所以证书版本为 $1$，辫词合法。端口旋转与有向弧解码必须返回实际弧列表，平滑选择长度必须等于交叉数并返回完整选择函数。任何一项缺失都会走到返回 false 的分支，因此可以在证明中取出这些具体对象。'),
    step('有限遍历证明两个压缩前提',
         r'检查器独立构造闭辫骨架的连通分区，又构造提交弧的端口分区。它遍历所有有序端口对，检查两分区中“同类”的真假相等；由于枚举覆盖全部端口，接受蕴含两种连通关系逐对相同。它还统计骨架分区中没有端口代表的类，并与提交的独立圈数比较，因此第二个压缩前提也得到证明。',
         lean=['KnotLab.SmoothingCheck.portFit_sound']),
    step('核对的圈数就是完整状态的圈数',
         r'检查器给提交弧加入选定的局部配对并重新计分支。前一步已证明端口压缩的两项前提，故闭辫端口定理把这个数识别为完整环带状态的闭圈数。再利用接受时提交圈数与重算值相等，得到证书圈数的数学含义。相同选择还逐层属于完整状态枚举，不能用不完整选择冒充一个状态。',
         lean=['KnotLab.SmoothingCheck.chosenState_mem'],basis='port-annular-count'),
    step('精确系数表的语义',
         r'设该完整选择的指数差为 $e$，刚证明的圈数为 $k$。接受还要求提交的稀疏整数系数表逐项等于检查器对 $A^e\delta^{k-1}$ 生成的表。系数生成器的语义定理证明，解释该表所得Laurent多项式确实等于这个乘积；因此证书记录的是该状态的精确贡献，而非浮点近似。',
         r'\operatorname{value}(c.\mathrm{contribution})=A^e\delta^{k-1}.',
         ['KnotLab.SmoothingWeight.coefficients_value']),
    step('汇总范围而不扩大结论',
         r'将成功解析的对象、两个压缩前提、状态成员性、圈数和系数等式合取，即得到正式可靠性定理。这个证明是“接受蕴含所列结论”；它没有断言所有合法几何输入都必被接受，也没有对全部状态之和或任意三维嵌入自动作证明。',
         lean=['KnotLab.SmoothingCheck.check_sound'])],
    dependencies=['port-annular-count','port-local-smoothing'],
    pitfalls=['一条状态回执不能作为整个Jones多项式的回执。换图或换状态后，旧回执绑定的输入也随之失效。'])

put('abelianization-h-one',
    '基本群保留闭路的先后顺序，第一同调只允许线性相加。我们要准确说明遗失的恰好是交换子，而不是凭几个例子猜测两者有关。',
    '先构造闭路到同调的映射，再用每个点到基点的辅助路径构造反向映射。两次合成可在链上直接计算。', [
    step('闭路给出同调类与群同态',
         r'一条基点闭路 $\gamma:[0,1]\to X$ 是边界为零的奇异一链。端点固定同伦的方形可分成两个有向三角形；把同伦限制到这些三角形得到二链，其边界是两条闭路之差加两条常值边，常值边本身是常值二单形的边界。故闭路的同调类只依赖于其基本群类。类似地，把一条合成路径分成前后两半的三角形给出 $[\alpha\ast\beta]=[\alpha]+[\beta]$，反向路径类为负。因此得到群同态 $h:\pi_1(X,x_0)\to H_1(X;\mathbb Z)$，它因目标交换而经过 $G_{ab}=\pi_1(X,x_0)^{ab}$。'),
    step('为每条一单形补上基点路径',
         r'道路连通性允许对每个 $x\in X$ 选路径 $p_x:x_0\to x$，令 $p_{x_0}$ 为常值。对从 $x$ 到 $y$ 的奇异一单形 $\sigma$，定义 $\Psi(\sigma)$ 为闭路 $p_x\ast\sigma\ast p_y^{-1}$ 在 $G_{ab}$ 中的类，并按整数线性延拓到全部奇异一链。这里先在交换化中相加，因此无需为各单形选择同一个书写次序。'),
    step('二单形边界被送到零',
         r'对奇异二单形 $\tau$，记其三条边为 $\sigma_{01},\sigma_{12},\sigma_{02}$。边界是 $\sigma_{12}-\sigma_{02}+\sigma_{01}$。在交换化中可按路径顺序重排三项，辅助路径两两抵消，剩下 $p_{v_0}\ast\sigma_{01}\ast\sigma_{12}\ast\sigma_{02}^{-1}\ast p_{v_0}^{-1}$。三角形边界由 $\tau$ 本身填充，故该闭路零同伦。于是 $\Psi$ 消灭所有二边界，在一循环上诱导 $\bar\Psi:H_1(X;\mathbb Z)\to G_{ab}$。'),
    step('第一种合成在循环上是恒等',
         r'对一循环 $z=\sum n_i\sigma_i$，用合成路径的链同调公式计算 $\bar h\bar\Psi[z]$。除原来的 $\sum n_i\sigma_i$ 外，还多出每条单形起点的 $+n_i p_x$ 与终点的 $-n_i p_y$。一循环条件 $\partial z=0$ 说每个点的终点总系数等于起点总系数，所以这些辅助路径逐点抵消。由此 $\bar h\bar\Psi[z]=[z]$。这也证明 $h$ 满射。'),
    step('另一种合成在闭路上是恒等',
         r'若 $\gamma$ 本来就是从 $x_0$ 到 $x_0$ 的闭路，则 $p_{x_0}$ 常值，故 $\bar\Psi\bar h[\gamma]=[\gamma]$ 在 $G_{ab}$ 中成立。两映射互逆，所以 $\bar h$ 是同构；原 $h$ 的核恰为交换化商映射的核，即交换子子群，而不是一个更大的正规子群。',
         r'H_1(X;\mathbb Z)\cong \pi_1(X,x_0)/[\pi_1(X,x_0),\pi_1(X,x_0)].')],
    coverage='none', dependencies=[],
    pitfalls=['结论要求道路连通；不连通空间的第一同调按分支分解，单个基点的基本群不能看到其他分支。',
              r'第一同调相同不意味着基本群同构。交换化会消去所有交换子，这正是信息损失所在。'])

put('van-kampen',
    '环路可能先在一个开集运动、再进入另一个开集。如何把局部群合成整体群，同时只加入确实来自交集的关系？',
    '对任意兼容的两组目标群同态构造唯一延拓，证明它与路径分段、辅助路径及端点固定同伦无关。这给出自由积商的泛性质。', [
    step('以泛性质确定候选群',
         r'记 $G=\pi_1(U,x_0)\ast\pi_1(V,x_0)$，令 $N$ 由交集环路的两种像 $i_*(a)j_*(a)^{-1}$ 正规生成。包含映射给出 $G/N\to\pi_1(X,x_0)$。为了证明它是同构，等价地证明：对任意群 $Q$ 以及在 $\pi_1(U\cap V,x_0)$ 上相容的同态 $f_U,f_V$，存在唯一 $F:\pi_1(X,x_0)\to Q$ 延拓它们。自由积商具有且仅具有同一泛性质。'),
    step('把路径划成落在开集内的段',
         r'对闭路 $\gamma$，开覆盖 $\gamma^{-1}(U),\gamma^{-1}(V)$ 覆盖紧区间。Lebesgue数给出有限分割，使每段的像落在 $U$ 或 $V$。连续同属一个开集的段可以合并；两类相邻段的共同端点必在交集。因为交集道路连通，可在交集中选择从 $x_0$ 到每个切换点的路径。把每段前后补上这些路径，得到属于对应开集的基点闭路；其目标值按路径顺序相乘，定义候选值。'),
    step('分割和辅助路径不影响值',
         r'在一段内部再切分并使用同一开集中的辅助路径时，中间路径及其逆相邻消去，由同态性质得到相同乘积。若某段可同时归入两开集，给它补上的路径也可取在交集中，相容性保证两种值相等。改变切换点的交集辅助路径，会在相邻两项间插入一条交集闭路的像及其逆，同样抵消。任意两种分割有共同细分，因此候选值与所有选择无关。'),
    step('对同伦方形作足够细的网格',
         r'设 $H:[0,1]^2\to X$ 是固定端点同伦。用 $H^{-1}(U),H^{-1}(V)$ 的Lebesgue数取有限矩形网格，使每个小格都映入一个开集。相邻不同标签小格的公共边完全映入交集。对每个网格顶点选择从基点到其像的路径：若邻格标签混合，选在交集中；若全部是同一标签，选在该开集中。所有映到基点的边界顶点都取常值路径。这些选择存在，是三个道路连通假设的实际用途。'),
    step('每个小格边界的目标字等于单位元',
         r'把小格的每条有向边用所选顶点路径变成基点闭路。它们全部落在该格的标签开集中，按边界方向相乘后，中间辅助路径相消，得到该小格边界的共轭闭路。小格经 $H$ 提供填充，所以这个值是 $1$。若同一边两侧标签不同，相容性保证它在两侧的值相同，方向相反时互逆。逐格把下边界路径替换为上边界路径，每次只使用一个已知为 $1$ 的小格边界关系，于是整个方形上下边界得到相同值；左右两边固定在基点，对乘积没有贡献。候选值因此只依赖闭路同伦类。'),
    step('存在、唯一及同构',
         r'上述定义给出 $F$；拼接闭路时拼接其分割，故 $F$ 是同态。落在单个开集的闭路用一个分段便知 $F$ 限制为 $f_U$ 或 $f_V$。反过来，任意全局闭路都等于第二步那些局部闭路的乘积，所以任何延拓的值均被强制确定，得到唯一性。将泛性质分别用于 $Q=G/N$ 和 $Q=\pi_1(X,x_0)$，所得互逆映射在两个局部群的像上为恒等，而这些像生成全群，因此合成为恒等。',
         r'\pi_1(X,x_0)\cong\frac{\pi_1(U,x_0)\ast\pi_1(V,x_0)}{\langle\!\langle i_*(a)j_*(a)^{-1}:a\in\pi_1(U\cap V,x_0)\rangle\!\rangle}.')],
    coverage='none', dependencies=['free-group-universal-property','presentation-universal-property'],
    pitfalls=['若交集不道路连通，本页的单基点版本不能直接套用，需要增加基点及连线或使用基本群胚版本。',
              '必须是适用的开覆盖；把一个空间随意画成两块且不检查邻域条件，不能直接获得群呈示。'],
    figures=['van-kampen-cover'])

put('regular-cover-deck-group',
    '覆盖中的不同层不一定能由保持投影的同胚彼此交换。甲板群由基空间环路怎样作用在纤维上决定。',
    '先把纤维识别为右陪集 $Hg$ 的集合，再证明甲板变换就是与右侧单值作用交换的陪集置换。正规化子正是使这类置换良定义的元素。', [
    step('说明需要的提升事实',
         r'覆盖的局部定义给出均匀覆盖邻域。把紧区间上的路径分成落在这些邻域的有限段后，每一段在指定起点的片层中唯一提升，段与段由终点接上。这证明路径提升的存在唯一性。对端点固定同伦使用足够细的方形网格，在相邻均匀覆盖邻域中以相同起点拼接提升，得到同伦提升；因此提升终点只依赖环路的基本群类。'),
    step('纤维是一个陪集空间',
         r'写 $G=\pi_1(X,x_0)$，$H=p_*\pi_1(Y,y_0)$。以“先走前一个环路”的拼接约定，提升给纤维 $p^{-1}(x_0)$ 一个右 $G$ 作用。$Y$ 道路连通保证该作用传递；$y_0$ 的稳定子恰为能闭合提升的环路，即 $H$。故 $p^{-1}(x_0)\cong H\backslash G$，$y_0\cdot g$ 对应右陪集 $Hg$；记号 $H\backslash G$ 表示 $H$ 从左作用的轨道。'),
    step('甲板变换由一个纤维点决定',
         r'若甲板变换 $d$ 固定 $y_0$，则对任意从 $y_0$ 出发的路径，$d$ 作用后的路径和原路径是同一基路径、同一起点的提升，所以由唯一性相同。道路连通性推出 $d$ 逐点恒等。一般地，甲板变换与提升得到的右 $G$ 作用交换，因此若 $d(y_0)$ 对应 $Ha$，它在整个纤维上只能为 $Hg\mapsto Hag$。'),
    step('正规化子条件的充分必要性',
         r'该陪集映射与右作用交换且可逆，当且仅当 $aHa^{-1}=H$。必要性来自稳定子：$y_0$ 的稳定子为 $H$，$Ha$ 的稳定子为 $a^{-1}Ha$，可逆等变映射必须保持稳定子。反之，若 $a$ 正规化 $H$，对任意 $y$ 选从 $y_0$ 到 $y$ 的路径，将其投影从纤维点 $Ha$ 重新提升，并取终点为 $d_a(y)$。两种路径之差投影为 $H$ 中环路，而 $Ha$ 的稳定子也是 $H$，所以终点与选择无关。'),
    step('构造确实是覆盖同胚并计算群律',
         r'在道路连通的均匀覆盖邻域上，$d_a$ 将一个片层用投影的局部逆映到另一片层，所以连续且为局部同胚；局部道路连通性允许使用这样的邻域。用 $a^{-1}$ 构造的映射是其逆。纤维上 $d_a d_b(Hg)=Habg$，再由一点唯一性知 $d_a d_b=d_{ab}$。映射 $a\mapsto d_a$ 的核恰为 $H$，且第三、四步证明满射，于是甲板群同构于 $N_G(H)/H$。'),
    step('正规覆盖的判据',
         r'以“甲板群在一条纤维上传递作用”定义正规覆盖。上一步说明 $H$ 的轨道是所有 $Ha$，其中 $a\in N_G(H)$。它等于全纤维当且仅当 $N_G(H)=G$，也就是 $H\trianglelefteq G$。此时前述商群简化为 $G/H$。给定覆盖的这段证明不额外要求基空间半局部单连通；那个条件用于从任意子群构造覆盖的分类定理。',
         r'\operatorname{Deck}(p)\cong N_G(H)/H,\qquad H\trianglelefteq G\Longrightarrow\operatorname{Deck}(p)\cong G/H.')],
    coverage='none', dependencies=[],
    pitfalls=['非正规覆盖的甲板群通常不是 $G/H$，因为此时 $G/H$ 连商群都未必有定义。',
              '纤维的右陪集 $Hg$ 与右作用约定必须一起写清；改变路径乘法约定会改变中间公式的左右次序。'],
    figures=['cyclic-cover'])

put('mayer-vietoris-sequence',
    '一个奇异单形可能跨越两个开集，因而不能直接说整个空间的链群等于两个链群之和。先细分到“小链”，才能从真正短正合的链复形导出长正合列。',
    '证明小链包含诱导同调同构，建立链群短正合列，显式定义连接同态并分别核对三个位置的正合性。', [
    step('定义小链并构造细分链同伦',
         r'令 $C_*^{\mathcal U}(X)=C_*(U)+C_*(V)$，即每个单形的像整个落在一个开集内的链。重心细分算子 $S$ 把一个 $n$ 单形替换成按顶点旗标给出的有向仿射小单形之和；内部面成对以相反符号出现，边界面恰为边界的细分，所以 $\partial S=S\partial$。存在支撑保持的算子 $D:C_n\to C_{n+1}$ 满足 $\partial D+D\partial=1-S$：维数零取零；归纳时标准单形上的 $c=\iota-S\iota-D\partial\iota$ 是循环，把它向标准单形的重心作锥即可取为 $D\iota$，再对任意奇异单形用复合推出。锥边界公式验证所需恒等式，且所有链始终留在原单形的像中。'),
    step('任意有限链最终成为小链',
         r'对单形 $\sigma$，开集 $\sigma^{-1}(U),\sigma^{-1}(V)$ 覆盖紧标准单形，因而有Lebesgue数。一次重心细分将正维单形的最大直径缩至原来的至多 $n/(n+1)<1$；充分多次后每个小单形落在一个原像开集。有限链取所有项所需次数的最大值，所以某个 $S^N$ 把它送到小链。令 $D_N=\sum_{j=0}^{N-1}S^jD$，则 $1-S^N=\partial D_N+D_N\partial$；$S,D_N$ 都保持小链。'),
    step('小链包含是同调同构',
         r'若 $z$ 是全链复形中的循环，选择 $N$ 使 $S^Nz$ 为小链；链同伦给出 $z-S^Nz=\partial D_Nz$，所以小链同调满射到全同调。若小循环 $z$ 在全复形中为 $\partial b$，取 $N$ 使 $S^Nb$ 为小链。由于 $z$ 原本已小，$D_Nz$ 也小，并且 $z=\partial(S^Nb+D_Nz)$；故它已经在小复形中为边界，得到单射。'),
    step('真正的短正合列',
         r'奇异链群是以奇异单形为基的自由阿贝尔群。因而同时属于 $C_n(U)$ 与 $C_n(V)$ 的链，恰是以像落在交集的单形组成的链。由此逐维有短正合列，且各映射与边界交换：第一个映射是 $c\mapsto(c,-c)$，第二个是 $(a,b)\mapsto a+b$。',
         r'0\longrightarrow C_*(U\cap V)\xrightarrow{(i,-j)}C_*(U)\oplus C_*(V)\xrightarrow{k+l}C_*^{\mathcal U}(X)\longrightarrow0.'),
    step('定义连接同态并证明无歧义',
         r'对小循环 $z=a+b$，其中 $a\in C_n(U),b\in C_n(V)$，有 $\partial a=-\partial b\in C_{n-1}(U\cap V)$，定义 $\delta[z]=[\partial a]$。若改用 $a+c,b-c$，则 $c$ 在交集中，连接像只增加边界 $\partial c$。若改循环代表为 $z+\partial(u+v)$，可取提升 $a+\partial u,b+\partial v$，连接像不变。因此 $\delta$ 在同调上良定义且为同态。'),
    step('逐点核对长正合列',
         r'在小链同调处，若 $\delta[z]=0$，写 $\partial a=\partial c$ 且 $c$ 在交集中，则 $a-c,b+c$ 分别为循环，和仍是 $z$。在 $H_n(U)\oplus H_n(V)$ 处，若循环 $(a,b)$ 的和为 $\partial(u+v)$，则 $c=a-\partial u=-(b-\partial v)$ 是交集循环，且 $(a,b)$ 与 $(c,-c)$ 同调。在 $H_n(U\cap V)$ 处，若 $c=\partial u$ 于 $U$ 且 $-c=\partial v$ 于 $V$，则 $u+v$ 是小循环，连接像为 $[c]$。反向包含都由 $\partial^2=0$ 直接得到。这三个论证在每个维数重复，产生长正合列。'),
    step('换回整体空间并说明自然性',
         r'第三步的小链包含同调同构把 $H_n(C_*^{\mathcal U}(X))$ 换成 $H_n(X)$。给定将 $U,V$ 分别送入另一开覆盖的连续映射，链映射保持小链、两种包含及边界；连接同态的公式 $[a+b]\mapsto[\partial a]$ 也与它交换，故序列自然。零维末端采用通常的非约化同调约定。',
         r'\cdots\to H_n(U\cap V)\xrightarrow{(i_*,-j_*)}H_n(U)\oplus H_n(V)\xrightarrow{k_*+l_*}H_n(X)\xrightarrow{\delta}H_{n-1}(U\cap V)\to\cdots.')],
    coverage='none', dependencies=[],
    pitfalls=['直接令 $C_*(X)=C_*(U)+C_*(V)$ 一般是错的；跨越两个开集的单形正是细分步骤不可省略的原因。',
              '此处证明的是整数奇异同调的长正合列；名字相近的范畴方块或层论结论不是它的现成形式化替身。'])

put('bracket-r3-invariance',
    'RIII只移动一条弧经过另两弧的交叉，交叉数不变，但两侧八个局部平滑态并非凭外观逐个相同。正确方法是在同一六端口配对空间中比较展开。',
    '用两个相邻回接的平面拼接关系整理三层展开。系数消去给出辫形RIII，互逆交叉处理其余合法上下穿型，再用同一个盘外闭合。', [
    step('先列出六端口配对与平方关系',
         r'矩形上边界从左到右为 $T_1,T_2,T_3$，下边界同列为 $B_1,B_2,B_3$。记三条贯通弧为 $1$；$e$ 的配对是 $T_1T_2,B_1B_2,T_3B_3$，$f$ 的配对是 $T_1B_1,T_2T_3,B_2B_3$。把无交错配对作为自由Laurent模的基，堆叠时每个内部圆环贡献 $\delta$。在 $e^2$ 中，中间第1、2点之间有两条配对边，它们恰合成一圈；上端1、2仍配对，下端1、2仍配对，第3列贯通。因此 $e^2=\delta e$。交换第1与第3列，同理得到 $f^2=\delta f$。这些关系只用实际接线，未预设RIII。'),
    step('完整追踪三层回接的接线',
         r'对三层 $efe$，记四条水平边界上的点为 $P_{r,j}$，其中 $r=0,1,2,3$ 从上到下，$j=1,2,3$ 从左到右。最上面 $P_{0,1},P_{0,2}$ 自成一对，最下面 $P_{3,1},P_{3,2}$ 自成一对。余下路径依次经过下面列出的点，使用中间两条边界的全部六个点，因此既给第3列贯通，也排除了任何未计内部圈。故 $efe=e$。再次交换第1与第3列得到 $fef=f$。',
         r'P_{0,3}\longleftrightarrow P_{1,3}\longleftrightarrow P_{1,2}\longleftrightarrow P_{1,1}\longleftrightarrow P_{2,1}\longleftrightarrow P_{2,2}\longleftrightarrow P_{2,3}\longleftrightarrow P_{3,3}.'),
    step('展开三个交叉的八项',
         r'令 $a=A,b=A^{-1}$，$X=a1+be$，$Y=a1+bf$。按分配律展开 $XYX$，使用 $e^2=\delta e$ 与 $efe=e$ 后得到下面式子。展开 $YXY$ 只需交换 $e,f$。所有标量处在Laurent环中，非交换的 $ef$ 与 $fe$ 始终分别保留。',
         r'XYX=a^3 1+(2a^2b+ab^2\delta+b^3)e+a^2b f+ab^2(ef+fe).',
         ['KnotLab.LocalSkein.triple_expansion']),
    step('系数消去给出同一局部配对展开',
         r'因为 $ab=1$ 且 $\delta=-(a^2+b^2)$，回接 $e$ 的系数减去 $a^2b$ 等于 $b(a^2+ab\delta+b^2)=0$。因此 $XYX=a^3 1+a^2b(e+f)+ab^2(ef+fe)$，它在交换 $e,f$ 后不变，于是等于 $YXY$。交换 $a,b$ 给出全镜像的恒等式。',
         r'XYX=YXY,\qquad X^{-1}=b1+ae,\quad Y^{-1}=b1+af.',
         ['KnotLab.LocalSkein.braid_relation','KnotLab.LocalSkein.mirror_braid_relation']),
    step('其余合法上下穿型',
         r'RII局部恒等式已证明上式中的逆元公式。对 $XYX=YXY$ 左乘 $Y^{-1}$、右乘 $X^{-1}$，得到第一条混合恒等式；交换 $X,Y$ 得到第二条，再把这两式各自取逆得到后两条。加上全正及全负，共六种情形，恰好对应最高、居中、最低三弧的六种高度次序。“每条弧各压过另一条”的循环上下穿不是合法RIII。三弧的边界端点循环次序为 $a,b,c,a,b,c$；选三个连续端点为上侧，使用保持圆周次序的盘同胚把标准局部盘改画为矩形，盘外用同一边界识别。曲线方向不影响未归一化的局部bracket。',
         r'\begin{aligned}XYX^{-1}&=Y^{-1}XY,&X^{-1}YX&=YXY^{-1},\\XY^{-1}X^{-1}&=Y^{-1}X^{-1}Y,&X^{-1}Y^{-1}X&=YX^{-1}Y^{-1}.\end{aligned}'),
    step('接回任意相同盘外图',
         r'先固定盘外所有交叉的一个平滑状态。它给六个端点一个固定外部配对以及若干独立圆环。对每个局部配对接入同一个外部并按全部圆环数求值，是对局部配对系数的线性运算，因此相等的局部展开给出相等闭合值。最后再对盘外全部状态按相同权重求和。单圈值为 $1$ 的归一化只使每个最终非空闭合项采用 $\delta^{k-1}$，不会破坏线性比较。所以两张完整图的 bracket 相同。',
         lean=['KnotLab.LocalSkein.closure_braid_relation'])],
    coverage='partial', dependencies=['r2-exterior-closure','seam-planarity','state-expansion-order'],
    lean=['KnotLab.LocalSkein.triple_expansion','KnotLab.LocalSkein.braid_relation','KnotLab.LocalSkein.mirror_braid_relation','KnotLab.LocalSkein.closure_braid_relation'],
    obligations=['Lean已证明中央系数的非交换代数三层展开、正/镜像RIII恒等式及固定线性闭合保持等式；尚未形式化任意六端口平面图到该代数的几何解释、所有混合局部型及任意盘外闭合接口。'],
    pitfalls=['不是任意三个交叉都能执行RIII。必须有隔离的合法局部盘、同一六端口数据和相容的三弧高度次序。'],
    figures=['reidemeister-moves'])

put('jones-topological-invariance',
    'bracket本身会因添一个小卷曲而变化，因而不能直接赋给空间纽结。writhe的校正因子恰好补偿这一变化，并保留其他合法变换的相等性。',
    '分别证明平面同痕、RII、RIII和正负RI的保持性，再明确调用Reidemeister定理，把有限图变换结论提升到空间链环的环境同痕不变性。', [
    step('先定义同一约定下的量',
         r'对非空定向链环图 $D$，采用单圈值 $1$、额外圈因子 $\delta=-A^2-A^{-2}$ 和当前A/B约定定义 $\langle D\rangle$。令 $w(D)$ 为所有有向交叉符号之和，定义 $F(D)=(-A^3)^{-w(D)}\langle D\rangle$。这个量先属于 $\mathbb Z[A,A^{-1}]$；变量替换 $A=t^{-1/4}$ 是后续记号变更，不参与局部保持性的证明。'),
    step('平面同痕、RII和RIII',
         r'平面同痕给所有交叉和平滑状态一个保持A/B选择与圈数的对应，故 bracket 不变，也不改变交叉符号。RII的两个新增交叉符号相反，所以 writhe 不变；局部二项展开及盘外线性闭合证明 bracket 不变。RIII保持同一三对有向弧的符号，writhe 不变；前条的一般盘外证明给出 bracket 相等。因此三类变化均保持 $F(D)$。',basis='bracket-r3-invariance'),
    step('正负RI各自抵消',
         r'合法RI添入符号为 $\varepsilon\in\{1,-1\}$ 的孤立小卷曲时，writhe 增加 $\varepsilon$，局部两种平滑给 bracket 因子 $-A^{3\varepsilon}$。故新归一化值为 $(-A^3)^{-(w+\varepsilon)}(-A^{3\varepsilon})\langle D\rangle=(-A^3)^{-w}\langle D\rangle$。对负卷曲利用 $(-A^3)^{-1}=-A^{-3}$，所以两种符号都确实抵消，消去操作则读反向等式。',
         r'F(D_{\mathrm{curl}})=(-A^3)^{-(w+\varepsilon)}(-A^{3\varepsilon})\langle D\rangle=F(D).',
         ['KnotLab.ClassicalCourse.positive_curl_normalization','KnotLab.ClassicalCourse.negative_curl_normalization']),
    step('准确说明拓扑提升使用的定理',
         r'这里调用的Reidemeister定理为：两张表示定向驯链环的正则图表示环境同痕链环，当且仅当它们由有限个合法RI、RII、RIII及平面同痕连接。沿该有限序列逐步使用前三步，相等性传递得到任意两张图的 $F$ 相同。所以它与正则投影选择无关，定义空间链环的不变量；换元后的Jones多项式同样如此。本页完整给出的是以这条明确经典定理为前提的不变性推导，项目内Reidemeister定理本身仍标记为证明提纲。',basis='reidemeister-theorem')],
    coverage='partial',
    dependencies=['state-expansion-order','r2-exterior-closure','bracket-r3-invariance','curl-normalization','reidemeister-theorem'],
    lean=['KnotLab.ClassicalCourse.positive_curl_normalization','KnotLab.ClassicalCourse.negative_curl_normalization','KnotLab.LocalSkein.braid_relation'],
    obligations=['自然证明明确调用Reidemeister定理；该经典定理在本项目仍未完整证明，依赖链未在项目内部闭合。','Lean只覆盖RI代数补偿、RII相关模块和局部RIII代数恒等式；尚无任意驯链环、所有正则投影与环境同痕的整体形式化定理。'],
    pitfalls=['两个不同投影恰好算出相同多项式是实验核对，不能替代这里对全部合法变换的证明。',
              'Jones相同是等价的必要条件，不是一般的充分条件；本结论没有给出完整纽结分类。'],
    figures=['reidemeister-moves'])

# Existing records keep their full claims; the new proofs add context without
# silently narrowing any historical statement or changing theorem IDs.
review['reviews']['abelianization-h-one']['figureIds'] = ['basepoint-loops']


def amend(key, **fields):
    """Improve an existing proof without silently changing its completion status."""
    current = dict(review['reviews'].get(key, {}))
    current.update(fields)
    review['reviews'][key] = current


# This is a terminology clarification, not an additional injectivity premise.
# The actual Lean theorem works for an arbitrary finite port map.
amend('port-circle-count', hypotheses=[
    '有限接线图与有限端口映射（不要求单射）；端口弧关系恰为接线连通关系在端口上的限制。',
    old['port-circle-count']['hypotheses'][1],
])

# Proof dependencies describe what a proof actually invokes.  Historical
# learning order and executable checks remain separately available; a checker
# is not a premise of the elementary planar smoothing argument.
dependency_corrections = {
    'r2-two-strand-bracket': ['r2-bracket'],
    'r2-annular': ['certificate-sound', 'r2-universal-expansion', 'matching-algebra'],
    'braid-permutation-count': [],
    'smoothing-circle-change': [],
    'crossing-sign-reversal': ['crossing-determinant-identity'],
    'curl-normalization': ['extra-loop-normalization', 'ri-normalization-compensation', 'writhe-regular-isotopy'],
    'fox-product-rule': ['fox-free-cancellation'],
    'fox-free-cancellation': [],
    'fox-fundamental-identity': ['fox-product-rule'],
    'fox-wirtinger-row': ['abelianized-fox-generator-rules', 'abelianized-fox-product-rule'],
    'presentation-universal-property': ['free-group-universal-property'],
    'integer-presentation-abelianization': ['presentation-universal-property'],
    'unknot-zero-surgery': ['meridian-filling-sphere'],
    'wirtinger-presentation': ['van-kampen', 'presentation-universal-property'],
    'trefoil-group': ['presentation-universal-property', 'wirtinger-presentation'],
}
for key, dependencies in dependency_corrections.items():
    amend(key, dependencies=dependencies)

trefoil_steps = json.loads(json.dumps(old['trefoil-group']['proofSteps']))
trefoil_steps[0]['text'] += r' 上式中把三元呈示识别为 $\pi_1(E(3_1))$ 时，使用的是标准正则结图的Wirtinger定理：最大下穿间弧的正经线生成补空间群，每个交叉给相容共轭关系。此处的图和基点路径正是该定理的输入；该几何识别在项目内仍为D，链接见本步依据。这里完整完成的是识别之后的可逆代数消元。'
trefoil_steps[0]['basis'] = 'wirtinger-presentation'
amend('trefoil-group', proofSteps=trefoil_steps)

surgery_steps = json.loads(json.dumps(old['surgery-group']['proofSteps']))
surgery_steps[1]['text'] = r'在两块共同边界上取乘积领圈，把结外部与填充实心环面各向对方扩开少许，得到覆盖填充流形的道路连通开集；它们分别形变收缩到两块，交集形变收缩到边界环面，且共同基点位于交集。因此上页van Kampen的三个道路连通假设与开覆盖假设都满足。' + surgery_steps[1]['text']
amend('surgery-group', proofSteps=surgery_steps)

amend('torus-fundamental-group', proofSteps=[
    step('选择满足van Kampen假设的开覆盖',
         r'把环面表示为正方形的对边识别。取 $U$ 为去掉面内一点后的环面，$V$ 为以该点为中心、远离边识别位置的小开圆盘。二者都是开集，覆盖环面且道路连通；交集是穿孔圆盘，道路连通并形变收缩到一个圆。径向将穿孔正方形推到边界，可见 $U$ 形变收缩到两圆楔和。两圆的基本群分别由整数绕数生成，楔点小邻域的开覆盖与van Kampen给出 $\pi_1(U)=F(\mu,\lambda)$。'),
    step('算清交集的两种像',
         r'在 $V$ 中，交集的圆边界由圆盘填充，故生成元映为单位。在 $U$ 中沿正方形边界追踪，四边依次为 $\mu,\lambda,\mu^{-1},\lambda^{-1}$；因此同一生成元映为交换子。van Kampen遂给 $\langle\mu,\lambda\mid\mu\lambda\mu^{-1}\lambda^{-1}=1\rangle$，这里没有省略二维胞腔关系的来源。'),
    step('用双向映射识别整数对',
         r'交换关系允许每个字重排为 $\mu^m\lambda^n$。把 $\mu,\lambda$ 分别送到 $(1,0),(0,1)$，关系被满足，所以得到到 $\mathbb Z^2$ 的同态；反向把 $(m,n)$ 送到 $\mu^m\lambda^n$，交换性保证它也是同态。两复合在生成元上为恒等，故互逆。',
         r'\pi_1(T^2)\cong\langle\mu,\lambda\mid[\mu,\lambda]\rangle\cong\mathbb Z^2.'),
])

amend('linking-matrix', proofSteps=[
    step('先识别链环外部的一阶同调',
         r'记 $E$ 为 $n$ 分支链环外部，$N$ 为全部管状邻域之不交并，$T=\partial N$ 为 $n$ 个环面的不交并。取领圈使它们成为 $S^3$ 的开覆盖模型。Mayer–Vietoris中 $H_2(S^3)=H_1(S^3)=0$，故 $H_1(T)\to H_1(E)\oplus H_1(N)$ 是同构。$H_1(T)=\mathbb Z^{2n}$，$H_1(N)=\mathbb Z^n$；每个 $\mu_i$ 映入 $N$ 为零，每个初始纬线 $\lambda_i^0$ 映为相应核心生成元。所以第二分量的核恰是由所有 $\mu_i$ 生成的自由群，且被同构送到 $H_1(E)\oplus0$，从而 $H_1(E)=\bigoplus_i\mathbb Z[\mu_i]$。',
         r'H_1(E(L);\mathbb Z)\cong\mathbb Z^n\langle[\mu_1],\ldots,[\mu_n]\rangle.',basis='mayer-vietoris-sequence'),
    step('链接数读出每条纬线的坐标',
         r'用链接数的同调定义：包含 $E(L)\to E(K_j)$ 后，在 $H_1(E(K_j))\cong\mathbb Z$ 中取正经线为 $1$ 的坐标。这个同构已由单结外部的Mayer–Vietoris证明给出，故得到明确的整数同态。在 $\mu_j$ 上它为 $1$；当 $i\ne j$，$\mu_i$ 界定远离 $K_j$ 的小法向圆盘，所以像为 $0$。因此它是上述经线基的第 $j$ 个坐标。首选 $\lambda_i$ 对 $K_i$ 的链接数为零；当 $j\ne i$，$\lambda_i$ 与 $K_i$ 在远离 $K_j$ 的管状邻域内同调，所以链接数仍为 $\operatorname{lk}(K_i,K_j)$。由此得到全部纬线坐标。',
         r'[\lambda_i]=\sum_{j\ne i}\operatorname{lk}(K_i,K_j)[\mu_j].'),
    step('逐个填充并保留所有整数关系',
         r'相对于首选零链接纬线，整数标架 $f_i$ 的填充杀死 $f_i\mu_i+\lambda_i$。对每个边界环面使用上一填充群的领圈van Kampen推导，随后取交换化；也可以直接使用同调Mayer–Vietoris。所有新核心生成元被补充纬线消去，留下的恰是 $f_i[\mu_i]+[\lambda_i]=0$，没有其他生成元或关系。把第二步代入，第 $i$ 条关系向量正是矩阵 $A$ 的第 $i$ 列，其中对角为 $f_i$，非对角为链接数。',basis='surgery-group'),
    step('把关系子群写成矩阵的像',
         r'各列的整数线性组合组成 $A\mathbb Z^n$，因此商群为 $\mathbb Z^n/A\mathbb Z^n$。链接数的对称性使行与列的习惯写法一致，但余核证明只需明确采用列关系。此结论针对整数标架；任意有理填充系数不能直接当成整数矩阵的对角。黑板推离的标架也必须先换算到首选零标架。',
         r'H_1(M_L;\mathbb Z)\cong\operatorname{coker}(A).',basis='integer-presentation-abelianization'),
], dependencies=['mayer-vietoris-sequence', 'meridian-longitude', 'surgery-group', 'integer-presentation-abelianization'])

amend('fox-relator-consequence', proofSteps=[
    step('从已给定的正规冗余假设出发',
         r'正规闭包按定义由 $w r_i^{\varepsilon}w^{-1}$（$\varepsilon=\pm1$）的有限乘积组成，故可这样写出 $r$。这一代数命题将正规冗余作为显式前提；它不需要先证明任意真实结图的某条关系冗余。'),
    step('分别处理共轭与逆关系',
         r'记 $\overline D=\varphi\circ D$。对 $w r_iw^{-1}$ 使用Fox乘积与逆元公式，并代入 $\varphi(r_i)=1$，含 $D(w)$ 的两项为 $\overline D(w)-\varphi(w)\varphi(w)^{-1}\overline D(w)=0$；只剩 $\varphi(w)\overline D(r_i)$。逆关系满足 $\overline D(r_i^{-1})=-\overline D(r_i)$，因此把 $r_i$ 换成 $r_i^{-1}$ 时只改该系数的符号。',
         r'\overline D(wr_i^{\varepsilon}w^{-1})=\varepsilon\,\varphi(w)\overline D(r_i).'),
    step('有限乘积成为所需线性组合',
         r'每个共轭因子在 $\varphi$ 下都为 $1$，所以乘积规则中的前缀评价全部为 $1$。因此 $\overline D(r)$ 是上一步这些行向量的和，属于所列Fox行的 $\Lambda$ 子模。若把本条应用于Wirtinger删行，仍须另外证明平面图的正规冗余；那一几何步骤在其独立条目中保持D。行和为零只约束列方向，不能替代这个前提。',basis='wirtinger-redundant-relation'),
])

# An application is linked without pretending it was a premise of the
# preceding fixed-vector/singularity proof.
fixed_steps = json.loads(json.dumps(old['alexander-fixed-vector']['proofSteps']))
fixed_steps[-1]['basis'] = 'burau-alexander-closure'
fixed_steps[-1]['basisRole'] = 'application'
amend('alexander-fixed-vector', proofSteps=fixed_steps)
review['reviews']['fox-relator-consequence']['proofSteps'][-1]['basisRole'] = 'application'

# Large classical claims remain D.  These are explicit proof routes with the
# missing arguments named; adding a route does not count as a written proof.
def outline(key, strategy, steps, dependencies, obligations):
    amend(key, naturalComplete=False, strategy=strategy, proofSteps=steps,
          dependencies=dependencies, obligations=obligations)


outline('reidemeister-theorem',
    '证明路线：把环境同痕投影成只有有限个标准奇异时刻的图族，识别三类局部事件；反向逐一构造空间局部同痕。关键一般位置引理尚未在此完整证明。', [
    step('先固定对象和相对条件',
         r'对定向驯链环，先选择分段线性或光滑代表和正则投影。给定的环境同痕必须在时间端点保持指定两张图，并持续保留各分支方向。需要证明这些代表和投影选择的改变可由允许的等价吸收；不能把一次普通数值投影直接当作这个存在性证明。'),
    step('尚缺：相对端点的一般位置与有限事件引理',
         r'所需引理说，可对同痕作任意小的相对端点扰动，使其投影仅在有限个时刻不正则；每个时刻只有一个局部尖点、一对横截投影切触或一个三重点，且没有第四股进入同一小盘。证明须处理紧性、事件局部有限性以及同时发生的高余维退化可被避开。本页尚未给出这一引理的完整横截性或分段线性论证。'),
    step('尚缺：奇异时刻到局部图变换的完整识别',
         r'在每个标准事件的小盘内，分别应证明前后图是RI、RII或RIII，且盘外数据、边界次序、方向与上下穿均被保留。两个事件之间的图族只给平面同痕。把有限区间拼起来才得到有限图变换序列；不能以“图看起来能移动”代替这个分类。'),
    step('反向方向及本轮已具备的局部材料',
         r'对每一类合法局部变换，要在小三维球内构造固定边界的嵌入形变，并延拓为固定球外的环境同痕。已有三股显式路径说明一个标准辫形RIII的几何机制；它尚未完成所有局部类型与延拓引理。有限步复合同痕则是最后一步。',basis='braid-r3'),
], ['braid-r3'], [
    '尚缺相对端点的一般位置定理、有限奇异事件分类及全部局部变换的环境同痕延拓；上文是证明路线，不计入完整自然证明。',
    'Lean尚未建立驯链环、正则投影与一般环境同痕对应的完整对象和定理。',
])

outline('burau-alexander-closure',
    '证明路线：把辫作用的Fox雅可比识别为本项目未约化Burau矩阵，再从闭包关系推导覆盖链复形与正确的余子式。不能只凭几组多项式相等完成这一识别。', [
    step('固定非交换辫作用及矩阵约定',
         r'应先把每个正负辫生成元定义为穿孔盘自由群的实际自同构，核对基点路径、矩阵左右作用和变量 $t$ 的方向。已证明的Burau逆块和三股矩阵辫关系保证相关矩阵代数一致，但不自动证明这些矩阵就是拓扑作用的Fox雅可比。',basis='burau-braid-relation'),
    step('从闭包关系构造真正的覆盖边界',
         r'需要证明闭辫的补空间群及经线无限循环覆盖给出所需关系，再把相应Fox行解释为覆盖的二维胞腔边界。当前只在给定关系字上计算导数；从几何闭包到这些链对象的识别仍须依赖并补齐覆盖链模型。',basis='alexander-cover-chain-model'),
    step('核对固定向量与余子式比例',
         r'未约化矩阵有固定全一列向量，所以整块 $I-B$ 行列式为零。要证明第一主余子式代表Alexander单位类，还必须识别正确的边界核基、可能的左右特征向量及单位因子，并单独处理多分支和零多项式。约化Burau公式带有比例因子，不能不经推导搬到这里。'),
    step('待完成的闭包独立性',
         r'最后需要证明所得模或单位类与选择的辫表示相容，或通过已识别的拓扑Alexander对象得到独立性。有限预设的Fox/Burau对照仅作回归证据，不填补上述几何与链复形步骤。'),
], ['burau-inverse-block', 'burau-braid-relation', 'alexander-cover-chain-model'], [
    '尚缺穿孔盘群作用与当前矩阵约定的严格对应、闭包覆盖链复形识别及第一主余子式比例的完整证明。',
    '上文为证明路线；现有矩阵关系和有限算例不能升级为完整自然证明或Lean拓扑证明。',
])

outline('seifert-alexander-formula',
    '证明路线：沿真实Seifert曲面切开结外部，按整数层拼出无限循环覆盖；两侧推离的同调映射之差给出 Seifert 矩阵关系。', [
    step('必须从真实曲面和推离开始',
         r'取连通定向Seifert曲面 $F$ 及其整数一维同调基，按固定法向方向定义正推离的链接配对 $S$。圈带算法能给出一张具体曲面和循环基，但任意整数矩阵不能在没有几何构造的情况下被称为此结的Seifert矩阵。'),
    step('尚缺：切开空间与覆盖的链模型',
         r'应严格构造沿 $F$ 的双侧领圈切开的空间，把每层正侧与下一层负侧粘接，并证明所得空间是经线指数核对应的无限循环覆盖。随后需证明相关同调的生成元、正合列及边界映射，不可仅画一列重复曲面便宣告得到了Alexander模。'),
    step('尚缺：两个推离映射的矩阵',
         r'在相容整数基下，需用代数链接数逐项证明两侧映射分别由 $S$ 与 $S^{\mathsf T}$ 表示，而甲板平移贡献乘子 $t$。只有这一步完成后，关系矩阵才能识别为 $S-tS^{\mathsf T}$。符号及转置取决于法向和基的约定，必须与当前公式逐项核对。'),
    step('从模呈示到多项式单位类',
         r'还需证明该有限方阵呈示确实计算结的Alexander模之阶，并解释改变同调基或稳定化只改变允许的单位类。这一步完成后才有 $\Delta_K(t)\doteq\det(S-tS^{\mathsf T})$。本页保留这条目标公式，未把上述待证几何识别当作已完成。'),
], ['covering-space-classification', 'regular-cover-deck-group', 'seifert-circle-band-euler'], [
    '尚缺切开Seifert曲面的覆盖构造、两侧推离同调映射及Alexander模呈示的完整本地证明。',
    'Lean的任意矩阵互反恒等式不覆盖Seifert矩阵的几何来源及其Alexander解释。',
])

outline('alexander-knot-symmetry',
    '证明路线：在Seifert公式的拓扑识别完成后，用偶数阶行列式互反与曲面交叉配对的幺模性，最后确定中心和符号。', [
    step('先保留未完成的拓扑输入',
         r'设 $F$ 是单结的属 $g$ Seifert曲面。若已证明其实际Seifert矩阵 $S$ 给出 $\Delta_K(t)\doteq\det(S-tS^{\mathsf T})$，则可以应用下面的代数论证。该Seifert公式在本项目仍为D，不能以一个任意输入矩阵替代它。',basis='seifert-alexander-formula'),
    step('互反的代数部分已有精确证明',
         r'$S$ 的阶数为 $2g$。任意矩阵的互反恒等式给 $\det(S-tS^{\mathsf T})=t^{2g}\det(S-t^{-1}S^{\mathsf T})$，所以乘 $t^{-g}$ 后成为关于 $t\leftrightarrow t^{-1}$ 对称的Laurent代表。这一代数步骤已具备完整自然论证与Lean证明。',basis='seifert-determinant-reciprocity'),
    step('尚缺：在1处取值的几何识别',
         r'还须证明真实曲面的 $S-S^{\mathsf T}$ 是整数交叉配对，并构造一组辛基，使其矩阵由 $\begin{pmatrix}0&1\\-1&0\end{pmatrix}$ 组成，从而行列式为 $1$。本页尚未完整给出推离差等于交数与辛基存在的几何证明。该步骤补齐后，代入 $t=1$ 便给单位类取值 $\pm1$，再唯一选择使值为 $1$ 的符号。'),
], ['seifert-alexander-formula', 'seifert-determinant-reciprocity', 'laurent-integer-units'], [
    '尚缺Seifert公式，以及真实Seifert配对反对称化等于曲面整数交叉配对、辛基与幺模性的完整本地论证。',
    '已完成的任意矩阵互反步骤只覆盖证明的一部分；本条仍不计入完整自然证明。',
])

outline('wirtinger-redundant-relation',
    '证明路线：利用实际平面图及其补空间胞腔，构造包含全部交叉关系的共轭乘积恒等式，再解出指定关系。一般呈示中没有这一自动冗余。', [
    step('保留平面嵌入与方向数据',
         r'输入必须是带交叉的连通单结正则平面图，并使用相容经线和基点路径。交叉字与局部端口方向固定后，才有“删去哪一条关系”的准确含义；仅有一张抽象Fox矩阵并没有这些几何数据。'),
    step('尚缺：所有关系间的具体恒等式',
         r'需要由平面区域或补空间胞腔的边界构造一个关系身份，使全部交叉关系的适当共轭及逆元之乘积为单位，并逐项证明每条关系的出现和方向。若被删关系恰出现一次且指数为 $\pm1$，即可在群中移项，推出它属于其余关系的正规闭包。当前尚未构造这些共轭词并证明相应几何恒等式。'),
    step('删关系后的对象也要保持相容',
         r'得到正规冗余后，呈示群的泛性质证明删关系不改变群；Fox行的线性冗余再由独立代数命题给出。但要把这一操作用于覆盖胞腔边界，还须记录原经线指数及基的相容。行和为零并不能代替这一几何证明。'),
], ['wirtinger-presentation', 'presentation-universal-property'], [
    '尚缺标准平面图中关系身份的具体构造和逐项方向核验，尤其是能解出任意被删关系的共轭乘积。',
    '自然语言内容为证明路线；不得把Fox行和为零或某个实例的行依赖当作一般冗余关系证明。',
])

outline('covering-space-classification',
    '证明路线：对每个子群构造基点路径类空间并证明其局部覆盖性，再用提升唯一性识别任意已有覆盖；最后追踪更换基点的共轭作用。', [
    step('路径类候选空间及三个空间假设',
         r'固定 $H\le G=\pi_1(X,x_0)$。候选点是起于 $x_0$ 的路径，规定同端点的 $\alpha,\beta$ 等价当且仅当 $[\alpha\beta^{-1}]\in H$。道路连通保证每点有路径代表；局部道路连通及半局部单连通应共同保证可选道路连通邻域 $U$，使 $U$ 中的环路进入 $X$ 后全为零。三个假设各有作用，不能只留下道路连通。'),
    step('尚缺：商拓扑与均匀覆盖性',
         r'对一个路径类 $[\alpha]$，把其后接所有留在 $U$ 内的路径作为候选片层。需要证明这样的集合构成拓扑基、投影在每片层上为同胚、不同片层互不相交且穷尽投影原像；还需证明候选空间道路连通并且基点闭路提升恰由 $H$ 控制。上述拓扑基与覆盖性验证尚未完整写出。'),
    step('尚缺：从已有覆盖到候选空间的双向同构',
         r'对已有带基点连通覆盖，将一个路径类送到其从指定覆盖基点出发的提升终点。必须逐一证明良定义、双射、局部连续与逆的连续，并证明此构造对应覆盖基本群像 $H$。路径提升唯一性是必要工具，但单独一个终点公式还不等于覆盖分类定理。'),
    step('忘记基点为何引入共轭',
         r'改变同一纤维中的基点可由提升某个基环路达到，闭合提升条件随之把子群变为共轭子群。应证明这恰好给出无基点覆盖同构类的等价关系，并证明两个共轭子群的候选覆盖确实同构。本页只给出所需步骤，不计为完整自然证明。'),
], [], [
    '尚缺路径类空间的拓扑基、均匀覆盖性、与任意给定覆盖的双向同构及共轭分类的完整本地论证。',
    '已有给定覆盖的甲板群证明不自动构造任意子群对应的覆盖；两条定理的假设和结论分开记录。',
])

review['iteration06OutlinedIds'] = [
    'reidemeister-theorem', 'burau-alexander-closure', 'seifert-alexander-formula',
    'alexander-knot-symmetry', 'wirtinger-redundant-relation', 'covering-space-classification',
]

amend('mayer-vietoris-sequence', references=[{
    'sourceId': 'hatcher-algebraic-topology-2002',
    'locator': '§2.1，Proposition 2.21，pp.119–123：小链、锥链同伦与迭代细分；§2.2，pp.149–150：Mayer–Vietoris构造',
    'supports': 'Iteration06核读作者PDF相应段落；本页自行组织小链同调同构、连接映射与三处正合性的完整论证。',
}])
amend('regular-cover-deck-group', references=[{
    'sourceId': 'hatcher-algebraic-topology-2002',
    'locator': '§1.3，Propositions 1.30–1.32，pp.60–61；Proposition 1.39，p.71',
    'supports': '给定覆盖的提升、纤维陪集与正规化子商；本页直接构造甲板变换，未假定任意子群覆盖分类已经证明。',
}])

review['iteration06DependencyCorrections'] = dependency_corrections
review['iteration06Review'] = {
    'baseline': 'KnotLab-Iteration-05',
    'method': '原创逐步数学论证，精确陈述与假设保持；本地证明完成与项目内依赖链闭合分别记录。',
    'completedNaturalIds': [key for key, value in review['reviews'].items()
                            if key in old and value.get('naturalComplete') and not old[key]['naturalComplete']],
    'localSkeinScope': '中央系数的任意非交换代数中相邻回接RIII；没有几何表示的Lean全正确性。',
    'humanTrials': {'teachers': 0, 'students': 0},
}
TARGET.write_text(json.dumps(review, ensure_ascii=False, indent=2) + '\n')
# Synchronize only the matching knowledge-node proof steps; keep figures, uses,
# references and all other nodes intact.  Its schema uses one basis per step.
teaching_path = ROOT / 'data/knowledge/teaching.json'
teaching = json.loads(teaching_path.read_text())
node_ids = {node['id'] for node in json.loads((ROOT / 'data/knowledge/nodes.json').read_text())}
audited_names = {decl['name'] for decl in json.loads((ROOT / 'data/knowledge/lean-audit.json').read_text())['declarations']}
for key, record in review['reviews'].items():
    if key not in teaching:
        continue
    if not record.get('proofSteps'):
        continue
    teaching[key]['steps'] = []
    for item in record['proofSteps']:
        value = {k: v for k, v in item.items() if k in ['title', 'text', 'formula', 'basis', 'references']}
        if item.get('lean') and not item.get('basis'):
            value['basis'] = item['lean'][0]
        # The knowledge-card schema predates course-only theorem routes.  Those
        # links remain in the full registry instead of becoming dangling nodes.
        if value.get('basis') not in node_ids | audited_names:
            value.pop('basis', None)
        teaching[key]['steps'].append(value)
teaching_path.write_text(json.dumps(teaching, ensure_ascii=False, indent=2) + '\n')
print('Natural completions:', ', '.join(review['iteration06Review']['completedNaturalIds']))
