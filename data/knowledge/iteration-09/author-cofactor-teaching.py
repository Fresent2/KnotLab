"""Append four connected lesson expansions and audit immutable 08 content.

Intentional authoring script only. Standard builds validate the resulting data.
The old 183 exercise objects and their order are preserved in full.
"""
from pathlib import Path
import json
import hashlib

ROOT=Path(__file__).resolve().parents[3]
read=lambda path:json.loads((ROOT/path).read_text())
write=lambda path,obj:(ROOT/path).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n")
curriculum=read("data/knowledge/curriculum.json")
study=read("data/knowledge/course-study.json")
baseline=read("evidence/iteration-09/curriculum/baseline-curriculum.json")
lessons={l["id"]:l for c in curriculum for l in c["lessons"]}
old={l["id"]:l for c in baseline for l in c["lessons"]}
review=read("data/knowledge/iteration-09/theorem-review.json")["reviews"]["alexander-cofactor-theorem"]
FOX,STACKS,GRID=review["references"]
MARK="Iteration09"

def section(id,title,body,kind="explanation",formula=None,figures=None,theorem=None):
    result=dict(id=id,title=title,kind=kind,body=body.replace(r"\n\n", "\n\n"),references=[FOX,STACKS,GRID])
    if formula:result["formula"]=formula
    if figures:result["figures"]=figures
    if theorem:result.update(theoremId=theorem,proofStatus="complete")
    return result

def exercise(question,hint,answer):
    return dict(question=MARK+" · "+question,hint=hint,answer=answer)

