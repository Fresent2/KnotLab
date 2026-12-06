"""Original Iteration07 proof exposition and precise sign dictionary.

This source authors explanations; running it is not a mathematical proof check.
The original 106 statements are preserved from the immutable Iteration06 input.
Only current review data and matching knowledge-node proof steps are updated.
"""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[3]
TARGET = ROOT / 'data/knowledge/iteration-07/theorem-review.json'
review = json.loads(TARGET.read_text())
baseline = json.loads((ROOT / 'evidence/iteration-07/curriculum/baseline-theorems.json').read_text())
old = {r['id']: r for r in baseline['records']}


def step(title, text, formula=None, *, basis=None, lean=None):
    item = dict(title=title, text=text)
    if formula:
        item['formula'] = formula
    if basis:
        item['basis'] = basis
    if lean:
        item['lean'] = lean
    return item


def put(key, motivation, strategy, steps, *, dependencies, references, figures=None, pitfalls=None):
    current = dict(review['reviews'].get(key, {}))
    current.update(
        naturalComplete=True, leanCoverage='none', leanNames=[], courseProof=False,
        motivation=motivation, strategy=strategy,
        proofSteps=[dict(id=f'{key}-i07-{i+1}', **s) for i, s in enumerate(steps)],
        dependencies=dependencies, references=references,
        obligations=['完整自然语言论证已给出；覆盖空间、补空间及相容作用的完整 Lean 对象与证明尚未实现。'],
        pitfalls=pitfalls or [])
    if figures:
        current['figureIds'] = figures
    review['reviews'][key] = current


HATCHER_COVER = dict(sourceId='hatcher-algebraic-topology-2002',
    locator='Chapter 1, §1.3，印刷 pp.64–68；路径类覆盖构造、Proposition 1.36、Theorem 1.38',
    supports='覆盖分类的假设、路径片层及基点/共轭对应；下文为项目独立中文构造与逐步核验。')
ROBERTS_WIRTINGER = dict(sourceId='roberts-knotes-2015',
    locator='§8.4，Theorem 8.4.4及证明，印刷 pp.125–126',
    supports='补空间自由生成元及交叉附着关系的几何来源。作者对图的镜像说明须单独核对；本项目符号由坐标截面重新推导。')
CHA_WIRTINGER = dict(sourceId='cha-knot-theory-ch10-2026',
    locator='Chapter 10: The knot group；Wirtinger presentation定理、证明及任一关系冗余的穿孔盘证明',
    supports='上半空间自由群、交叉关系及穿孔盘边界身份的原始课程论证；本项目补出开覆盖、核和精确符号。')
HATCHER_CELLS = dict(sourceId='hatcher-algebraic-topology-2002',
    locator='Chapter 2, §2.2，印刷 pp.137–141；Theorem 2.35及Cellular Boundary Formula',
    supports='胞腔链的边界方向及奇异同调的相容性；本项目另用提升图的树基逐步证明本条所需的低维商公式。')


