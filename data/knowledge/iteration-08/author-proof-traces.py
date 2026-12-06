"""Authored Chinese scope reviews; not an automatic semantic equivalence proof.
Run intentionally when editing these five dossiers. Standard builds only validate/export.
"""
from pathlib import Path
import json

HERE = Path(__file__).resolve().parent
def write(name, value):
    (HERE / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")
def ref(id, reason):
    return {"id": id, "reason": reason}
def contract(name, objects, hypotheses, conclusion, steps, coverage):
    return dict(name=name, objects=objects, hypotheses=hypotheses, conclusion=conclusion,
                stepIds=steps, coverage=coverage)
def gap(id, statement, status):
    return dict(id=id, statement=statement, status=status)

review = json.loads((HERE / "theorem-review.json").read_text())

def apply_legacy_fox_notation_errata(review):
    """Correct proof notation only; preserve all old statements/hypotheses.

    The two Wirtinger words use the label b, so their last indicator is e_b.
    A historical row-sum statement prints beta; retain its exact input text
    and explicitly identify beta with b in the accompanying reading note.
    """
    old_term = r"e_{\beta }"
    steps = review["reviews"]["fox-wirtinger-row"]["proofSteps"]
    wanted = {"fox-wirtinger-positive-proof", "fox-wirtinger-negative-proof"}
    assert {step["id"] for step in steps if step["id"] in wanted} == wanted
    for step in steps:
        if step["id"] in wanted:
            assert old_term in step["text"] or "e_b" in step["text"]
            step["text"] = step["text"].replace(old_term, "e_b")
    note = r"旧陈述中的 $\beta$ 是第三个生成元标签 $b$ 的排版写法，本文明确取 $\beta=b$；因此该项为 $-e_b$，与公式及Lean实际类型一致。这是符号澄清，没有增加独立标签或改变原命题。"
    row_sum_records = [review["reviews"]["fox-row-sum-zero"]]
    row_sum_records += [row for row in review["supplemental"] if row["id"] == "fox-row-sum-zero"]
    assert len(row_sum_records) == 2
    for row in row_sum_records:
        if note not in row.setdefault("pitfalls", []):
            row["pitfalls"].append(note)

apply_legacy_fox_notation_errata(review)
new_id = "kauffman-ri-normalization"
new = {
    "id": new_id, "name": "二元 Kauffman：给定卷曲律时的 RI 归一化",
    "english": "Conditional RI normalization for the sum-convention Kauffman invariant",
    "domain": "二元 Kauffman · 条件代数命题",
    "statement": "对任意交换环 $R$、单位 $a\\in R^\\times$、整数 $w$ 及 $L,L_+,L_-\\in R$，若 $L_+=aL$，则 $a^{-(w+1)}L_+=a^{-w}L$；若 $L_-=a^{-1}L$，则 $a^{-(w-1)}L_-=a^{-w}L$。这里的卷曲律是明确前提，本条不构造一般图上的 $\\Lambda$。",
    "formula": "N_a(w,L)=a^{-w}L,\\quad L_\\pm=a^{\\pm1}L\\Longrightarrow N_a(w\\pm1,L_\\pm)=N_a(w,L)",
    "hypotheses": [
        "$R$ 是任意交换环，$a$ 是其单位群中的元素；无需假设 $R$ 是域或整环。",
        "$w\\in\\mathbb Z$，$L,L_+,L_-\\in R$；正、负等式分别假设相应的局部卷曲律。",
    ],
    "pitfalls": ["用于图时还须另证两图盘外相同、$\\Lambda$ 满足卷曲律以及 writhe 变化为 $\\pm1$；这些几何识别不是本系数命题的结论。"],
    "strategy": "在单位群中定义整数幂 → 代入给定卷曲律 → 指数相加抵消 → 逐项核对单圆与正负卷曲例。",
    "proofSteps": [
        {"id": "kauffman-ri-define", "title": "先在单位群中定义校正",
         "text": "单位 $a$ 的整数幂总有意义；把 $a^{-w}$ 从单位群映入 $R$ 后乘以 $L$，得到 $N_a(w,L)$。因此即使 $R$ 有零因子也无需作环中的不合法除法。本命题不含 $z$，因为 RI 的这一步只使用卷曲乘子。",
         "formula": "N_a(w,L)=\\uparrow(a^{-w})L", "lean": ["KnotLab.Kauffman.normalize"]},
        {"id": "kauffman-ri-positive", "title": "正卷曲：用前提替换，然后相消",
         "text": "给定 $L_+=aL$，先代入左边。乘法结合律和单位群整数幂法则给 $a^{-(w+1)}a=a^{-w}$。这里使用的只是假设中的卷曲律，绝未由四图关系单独推导该律。",
         "formula": "a^{-(w+1)}L_+=a^{-(w+1)}aL=a^{-w}L",
         "lean": ["KnotLab.Kauffman.positive_curl_normalization"]},
        {"id": "kauffman-ri-negative", "title": "负卷曲：抵消逆单位",
         "text": "给定 $L_-=a^{-1}L$，代入后指数为 $-(w-1)-1=-w$。因此负卷曲也得到同一个规范值；不需要通过镜像偷换所采用的和式约定。",
         "formula": "a^{-(w-1)}L_-=a^{-(w-1)}a^{-1}L=a^{-w}L",
         "lean": ["KnotLab.Kauffman.negative_curl_normalization"]},
        {"id": "kauffman-ri-circle", "title": "用单圆检查数值和适用边界",
         "text": "单圆取 $w=0,L=1$。按给定卷曲律，正卷曲圆取 $(w,L)=(1,a)$，负卷曲圆取 $(-1,a^{-1})$；三者的 $N_a$ 都等于 $1$。这些是该条件命题的代数实例；一般 $\\Lambda$ 的存在、唯一性和 RII/RIII 不变性仍依赖文献中的独立定理。",
         "formula": "N_a(0,1)=N_a(1,a)=N_a(-1,a^{-1})=1",
         "lean": ["KnotLab.Kauffman.circle_normalization", "KnotLab.Kauffman.positive_curled_circle", "KnotLab.Kauffman.negative_curled_circle"]}
    ],
    "dependencies": ["kauffman-two"], "learningPrerequisites": ["kauffman-two", "writhe"],
    "leanNames": ["KnotLab.Kauffman.positive_curl_normalization", "KnotLab.Kauffman.negative_curl_normalization"],
    "leanCoverage": "complete", "naturalComplete": True, "obligations": [],
    "example": "单圆与正、负卷曲圆分别代入 $(0,1)$、$(1,a)$、$(-1,a^{-1})$，规范值都为1；不把规则级例子称为任意图的二元算法。",
    "references": [{"sourceId": "kauffman-regular-isotopy-1990", "locator": "印刷 pp.421–422, Definition 2.2、Definition 2.4、Proposition 2.5",
                    "supports": "和式 Λ 的卷曲规则及 F=a^{-w}Λ；本页仅形式化给定卷曲规则后的代数抵消。"}],
    "nodeIds": ["kauffman-two"], "lessonIds": ["invariant-test"], "entryKind": "theorem", "origin": "iteration-08-conditional-algebra"
}
review["supplemental"] = [r for r in review["supplemental"] if r["id"] != new_id] + [new]
write("theorem-review.json", review)

traces = [
{
 "theoremId": "fox-certificate-soundness", "route": "Alexander",
 "summary": "对解码为当前 Claim 的证书 c，在 Lean 检查器满足 check c = true 时，可推出所提交字列表的 Fox 矩阵、指定余子式、行列式及单位倍规范式正确，并由配套引理得到弧与端口地址的唯一归属。",
 "definitions": [ref("KnotLab.FoxCheck.Claim", "证书实际提交的有限对象与字段。"), ref("fox-derivative", "自由群字的 Fox 导数与交换化。"), ref("KnotLab.FoxAlgebra.value", "把整数项列表解释为 Laurent 多项式。"), ref("KnotLab.FoxCheck.semanticMinor", "固定删末行末列后用于 Mathlib.det 的矩阵。")],
 "contracts": [
 contract("KnotLab.FoxCheck.check_sound", "∀ c : KnotLab.FoxCheck.Claim；形式定理量化Lean中的有限结构体，不要求先提供其JSON解码来源；系数为 ℤ[t,t⁻¹]。", "唯一逻辑前提是 KnotLab.FoxCheck.check c = true。check包含版本、最多6交叉的组合图检查、重新追踪、删行列及代数/规范比较；JSON语法、256 KiB和HTTP几何绑定属于外层，不能混写成同一个形式前提。", "四个合取：提交矩阵的值=提交关系字的自由群交换化 Fox 值；提交 minor 的值=semanticMinor；raw 的值=其 Mathlib.det；normalized 的值=sign·t^shift·raw 的值。", ["fox-certificate-derivative", "fox-certificate-determinant", "fox-certificate-acceptance"], "完整覆盖这四个代数结论；不独自证明符号为±1或地址唯一性。"),
 contract("KnotLab.FoxCheck.check_unit", "∀ c : Claim；目标单位位于整数 Laurent 环。", "同一前提 check c = true。", "IsUnit (↑c.sign * LaurentPolynomial.T c.shift)。", ["fox-certificate-unit"], "补充规范因子是单位；一般 Alexander 互反性不在结论中。"),
 contract("KnotLab.FoxCheck.check_arc_owner", "∀ c : Claim，∀ a : ℕ；a是实际弧列表的自然数地址。", "check c = true 且 a < c.diagram.arcs.length。", "∃! g : ℕ，(a,g) ∈ KnotLab.FoxDiagram.arcAssignments c.presentation；唯一性针对归属表中的自然数标号，不把类型偷换为Fin。", ["fox-certificate-finite-coverage"], "有限地址归属，不能识别几何补空间群。"),
 contract("KnotLab.FoxCheck.check_port_owner", "∀ c : Claim，∀ a : ℕ；a是编码后的交叉端口自然数地址。", "check c = true 且 a < 4 * c.diagram.crossings.length。", "∃! g : ℕ，(a,g) ∈ KnotLab.FoxDiagram.portAssignments c.presentation；结论是实际成员关系中的标号存在唯一。", ["fox-certificate-finite-coverage"], "有限端口归属；同一 check 前提不可省略。")
 ],
 "stepDependencies": {
  "fox-certificate-finite-coverage": [ref("KnotLab.FoxCoverage.unique_owner", "等基数覆盖与无重复推出唯一归属。"), ref("KnotLab.FoxCheck.check_presentation", "把接受回执连接到实际重新追踪的呈示。")],
  "fox-certificate-interpretation": [ref("KnotLab.FoxAlgebra.value_add", "可执行列表加法保持数学值。"),ref("KnotLab.FoxAlgebra.value_mul", "可执行列表乘法保持数学值。")],
  "fox-certificate-derivative": [ref("abelianized-fox-product-rule", "逐字递归的乘积律。"),ref("abelianized-fox-free-cancellation", "导数下降到自由群元素。"),ref("KnotLab.FoxAlgebra.derivative_freeGroup", "连接列表执行结果与自由群导数。")],
  "fox-certificate-determinant": [ref("KnotLab.FoxAlgebra.determinant_value", "对维数归纳及 Mathlib 首行 Laplace 展开。")],
  "fox-certificate-acceptance": [ref("KnotLab.FoxCheck.algebraCheck_sound", "由布尔代数检查获得四个精确等式。")],
  "fox-certificate-unit": [ref("KnotLab.FoxAlgebra.signed_monomial_isUnit", "±t^k 的逆为 ±t^{-k}。")],
  "fox-certificate-scope": [ref("wirtinger-presentation", "后续拓扑应用需要的另一个命题，不是 check_sound 的输入。"),ref("alexander-cofactor-theorem", "后续把余子式识别为拓扑不变量的缺口。")]
 },
 "softwareLimits": "HTTP/CLI 当前最多6交叉、5阶余子式、256 KiB、单分支，版本1固定删末行末列；一般精确工作台最多12交叉。这些是实现预算，不能写成任意空间结拓扑定理的假设。",
 "gaps": [
 gap("wirtinger-presentation", "对每张合法有向结图，证明当前端口追踪产生的生成元与关系呈示其补空间基本群，并符合 x=μ⁻¹ 的几何经线字典。", "经典自然证明已在 Iteration07 给出；同范围几何 Lean 桥与程序追踪识别仍缺。"),
 gap("alexander-cover-chain-model", "证明该呈示的循环覆盖胞腔边界为所列交换化 Fox 矩阵的转置，并以相同 deck 作用识别 Alexander 模。", "自然覆盖链模型已完成；完整拓扑 Lean 形式化仍缺。"),
 gap("alexander-cofactor-theorem", "在明确的单结 Wirtinger、模阶与初等理想条件下，证明所有合法删行删列所得非零余子式代表同一 ±t^k 单位类，并等于 Alexander 模阶。", "一般自然证明仍为 D；有限算例相等不是证明。"),
 gap("alexander-unit-normalization", "将一般单结 Alexander 模阶的互反性与在1的取值接到所选对称规范代表。", "规范算术已实现；依赖的一般 Seifert 公式/互反结论仍有 D 缺口。")
 ],
 "demoHref": "#invariants", "demoLabel": "同一张三叶图：关系字 → Fox矩阵 → 指定余子式 → 实际接受与改系数拒绝"
},
{
 "theoremId": "fox-wirtinger-row", "route": "Alexander",
 "summary": "对任意可判等生成元标签和交换环中的互逆 t、u，四字母关系 o^ε a o^{-ε} b^{-1} 的交换化 Fox 行等于 (1−t^ε)e_o+t^εe_a−e_b，且三个角色的标签可以重复。",
 "definitions": [ref("fox-derivative","导数在字上的递归定义。"),ref("KnotLab.FoxDerivative.derivative","实际 Lean 的 R 值逐字导数。"),ref("wirtinger-presentation","将抽象字用于结图时所需的几何解释。")],
 "contracts": [
 contract("KnotLab.FoxDerivative.wirtinger_positive", "∀ 类型 α、R，DecidableEq α，CommRing R；∀ t u : R；∀ o a b j : α。", "t*u=1；并不要求 o、a、b 互异。", "对 [(o,true),(a,true),(o,false),(b,false)] 的第j列导数等于 (1−t)·[o=j]+t·[a=j]−[b=j]；方括号为R中的0/1指标，同名标签贡献相加。", ["fox-wirtinger-positive-proof","fox-wirtinger-repeated-label-proof"], "正四字母关系的完整代数等式。"),
 contract("KnotLab.FoxDerivative.wirtinger_negative", "同一 α、R、t、u、o、a、b、j 的全称量化。", "t*u=1；u 表示 t⁻¹。", "对 [(o,false),(a,true),(o,true),(b,false)] 的导数为 (1-u)e_o+u e_a-e_b。", ["fox-wirtinger-negative-proof","fox-wirtinger-repeated-label-proof"], "负四字母关系的完整代数等式；不是 Wirtinger 呈示完备性。")
 ],
 "stepDependencies": {
  "fox-wirtinger-sign-dictionary-i07":[ref("wirtinger-presentation","只为应用到图说明 x=μ⁻¹ 的字典，不作为纯代数定理的前提。")],
  "fox-wirtinger-positive-proof":[ref("abelianized-fox-generator-rules","正负单字母导数。"),ref("abelianized-fox-product-rule","前缀乘积律。")],
  "fox-wirtinger-negative-proof":[ref("abelianized-fox-generator-rules","逆元导数贡献 −t⁻¹。"),ref("abelianized-fox-product-rule","四项按前缀加权。")],
  "fox-wirtinger-repeated-label-proof":[ref("KnotLab.FoxDerivative.wirtinger_positive","实际类型没有标签互异假设。"),ref("KnotLab.FoxDerivative.wirtinger_negative","同列指标函数相加。")]
 },
 "gaps":[gap("wirtinger-presentation","把任意合法图的交叉关系与补空间群对应，而不只验证给定四字母字的导数。","本条代数命题已闭合；该几何应用仍须另行识别。")],
 "demoHref":"#invariants","demoLabel":"在同一三叶图逐项查看关系字和前缀层号"
},
{
 "theoremId":"annular-state-sum","route":"Jones / 单变量括号",
 "summary":"对股数大于零且每个生成元合法的有限环带闭辫，配对代数中的逐层 bracket 求值等于保留完整接线、按所有平滑态闭圈数加权的态和。",
 "definitions":[ref("bracket","A/B 态权与单圈归一化。"),ref("boundary-matching","平面边界无交错配对。"),ref("KnotLab.StateWiring.wiredBracket","真实完整接线态和。"),ref("KnotLab.AnnularBraid.bracket","配对代数中的线性闭合求值。")],
 "contracts":[contract("KnotLab.AnnularBraid.bracket_eq_wiredBracket","∀ d : KnotLab.Braid.Diagram；对象为闭辫股数与有限字，不是任意空间模型或自由绘图的Diagram。实际类型没有6股或12交叉的软件预算前提。","nonempty : 0 < d.strands；valid : ∀ g∈d.word, GeneratorValid d.strands g。","bracket d nonempty = wiredBracket nonempty (checkedWord d.word valid)。",["annular-state-sum-i06-1","annular-state-sum-i06-2","annular-state-sum-i06-3","annular-state-sum-i06-4"],"完整匹配合法非空环带闭辫的两种态和。任意自由绘图或xyz模型须另证其Diagram与该闭辫接线的表示对应，不能由一次计算相等直接借用此定理。")],
 "stepDependencies":{
  "annular-state-sum-i06-1":[ref("KnotLab.AnnularBraid.stateTerm_stack","拼接时圈权与配对乘法相容。"),ref("matching-algebra","基配对乘法。")],
  "annular-state-sum-i06-2":[ref("state-product-expansion","有限分配律按所有二进制状态展开。")],
  "annular-state-sum-i06-3":[ref("seam-bracket-weight","闭合的圈权与内部圈权一致。"),ref("KnotLab.StateWiring.annularCircles_eq","完整接线中的实际闭圈数。")],
  "annular-state-sum-i06-4":[ref("KnotLab.AnnularBraid.bracket_eq_stateSum","线性求值等于压缩状态和。"),ref("KnotLab.StateWiring.wiredBracket_eq","全接线态和与同一压缩状态和相等。")]
 },
 "gaps":[gap("bracket-r3-invariance","将任意合法平面图局部盘、六端口配对和程序 Diagram 的表示对应起来，覆盖完整几何 RIII。","本条闭辫等式已完整；一般图几何接口仍部分形式化。"),gap("reidemeister-theorem","证明任意两个表示同一空间结的正则图可由有限 Reidemeister 变换联系。","仍为单独 D 命题；不是本态和等式的结论。")],
 "demoHref":"#invariants","demoLabel":"同一三叶图的8态、闭圈数、writhe与Jones变量代换"
},
{
 "theoremId":"curl-normalization","route":"Jones / 单变量括号",
 "summary":"对在同一小盘外接线一致、盘内相差一次合法正或负 RI 卷曲的有向图，单圈归一化括号乘以 −A^{±3}，writhe 改变 ±1，因此校正值保持。",
 "definitions":[ref("smoothing","两种局部配对和 A/B 权。"),ref("bracket","额外圈因子 δ=−A²−A⁻²。"),ref("writhe","由定向交叉符号求和。"),ref("jones","先乘 (−A³)⁻ʷ，再令 A=t⁻¹/⁴。")],
 "contracts":[
 contract("KnotLab.ClassicalCourse.positive_curl_factor","整数 Laurent 环中的指定单项式。","没有图参数；δ 已展开为 −A²−A⁻²。","Aδ+A⁻¹=−A³。",["curl-normalization-step-2"],"只覆盖局部 Laurent 等式，不证明一般图的盘外闭合识别。"),
 contract("KnotLab.ClassicalCourse.negative_curl_factor","同一整数 Laurent 环。","同一 A/B 与圈因子约定。","A⁻¹δ+A=−A⁻³。",["curl-normalization-step-2"],"同上，覆盖负卷曲系数恒等式。"),
 contract("KnotLab.ClassicalCourse.positive_curl_normalization","∀ w : ℤ，∀ P : LaurentPolynomial ℤ。","P 是任意多项式，不假设来自某个图。","normalization(w+1)*(-A³*P)=normalization(w)*P。",["curl-normalization-step-3"],"完整证明正卷曲代数抵消；几何 P 的身份仍需接口。"),
 contract("KnotLab.ClassicalCourse.negative_curl_normalization","∀ w : ℤ，∀ P : LaurentPolynomial ℤ。","负卷曲乘子作为表达式显式给定。","normalization(w−1)*(-A⁻³*P)=normalization(w)*P。",["curl-normalization-step-3"],"完整证明负卷曲代数抵消；本教学命题仍为 B。")
 ],
 "stepDependencies":{
  "curl-normalization-step-1":[ref("matching-closure","相同盘外接线允许将局部等式放入同一闭包。")],
  "curl-normalization-step-2":[ref("extra-loop-normalization","单圈为1时增加一圈的因子。"),ref("KnotLab.ClassicalCourse.positive_curl_factor","正因子展开。"),ref("KnotLab.ClassicalCourse.negative_curl_factor","负因子展开。")],
  "curl-normalization-step-3":[ref("ri-normalization-compensation","任意 w 与 P 的校正代数。"),ref("writhe","新交叉的符号给 writhe 变化。")],
  "curl-normalization-step-4":[ref("reidemeister-theorem","要从局部不变性推出环境同痕不变性仍需完备性。")]
 },
 "gaps":[gap("curl-normalization","对一般合法有向 Diagram 构造 RI 盘内外分解，证明两种平滑同一外闭合的括号值分别产生所列因子，并证明 writhe 改变±1。","自然证明完成；Lean尚缺这个一般图几何接口，保持B。")],
 "demoHref":"#invariants","demoLabel":"对照单变量Jones与二元Kauffman的两种卷曲校正"
},
{
 "theoremId":new_id,"route":"二元 Kauffman",
 "summary":"对任意交换环 R、单位 a、整数 w 和系数值 L，在明确给定 L₊=aL 或 L₋=a⁻¹L 的卷曲律时，归一化值 a⁻ʷL 在相应的 w±1 后相等。",
 "definitions":[ref("kauffman-two","原始和式 Λ 与 F=a⁻ʷΛ；区别于 Dubrovnik 差式。"),ref("KnotLab.Kauffman.normalize","任意交换环上的单位整数幂归一化。"),ref("KnotLab.Kauffman.SumSkein","四个值的和式关系定义；RI 两条证明没有拿它当未使用前提。"),ref("writhe","把该代数结论用于有向图时的交叉符号和。")],
 "contracts":[
 contract("KnotLab.Kauffman.positive_curl_normalization","∀ {R : Type*} [CommRing R]，∀ a : Rˣ，w : ℤ，base curled : R。","curl : curled = ↑a * base；这是前提，不是本模块已证明的几何卷曲律。","normalize a (w+1) curled = normalize a w base。",["kauffman-ri-define","kauffman-ri-positive"],"完整条件代数命题；不量化图、z 或环境同痕。"),
 contract("KnotLab.Kauffman.negative_curl_normalization","相同 R、a、w、base、curled。","curl : curled = ↑(a⁻¹) * base。","normalize a (w−1) curled = normalize a w base。",["kauffman-ri-define","kauffman-ri-negative"],"负卷曲条件代数命题。")
 ],
 "stepDependencies":{
  "kauffman-ri-define":[ref("KnotLab.Kauffman.normalize","使用单位群整数幂而非对任意环元素作除法。")],
  "kauffman-ri-positive":[ref("KnotLab.Kauffman.positive_curl_normalization","正文直接用整数幂法则与给定curl等式；Mathlib直接依赖见机器提取表。")],
  "kauffman-ri-negative":[ref("KnotLab.Kauffman.negative_curl_normalization","负指数相加；相应类型与证明项依赖自动提取。")],
  "kauffman-ri-circle":[ref("KnotLab.Kauffman.circle_normalization","单圈赋值。"),ref("KnotLab.Kauffman.positive_curled_circle","正卷曲赋值。"),ref("KnotLab.Kauffman.negative_curled_circle","负卷曲赋值。")]
 },
 "gaps":[gap("kauffman-two","在所有无向链环图上构造满足单圈值、和式与正负卷曲律的唯一正则同痕不变量 Λ，并证明其良定义与RII/RIII不变性。","项目没有这条一般Lean证明；文献依据为Kauffman1990 Theorem2.3及§VI。"),gap("kauffman-two","将具体有向图的RI操作、Λ卷曲乘子与writhe变化接到本系数定理，进而构造F的环境同痕不变性。","经典文献Proposition2.5支持；本轮只编译系数级抵消。")],
 "demoHref":"#invariants","demoLabel":"四个同盘外局部图、变量约定、单圆与正负卷曲验算"
}
]

def apply_trace_math_markup(records):
    """Idempotent author markup, by stable IDs, for all five trace dossiers.

    Mathematics is authored TeX. Actual Lean identifiers/type fragments are
    literal code. This function does not infer formulas from prose, alter IDs,
    or change mathematical statements, quantifiers, hypotheses, or coverage.
    """
    by_id = {row["theoremId"]: row for row in records}
    assert set(by_id) == {
        "fox-certificate-soundness", "fox-wirtinger-row", "annular-state-sum",
        "curl-normalization", "kauffman-ri-normalization",
    }
    summaries = {
        "fox-certificate-soundness": r"对解码为当前 `Claim` 的证书 $c$，在 Lean 检查器满足 `check c = true` 时，可推出所提交字列表的 Fox 矩阵、指定余子式、行列式及单位倍规范式正确，并由配套引理得到弧与端口地址的唯一归属。",
        "fox-wirtinger-row": r"对任意可判等生成元标签和交换环中的互逆 $t,u$，四字母关系 $o^{\varepsilon}a o^{-\varepsilon}b^{-1}$ 的交换化 Fox 行等于 $(1-t^{\varepsilon})e_o+t^{\varepsilon}e_a-e_b$，且三个角色的标签可以重复。",
        "annular-state-sum": "对股数大于零且每个生成元合法的有限环带闭辫，配对代数中的逐层 bracket 求值等于保留完整接线、按所有平滑态闭圈数加权的态和。",
        "curl-normalization": r"对在同一小盘外接线一致、盘内相差一次合法正或负 RI 卷曲的有向图，单圈归一化括号乘以 $-A^{\pm3}$，writhe 改变 $\pm1$，因此校正值保持。",
        "kauffman-ri-normalization": r"对任意交换环 $R$、单位 $a$、整数 $w$ 和系数值 $L$，在明确给定 $L_+=aL$ 或 $L_-=a^{-1}L$ 的卷曲律时，归一化值 $a^{-w}L$ 在相应的 $w\pm1$ 后相等。",
    }
    for id, value in summaries.items():
        by_id[id]["summary"] = value

    contracts = {
        "KnotLab.FoxCheck.check_sound": {
            "objects": r"`∀ c : KnotLab.FoxCheck.Claim`；形式定理量化Lean中的有限结构体，不要求先提供其JSON解码来源；系数为 $\mathbb Z[t,t^{-1}]$。",
            "hypotheses": "唯一逻辑前提是 `KnotLab.FoxCheck.check c = true`。`check`包含版本、最多6交叉的组合图检查、重新追踪、删行列及代数/规范比较；JSON语法、256 KiB和HTTP几何绑定属于外层，不能混写成同一个形式前提。",
            "conclusion": r"四个合取：提交矩阵的值等于提交关系字的自由群交换化 Fox 值；提交 `minor` 的值等于 `semanticMinor`；`raw` 的值等于该矩阵的 `Matrix.det`；`normalized` 的值等于 $st^k$ 乘 `raw` 的值，其中 $s,k$ 分别表示 `c.sign`、`c.shift`。",
            "coverage": r"完整覆盖这四个代数结论；不独自证明符号为 $\pm1$ 或地址唯一性。",
        },
        "KnotLab.FoxCheck.check_unit": {
            "objects": "`∀ c : Claim`；目标单位位于整数 Laurent 环。",
            "hypotheses": "同一前提 `check c = true`。",
            "conclusion": "`IsUnit (↑c.sign * LaurentPolynomial.T c.shift)`。",
        },
        "KnotLab.FoxCheck.check_arc_owner": {
            "objects": "`∀ c : Claim`，`∀ a : Nat`；`a`是实际弧列表的自然数地址。",
            "hypotheses": "`check c = true` 且 `a < c.diagram.arcs.length`。",
            "conclusion": "`∃! g : Nat, (a,g) ∈ KnotLab.FoxDiagram.arcAssignments c.presentation`；唯一性针对归属表中的自然数标号，不把类型偷换为 `Fin`。",
        },
        "KnotLab.FoxCheck.check_port_owner": {
            "objects": "`∀ c : Claim`，`∀ a : Nat`；`a`是编码后的交叉端口自然数地址。",
            "hypotheses": "`check c = true` 且 `a < 4 * c.diagram.crossings.length`。",
            "conclusion": "`∃! g : Nat, (a,g) ∈ KnotLab.FoxDiagram.portAssignments c.presentation`；结论是实际成员关系中的标号存在唯一。",
            "coverage": "有限端口归属；同一 `check` 前提不可省略。",
        },
        "KnotLab.FoxDerivative.wirtinger_positive": {
            "objects": r"任意类型 $\alpha,R$，类型类 `DecidableEq α`、`CommRing R`；任意 `t u : R` 和 `o a b j : α`。",
            "hypotheses": r"$tu=1$；并不要求 $o,a,b$ 互异。",
            "conclusion": r"对 `[(o,true),(a,true),(o,false),(b,false)]` 的第 $j$ 列导数等于 $(1-t)[o=j]+t[a=j]-[b=j]$；方括号为 $R$ 中的 $0/1$ 指标，同名标签贡献相加。",
        },
        "KnotLab.FoxDerivative.wirtinger_negative": {
            "objects": r"同一 $\alpha,R,t,u,o,a,b,j$ 的全称量化。",
            "hypotheses": r"$tu=1$；$u$ 表示 $t^{-1}$。",
            "conclusion": r"对 `[(o,false),(a,true),(o,true),(b,false)]` 的导数为 $(1-u)e_o+u e_a-e_b$。",
        },
        "KnotLab.AnnularBraid.bracket_eq_wiredBracket": {
            "objects": "`∀ d : KnotLab.Braid.Diagram`；对象为闭辫股数与有限字，不是任意空间模型或自由绘图的 `Diagram`。实际类型没有6股或12交叉的软件预算前提。",
            "hypotheses": "`nonempty : 0 < d.strands`；`valid : ∀ g ∈ d.word, GeneratorValid d.strands g`。",
            "conclusion": "`bracket d nonempty = wiredBracket nonempty (checkedWord d.word valid)`。",
            "coverage": "完整匹配合法非空环带闭辫的两种态和。任意自由绘图或xyz模型须另证其 `Diagram` 与该闭辫接线的表示对应，不能由一次计算相等直接借用此定理。",
        },
        "KnotLab.ClassicalCourse.positive_curl_factor": {
            "hypotheses": r"没有图参数；$\delta$ 已展开为 $-A^2-A^{-2}$。",
            "conclusion": r"$A\delta+A^{-1}=-A^3$。",
        },
        "KnotLab.ClassicalCourse.negative_curl_factor": {
            "hypotheses": r"同一 $A/B$ 与圈因子约定。",
            "conclusion": r"$A^{-1}\delta+A=-A^{-3}$。",
        },
        "KnotLab.ClassicalCourse.positive_curl_normalization": {
            "objects": "`∀ w : ℤ`，`∀ P : LaurentPolynomial ℤ`。",
            "hypotheses": r"$P$ 是任意多项式，不假设来自某个图。",
            "conclusion": r"$\operatorname{normalization}(w+1)(-A^3P)=\operatorname{normalization}(w)P$。",
            "coverage": r"完整证明正卷曲代数抵消；几何 $P$ 的身份仍需接口。",
        },
        "KnotLab.ClassicalCourse.negative_curl_normalization": {
            "objects": "`∀ w : ℤ`，`∀ P : LaurentPolynomial ℤ`。",
            "conclusion": r"$\operatorname{normalization}(w-1)(-A^{-3}P)=\operatorname{normalization}(w)P$。",
        },
        "KnotLab.Kauffman.positive_curl_normalization": {
            "objects": "任意 `{R : Type*}`、`[CommRing R]`，以及 `a : Rˣ`、`w : ℤ`、`base curled : R`。",
            "hypotheses": "`curl : curled = ↑a * base`；这是前提，不是本模块已证明的几何卷曲律。",
            "conclusion": "`normalize a (w+1) curled = normalize a w base`。",
            "coverage": r"完整条件代数命题；不量化图、$z$ 或环境同痕。",
        },
        "KnotLab.Kauffman.negative_curl_normalization": {
            "objects": "相同 `R`、`a`、`w`、`base`、`curled`。",
            "hypotheses": "`curl : curled = ↑(a⁻¹) * base`。",
            "conclusion": "`normalize a (w-1) curled = normalize a w base`。",
        },
    }
    seen_contracts = set()
    for row in records:
        for item in row["contracts"]:
            name = item["name"]
            assert name in contracts
            item.update(contracts[name])
            seen_contracts.add(name)
    assert seen_contracts == set(contracts)

    definition_reasons = {
        "fox-wirtinger-row": {"KnotLab.FoxDerivative.derivative": r"实际 Lean 的 $R$ 值逐字导数。"},
        "annular-state-sum": {"bracket": r"$A/B$ 态权与单圈归一化。"},
        "curl-normalization": {
            "smoothing": r"两种局部配对和 $A/B$ 权。",
            "bracket": r"额外圈因子 $\delta=-A^2-A^{-2}$。",
            "jones": r"先乘 $(-A^3)^{-w}$，再令 $A=t^{-1/4}$。",
        },
        "kauffman-ri-normalization": {"kauffman-two": r"原始和式 $\Lambda$ 与 $F=a^{-w}\Lambda$；区别于 Dubrovnik 差式。"},
    }
    for id, patches in definition_reasons.items():
        definitions = {item["id"]: item for item in by_id[id]["definitions"]}
        for name, reason in patches.items():
            definitions[name]["reason"] = reason

    step_reasons = {
        ("fox-certificate-soundness", "fox-certificate-unit", "KnotLab.FoxAlgebra.signed_monomial_isUnit"): r"$(\pm t^k)^{-1}=\pm t^{-k}$，两处取相同符号。",
        ("fox-certificate-soundness", "fox-certificate-scope", "wirtinger-presentation"): "后续拓扑应用需要的另一个命题，不是 `check_sound` 的输入。",
        ("fox-wirtinger-row", "fox-wirtinger-sign-dictionary-i07", "wirtinger-presentation"): r"只为应用到图说明 $x=\mu^{-1}$ 的字典，不作为纯代数定理的前提。",
        ("fox-wirtinger-row", "fox-wirtinger-negative-proof", "abelianized-fox-generator-rules"): r"逆元导数贡献 $-t^{-1}$。",
        ("curl-normalization", "curl-normalization-step-3", "ri-normalization-compensation"): r"任意 $w$ 与 $P$ 的校正代数。",
        ("kauffman-ri-normalization", "kauffman-ri-positive", "KnotLab.Kauffman.positive_curl_normalization"): "正文直接用整数幂法则与给定 `curl` 等式；Mathlib直接依赖见机器提取表。",
    }
    for (id, step, dependency), reason in step_reasons.items():
        refs = {item["id"]: item for item in by_id[id]["stepDependencies"][step]}
        refs[dependency]["reason"] = reason

    gap_statements = {
        ("fox-certificate-soundness", 0): r"对每张合法有向结图，证明当前端口追踪产生的生成元与关系呈示其补空间基本群，并符合 $x=\mu^{-1}$ 的几何经线字典。",
        ("fox-certificate-soundness", 2): r"在明确的单结 Wirtinger、模阶与初等理想条件下，证明所有合法删行删列所得非零余子式代表同一 $\pm t^k$ 单位类，并等于 Alexander 模阶。",
        ("annular-state-sum", 0): "将任意合法平面图局部盘、六端口配对和程序 `Diagram` 的表示对应起来，覆盖完整几何 RIII。",
        ("curl-normalization", 0): r"对一般合法有向 `Diagram` 构造 RI 盘内外分解，证明两种平滑同一外闭合的括号值分别产生所列因子，并证明 writhe 改变 $\pm1$。",
        ("kauffman-ri-normalization", 0): r"在所有无向链环图上构造满足单圈值、和式与正负卷曲律的唯一正则同痕不变量 $\Lambda$，并证明其良定义与RII/RIII不变性。",
        ("kauffman-ri-normalization", 1): r"将具体有向图的RI操作、$\Lambda$ 卷曲乘子与writhe变化接到本系数定理，进而构造 $F$ 的环境同痕不变性。",
    }
    for (id, index), statement in gap_statements.items():
        by_id[id]["gaps"][index]["statement"] = statement

apply_trace_math_markup(traces)
# This is an authored semantic review; exact types, positions, dependencies and
# axioms are always taken from the fresh compiled audit by the export pipeline.
write("proof-traces.json", {
 "version": 1, "reviewedAt": "2026-12-05",
 "reviewer": "项目代理逐项数学审阅；未开展真人评审或教学试用。",
 "method": "项目代理逐项核对中文的量词、假设、定义域和结论；Lean类型、位置、公理及直接依赖由实际构建导出。结构校验不冒称自动语义等价证明。",
 "records": traces
})