S={
"fox-calculus":[
 section("iteration09-fox-normal-consequence","接续：关系的正规后果为什么变成矩阵行组合",
 r"前缀公式不仅用于逐格计算，它还负责把群呈示的合法变化送到线性代数。设每条旧关系的指数和为0，并把新增后果关系写成 $s=\prod_k w_kr_{i_k}^{\eta_k}w_k^{-1}$。记 $\overline D=\alpha\circ D$，其中 $\varphi$ 取整数、$\alpha(g)=t^{\varphi(g)}$。Fox乘积公式给 $\overline D(r_i^{-1})=-\overline D(r_i)$；共轭中来自$D(w)$的两项相消，故 $\overline D(wr_iw^{-1})=t^{\varphi(w)}\overline D(r_i)$。外层各因子的评价都是1，因此新行是 $\sum_k\eta_kt^{\varphi(w_k)}\overline D(r_{i_k})$。这一公式解释了合法删去冗余关系为何不改覆盖的边界像。\n\n手算取 $r=xyx^{-1}z^{-1}$，其行为 $(1-t,t,-1)$。令 $w=x^2y^{-1}$，则 $\varphi(w)=1$；$s=wr^{-1}w^{-1}$ 的行是 $-t(1-t,t,-1)=(t^2-t,-t^2,t)$。这是同一关系的逆和提升位置变化；不是一份新空间结的证明。",
 formula=r"\overline D(s)=\sum_k\eta_k t^{\varphi(w_k)}\,\overline D(r_{i_k})",
 theorem="fox-relator-consequence"),
 section("iteration09-fox-new-generator-weight","新增生成元时，为什么不能仍把它一律送到t",
 r"若给群呈示添加 $y=x_1x_2$ 及定义关系 $s=yx_2^{-1}x_1^{-1}$，相同指数同态要求 $\varphi(y)=2$，所以 $\alpha(y)=t^2$。微分后新行是 $(-1,-t,1)$；最后一个1是对新生成元y的导数。覆盖中原来的$e_1,e_2$边界是$t-1$，新边$e_y$从第0层到第2层，边界是$t^2-1$。换基 $e'_y=e_y-e_1-te_2$ 后边界为0，而新二胞腔边界正是$e'_y$，于是新增部分是 $\Lambda\xrightarrow{1}\Lambda$ 的可缩块。\n\n这解释两个限制：标准Wirtinger弧生成元确实都映到t；一般Tietze变化产生的新生成元未必如此。Fitting理想的呈示无关性允许换呈示，但必须一并运输群同态，不能改了对象还沿用旧边界。",
 formula=r"(t^2-1)-(t-1)-t(t-1)=0",
 theorem="alexander-cofactor-theorem"),
 section("iteration09-fox-current-certificate-and-theorem","把一次接受回执和一般余子式证明放在同一阅读链上",
 r"在自由绘图区确认当前图的全部上下穿，点击“送入同图推导”，再选择Alexander路线。先按一个关系字的位置核对正字母的贡献$t^h$、逆字母的贡献$-t^{h-1}$，然后点击矩阵格，检查其关系与生成弧确实属于当前输入。若本机检查器可用，正确证书须先取得真实接受，之后才可提交只改一系数的副本；静态教学站准确显示本机核验不可用。\n\n接受只支持check_sound及配套单位、地址引理所陈述的有限结论。本轮一般余子式条目已经通过自然证明把真实标准单结Fox余子式接到绝对Alexander模的阶，状态为C；这个自然证明并未加入当前Lean检查器，数值几何到Diagram也仍是另一层。改变输入会撤下旧选择、账本与回执，重新计算后再继续这条追溯。",
 theorem="alexander-cofactor-theorem"),
],
"alexander-module":[
 section("iteration09-module-split-relative","为什么必须先去掉相对模的一个自由方向",
 r"现在把前面“相对模多一维”写成实际映射。令 $B=\Lambda^n/\operatorname{im}J^{\mathsf T}$；第一边界诱导 $B\to(t-1)\Lambda$，核恰为 $A_K$。选第c个生成边，把$(t-1)f$送到$f[e_c]$，就得到截面，因为$t-1$非零且Λ无零因子，f唯一。于是 $B\cong A_K\oplus\Lambda$。\n\n这不是把整个矩阵随便裁小。先取$\ker\partial_1$，其向量坐标和为0；再选择 $b_j=e_j-e_c$ 为基，丢弃第c坐标以后能用“总和为0”唯一恢复。Fox关系本来都在这个核内，所以它们的核坐标正好是删去第c列。最后用平面关系冗余删一行，才得到绝对模的方阵呈示。",
 formula=r"0\longrightarrow A_K\longrightarrow B\longrightarrow(t-1)\Lambda\longrightarrow0,\qquad A_K\cong\operatorname{coker}(Q^{\mathsf T})",
 theorem="alexander-cofactor-theorem"),
 section("iteration09-module-fitting-common-generators","为什么Fitting理想能跨越不同生成元列表",
 r"若 $R^s\xrightarrow{M}R^m\to H\to0$，零阶Fitting理想由全部m阶子式生成。固定生成元而更换关系列表时，两套关系各自生成同一个核，故 $M'=MU$ 且 $M=M'V$；行列式多线性展开给最大子式理想的两个包含。若添加 $y=q(a)$，新核由 $(M_j,0)$ 与 $(-a,1)$ 生成，实际矩阵 $\left(\begin{smallmatrix}M&-a\\0&1\end{smallmatrix}\right)$ 经可逆行变换成为$\operatorname{diag}(M,1)$，最大子式恢复原最大子式。\n\n对两份任意有限生成集$q,q'$，先选择$q'$各生成元在$q$中的提升$L$。共同满射$Q(u,v)=q(u)+q'(v)$的核由$(M_j,0)$与$(-Le_a,e_a)$生成，因为任意核元素减去$(-Lv,v)$后回到旧核。两边都能这样扩到Q，便把“不同呈示”化为上面两种已经核对的操作。详细分步证明保留在同一余子式命题页，没有新增一个近似名字来绕过原缺口。",
 figures=["fitting-generator-stabilization"],theorem="alexander-cofactor-theorem"),
 section("iteration09-module-order-loses-information","一个阶为1却非零的模：为何不能把阶当作全部信息",
 r"在 $\Lambda=\mathbb Z[t,t^{-1}]$ 中取 $H=\Lambda/(2,t-1)$。代入$t=1$并模2，得到$H\cong\mathbb F_2$，所以它不是零模。它有一生成元、两关系的呈示矩阵$(2\ \ t-1)$；零阶Fitting理想是$(2,t-1)$，这是一个真理想。2与$t-1$的最大公因子却是1，所以按最大子式gcd定义的模阶为1。\n\n这个例子说明两点：Laurent环不是PID，一般Fitting理想不必由它的gcd生成；模阶只保留一部分信息。真实单结的本轮结论更强，是先构造方阵呈示，因而其零阶Fitting理想本身由一个非零行列式生成。这里的有限模反例没有被声称是某个结的Alexander模，也不能据它把任意群呈示当成合法结输入。",
 formula=r"\operatorname{Fitt}_0(\Lambda/(2,t-1))=(2,t-1)\ne\Lambda,\qquad \gcd(2,t-1)=1",
 theorem="alexander-cofactor-theorem"),
],
"fox-alexander-matrix":[
 section("iteration09-matrix-fitting-completion","补齐最后一座桥：同一个模为何给同一个单位类",
 r"删行、删列已经给出 $A_K\cong\operatorname{coker}(Q_{rc}^{\mathsf T})$，但“同一个模”之后还需要证明。现在零阶Fitting理想的有限呈示不变性已由共同生成元完整推出；Q是方阵，故这个理想恰是$(\det Q)$。如果另一个合法选择给g，两个非零主理想相等便有$f=ag$、$g=bf$；整环性消去f，得$ab=1$，因此a是单位。Laurent单位的最高、最低指数宽度必须为0，所以只可能是$\pm t^k$。\n\n因此既有alexander-cofactor-theorem已由D升级为自然证明完整的C。它仍没有完整Lean匹配；check_sound仍只检查接受证书的有限代数。此处没有使用未完成的Seifert公式、Burau闭包或一般互反性。",
 formula=r"\operatorname{Fitt}_0(A_K)=(\det Q_{rc})=(\det Q_{r'c'}),\qquad\det Q_{r'c'}=\pm t^k\det Q_{rc}",
 theorem="alexander-cofactor-theorem"),
 section("iteration09-matrix-underarc-cycle","非零性来自哪一条单结几何事实",
 r"在$t=1$处，Fox局部行 $(1-t^\varepsilon)e_o+t^\varepsilon e_u-e_v$ 变成$e_u-e_v$。沿有向单结每遇一次下穿，就从入弧移到出弧；每条最大下穿间弧恰出现一次，因此这些生成弧和交叉构成一条有向循环。删去任意关系就是删一条循环边，得到覆盖全部顶点的树；再删任意生成元列，就是选根。对一个非根叶点沿其唯一±1展开，归纳得到约化关联行列式±1。n=1时直接到0×0行列式1。\n\n图中采用当前十二点三叶的实际标签：C1为$x_2\to x_1$，C2为$x_3\to x_2$，C3为$x_1\to x_3$。它是由该Diagram得到的欠弧关联图，不是另一份空间采样，也不是三叶结本身的几何简化。它解释了所有余子式在1取±1，从而非零；并未单独证明一般反演对称。",
 formula=r"J(1)=\begin{pmatrix}-1&1&0\\0&-1&1\\1&0&-1\end{pmatrix},\qquad\det J(1)^{\widehat3,\widehat3}=1",
 figures=["alexander-underarc-cycle"],theorem="alexander-cofactor-theorem"),
 section("iteration09-matrix-three-actual-ledgers","三个不同单结：实际检查50个余子式",
 r"本轮重新从原绘图生成器得到三份输入：十二点三叶为3交叉，八字为384点4交叉，T(2,5)为318点5交叉。各自只提取一个Diagram，再用原Fox内核逐一计算所有合法删行列，分别有9、16、25项。规范值依次是$t^{-1}-1+t$、$3-t^{-1}-t$、$t^{-2}-t^{-1}+1-t+t^2$；第三例与前两例确实有不同多项式。\n\n脚本export-alexander-cofactor-cases.mjs保留原输入、完整端口、真实生成弧、关系字、前缀、矩阵及每个保留行列的原标签。独立Python检查器从Diagram端口重建欠弧连通组，使用闭式交叉行及Leibniz置换展开，核对全部余子式、在1取值和单位关系；它没有调用生产的前缀/子集DP函数。这些有限检查检验实现与约定，不能代替前面的一般证明。另有零交叉圆与单RI卷曲两项边界核对，总计52项。",
 theorem="alexander-cofactor-theorem"),
],
"alex-minor":[
 section("iteration09-minor-separate-presentations","Fox桥梁闭合以后，Burau为什么仍有自己的证明任务",
 r"本轮已证明真实标准单结的Fox余子式呈示绝对覆盖模的阶。Burau输入却从穿孔圆盘的覆盖及辫作用开始，必须另证闭包粘合得到所用矩阵$I-B$，再把其基与同一个绝对Alexander模对应；本页前面的burau-alexander-closure仍为D。Seifert推离矩阵也有独立的几何与覆盖呈示任务。\n\n因此在同一个未经编辑的固定例上看到Fox与Burau相同，是有实际来源的跨算法有限核对；自由绘图修改以后，只有确实保留适用闭辫来源时才能继续报告这一比较。当前可编辑同图页把同一Diagram交给Jones和Fox，不会为Fox分支偷偷换成预设闭辫。三条算法路径的同名变量和最终单位类不能代替中间对象识别。",
 theorem="alexander-cofactor-theorem"),
 section("iteration09-minor-at-one-is-not-reciprocity","在1取±1，为什么还不足以保证中心化规范",
 r"本轮单结循环论证证明$\det Q(1)=\pm1$，所以它能排除零式并选择在1取值为1的符号。要把最小和最大指数的中心移到0，并保证$\Delta(t)=\Delta(t^{-1})$，仍需一般互反性；相应旧条目的完整陈述继续为D。程序对当前有限结果会逐项检查这些性质，失败时拒绝，不能人工改系数。\n\n例如代数多项式$2-t$在1处等于1，但指数中心是$1/2$；乘任何整数幂$t^k$都不能把它中心化为整数幂的反演对称式。它不是本项目已核实的单结Fox余子式。这个小反例把“本轮新增的在1取值证明”和“仍需一般互反性的规范定理”严格分开，避免一项局部进展遮住另一条依赖。",
 formula=r"p(t)=2-t,\quad p(1)=1,\qquad\frac{\min\deg(2-t)+\max\deg(2-t)}2=\frac12"),
 section("iteration09-minor-empty-and-one-crossing","零交叉与一个RI交叉，为什么都得到同一个单位类",
 r"零交叉圆必须保留呈示$\langle x_1\mid\ \rangle$：Fox矩阵为0×1，$C_2=0$，而$\partial_1=t-1$单射，故绝对模为0。没有关系行可删，deletedRow为null；删去唯一生成元坐标后，绝对模由0×0矩阵呈示，阶理想为Λ、空行列式为1。这个约定先由数学写明，再由程序实现。\n\n一个RI卷曲圆不同：它有一个真实交叉，三个局部标签都等于$x_1$，Fox行的全部贡献相加为0，所以矩阵是1×1的零矩阵。合法删行列后同样得到0×0矩阵与1。两份有限账本都已实际重算；相同结果没有把“无交叉的0×1矩阵”误叫成“1×1零矩阵”，也没有把给定案例的相等当作一般图RI几何接口的Lean证明。",
 theorem="alexander-cofactor-theorem"),
],
}