put('covering-space-classification',
    '给定一个子群并不等于已经有一个覆盖。本条实际建造覆盖的点、开集和投影，再证明所有已有覆盖都由这个构造得到。',
    '用起于基点的路径对给定子群取等价类；局部无本质环路邻域提供片层；路径和同伦提升识别基本群像；改变纤维基点给出共轭。', [
    step('先固定乘法和可用的好邻域',
         r'记 $G=\pi_1(X,x_0)$，乘积 $\alpha\beta$ 表示先走 $\alpha$ 再走 $\beta$。称开集 $U$ 为好邻域，是指它道路连通，且其任一基点的环路进入 $X$ 后都零伦。半局部单连通先给出一个在 $X$ 中杀掉环路的邻域；局部道路连通允许在它内部、并在任意指定开邻域内部，选一个道路连通开集。更换 $U$ 内基点只共轭基本群像，故仍然零。于是好邻域组成 $X$ 的基；道路连通则保证从 $x_0$ 可走到每个点。'),
    step('由子群定义实际的点集',
         r'给定 $H\leq G$，取所有从 $x_0$ 出发的路径，规定 $\alpha\sim_H\beta$ 当且仅当二者终点相同且 $[\alpha\beta^{-1}]\in H$。常值、逆元和乘积封闭分别给自反、对称、传递性，其中传递性用 $[\alpha\beta^{-1}][\beta\gamma^{-1}]=[\alpha\gamma^{-1}]$。端点固定同伦不改变等价类。记所得集合为 $X_H$，点写作 $\langle\alpha\rangle$，投影 $p_H\langle\alpha\rangle=\alpha(1)$，指定基点是常路径类。'),
    step('为每个路径类造一张片层',
         r'若 $\alpha(1)\in U$ 且 $U$ 好，令 $U_\alpha$ 由全部 $\langle\alpha\eta\rangle$ 组成，其中 $\eta$ 从 $\alpha(1)$ 出发且留在 $U$。$U$ 道路连通给投影满射到 $U$。同端点的两条 $\eta,\eta^{\prime}$ 在 $U$ 内组成环路，故 $\alpha\eta(\eta^{\prime})^{-1}\alpha^{-1}$ 在 $X$ 中零伦；所以投影在 $U_\alpha$ 上单射。若换用等价的 $\alpha^{\prime}$，接上同一尾路径后，差环路仍是原来的 $\alpha(\alpha^{\prime})^{-1}$，故片层不变。'),
    step('片层确实组成拓扑基，且给出覆盖',
         r'若 $\langle\beta\rangle\in U_\alpha$，用 $U$ 中到达该点的路径及其逆可得 $U_\beta=U_\alpha$。两个位于同一 $U$ 上方的片层只要相交便相同。若一个点同时在 $U_\alpha,V_\gamma$ 中，在其投影处取好邻域 $W\subset U\cap V$；以该点的任一路径代表 $\beta$ 作 $W_\beta$，它包含此点且包含于两个片层。因此这些集合为基，定义 $X_H$ 的拓扑。投影在每个片层上已双射；片层内部较小好邻域正好对应 $U$ 的拓扑基，所以此双射及其逆连续。全部 $p_H^{-1}(U)$ 被这些互不相交的片层穷尽；$p_H$ 是覆盖映射。'),
    step('建成的覆盖是道路连通的',
         r'对于路径 $\alpha$，令 $\alpha_t$ 为从 $0$ 走到 $t$ 的前段，重参数化到单位区间。映射 $t\mapsto\langle\alpha_t\rangle$ 从常路径类走到 $\langle\alpha\rangle$。为证明连续，在任一时刻附近取好邻域 $U$ 包含相邻一小段 $\alpha$；这一小段的像全部留在同一片层，且该片层的投影同胚把候选提升变回原连续路径。对端点用单侧区间同理。于是每点可从基点到达，且这是 $\alpha$ 的一个提升。'),
    step('说明一般覆盖的路径及同伦提升，不循环引用分类',
         r'对任意覆盖 $q:Y\to X$，给定起点，把基路径的紧区间分成有限小段，使每段落入一个均匀覆盖开集。在首段取包含起点的片层逆映射，以终点决定下一片层，逐段粘合得到唯一提升。唯一性还可由“两个提升相同的时刻集合既开又闭”得到。对端点固定的路径同伦，用紧正方形的有限网格，使每个小矩形的像落在一个均匀覆盖开集：从已指定的底边/相邻边所在片层延拓整个小矩形；边上两种延拓由路径提升唯一性相同，逐格得到连续提升。常值侧边的提升为常值，故同伦的两条路径提升有相同终点。特别地，覆盖所诱导的 $q_*$ 单射：若投影环路零伦，提升这个零伦就使原环路零伦。'),
    step('精确识别所构造覆盖的子群',
         r'上一段与显式前段提升表明，基环路 $\alpha$ 从指定覆盖基点提升后闭合，当且仅当 $\langle\alpha\rangle$ 是常路径类，也即 $[\alpha]\in H$。任意覆盖环路投影属于这一集合；反之每个这样的基环路有闭提升。因此 $(p_H)_*\pi_1(X_H)=H$，且诱导映射由上一段为单射。这证明每个子群确实由所需带基点道路连通覆盖实现。'),
    step('任意给定覆盖与路径类模型的双向同构',
         r'给定道路连通带基点覆盖 $(Y,y_0)\to(X,x_0)$，令 $H=q_*\pi_1(Y,y_0)$。定义 $\Phi\langle\alpha\rangle$ 为 $\alpha$ 从 $y_0$ 出发的提升终点。两条提升终点相同，当且仅当 $\alpha\beta^{-1}$ 有从 $y_0$ 出发的闭提升，当且仅当它的类属于 $H$；故 $\Phi$ 良定义且单射。$Y$ 道路连通，任一点都由某条从 $y_0$ 出发的路径到达，投影该路径证明满射。对同时属于好邻域基且均匀覆盖的开集 $U$，$\Phi$ 在每张 $U_\alpha$ 上就是两个投影同胚的复合；故 $\Phi$ 和逆都连续，且保持投影及基点。两个基点保持覆盖同构若存在，都必须把路径提升送到同一起点的提升，由唯一性确定；因此子群相同当且仅当带基点覆盖同构。'),
    step('忘记基点，恰好产生共轭类',
         r'在同一覆盖的 $x_0$ 纤维中另选 $y_1$，取从 $y_0$ 到 $y_1$ 的路径，其投影代表 $g\in G$。若新基点子群为 $H_1$，先沿这条路径、再走新基点环路、最后返回，得到 $H=gH_1g^{-1}$，即 $H_1=g^{-1}Hg$。反过来任意 $g$ 都可从 $y_0$ 提升到某个 $y_1$，产生这一共轭。无基点覆盖同构把指定基点送到某个纤维点，因此其子群必共轭；若子群共轭，先在同一覆盖中这样换基点，再应用上一段的带基点分类便得到无基点同构。两个方向都成立。',
         r'\{\text{带基点道路连通覆盖}\}/\cong\ \longleftrightarrow\ \{H\leq\pi_1(X,x_0)\}.')],
    dependencies=[], references=[HATCHER_COVER], figures=['cyclic-cover'],
    pitfalls=['半局部单连通保证本构造的好邻域；给定覆盖的路径提升本身不需要这个额外假设。', '本条不把同构覆盖与任意局部同胚混为一谈；覆盖要求整个开集原像分解为片层。'])