E={
"fox-calculus":[
 exercise(r"手算：取$r=xyx^{-1}z^{-1}$、$w=x^2y^{-1}$，求$s=wr^{-1}w^{-1}$的交换化Fox行。",
 r"用$r=xyx^{-1}z^{-1}$及$w=x^2y^{-1}$；先求$\varphi(w)$，再处理逆关系。",
 r"$\overline Dr=(1-t,t,-1)$，$\varphi(w)=1$。因此$\overline D(wr^{-1}w^{-1})=-t\,\overline Dr=(t^2-t,-t^2,t)$。权重来自共轭的提升位置，负号来自把整条关系取逆；不是把非交换字母任意交换。"),
 exercise(r"概念与证明：新增$y=x_1x_2$时若也令$y\mapsto t$，会坏在哪里？",
 r"比较定义关系$yx_2^{-1}x_1^{-1}$的总指数及新增边的终点层。",
 r"错误赋值使关系评价为$t^{-1}$而非1，因而根本不通过呈示群，覆盖附着字也不能闭合。正确为$y\mapsto t^2$，新行$(-1,-t,1)$配合边界$(t-1,t-1,t^2-1)$满足链条件；$e_y-e_1-te_2$是被新二胞腔杀掉的循环。"),
],
"alexander-module":[
 exercise(r"手算：取n=4、参考列c=2及循环向量$(t-1,1,-t,0)$，写出核基坐标并恢复原向量。",
 r"取n=4、参考列c=2及循环向量$(t-1,1,-t,0)$；检查其坐标和。",
 r"坐标和为0。在$b_1=e_1-e_2,b_3=e_3-e_2,b_4=e_4-e_2$基下坐标为$(t-1,-t,0)$。恢复第2坐标得$-[(t-1)+(-t)+0]=1$，正好回到原向量。删列是可逆坐标选择，不能随意删掉不满足核条件的向量坐标。"),
 exercise(r"概念辨析：模阶为1是否说明模为零？具体检验$H=\Lambda/(2,t-1)$。",
 r"用$H=\Lambda/(2,t-1)$，分别算商模和零阶Fitting理想，不要假设Λ是PID。",
 r"商中$t=1$且$2=0$，故$H\cong\mathbb F_2$非零；一生成元两关系给$\operatorname{Fitt}_0(H)=(2,t-1)$，是模2并取$t=1$同态的核。两生成元的gcd为1，所以模阶为1，但该理想不是全环。一般模阶丢失信息；本轮单结方阵结论用了额外的真实几何条件。"),
],
"fox-alexander-matrix":[
 exercise(r"手算：十二点三叶删$C_1$行与$x_2$列得到什么？",
 r"从本课实际矩阵保留第2、3行和第1、3列，保留原标签。",
 r"保留矩阵为$\left(\begin{smallmatrix}1-t&t\\t&-1\end{smallmatrix}\right)$，行列式$-(1-t)-t^2=-1+t-t^2$。乘单位$-t^{-1}$得$t^{-1}-1+t$。它与默认末行末列的$1-t+t^2$相差负号；相同单位类来自一般证明，具体算术只是这一次核对。"),
 exercise("证明题：删循环一边后，为何任意根的约化关联行列式是±1？",
 r"在树中选择一个不是根的叶点，沿该列展开；最后明确n=1的基例。",
 r"非根叶点只接一条边，所以该列只有一个±1；展开后删去叶与边，剩下仍是以同一点为根的树。归纳到单点根时矩阵为0×0、行列式1，因此原行列式±1。n=1的循环自环删去后直接到此基例；这覆盖单RI退化标签而不假设三个局部标签互异。"),
],
"alex-minor":[
 exercise(r"反例题：用$p(t)=2-t$检验“在1取值为1会自动给整数幂中心化”这一说法。",
 r"检查$2-t$的最小与最大指数，再令它乘一般单位$\pm t^k$。",
 r"其指数范围为[0,1]；乘$t^k$后中心为$k+1/2$，不可能为0且k为整数。因此在1取1不推出整数中心或反演对称。需要一般互反性的独立结论；不能把任意代数方阵的det当成有效单结Fox余子式。"),
 exercise("实验题：接受后改输入，旧证书为什么不能复用？",
 "在本机从有效单结送入同图推导，取得当前Fox接受后，回绘图区改变一个控制点，再次送入；同时记下输入身份及可见回执。没有本机桥接时准确记为不可用。",
 "输入变化时旧结果、选择和接受回执必须立即撤下。即使新图算出相同Alexander多项式，也不能推断旧证书的Diagram、关系字和矩阵仍属于新输入；应由同一新Diagram重新生成Jones/Fox，再提交当前证书。静态版应记录核验不可用，而不是把上次下载的历史回执恢复为当前接受。此题观察具体界面，不计作真人试用研究。"),
],
}

UPGRADED={"matrix-cofactor-theorem","matrix-delete-column-proof","iteration07-matrix-comparison-experiment"}
for lesson_id, additions in S.items():
    lesson=lessons[lesson_id]
    lesson["sections"]=[s for s in lesson["sections"] if not s["id"].startswith("iteration09-")]+additions
    lesson["exercises"]=[e for e in lesson["exercises"] if not e["question"].startswith(MARK+" · ")]+E[lesson_id]
    for s in lesson["sections"]:
        if s["id"] in UPGRADED:s["proofStatus"]="complete"
    for ref in [FOX,STACKS,GRID]:
        if ref not in lesson["references"]:lesson["references"].append(ref)
    current=study["lessons"][lesson_id]
    current["experimentHref"]="#invariants"
    current["experimentLabel"]="从同一Diagram逐项核对Jones与Fox"
    current["delivery"]="textbook-deepened-iteration09"
    current["remainingGap"]="本轮一般单结Fox余子式自然证明闭合并经另一项目代理审阅，仍无完整Lean匹配。Burau闭包、Seifert公式和一般互反性保留各自D；数值几何与当前有限接受回执单列。真人教师0、学生0。"
    completion=current["completion"]
    completion.update(sectionCount=len(lesson["sections"]),
                      lectureCharacters=sum(len(s["body"]) for s in lesson["sections"]),
                      markedOutlineSections=[s["id"] for s in lesson["sections"] if s.get("proofStatus")=="outline"],
                      markedConditionalSections=[s["id"] for s in lesson["sections"] if s.get("proofStatus")=="conditional"],
                      reviewedIteration=9)
    if "alexander-cofactor-theorem" not in current["theoremIds"]:current["theoremIds"].append("alexander-cofactor-theorem")