put('wirtinger-presentation',
    '交叉处的共轭式成立还不足以证明一个群表示；必须同时证明经线生成全部补空间群，而且不存在遗漏的关系。下面把这两点放在同一个开覆盖里证明。',
    '将每个短下穿弧降到切平面下，得到上下两个平凡弧系补空间；计算穿孔切平面对两边的基本群映射，van Kampen将下方映射的完整核变成恰好全部交叉关系。', [
    step('把正则图变成两组边界平行弧',
         r'先设交叉数为 $n>0$。取互不相交的小交叉圆盘 $D_c$；每盘只含这一横截交叉，其他投影弧不进入盘。把图放在 $z=0$ 附近，在每盘中把一小段下穿弧降到 $z=-1$，以两条短斜坡接回原图，其余弧在 $z=0$。取切平面 $z=-1/2$。每次下穿贡献两个切点；单结沿方向共有 $n$ 条上方最大下穿间弧和 $n$ 条下方短杯弧。上方弧的平面投影互不相交，因为每个交叉的下方短段已经移除；沿垂直方向把每条弧接到切平面，得到内部两两不交的桥圆盘。下方每个短杯也在自己的 $D_c$ 柱体中有桥圆盘。这是实际的边界平行弧系，而不只是抽象生成元图。'),
    step('构造用于van Kampen的开覆盖',
         r'取足够大的长方体球 $B$，其中包含整条结；切平面将其分为两个球。移除结的小开管状邻域后，把上下两片向切平面两侧加薄领圈，得到开集 $U,V$。它们的交集形变收缩到大圆盘删去 $2n$ 个小开圆盘的穿孔盘 $F$；它们各自形变收缩到相应平凡 $n$ 弧系的补空间。$U,V,F$ 都道路连通，基点选在 $F$ 的外边界并用领圈推到上方。$S^3$ 中球 $B$ 的外部是另一个球，沿无结的外边界 $S^2$ 接回；给边界加领圈后，其基本群和交集基本群都平凡，由van Kampen接回不改变群。于是计算 $U\cup V$ 就是在计算真实结外部。', basis='van-kampen'),
    step('平凡弧系的补空间确有自由经线基',
         r'对球中的一条边界平行弧，桥圆盘由这条弧和边界上的弧围成。移除弧的管状邻域后，沿桥圆盘余下的矩形切开，会把这条隧道打开成为边界上的凹槽；把凹槽沿圆盘向球边界推平，恢复一个球。多个桥圆盘内部互不相交，可逐个做这一步，最后仍是球。反向粘回每对切面恰添一个一柄；选每柄的芯和球内连接树，补空间形变收缩到 $n$ 圆的楔。横穿相应桥圆盘一次、避开其余圆盘的经线给这 $n$ 个自由生成元，切面记录给其逆映射。因此 $\pi_1(U)=F(x_1,\ldots,x_n)$，$\pi_1(V)=F(y_1,\ldots,y_n)$；$F$ 类似沿切线展开成盘，基本群自由于其 $2n$ 个小孔经线。'),
    step('计算下方映射的全部核',
         r'每个下方杯弧在同一个 $D_c$ 柱体中连接一对切点。选不交的基点切线后，两孔经线进入 $V$，按孔边界方向分别给同一个杯经线及其逆；若基点切线不同，只相差明确的路径共轭。由围住这一对孔的圆周加基点须构成环路 $\gamma_c$，把这一圆周沿 $D_c$ 外侧的柱壁降到杯弧最低点以下，再用该高度的水平盘封口，得到完全留在 $V$ 且避开杯弧的压缩盘，所以它在 $V$ 中零伦。故 $\pi_1(F)\to\pi_1(V)$ 满射并杀掉全部 $\gamma_c$。反过来在自由的 $2n$ 孔生成元中，以每条 $\gamma_c=1$ 解掉这一对中的一个生成元，余下恰为 $n$ 个自由生成元；其像就是上一步的杯经线自由基。此商与 $\pi_1(V)$ 的互逆映射在自由基上逐项为恒等，所以核恰为 $\langle\!\langle\gamma_1,\ldots,\gamma_n\rangle\!\rangle$。这里得到的是完整核，而非仅找到若干有效关系。'),
    step('van Kampen把完整核送入上方自由群',
         r'设 $i:\pi_1(F)\to\pi_1(U)$，$j:\pi_1(F)\to\pi_1(V)$。因 $j$ 满射，推出图的群可写为 $\pi_1(U)/\langle\!\langle i(\ker j)\rangle\!\rangle$：任意从上方群出发且杀掉 $i(\ker j)$ 的同态，对 $j(z)$ 指定像为 $i(z)$ 的像，核条件保证良定义，于是唯一补出下方群的相容同态；反过来任何相容对都杀掉这个核。这正是van Kampen的推挤泛性质。因此结群由上方最大下穿间弧经线生成，关系恰为每个 $i(\gamma_c)$。',
         r'\pi_1(E)\cong F(x_1,\ldots,x_n)/\langle\!\langle i(\gamma_c):c\text{为交叉}\rangle\!\rangle.',
         basis='presentation-universal-property'),
    step('先计算几何正经线的局部符号',
         r'几何正经线 $\mu$ 由右手定向取链接数 $+1$；路径乘积先左后右，基点须从图上方到达。对标准正交叉，把上股方向取为 $+x$，下股取为 $+y$，观察方向为 $+z$，故 $\varepsilon=\operatorname{sign}\det(v_{\rm over},v_{\rm under})=+1$。在与上股垂直的 $yz$ 截面，令 $\alpha_u,\alpha_v$ 为上方到下股入/出侧的须，$\beta$ 为沿下股的输运路径。闭路 $L=\alpha_u\beta\alpha_v^{-1}$ 依次从上方到左下、右下、回上方，正绕 $+x$ 上股，故 $L=\mu_o$。局部经线随下股输运给 $\mu_v=L^{-1}\mu_uL$，即 $\mu_v=\mu_o^{-1}\mu_u\mu_o$。反转任一股方向同时反转相应正经线或横截绕向，得到统一式 $\mu_v=\mu_o^{-\varepsilon}\mu_u\mu_o^{\varepsilon}$。'),
    step('把当前Diagram字与几何经线精确对应',
         r'当前程序固定关系字为 $r_c=o^{\varepsilon}u o^{-\varepsilon}v^{-1}$。在上述坐标、上方基点和乘法约定下，它的弧生成元必须取 $x_j=\mu_j^{-1}$，于是对上一式取逆即得 $x_v=x_o^{\varepsilon}x_u x_o^{-\varepsilon}$。围住下穿两切点的 $\gamma_c$ 在上方自由群中正是此字或它的逆的共轭：沿圆周穿过对应桥圆盘，先后记录入侧经线、跨过上股导致的须变化、出侧逆经线，给出刚才计算的四段；改变圆周起点只作循环共轭，改变方向只取逆。这些操作不改变正规闭包。因此上一段中的完整关系恰为程序关系。几何正经线也可作生成元，只须同时使用相反共轭指数；本条原有“相容经线方向”的完整陈述覆盖这两种相容记法。',
         r'x_j=\mu_j^{-1},\qquad r_c=x_o^{\varepsilon}x_u x_o^{-\varepsilon}x_v^{-1}.',
         basis='presentation-universal-property'),
    step('基点路径和胞腔选择没有增加关系',
         r'上方切面自由基已经由实际桥圆盘和基点连接树固定；允许的相容须从切开全部桥圆盘后所得球内的一棵连接树取回，或由同一上方公共路径改变基点；若另选整套几何切盘基，上一步的切开/粘回证明重新保证它是自由基。两套已证明的自由基在同一个 $\pi_1(U)$ 中有唯一互逆坐标映射，交叉附着字随之同时变化，故给同构的推挤。不声称任意逐生成元共轭都会构成自由基。$P$ 可取一个顶点、这些生成元一胞腔、沿全部 $r_c$ 附着的二胞腔。将一骨架送到实际经线环路，并用已证明零伦的交叉环路延拓二胞腔，所得 $P\to E$ 在基本群上为上述同构；这里未声称 $P$ 与 $E$ 整体同伦等价。'),
    step('单独处理零交叉图',
         r'无交叉的单结正则图是一条平面简单闭曲线；平面Jordan–Schoenflies定理将其连同平面内盘送到标准圆，沿法向厚化得到空间中的无结圆。它在 $S^3$ 中的外部是实心环面，收缩到圆，因此基本群为 $\mathbb Z$。图中保留一个经线生成元而没有交叉关系，恰给同一群。此处使用的是平面简单闭曲线的经典定理，不使用一般Reidemeister定理，也不把无交叉输入误建成空生成元群。')],
    dependencies=['van-kampen', 'presentation-universal-property'],
    references=[ROBERTS_WIRTINGER, CHA_WIRTINGER],
    figures=['wirtinger-conjugation', 'meridian-handle-change'],
    pitfalls=[r'当前Diagram的 $x$ 是几何链接数 $+1$ 经线 $\mu$ 的逆；不能同时保留上方基点、先左后右乘法、原交叉指数，又把 $x$ 不加说明地称为几何正经线。',
              '本证明使用正则平面图的实际分解。任意共轭字列表未必来自这样的图；每条关系成立也不能单独证明呈示完整。',
              '旧手术预设中的抽象生成元按各自外围数据解释，不能把本页Diagram字典机械套用于所有名为x的变量。'])


put('wirtinger-redundant-relation',
    '删去一条交叉关系的依据不是Fox矩阵恰好出现线性相关，而是所有几何交叉关系之间的一条真实自由群身份。',
    '在切平面删除每个小交叉盘，用连接树把穿孔盘切开；其边界给每条交叉关系恰出现一次的共轭乘积。外边界在上方补空间收缩，从而可解出任意一条关系。', [
    step('继续使用同一个几何模型和自由基',
         r'采用Wirtinger证明的切平面、上方平凡弧系补空间 $U$ 和自由经线基 $x_1,\ldots,x_n$，其中 $n>0$。在大切平面盘内部，每个小盘 $D_c$ 围住对应下穿杯的两个切点；各盘互不相交。记 $Q$ 为大盘删除全部 $D_c$ 内部后得到的连通穿孔盘。选择外边界基点 $*$，并选一棵嵌入 $Q$ 的树连接 $*$ 与每条内边界；给树的边作微小平行推开，得到内部不交的须 $\beta_c$。', basis='wirtinger-presentation'),
    step('穿孔盘给出一条逐因子身份',
         r'沿这些须切开 $Q$ 后得到一个盘。绕这个盘的定向边界走一周，每条须以两个相反方向出现一次，每条内边界出现一次，外边界出现一次。将每对须写成去程和回程，并按这次边界遍历的实际顺序排列交叉，便得到 $\prod_c\beta_c\gamma_c^{\sigma_c}\beta_c^{-1}=\gamma_\infty$；这里 $\gamma_c$ 为内边界的一种固定定向，$\sigma_c\in\{1,-1\}$ 由边界诱导方向确定。该式在 $\pi_1(Q,*)$ 中成立，因为切开后的整条盘边界可缩。每条 $\gamma_c$ 恰出现一次，且没有额外未标出的边界因子。'),
    step('外边界在上方补空间中确实零伦',
         r'把 $\gamma_\infty$ 选在整个结投影之外。沿这个外圆周竖直上推到高度 $H$，其中 $H$ 高于全部上方弧；上推的圆柱避开结，因为其投影在全部结投影外。在平面 $z=H$ 的圆盘内收缩上推后的圆周，该圆盘也完全避开结。取足够大的外球并沿外领圈完成上述同伦，故 $\gamma_\infty=1$ 于 $\pi_1(U)$。这一步在上方自由群中成立，不能只在已经施加全部交叉关系的结群里验证。'),
    step('把身份写成指定交叉字的正规后果',
         r'Wirtinger证明已逐交叉说明，$i(\gamma_c)$ 是 $r_c$ 或其逆的共轭。把那个局部起点改变的路径接到 $\beta_c$ 上，再用上方桥圆盘自由基读取其唯一约化字，得到明确构造的 $q_c\in F(x_1,\ldots,x_n)$；方向记录为 $\tau_c=\pm1$。于是上一身份在施加任何交叉关系之前就是 $\prod_c q_c r_c^{\tau_c}q_c^{-1}=1$。这些 $q_c$ 由给定平面连接树和切面穿越得到，存在性不依赖待证冗余，也不需要为所有图预写同一个数值字。',
         r'\prod_{c\ \text{按切盘边界顺序}}q_c r_c^{\tau_c}q_c^{-1}=1\quad\text{于自由群 }F(x_1,\ldots,x_n).'),
    step('可删去任意指定的一条，而非只某个特例',
         r'固定 $c_0$，记 $N$ 为其余关系的正规闭包。把上述身份投到 $F/N$；除了 $q_{c_0}r_{c_0}^{\tau_{c_0}}q_{c_0}^{-1}$，其余因子都为单位。因此这一因子也为单位，解共轭并在必要时取逆得 $r_{c_0}\in N$。故全部关系的正规闭包与其余关系的正规闭包相等；同一个生成元映射诱导两个呈示群互逆的恒等同构。$n=1$ 时“其余”为空，身份说明唯一关系在自由群中已为单位，结论仍成立。', basis='presentation-universal-property'),
    step('说明用于Alexander计算时保留哪些数据',
         r'删关系时保留同一生成元、同一经线指数同态及所有未删关系的定向字；呈示复形只删去对应二胞腔。对被删关系的上述正规后果身份作Fox微分并交换化，因每个关系交换化为 $1$，共轭导数中的附加项消去，得到被删Fox行是保留行的 $\Lambda$ 线性组合。因而保留的行给同一个边界像；这一步也可直接应用项目中一般正规后果的Fox线性组合定理。本结论不声称任意矩阵都能任删一行，也不单凭它证明Alexander所有余子式的拓扑识别；后者还需覆盖链模型和阶理想。')],
    dependencies=['wirtinger-presentation', 'presentation-universal-property', 'fox-relator-consequence'],
    references=[CHA_WIRTINGER, ROBERTS_WIRTINGER], figures=['meridian-handle-change'],
    pitfalls=['“关系在结群中等于1”对每条关系都成立，却不能证明冗余；需要它在其余关系的正规闭包中。', '这里固定真实平面图的交叉胞腔。对别的呈示任删一行、或任意改弧方向而不改指数同态，都不受此定理保证。'])