write("data/knowledge/curriculum.json",curriculum)
write("data/knowledge/course-study.json",study)
changed=[]
for id,previous in old.items():
    current=lessons[id]
    previous_ids=[s["id"] for s in previous.get("sections",[])]
    assert [s["id"] for s in current.get("sections",[]) if s["id"] in set(previous_ids)]==previous_ids
    assert current.get("exercises",[])[:len(previous.get("exercises",[]))]==previous.get("exercises",[])
    assert current.get("workedExample")==previous.get("workedExample")
    current_by={s["id"]:s for s in current.get("sections",[])}
    for prior in previous.get("sections",[]):
        now=current_by[prior["id"]]
        if now!=prior:
            expected=dict(prior)
            assert prior["id"] in UPGRADED
            expected["proofStatus"]="complete"
            assert now==expected
            changed.append({"lessonId":id,"sectionId":prior["id"],"field":"proofStatus",
                            "before":prior.get("proofStatus"),"after":"complete",
                            "reason":"Existing cofactor theorem independently reviewed D -> C; original body unchanged."})

sha=lambda value:hashlib.sha256(json.dumps(value,ensure_ascii=False,separators=(",",":")).encode()).hexdigest()
audit={
 "version":1,"iteration":9,"immutableBaseline":"evidence/iteration-09/curriculum/baseline-curriculum.json",
 "baselineFileSha256":hashlib.sha256((ROOT/"evidence/iteration-09/curriculum/baseline-curriculum.json").read_bytes()).hexdigest(),
 "retainedChapters":len(baseline),"retainedLessons":len(old),
 "oldSections":sum(len(l["sections"]) for l in old.values()),
 "oldExercises":sum(len(l["exercises"]) for l in old.values()),
 "oldExerciseObjectsAndOrderPreserved":True,"oldSectionIdsAndOrderPreserved":True,
 "oldWorkedExamplesPreserved":True,"explicitOldStatusChanges":changed,
 "newSectionIds":[s["id"] for ss in S.values() for s in ss],
 "newExerciseQuestions":[e["question"] for ee in E.values() for e in ee],
 "sectionCount":sum(len(l["sections"]) for l in lessons.values()),
 "exerciseCount":sum(len(l["exercises"]) for l in lessons.values()),
 "workedExamples":sum("workedExample" in l for l in lessons.values()),
 "humanTeachers":0,"humanStudents":0,"humanReviewers":0,
 "lessons":[{"id":id,"newSections":len(S[id]),"newExercises":len(E[id]),
             "oldExerciseSha256":sha(old[id]["exercises"]),
             "sectionCount":len(lessons[id]["sections"]),
             "exerciseCount":len(lessons[id]["exercises"])} for id in S],
}
write("evidence/iteration-09/research/curriculum-audit.json",audit)
print(json.dumps({k:audit[k] for k in ["retainedChapters","retainedLessons","oldSections","oldExercises",
                                      "sectionCount","exerciseCount","workedExamples","explicitOldStatusChanges"]},ensure_ascii=False))