put('alexander-cover-chain-model',
    'Fox矩阵不是凭名称就成为真实结外部的边界矩阵。本条先说明两个覆盖为何有同一个带甲板作用的H1，再从每条提升边计算矩阵。',
    '由Wirtinger建立呈示复形到结外部的基本群同构；用同一个指数核及Hurewicz识别覆盖H1和甲板作用；最后以提升胞腔的前缀层数计算∂2，并分清绝对与相对H1。', [
    step('固定相容的指数、左模和变量方向',
         r'令 $\Lambda=\mathbb Z[t,t^{-1}]$，采用左 $\Lambda$ 模。选择的呈示生成元记 $x_j$，指数同态 $\varphi$ 将每个 $x_j$ 送到 $1$；对 $P$ 与 $E$ 使用同一同态。当前Diagram约定中 $x_j=\mu_j^{-1}$，因此这里 $\varphi=-\operatorname{lk}$，几何正经线 $\mu$ 的指数是 $-1$。若采用正经线版本 $\varphi_{\rm geom}=\operatorname{lk}$，两个核相同，底层覆盖相同，但甲板变量必须写 $t_{\rm geom}=t^{-1}$；所有链矩阵同步代换，不能只改一边。本条陈述的“相容”包含这项必要字典，未改变几何正经线的链接数定义。'),
    step('实际建立呈示复形到外部的映射',
         r'$P$ 有一个顶点、$n$ 个有向生成边及沿全部关系字 $r_c$ 附着的二胞腔。将顶点送到外部基点，生成边送到Wirtinger构造的相容经线环路；每条 $r_c$ 在 $E$ 中由局部几何零伦，选择一个这样的零伦便延拓对应二胞腔，得到 $f:P\to E$。Wirtinger定理和呈示复形的附着泛性质证明 $f_*$ 是基本群同构，且 $\varphi_E f_*=\varphi_P$。本论证只要求基本群同构，并未假定 $P$ 是整个外部的形变收缩。', basis='wirtinger-presentation'),
    step('两个无限循环覆盖及其基本群',
         r'$P$ 是有限CW复形，$E$ 是紧三维流形的外部，均道路连通、局部道路连通且半局部单连通。覆盖分类因此给出对应 $N_P=\ker\varphi_P$、$N_E=\ker\varphi_E$ 的带基点连通覆盖。用路径类模型，$\widetilde f\langle\alpha\rangle=\langle f\alpha\rangle$ 良定义：差环路在 $N_P$ 中当且仅当其像在 $N_E$ 中。局部片层保证其连续。覆盖基本群经投影分别单射识别为两个核，故 $\widetilde f_*$ 与 $f_*|_{N_P}$ 对应，是同构。', basis='covering-space-classification'),
    step('甲板作用与同调同构真正相容',
         r'两核正规且商为 $\mathbb Z$。在路径模型中选一个指数 $1$ 的环路 $x$，甲板变换 $T$ 为前接 $x$；正规性保证它良定义，指数为零的前接在覆盖中给同一变换，因此只依赖整数层。两边选相应的 $x,f(x)$，有 $\widetilde fT_P=T_E\widetilde f$。第一Hurewicz同构 $H_1(\widetilde P;\mathbb Z)\cong N_P/[N_P,N_P]$ 及外部版本对映射自然，故 $\widetilde f$ 给H1群同构；上式使它交换 $t\cdot z=T_*z$，于是它是左 $\Lambda$ 模同构。若在群核中描述作用，用从基点到 $T$ 基点的提升路径换回基点，作用为 $[n]\mapsto[xnx^{-1}]$；另选指数 $1$ 的 $x$ 只相差核中内共轭，交换化后不变。',
         r'H_1(\widetilde P;\mathbb Z)\cong_\Lambda H_1(\widetilde E;\mathbb Z)=A_K.', basis='abelianization-h-one'),
    step('逐个列出提升胞腔及第一边界',
         r'覆盖一骨架的顶点是 $v_k$，$k\in\mathbb Z$；生成边 $x_j$ 的提升 $e_{j,k}$ 从 $v_k$ 到 $v_{k+1}$。令 $T(v_k)=v_{k+1}$、$T(e_{j,k})=e_{j,k+1}$，以第0层胞腔为左模基，于是 $C_0=\Lambda v_0$、$C_1=\bigoplus_{j=1}^n\Lambda e_{j,0}$。有向边的边界为终点减起点，所以 $\partial_1(e_{j,0})=(t-1)v_0$。每个关系指数总和为0，故从第0层提升其附着字后闭合，给一个二胞腔 $d_{c,0}$；全部平移组成 $C_2=\bigoplus_c\Lambda d_{c,0}$。',
         r'\partial_1\Big(\sum_j a_j e_{j,0}\Big)=(t-1)\sum_j a_j. '),
    step('从实际提升路径读出正负字母的贡献',
         r'写 $r_c=\ell_1\cdots\ell_s$，令 $h_a$ 为第 $a$ 个字母之前的指数和。若 $\ell_a=x_j$，它正走从层 $h_a$ 出发的边，贡献 $t^{h_a}e_{j,0}$；若 $\ell_a=x_j^{-1}$，它反走从层 $h_a-1$ 到层 $h_a$ 的边，贡献 $-t^{h_a-1}e_{j,0}$。这里负号来自边方向反转，指数减少1来自实际起层；二者都不能省。把同一 $j$ 的贡献相加，正是 $\varphi(\partial r_c/\partial x_j)$，因为Fox乘积公式按前缀展开，生成元规则为 $\partial x_j/\partial x_j=1$、$\partial x_j^{-1}/\partial x_j=-x_j^{-1}$。这一步直接计算附着圈的边界，不把待证矩阵解释当作前提。',
         r'\partial_2(d_{c,0})=\sum_j\varphi\!\left(\frac{\partial r_c}{\partial x_j}\right)e_{j,0}.', basis='fox-product-rule'),
    step('关系作行，所以链映射使用转置',
         r'软件和本课程定义 $J_{cj}=\varphi(\partial r_c/\partial x_j)$，行标关系、列标生成元。链群元素采用列向量，故 $\partial_2:C_2\to C_1$ 的矩阵为 $J^{\mathsf T}$。关系指数为0意味着提升附着圈首尾同顶点，所以 $\partial_1\partial_2=0$；代数上Fox基本恒等式同样给 $(t-1)\sum_jJ_{cj}=0$。由于 $\Lambda$ 是整环且 $t-1\ne0$，每一行的系数和为0。此处没有把 $J$ 与 $J^{\mathsf T}$ 混作同一维数的映射。',
         r'C_2=\Lambda^m\xrightarrow{\ J^{\mathsf T}\ }C_1=\Lambda^n\xrightarrow{\ (t-1)\sum\ }C_0=\Lambda.', basis='fox-fundamental-identity'),
    step('在本覆盖上证明低维同调商公式',
         r'可用胞腔同调定理；也可在这里直接验证所需的一维结论：在提升一骨架中选全部第1号边 $e_{1,k}$，它们构成整数直线生成树。每条其他边与这棵树的回路给自由群基，其交换化对应有限支撑循环 $e_{j,k}-e_{1,k}$，$j>1$。一个有限支撑边链若边界为0，记每层向下一层的总系数为 $s_k$；顶点边界为0给 $s_{k-1}=s_k$，有限支撑迫使所有 $s_k=0$。故它唯一分解为这些差边循环，图的H1恰为 $\ker\partial_1$。逐个接上提升二胞腔时，van Kampen加入附着字的正规关系；交换化将其变成刚算出的有向边链关系。每个环路、同伦和有限链只涉及有限个胞腔，故同样结论适用于这一个有限复形的局部有限覆盖。于是第一Hurewicz给 $H_1(\widetilde P)=\ker\partial_1/\operatorname{im}\partial_2$。', basis='van-kampen'),
    step('合成并区分绝对模与相对模',
         r'合成第四步的 $\Lambda$ 同构和第八步的商公式，得到原结论 $A_K\cong\ker\partial_1/\operatorname{im}J^{\mathsf T}$。若把全部覆盖顶点作为相对空间，$C_0$ 消失，相对第一同调才是 $\operatorname{coker}J^{\mathsf T}$；它通常带额外自由部分，不能直接称为绝对Alexander模。无交叉时 $n=1,m=0$，$\partial_1=t-1$ 在整环上单射，所以绝对模为0，和无结相容。改变提升基会乘Laurent单位，改变正经线/逆经线约定会整体代换 $t\leftrightarrow t^{-1}$；这些都是显式字典，不会把未完成的Alexander余子式或Seifert公式自动证明。',
         r'A_K\cong_\Lambda\ker\partial_1/\operatorname{im}J^{\mathsf T}.')],
    dependencies=['wirtinger-presentation', 'abelianization-h-one', 'fox-product-rule', 'fox-fundamental-identity', 'covering-space-classification', 'regular-cover-deck-group', 'van-kampen'],
    references=[HATCHER_COVER, HATCHER_CELLS, ROBERTS_WIRTINGER,
                dict(sourceId='uzh-fox-calculus-2018', locator='§9 Fox calculus，2018-04-16作者讲义', supports='自由群群环值Fox规则；实际覆盖的边界解释在本页另行推导。')],
    figures=['cyclic-cover', 'lifted-cell-boundary', 'fox-prefix-lift', 'alexander-kernel-basis'],
    pitfalls=[r'当前Diagram的 $t$ 对应 $x=\mu^{-1}$；几何正经线变量为 $t_{\rm geom}=t^{-1}$，两边必须一致。',
              r'原始关系行矩阵是 $J$，链映射矩阵是 $J^{\mathsf T}$；绝对H1是核除像，不是直接余核。',
              '基本群同构足以控制相应核的H1，不意味着整个呈示二维复形与真实三维外部同伦等价。'])


# Preserve every original mathematical statement, including course-derived ones.
# This prevents unrelated course prose editing from silently changing a claim.
for key, record in old.items():
    review['reviews'].setdefault(key, {})['statement'] = record['statement']

# Attach the newly proved concrete objects to the existing broad RIII theorem.
# Its unchanged full statement remains B: general geometric interfaces and
# current-input certificates have not been formalized by the six-port modules.
r3 = review['reviews']['bracket-r3-invariance']
r3['leanCoverage'] = 'partial'
r3['leanNames'] = list(dict.fromkeys(r3.get('leanNames', []) + [
    'KnotLab.SixPort.left_square', 'KnotLab.SixPort.right_square',
    'KnotLab.SixPort.left_sandwich', 'KnotLab.SixPort.right_sandwich',
    'KnotLab.SixPort.positive_braid', 'KnotLab.SixPort.mirror_braid',
    'KnotLab.SixPort.close_positive', 'KnotLab.SixPort.close_mirror',
    'KnotLab.SixPortLayers.portLayer_left_positive', 'KnotLab.SixPortLayers.portLayer_left_negative',
    'KnotLab.SixPortLayers.portLayer_right_positive', 'KnotLab.SixPortLayers.portLayer_right_negative',
    'KnotLab.SixPortLayers.portLayer_eq_stateTerms', 'KnotLab.SixPortLayers.heightRank_complete',
    'KnotLab.SixPortLayers.portExpansion_r3', 'KnotLab.SixPortLayers.portExpansion_eq_stateSum',
    'KnotLab.SixPortLayers.wiredBracket_context_r3', 'KnotLab.SixPortLayers.close_portExpansion_r3']))
r3['proofSteps'][0]['lean'] = ['KnotLab.SixPort.left_square', 'KnotLab.SixPort.right_square']
r3['proofSteps'][1]['lean'] = ['KnotLab.SixPort.left_sandwich', 'KnotLab.SixPort.right_sandwich']
r3['proofSteps'][3]['lean'] = ['KnotLab.SixPort.positive_braid', 'KnotLab.SixPort.mirror_braid']
r3['proofSteps'][4]['lean'] = ['KnotLab.SixPortLayers.heightRank_complete', 'KnotLab.SixPortLayers.portExpansion_r3']
r3['proofSteps'][-1]['lean'] = ['KnotLab.SixPortLayers.close_portExpansion_r3', 'KnotLab.SixPortLayers.wiredBracket_context_r3']
bridge_id = 'bracket-r3-port-layer-bridge-i07'
r3['proofSteps'] = [s for s in r3['proofSteps'] if s.get('id') != bridge_id]
r3['proofSteps'].insert(-1, dict(
    id=bridge_id, title='实际四端口层到六端口态和的形式接口',
    text=r'本轮Lean先从原PortDiagram.localState选择真正的A/B匹配层，其四端口伙伴已由localSmoothing_partner证明与端口表一致，A/B指数已由localSmoothing_exponent证明为 $+1,-1$。左右两个相邻槽位的正负交叉逐一识别为 $a1+be$、$b1+ae$ 及 $f$ 版本，因而交叉并非只在新抽象代数中重新命名。这里的符号是标准同向三股辫在固定槽位上的辫生成元符号，不是任意定向Diagram的writhe符号三元组；反转个别股的定向会改变有向交叉符号。六种高度排列决定这一标准层模型的合法符号表：左侧 $+++ ,---,++-,-++,+--,--+$，右侧分别为 $+++ ,---,-++,++-,--+,+--$；循环上下穿的 $+-+,-+-$ 不属于此表。Lean证明实际展开在每一型相等，并经stateTerm的真实内部圈权、全部平滑枚举和整张接缝图的分支语义，得到任意固定三股前后文的闭合态和相等。任意有限六端口外部配对展开也可闭合。这个完整组合接口仍未形式化“任意几何RIII圆盘都可由当前Diagram解析到此对象”的空间桥接，也不是实时RIII证书。',
    lean=['KnotLab.SixPortLayers.portLayer_eq_stateTerms', 'KnotLab.SixPortLayers.portExpansion_eq_stateSum',
          'KnotLab.SixPortLayers.wiredBracket_context_r3']))
r3['obligations'] = [
    'Lean已构造真实六端口配对，从接缝/圈数推出平方和夹心关系；原PortDiagram的A/B层与该对象相连，全部六种合法高度型、任意三股前后文、完整接缝图态和及有限外部配对闭合已证明。',
    '仍缺任意几何RIII圆盘到此标准六端口对象的完整空间表示，以及与当前Diagram绑定的局部盘合法性和RIII证书可靠性；原完整几何结论保持B。']
jones = review['reviews']['jones-topological-invariance']
jones['leanNames'] = list(dict.fromkeys(jones.get('leanNames', []) + ['KnotLab.SixPortLayers.wiredBracket_context_r3']))

# Scope correction: algebraic positive letters are not automatically geometric
# linking-number-positive meridians under the existing Diagram convention.
fox = review['reviews']['fox-wirtinger-row']
fox['hypotheses'][1] = r'关系字严格为 $o^{\varepsilon}a o^{-\varepsilon}b^{-1}$；所有选定生成元的正字母映到$t$。当前Diagram中生成元为几何正经线的逆，几何正经线映到$t^{-1}$。'
dictionary = step('这里的正字母与几何正经线不同',
    r'这两条Lean定理只量化抽象生成元标签及互逆系数，没有“链接数为+1”的几何前提。按当前Diagram的交叉符号、上方基点及路径先左后右约定，程序字母 $x=\mu^{-1}$，故 $x\mapsto t$ 而几何正经线 $\mu\mapsto t^{-1}$。若选择几何正经线为基，须同时改交叉共轭指数和Laurent变量；不改变下列纯代数公式。', basis='wirtinger-presentation')
dictionary['id'] = 'fox-wirtinger-sign-dictionary-i07'
fox['proofSteps'] = [dictionary] + [s for s in fox['proofSteps'] if s.get('id') != dictionary['id']]

# The old trefoil proof remains the same reversible algebra argument; the
# geometric identification is now proved and uses the explicit dictionary.
trefoil = review['reviews'].get('trefoil-group', {})
for s in trefoil.get('proofSteps', []):
    s['text'] = s['text'].replace(
        '最大下穿间弧的正经线生成补空间群，每个交叉给相容共轭关系。此处的图和基点路径正是该定理的输入；该几何识别在项目内仍为D，链接见本步依据。',
        '最大下穿间弧的相容经线生成补空间群，每个交叉给相容共轭关系。当前Diagram的字母是几何正经线的逆，须按该字典解释；本轮已完整证明所需几何识别，链接见本步依据。')

for s in review['reviews']['fox-relator-consequence']['proofSteps']:
    s['text'] = s['text'].replace('那一几何步骤在其独立条目中保持D。',
        '那一几何步骤已在独立条目wirtinger-redundant-relation中补全；这里仍是其应用条件而非本条证明前提。')

abelian = review['reviews']['wirtinger-abelianization']
abelian['courseProof'] = False
abelian['proofSteps'] = old['wirtinger-abelianization']['proofSteps'] + [dict(
    id='wirtinger-abelian-positive-meridian-i07', title='正经线版本与当前程序字母的字典',
    text=r'本条陈述中的“正经线”按链接数 $+1$ 解释，上述整数同态就是 $\operatorname{lk}$。若用几何正经线 $\mu_j$ 作生成元，交叉共轭指数与当前程序相反，但交换化时共轭仍全部抵消，刚才论证逐字适用。当前Diagram使用 $x_j=\mu_j^{-1}$；此时把程序正字母 $x_j$ 送到 $1$ 得到的是 $-\operatorname{lk}$，它也为同构，却须再取整数群的负号同构才恢复本条所述 $\mu_j\mapsto1$。不改变本条原陈述。')]

# A completed dependency is no longer listed as an open proof obligation.  The
# broad cofactor statement is still D until the missing module-order argument
# is actually supplied; this edit changes neither its statement nor hypotheses.
cofactor = review['reviews']['alexander-cofactor-theorem']
cofactor.update(naturalComplete=False, courseProof=False,
    strategy='已完成的覆盖链、任一关系冗余与核基给出合法删行列的方阵呈示；剩余任务是证明初等理想的呈示无关性及其与Alexander单位类的识别，不能以一个行列式计算代替。',
    proofSteps=[
        dict(id='alexander-cofactor-current-presentations-i07', **step('已完成：每个合法删行给出同一个绝对模',
            r'固定真实单结图的生成元、关系方向和相容经线指数。覆盖链模型已证明 $A_K\cong\ker\partial_1/\operatorname{im}J^{\mathsf T}$。任一交叉关系已证明属于其余关系的正规闭包；Fox正规后果定理把被删行写成其余行的 $\Lambda$ 线性组合，故删除该行不改变边界像。这三项拓扑与代数输入本轮均有完整自然证明，不再是本条缺口。', basis='alexander-cover-chain-model')),
        dict(id='alexander-cofactor-current-kernel-basis-i07', **step('已完成：删列是边界核的坐标选择',
            r'每条Fox行的坐标和为0。选择第 $j$ 个生成边作为参考，已证明的核基为 $e_i-e_j$（$i\ne j$）；行在此基下的坐标正好是删去第 $j$ 列的坐标。因此对每个允许的删行 $c$、删列 $j$，方阵 $Q_{cj}=J^{\widehat c,\widehat j}$ 给 $A_K\cong\operatorname{coker}(Q_{cj}^{\mathsf T})$。换参考列是同一整数核基的可逆基变换。此处得到同一个模的方阵呈示，尚不能仅凭“同一个模”直接跳到行列式单位等价。',
            r'A_K\cong_\Lambda\operatorname{coker}\bigl((J^{\widehat c,\widehat j})^{\mathsf T}\bigr).', basis='alexander-boundary-kernel-basis')),
        dict(id='alexander-cofactor-fitting-gap-i07', **step('尚缺：零阶Fitting理想对有限呈示不变',
            r'需要完整证明：对有限呈示 $\Lambda^m\xrightarrow{M}\Lambda^r\to A_K\to0$，全部 $r$ 阶子式生成的零阶Fitting（初等）理想只依赖模，而不依赖所选生成元、关系及呈示。还需逐步说明在这里的方阵呈示中，该理想由 $\det Q_{cj}$ 生成。可走添加/删除生成元与关系及可逆行列变换的路线，但这些呈示不变性证明尚未在本项目完整给出。$\Lambda=\mathbb Z[t,t^{-1}]$ 不是主理想整环，不能套用对任意矩阵的Smith标准形断言。')),
        dict(id='alexander-cofactor-unit-class-gap-i07', **step('尚缺：模阶与全部余子式的Alexander单位类',
            r'在上一段完成后，仍须明确本项目Alexander单位类与这个绝对模的阶/初等理想的定义相容，补出所需非零性；可从 $t=1$ 时单分支弧循环的关联矩阵及其删行列行列式入手，但必须给一般证明。随后才能说明所有 $\det Q_{cj}$ 生成同一非零主理想，并用 $\Lambda$ 的单位恰为 $\pm t^k$ 推出任意两者只差允许单位。上述最终识别尚未完成，所以本条保留完整原结论和D状态；固定三叶/八字实例的已算余子式不替代它。'))],
    obligations=[
        '覆盖分类、Wirtinger、任一平面关系冗余、Fox覆盖胞腔边界及核基已完整自然证明；本条已据此得到各合法删行列的同模方阵呈示。',
        '尚缺零阶Fitting/初等理想对有限呈示不变、方阵行列式生成该理想及与Alexander模之阶/单位类的完整识别；还须给出所需非零性的一般单结论证。',
        '只有补完这些步骤，才能从任意删行列呈示推出行列式相差$\\pm t^k$；当前保持D，不能以Λ上的任意Smith断言或固定实例代替。'])

review['iteration07Review'] = dict(
    reviewedAt='2026-12-05', humanTeachers=0, humanStudents=0,
    completedNaturalIds=['covering-space-classification', 'wirtinger-presentation',
                         'wirtinger-redundant-relation', 'alexander-cover-chain-model'],
    formalScope='Concrete six-port seam/circle model connected to actual PortDiagram A/B layers; all six legitimate height patterns for fixed-slot standard consistently oriented three-strand braid-generator signs, not arbitrary oriented Diagram writhe triples; fixed three-strand word contexts, full wiring state sums and finite exterior closure. General geometric RIII stays B.',
    signErratum='For the current Diagram convention only: x=μ⁻¹, φ(x)=1, φ(μ)=-1; geometric positive-meridian variable is t_geom=t⁻¹. Original theorem statements preserved.')

TARGET.write_text(json.dumps(review, ensure_ascii=False, indent=2) + '\n')

# Synchronize node proof prose, without editing lessons or their theorem IDs.
teaching_path = ROOT / 'data/knowledge/teaching.json'
teaching = json.loads(teaching_path.read_text())
node_ids = {node['id'] for node in json.loads((ROOT / 'data/knowledge/nodes.json').read_text())}
formal_names = {decl['name'] for decl in json.loads((ROOT / 'data/knowledge/lean-audit.json').read_text())['declarations']}
for key in ['wirtinger-presentation', 'trefoil-group', 'fox-wirtinger-row']:
    if key in teaching:
        if review['reviews'][key].get('references'):
            refs = teaching[key].get('references', []) + review['reviews'][key]['references']
            teaching[key]['references'] = list({
                (ref['sourceId'], ref['locator']): ref for ref in refs}.values())
        teaching[key]['steps'] = [
            {field: value for field, value in s.items()
             if field in ['title', 'text', 'formula', 'basis', 'references']}
            for s in review['reviews'][key]['proofSteps']]
        for item, s in zip(review['reviews'][key]['proofSteps'], teaching[key]['steps']):
            if item.get('lean') and not s.get('basis'):
                s['basis'] = item['lean'][0]
        for s in teaching[key]['steps']:
            # The knowledge-node panel only accepts graph-node or Lean bases;
            # full supplemental theorem links stay in the theorem registry.
            if s.get('basis') and s['basis'] not in node_ids | formal_names:
                s.pop('basis')
module_steps = teaching.get('alexander-module', {}).get('steps', [])
if module_steps:
    marker = 'Iteration07变量字典：'
    for s in module_steps:
        if marker in s.get('text', ''):
            s['text'] = s['text'].split('\n\n' + marker)[0]
    module_steps[0]['text'] += '\n\n' + marker + r'本定义中以几何正经线定向的变量记为 $t_{\rm geom}$。当前Diagram程序字母为 $x=\mu^{-1}$；软件Fox矩阵以 $x\mapsto t$ 计算，故 $t=t_{\rm geom}^{-1}$。核相同，底层无限循环覆盖相同；比较左模及链矩阵时必须整体作此代换。下面按选定生成元的正字母前进一层计算，若要回到此正经线版本，则把整个矩阵同时代换 $t\mapsto t_{\rm geom}^{-1}$。手术模块仍使用各自正经线外围约定。'
teaching_path.write_text(json.dumps(teaching, ensure_ascii=False, indent=2) + '\n')
print('Authored four complete natural proofs; preserved all original statements; general RIII remains partial.')
