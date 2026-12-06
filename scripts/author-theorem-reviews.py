"""Editorial proof reviews. Rerun before build-theorem-registry.py after editing this source.
Decisions are explicit reviews, never inferred from theorem/declaration counts.
"""
import json
from pathlib import Path
P=Path(__file__).resolve().parents[1]
reviews={}
def review(id, natural, coverage, names=None, hypotheses=None, gaps=None, steps=None, **kw):
 reviews[id]={'naturalComplete':natural,'leanCoverage':coverage,'leanNames':names or [],'hypotheses':hypotheses or [],'obligations':gaps or [],**kw}
 if steps is not None: reviews[id]['proofSteps']=steps

# The 49 inherited pedagogical nodes remain visible. Precise algebraic statements
# are distinguished from the topological theorems used around them.
full={
'r2-algebra':(['KnotLab.TL.inverse_crossings'],['R 是交换环；a,b∈R 且 ab=1；两股配对按项目 stack 定义相乘；δ=−(a²+b²)。']),
'r2-bracket':(['KnotLab.TL.r2_laurent'],['系数环为 ℤ[A,A⁻¹]；局部四端口的贯通/回接基、A/B 约定与 conventions.md 一致。']),
'certificate-splice':(['KnotLab.Certificate.checkInsert_sound'],['证书的完整前后闭辫、股数、位置和生成元满足 checkInsert 的布尔检查。']),
'certificate-sound':(['KnotLab.Certificate.check_sound'],['输入是正式 Certificate 类型；check c=true；结论仅为该模块定义的相邻逆生成元 RII 关系。']),
'r2-two-strand-bracket':(['KnotLab.TwoStrand.bracket_of_step'],['两侧为合法的两股有向闭辫；有一条 Braid.ReidemeisterStep 连接它们。']),
'r2-two-strand-jones':(['KnotLab.TwoStrand.jones_of_step'],['两侧为合法两股闭辫并由受支持的一步 RII 连接；Jones 保留内部整数 A 指数。']),
'r2-two-strand':(['KnotLab.TwoStrand.invariants_of_check'],['RII 证书已被正式检查器接受；两股条件成立；使用 Lean 的环带闭合模型。']),
'r2-exterior-closure':(['KnotLab.Tangle.close_generator_inverse'],['相同编号四端口；同一个有限外部配对展开；局部系数在整数 Laurent 环中。']),
'braid-layer-loops':(['KnotLab.BraidMatching.loopCount_turnback'],['n≥2；选取存在的相邻两股；旁路贯通并按同列作环带闭合。']),
'braid-turnback-square':(['KnotLab.Gluing.LoopMatching.stack_turnback'],['两层等宽平面配对；选择同一对合法相邻股的回接；圆环计数与外露匹配同时记录。']),
'state-product-expansion':(['KnotLab.BraidState.sum_stateProducts'],['系数取任意半环，乘法可不交换；二项层序列有限；每态的乘积保持原层次序。']),
'port-local-smoothing':(['KnotLab.PortDiagram.localSmoothing_partner','KnotLab.PortDiagram.localSmoothing_exponent'],['合法有符号闭辫层；标准四端口嵌入；A/B 选择取正式 Smoothing 类型。']),
'r2-annular':(['KnotLab.AnnularBraid.invariants_of_check'],['合法正股数有向闭辫；Lean 检查器接受完整 RII 证书；使用经形式化的环带配对闭合。']),
'handle-slide':(['KnotLab.Surgery.slide_congruence','KnotLab.Surgery.slide_inverse'],['a,b,c,k 是任意整数；A=[[a,b],[b,c]]，P=[[1,k],[0,1]]；本命题仅断言矩阵代数，不断言几何滑动带存在。']),
}
for id,(names,hyp) in full.items(): review(id,True,'complete',names,hyp)
# These also have complete matching formal proofs but the short existing Chinese
# explanations do not yet unfold every construction needed for a self-contained proof.
for id,name in {
'seam-component-count':'KnotLab.Gluing.stackClosedComponentCount_eq',
'seam-boundary-partner':'KnotLab.Gluing.exteriorPartner_involutive',
'seam-planarity':'KnotLab.Gluing.verticalMatching_represents',
'seam-bracket-weight':'KnotLab.Gluing.verticalClosedWeight_eq',
'seam-associativity':'KnotLab.Gluing.LoopMatching.stack_assoc',
'r2-universal-expansion':'KnotLab.BraidState.universal_expansion_of_check',
'matching-algebra':'KnotLab.MatchingAlgebra.basis_mul_basis',
'annular-state-sum':'KnotLab.AnnularBraid.bracket_eq_wiredBracket',
'port-circle-count':'KnotLab.PortDiagram.smoothedCircleCount_eq',
'port-annular-count':'KnotLab.PortDiagram.smoothedCircleCount_eq_annular',
'smoothing-state-check':'KnotLab.SmoothingCheck.check_sound',
}.items(): review(id,False,'complete',[name],gaps=['中文正文目前给出证明结构；需把有限等价关系、构造与所调用中间引理展开到可独立阅读。Lean 的精确结论已具备证明，但不因此计入完整双重证明。'])
for id in ['mirror','braid-permutation-count','pd-relabeling','state-expansion-order','extra-loop-normalization','smoothing-circle-change','jones-chirality-test','alexander-fixed-vector','alexander-unit-normalization','surgery-group','linking-matrix']:
 review(id,True,'none',gaps=['仍需在正式 Lean 对象上陈述并证明本条完整结论；现有计算或邻近代数引理不能替代它。'])
for id in ['van-kampen','abelianization-h-one','wirtinger-presentation','surgery-trace']:
 review(id,False,'none',gaps=['目前有定位文献与证明提纲；完整的本地自然语言证明和匹配的拓扑 Lean 证明均未完成。'])
review('braid-r3',True,'none',hypotheses=['几何辫以保持端点和辫方向的连续形变为等价；参与关系的三股相邻，其他股不进入局部窗口。'],gaps=['已有显式空间三股路径及投影交叉顺序的自然语言证明；尚未在Lean中构造几何辫路径、端点固定形变及两端词的对应。'])
review('crossing-sign-reversal',True,'partial',['KnotLab.ClassicalCourse.crossing_swap','KnotLab.ClassicalCourse.crossing_reverse_one','KnotLab.ClassicalCourse.crossing_reverse_both'],['交点横截；投影平面定向固定；两条有向切线非共线。'],['Lean 证明精确的二维行列式恒等式；尚未把数值投影、拓扑交叉及 sgn 的完整对象链形式化。'])
review('curl-normalization',True,'partial',['KnotLab.ClassicalCourse.positive_curl_factor','KnotLab.ClassicalCourse.negative_curl_factor','KnotLab.ClassicalCourse.positive_curl_normalization','KnotLab.ClassicalCourse.negative_curl_normalization'],['两图在同一小盘外一致；盘内是合法定向 RI 卷曲；非空链环 bracket 约定固定。'],['Lean 完整覆盖局部 Laurent 因子与任意 w、P 的代数补偿；尚缺一般图的卷曲/盘外上下文对应。'])
review('burau-inverse-block',True,'partial',['KnotLab.LessonExamples.generatorRows_cancel'],['R 为交换环；t,u∈R 且 tu=1；正负块为项目给定的两阶矩阵。'],['现有正式定理覆盖任意一行的正负更新互逆；任意维嵌块的完整矩阵陈述尚未独立包装。'])
review('meridian-longitude',True,'partial',['KnotLab.Surgery.peripheral_kernel','KnotLab.Surgery.peripheralQuotientEquiv','KnotLab.Surgery.preferred_longitude_unique'],['K 是 S³ 中定向驯结；边界经线、初始纬线及其同调映射按课程选定。'],['Lean 覆盖明确给定的整数边界映射的核与商；Mayer–Vietoris、结外部与 Seifert 曲面的几何识别尚未覆盖。'])
review('trefoil-group',True,'partial',['KnotLab.Surgery.trefoil_wirtinger_iff','KnotLab.Surgery.trefoil_third_relation'],['任意群 G；x,y∈G；定义 z=xyx⁻¹；指定三叶呈示关系按原课程。'],gaps=['Lean完整证明两个群元素关系恒等式；将它们实例化为具体PresentedGroup之间的互逆同态及呈示群同构尚未完成。因此包含呈示消元结论的原教学节点保留B。'])
review('trefoil-abelianization',True,'complete',['KnotLab.Surgery.trefoil_relation_kernel','KnotLab.Surgery.trefoilAbelianEquiv'],['整数加法群 ℤ²；关系子群由 (1,−1) 生成；商同构的映射是总指数 a+b。'])
review('primitive-slope',True,'complete',['KnotLab.Surgery.bezout_completion','KnotLab.Surgery.primitive_neg_iff'],['p,q∈ℤ 且 gcd(p,q)=1；此节点的完整形式结论是整数 Bézout 补基及共同变号保持本原性。'])
review('surgery-homology',True,'complete',['KnotLab.Surgery.filling_relation','KnotLab.Surgery.fillingQuotientEquiv','KnotLab.Surgery.zeroFillingEquiv'],['已经给定 H₁(E)=ℤ[μ] 与 [λ]=0 的同调识别；结论为关系 pμ=0 后的代数循环商。'],gaps=[])


review('jones-knot-exponent-integrality',True,'none',hypotheses=['D为经典非空定向平面链环图，分支数为μ；A/B平滑及writhe按项目约定。','已使用单圈值1、δ=−A²−A⁻²和writhe校正N(w)；这里只证明所得规范式的指数余类。'],english='Parity of Jones exponents by component count',name='Jones 指数的分支奇偶性',statement='对经典定向μ分支链环，归一化Jones的t指数都属于ℤ+(μ−1)/2；特别单结指数为整数，偶数分支链环指数为半整数。',courseProof=True,dependencies=['smoothing-circle-change'])
review('writhe-regular-isotopy',True,'none',hypotheses=['两张定向图在同一盘外一致，盘内为合法RI、RII或RIII局部窗口；股的方向和上下穿对应保留。'],english='Writhe under oriented Reidemeister moves',name='合法 Reidemeister 窗口中的 writhe 变化',statement='合法定向RI增加符号为ε的卷曲使w增加ε；合法定向RII和RIII保持w。',dependencies=['crossing-sign-reversal'])
review('free-word-normal-form',True,'complete',['KnotLab.GroupCourse.reduced_representative_unique','KnotLab.GroupCourse.free_reduction_terminates'],['α是带可判等的生成元类型；自由字为List(α×Bool)；相邻逆对消去使用Mathlib.FreeGroup.Red.Step。'],english='Unique reduced representative and termination')
review('free-group-universal-property',True,'complete',['KnotLab.GroupCourse.freeGroup_universal'],['S是任意生成元类型，G是任意群，f:S→G是任意函数。'],english='Universal property of the free group')
review('presentation-universal-property',True,'complete',['KnotLab.GroupCourse.presentedGroup_universal'],['S是任意生成元类型；R是FreeGroup S中的关系集合；G是群，f:S→G是生成元赋值。'],english='Universal property of a presented group')
review('ambient-isotopy-complement-homeomorphism',True,'none',hypotheses=['H₁:S³→S³是同胚，且H₁(K₀)=K₁；本条只断言其补空间限制同胚。'],english='Complement homeomorphism induced by ambient isotopy')
review('alexander-boundary-kernel-basis',True,'none',hypotheses=['Λ=ℤ[t,t⁻¹]是整环；n≥1；∂₁:Λⁿ→Λ送(a₁,…,aₙ)到(t−1)Σaⱼ。'],english='Difference basis of the Alexander boundary kernel')
review('laurent-integer-units',True,'none',hypotheses=['系数为整数；Laurent多项式支撑有限；单位指存在同环中的乘法逆元。'],english='Units of the integer Laurent polynomial ring',name='整数 Laurent 多项式环的单位',statement='整数 Laurent 多项式环 Λ=ℤ[t,t⁻¹] 的乘法单位恰为 ±tᵏ（k∈ℤ）。',dependencies=[])
review('wirtinger-abelianization',True,'partial',['KnotLab.Surgery.conjugation_abelianizes','KnotLab.Surgery.wirtinger_abelianizes'],['单分支有向图的标准经线Wirtinger表示；零交叉时保留一个生成元。'],['Lean覆盖每条共轭关系的交换化；一般单分支的弧循环传播和全呈示商同构尚未整体形式化。'],english='Abelianization of a one-component Wirtinger presentation',name='单分支 Wirtinger 表示的交换化',statement='单分支有向结图的标准 Wirtinger 表示，其交换化为无限循环群 ℤ；同构把每个正经线生成元送到1。零交叉时仍保留一个生成元。',dependencies=['integer-presentation-abelianization'])
review('fox-relator-consequence',True,'none',hypotheses=['被删关系属于其余关系的正规闭包；经线评价将每条关系映为1。','只断言正规冗余推出交换化Fox行的Λ线性冗余，不断言任意抽象矩阵可以删行。'],english='Fox row redundancy from a normal relator consequence',name='正规冗余关系给出 Fox 行冗余',statement='设自由群关系 r 属于其余关系 r₁,…,rₘ 的正规闭包，且评价 φ:F→⟨t⟩ 把所有 rᵢ 送到1。则评价后的 Fox 行 φ(D(r)) 属于各 φ(D(rᵢ)) 生成的 Λ 子模。',dependencies=['fox-product-rule','fox-free-cancellation'])
review('alexander-cover-chain-model',False,'none',hypotheses=['P是标准Wirtinger呈示复形，E是真实单结外部；二者经线指数同态相容。'],gaps=['尚须完整说明覆盖分类、Fox胞腔边界以及Hurewicz的相容作用；当前是明确依赖拓扑定理的论证。'],english='Alexander module from the covering chain complex',name='呈示复形覆盖与结外部的 Alexander 模',statement='标准 Wirtinger 呈示复形 P 与结外部 E 的经线无限循环覆盖具有同构的第一同调 Λ 模；在相容基下，Fox 矩阵给出 P 的覆盖胞腔边界 ∂₂。',dependencies=['wirtinger-presentation','abelianization-h-one','fox-fundamental-identity','covering-space-classification','regular-cover-deck-group'])

supp=[]
def theorem(id,name,english,statement,hyp,steps,names=(),deps=(),formula=None,lessons=(),domain='Fox 与 Alexander',status='A',gaps=(),kind='theorem',example='',references=()):
 supp.append({'id':id,'name':name,'english':english,'domain':domain,'statement':statement,'hypotheses':hyp,'proofSteps':[{ 'id':f'{id}-step-{i+1}',**s} for i,s in enumerate(steps)],'leanNames':list(names),'dependencies':list(deps),'formula':formula,'lessonIds':list(lessons),'naturalComplete':status in ('A','B','C'),'leanCoverage':'complete' if status=='A' else 'partial' if status=='B' else 'instance' if status=='E' else 'none','obligations':list(gaps),'entryKind':kind,'example':example,'references':list(references)})
def step(title,text,lean=None,formula=None):
 d={'title':title,'text':text}
 if lean:d['lean']=lean if isinstance(lean,list) else [lean]
 if formula:d['formula']=formula
 return d
F='KnotLab.FoxDerivative.'
common=['R 为交换环；t,u∈R 且 tu=1（Laurent 环中取 u=t⁻¹）。','α 是带可判等的生成元类型；每个正生成元都映到 t，负生成元映到 u。','Dⱼ 是按有向字的前缀乘积定义、随后下降到 Mathlib.FreeGroup α 的交换化 Fox 导数。']
theorem('abelianized-fox-generator-rules','交换化 Fox 导数的生成元公式','Abelianized Fox derivatives of letters','单位字的导数为零；Dⱼ(xᵢ)=δᵢⱼ，Dⱼ(xᵢ⁻¹)=−uδᵢⱼ。重复生成元仍按相等关系确定同一列。',common,[step('确定空字的导数','空字没有字母位置，因此前缀贡献的有限和为空和，等于0。',F+'derivative_nil'),step('读一个正字母','唯一前缀是空字，取值1。仅在 i=j 时贡献1，其余列贡献0。',F+'derivative_positive'),step('读一个负字母','逆字母规则先将前缀乘上它的像u，再取负号，所以唯一非零贡献是−u。',F+'derivative_negative')],[F+'derivative_nil',F+'derivative_positive',F+'derivative_negative'],formula=r'D_j(x_i)=\delta_{ij},\quad D_j(x_i^{-1})=-t^{-1}\delta_{ij}',lessons=['fox-calculus'],example='对 xy⁻¹，x列为1，y列为−tu=−1；负字母处的前缀是t。')
theorem('abelianized-fox-product-rule','交换化 Fox 乘积规则（自由群级）','Abelianized Fox product rule on FreeGroup','对任意 g,h∈FreeGroup α，有 Dⱼ(gh)=Dⱼ(g)+e(g)Dⱼ(h)，其中 e 是每个经线送到t的乘法评价。',common,[step('先证明字的评价相乘','对左侧字长度归纳。空字给1；首字母提出后，由乘法结合律把剩余评价的归纳式接回，得到 e(vw)=e(v)e(w)。',F+'value_append'),step('按字母位置分成前后两段','前半段贡献不变；后半段每个前缀都在原前缀前多了v，故所有后半段贡献共同左乘e(v)。等价地对v递归，用分配律组织首字母和尾字。',F+'derivative_append'),step('下降到真正的自由群','导数已对相邻逆字母消去保持，因此可对 Mathlib.FreeGroup 的商代表取值。用商归纳选择v,w的字代表，将前一等式送到商，即得任意群元素的公式。',F+'groupDerivative_mul')],[F+'value_append',F+'derivative_append',F+'groupDerivative_mul'],deps=['abelianized-fox-generator-rules','fox-free-group-descent'],formula=r'D_j(gh)=D_j(g)+e(g)D_j(h)',lessons=['fox-calculus'],example='D_x(xyx⁻¹)=1−t；它来自第1位的1与第3位的−t，而不是普通交换多项式微分。')
theorem('abelianized-fox-free-cancellation','交换化 Fox 导数在自由消去下不变','Invariance under free cancellation','在任意字的任意位置插入或删除 aa⁻¹，同时保持评价e与所有Dⱼ的值；对x⁻¹x也成立。',common,[step('检查消去对的评价','正负像相乘是tu=1；反序像相乘ut也为1，使用R交换。',F+'inverse_letter_value'),step('检查两次贡献抵消','若a=xᵢ，两个贡献为δᵢⱼ+t(−uδᵢⱼ)=0；若a=xᵢ⁻¹，贡献为−uδᵢⱼ+uδᵢⱼ=0。后缀前缀评价多乘1，因此后续项不变。',F+'derivative_cancel'),step('放回任意上下文','将整个字写成v·aa⁻¹·w。用字级乘积规则展开v，消去后的尾部导数相同；前部贡献D(v)与乘子e(v)保持，故任意位置成立。',F+'derivative_cancel_context')],[F+'inverse_letter_value',F+'value_cancel',F+'derivative_cancel',F+'derivative_cancel_context'],deps=['abelianized-fox-generator-rules'],formula=r'D_j(v aa^{-1}w)=D_j(vw)',lessons=['fox-calculus','free-groups'],example='x y y⁻¹ x⁻¹ 的导数与空字一样为0；每一对相邻消去都保持前缀规则。')
theorem('fox-free-group-descent','交换化 Fox 导数下降到自由群','Descent to Mathlib FreeGroup','若两个有向字表示同一个自由群元素，它们对每个生成元的交换化Fox导数相同；因此定义了FreeGroup α→R上的单值函数Dⱼ。',common[:2],[step('使用已有自由群定义','Mathlib 的 FreeGroup α 定义为有向字对相邻逆对消去关系的商，不另建一套不兼容的自由群。'),step('验证商所需的尊重关系条件','商提升只需证明一次生成消去不改变函数值；交换化自由消去引理已在任意上下文证明这一点。等价关系的反向与传递闭包因此自动受商机制处理。',F+'derivative_cancel_context'),step('用商提升构造函数','groupDerivative 的定义用 Quot.lift，合法性参数恰是上一步证明。于是对任何字w，Dⱼ(FreeGroup.mk w)=Dⱼ(w)，而相同商类必取相同函数值。', [F+'groupDerivative',F+'groupDerivative_mk'])],[F+'groupDerivative',F+'groupDerivative_mk'],deps=['abelianized-fox-free-cancellation'],formula=r'\overline D_j:\operatorname{FreeGroup}(\alpha)\longrightarrow R',lessons=['free-groups','fox-calculus'],example='字xyy⁻¹与x在FreeGroup里相等，故任何列的D都一致；此结论不限于算法选出的某一种约化策略。')
theorem('abelianized-fox-inverse-rule','交换化 Fox 逆元规则','Abelianized Fox inverse rule','对任意自由群元素g，有 Dⱼ(g⁻¹)=−e(g⁻¹)Dⱼ(g)。',common,[step('选择恒等乘积','自由群公理给g⁻¹g=1，单位元导数为0。',F+'groupDerivative_one'),step('应用乘积规则','对g⁻¹g使用已经证明的乘积规则，得到0=Dⱼ(g⁻¹)+e(g⁻¹)Dⱼ(g)。',F+'groupDerivative_mul'),step('在加法群中移项','R的加法是阿贝尔群，因此两边减去第二项，恰得所述负号和前缀。',F+'groupDerivative_inv')],[F+'groupDerivative_inv'],deps=['abelianized-fox-product-rule'],formula=r'D_j(g^{-1})=-e(g^{-1})D_j(g)',lessons=['fox-calculus'],example='g=xy，则D_x(g)=1且e(g⁻¹)=t⁻²，所以D_x(y⁻¹x⁻¹)=−t⁻²。')
theorem('abelianized-fox-fundamental-identity','交换化 Fox 基本公式（自由群级）','Abelianized Fox fundamental identity','生成元类型α有限时，任意g∈FreeGroup α满足ΣⱼDⱼ(g)(t−1)=e(g)−1。',common+['α 有限；求和遍历全部生成元，非只遍历某个关系中不重复的文字位置。'],[step('验证正负单字母','正字母只有一列贡献1，左边为t−1。负字母只有一列贡献−u，左边−u(t−1)=u−1，使用ut=1。',F+'letter_fundamental'),step('对字长归纳','设w=a·v。乘积规则把求和分成a的求和加e(a)倍v的求和。代入归纳式，得到(e(a)−1)+e(a)(e(v)−1)=e(a)e(v)−1。空字两边都是0。',F+'fundamental_identity'),step('商归纳','评价与导数都已在FreeGroup上定义良好，取任意字代表应用前一步；最终等式不依赖代表。',F+'group_fundamental_identity')],[F+'letter_fundamental',F+'fundamental_identity',F+'group_fundamental_identity'],deps=['fox-free-group-descent','abelianized-fox-product-rule'],formula=r'\sum_j D_j(g)(t-1)=e(g)-1',lessons=['fox-calculus','fox-alexander-matrix'],example='关系字的总经线指数为0时，右边为0；在Λ=ℤ[t,t⁻¹]中t−1非零且无零因子，进一步可推出行和为0。局部行公式另有直接Lean证明。')
theorem('fox-row-sum-zero','Wirtinger–Fox 矩阵行和为零','Vanishing sum of a Wirtinger Fox row','对有限生成元集和任意o,a,b（允许重合），行(1−s)eₒ+s eₐ−eᵦ的所有列相加为0。', ['R 为交换环；生成元集α有限且可判等。','s∈R任意；eᵢ在第i列为1、其余列为0；相同列的贡献必须相加。'],[step('一个列基向量的总和','对每个固定i，Σⱼδᵢⱼ=1，因为有限全集中恰有一个j=i。'),step('把和分配到三项','有限和的加法与标量分配律把行和写成(1−s)·1+s·1−1；重复o,a,b不会改变这个推理，因为各项先在线性和中相加。'),step('在交换环内消去','计算1−s+s−1=0。这个证明直接给行和，不额外假设各弧互异。',F+'wirtinger_row_sum')],[F+'wirtinger_row_sum'],deps=['fox-wirtinger-row'],formula=r'\sum_j[(1-s)\delta_{oj}+s\delta_{aj}-\delta_{bj}]=0',lessons=['fox-alexander-matrix'],example='RI图可能o=a=b，此时唯一一列的系数正是(1−s)+s−1=0。')
theorem('smoothing-state-count','n 个交叉恰有 2ⁿ 个完整状态','Counting complete smoothing states','含n个带编号交叉的图，每处独立选A或B，完整状态集合与Fin n→Bool双射，故其基数为2ⁿ。',['n 是任意自然数；每个交叉都有两个不同的局部选择。','状态保留所有交叉的标签；贡献碰巧相同不合并状态。'],[step('把状态写成函数','按编号给每处选择一个Bool，A与B分别编码为两布尔值；逐项解码给出反向构造。'),step('按交叉数归纳计数','n=0时只有空函数，基数1。增加一个交叉把每个旧状态分成A和B两份，所以基数乘2；由归纳得到2ⁿ。'),step('对接Mathlib有限函数计数','Lean使用Fintype.card_fun和Bool基数2，精确得到同一函数集合的基数。',F+'smoothing_state_count')],[F+'smoothing_state_count'],formula=r'|\{A,B\}^{\{1,\dots,n\}}|=2^n',lessons=['whole-state','state-sum'],domain='图与 Jones',example='三叶n=3有8态；八字n=4有16态；无交叉平凡结仍有一个空态。')
theorem('opposite-port-involution','四端口对径映射是无不动点的对合','Opposite-port fixed-point-free involution','对p∈ℤ/4ℤ，opp(p)=p+2不等于p，并且opp(opp(p))=p。',['端口从0到3逆时针编号；沿原股连接对径端口。'],[step('逐项给出映射','opp把0↔2、1↔3互换，四个值都不同于原输入。'),step('复合两次','每一对交换两次恢复原值；等价地p+2+2=p+4=p模4。Lean在Fin4上穷举四个参数，这个有限量化覆盖所有端口。','KnotLab.LessonExamples.oppositePort')],['KnotLab.LessonExamples.oppositePort'],formula=r'\operatorname{opp}^2=\mathrm{id},\quad\operatorname{opp}(p)\ne p',lessons=['read-diagram','four-ports','braid-ports'],domain='图与 Jones',example='原股从端口1走到3；若改走0或2，那是平滑后的连接，不是原结的走法。')
theorem('crossing-determinant-identity','二维切向行列式的交换与反向恒等式','Planar determinant swap and reversal','d(v,w)=v₁w₂−v₂w₁满足d(w,v)=−d(v,w)、d(−v,w)=−d(v,w)、d(−v,−w)=d(v,w)。',['R为任意交换环；v,w∈R²；本条是行列式代数恒等式，不包含浮点交点检测。'],[step('交换两列','把d(w,v)写成w₁v₂−w₂v₁；利用标量交换律改写为v₂w₁−v₁w₂。','KnotLab.ClassicalCourse.crossing_swap'),step('仅反向一列','−v的两分量都带负号，展开后共同提出−1。','KnotLab.ClassicalCourse.crossing_reverse_one'),step('反向两列','每个二次乘积都出现两个负号，故恢复原来的两项之差。','KnotLab.ClassicalCourse.crossing_reverse_both')],['KnotLab.ClassicalCourse.crossing_swap','KnotLab.ClassicalCourse.crossing_reverse_one','KnotLab.ClassicalCourse.crossing_reverse_both'],formula=r'd(w,v)=-d(v,w),\quad d(-v,-w)=d(v,w)',lessons=['crossing-arrows','oriented-sign'],domain='图与 Jones',example='v=(1,0),w=(0,1)给d=1；交换上下穿所对应的两向量后d=−1。')
theorem('ri-normalization-compensation','Jones 归一化的任意 writhe 代数补偿','Algebraic RI compensation at arbitrary writhe','设N(w)=(−A³)⁻ʷ，w为任意整数，P为任意整数Laurent多项式。则N(w+1)(−A³P)=N(w)P且N(w−1)(−A⁻³P)=N(w)P。',['系数环ℤ[A,A⁻¹]；w∈ℤ，P任意。','结论只使用给定局部乘子；一般图RI产生该乘子的几何识别另见curl-normalization。'],[step('比较相邻w的校正','按奇偶符号与指数相加，N(w+1)=−A⁻³N(w)。','KnotLab.ClassicalCourse.normalization_successor'),step('抵消正卷曲因子','将上式乘−A³P，两个负号相消且A⁻³A³=1，结果为N(w)P。','KnotLab.ClassicalCourse.positive_curl_normalization'),step('恢复负卷曲等式','在正卷曲式中把w换成w−1，把P换成−A⁻³P，先消掉互逆单项式，再反向读等式。','KnotLab.ClassicalCourse.negative_curl_normalization')],['KnotLab.ClassicalCourse.normalization_successor','KnotLab.ClassicalCourse.positive_curl_normalization','KnotLab.ClassicalCourse.negative_curl_normalization'],formula=r'N(w+1)(-A^3P)=N(w)P',lessons=['curl-correction','jones-normalize'],domain='图与 Jones',example='对无交叉圆P=1,w=0，正卷曲的P′=−A³,w′=1，乘−A⁻³恰得到1。')
theorem('burau-braid-relation','三股 Burau 局部辫关系','Three-strand Burau braid relation','在任意交换环中，将正Burau块分别嵌入坐标(1,2)与(2,3)得到B₁,B₂，则B₁B₂B₁=B₂B₁B₂。',['R为交换环，t∈R任意；B₁=[[1−t,t,0],[1,0,0],[0,0,1]]，B₂=[[1,0,0],[0,1−t,t],[0,1,0]]。'],[step('保留层顺序','按三股矩阵定义逐行乘列；矩阵本身不可交换，不能调换乘积顺序。'),step('计算两侧九个条目','两侧共同矩阵为[[1−t,t−t²,t²],[1−t,t,0],[1,0,0]]。逐格只用分配律及R的标量交换律。'),step('用矩阵外延性收束','九格对应相等，故矩阵相等。Lean用Fin3索引枚举与ring核验这些一般t的恒等式。','KnotLab.ClassicalCourse.burau_braid_relation')],['KnotLab.ClassicalCourse.burau_braid_relation'],formula=r'B_1(t)B_2(t)B_1(t)=B_2(t)B_1(t)B_2(t)',lessons=['alex-unit','generator-block'],example='关系只证明Burau赋值尊重局部三股辫关系；它并不证明Markov稳定化或Alexander闭包公式。')
theorem('seifert-determinant-reciprocity','Seifert 型行列式的代数互反','Reciprocity of a Seifert-type determinant','有限n阶矩阵S和互逆t,u满足 det(S−tSᵀ)=(−t)ⁿdet(S−uSᵀ)。',['R为交换环；索引集有限且可判等，基数n；S任意方阵。','t,u∈R且tu=1；S不必被假定来自某张曲面的Seifert形式。'],[step('先建立矩阵等式','逐格验证S−tSᵀ=(−t)(S−uSᵀ)ᵀ。右边为−tSᵀ+tuS，使用tu=1即得左边。'),step('对矩阵等式取行列式','n阶矩阵整体数乘−t使行列式乘(−t)ⁿ；转置不改变行列式，故得到所述式。','KnotLab.ClassicalCourse.seifert_reciprocity')],['KnotLab.ClassicalCourse.seifert_reciprocity'],formula=r'\det(S-tS^T)=(-t)^n\det(S-t^{-1}S^T)',lessons=['alex-unit','alexander-module'],example='实际单结的Seifert矩阵有偶数阶2g，故互反因子为t²ᵍ；将它识别成Alexander仍需要曲面到覆盖模的定理。')


theorem('fox-free-cancellation','群环 Fox 导数在自由消去下不变','Noncommutative Fox free cancellation',
 '对自由群的有向字，前缀群环公式在任意上下文的相邻逆字母插入/消去下保持，因此给出自由群到ℤF的Fox导数。',
 ['值域是非交换群环ℤF；字母按原序乘，负字母贡献−xᵢ⁻¹δᵢⱼ。'],
 [step('正负邻对贡献抵消','插入处前缀为p，两项是pδᵢⱼ与pxᵢ(−xᵢ⁻¹δᵢⱼ)，和为0；逆序对应−pxᵢ⁻¹δᵢⱼ与pxᵢ⁻¹δᵢⱼ，也抵消。'),
  step('后缀前缀不变','之后每个前缀多出的相邻逆对在自由群中为1，因此所有其他贡献不变。'),
  step('经过等价闭包','自由群等价正由这些插入消去生成，每一基本步保持群环值，故函数在等价类上单值。')],
 [F+'derivative_cancel_context',F+'groupDerivative_mk'],deps=['fox-product-rule'],lessons=['fox-calculus'],status='B',
 gaps=['所列 Lean 是共同经线交换化后的版本；完整非交换群环值的微分与商提升尚未实现。'])

# Supplemental claims are explicitly registered even if their full proof is not
# written in the project. They are never hidden to improve a percentage.
open_claims=[
('reidemeister-theorem','Reidemeister 定理','Reidemeister theorem','两幅表示定向驯链环的正则图表示环境同痕的链环，当且仅当它们可由有限个合法RI、RII、RIII及平面同痕连接。',['驯链环、正则投影；每一步固定盘外数据与边界端点方向。'],['local-moves'],'D'),
('jones-topological-invariance','Jones 的完整拓扑不变性','Topological invariance of Jones polynomial','非空定向链环的writhe归一化bracket在合法RI、RII、RIII与平面同痕下不变，因此给出定向链环的环境同痕不变量。',['δ=−A²−A⁻²，单圈值1；A/B与writhe约定一致；使用Reidemeister定理。'],['jones-normalize','regular-isotopy'],'D'),
('bracket-r3-invariance','一般图的 bracket RIII 不变性','Bracket invariance under general RIII','仅在合法RIII局部盘中不同、盘外相同的两张非空平面链环图，bracket相同。',['局部三股满足RIII的上下穿条件，且没有隐藏第四股。'],['regular-isotopy'],'D'),
('burau-alexander-closure','Burau 余子式与 Alexander 单位类','Burau cofactor closure formula','按项目未约化Burau约定，合法闭辫的I−B第一主余子式给出相应一元Alexander单位类，须按分支数使用适当归一化。',['固定Burau方向/变量约定；不得改用约化矩阵而遗漏比例因子。'],['alex-minor'],'D'),
('seifert-alexander-formula','Seifert 矩阵的 Alexander 公式','Seifert matrix formula for Alexander polynomial','若S是定向单结的一张属g Seifert曲面在整数同调基下的Seifert矩阵，则det(S−tSᵀ)代表该结的Alexander单位类。',['S是由真实推离与链接数得到的2g阶Seifert矩阵；换基与稳定化按几何约定。'],['alex-unit','alexander-module'],'D'),
('alexander-knot-symmetry','单结 Alexander 的互反性与在1处取值','Reciprocity and augmentation for a knot','单结Alexander单位类有互反代表且在t=1取值±1；因而存在对称且Δ(1)=1的代表。',['S³中的定向单分支驯结；系数环为ℤ[t,t⁻¹]。'],['alex-unit','alexander-module'],'D'),
('smith-cokernel-decomposition','给定 Smith 分解的余核公式','Cokernel from a given Smith decomposition','若U,V为整数幺模矩阵且UAV=diag(d₁,…,dᵣ,0,…,0)，则coker A≅ℤⁿ⁻ʳ⊕⊕ᵢℤ/dᵢ。',['矩阵有限；U,V在整数上可逆；dᵢ>0并满足整除序列。'],['framed-link-homology'],'C'),
('integer-presentation-abelianization','有限表示的交换化指数矩阵','Exponent matrix for abelianization','有限表示G=⟨x₁,…,xₙ|r₁,…,rₘ⟩的交换化同构于ℤⁿ对各关系指数向量生成子群取商。',['关系是自由群字，矩阵一列对应一条关系；共轭在交换群中消失。'],['abelianization-homology','group-presentations'],'C'),
('primitive-torus-embedding','本原环面参数曲线的嵌入判据','Primitive torus curve embedding criterion','对非零整数对(p,q)，s↦(ps,qs) modℤ²从ℝ/ℤ到T²为嵌入当且仅当gcd(|p|,|q|)=1。',['标准环面ℝ²/ℤ²；定义域为圆而不是区间；不包含任意简单闭曲线的分类。'],['primitive-slopes'],'B'),
('torus-fundamental-group','环面的基本群','Fundamental group of the torus','π₁(T²)≅ℤ²，正方形边界交换子为唯一二维胞腔关系。',['基点及两条基本边固定；应用胞腔附加版van Kampen。'],['loops-and-gluing'],'C'),
('solid-torus-fundamental-group','实心环面的基本群','Fundamental group of a solid torus','D²×S¹形变收缩到核心圆；其基本群为ℤ，边界经线映为单位。',['实心环面指D²×S¹；经线是∂D²×{点}。'],['loops-and-gluing','dehn-filling-group'],'C'),
('wirtinger-redundant-relation','连通结图的 Wirtinger 冗余关系','A redundant Wirtinger relation','带交叉的连通单结图的标准Wirtinger表示可删去一条冗余交叉关系而不改变群；Alexander删行列的应用须保持相同胞腔数据。',['标准平面图Wirtinger生成弧及定向关系；不是任意有限群表示。'],['wirtinger-trefoil','diagram-wirtinger','fox-alexander-matrix'],'D'),
('jones-knot-exponent-integrality','单结 Jones 的整数 t 指数','Integral Jones exponents for knots','采用项目单圈归一化和A=t⁻¹/⁴时，单分支结的Jones指数为整数；链环可出现半整数。',['经典单分支有向结图；已作writhe归一化。'],['jones-variable'],'D'),
('invariant-separation','不同不变量值排除等价','Invariants separate unequal values','若关系rel保持函数I的值，则I(x)≠I(y)蕴含¬rel(x,y)。',['任意类型D,V，任意关系rel:D→D→Prop和函数I:D→V；明确假设rel保持I。'],['invariant-test'],'A'),
]
for id,name,english,statement,hyp,ls,status in open_claims:
 names=[];steps=[];deps=[];gaps=[]
 if id=='invariant-separation':
  names=['KnotLab.LessonExamples.differentValuesExclude'];steps=[step('反证','若rel(x,y)成立，由保持性前提得到I(x)=I(y)，与已知不等矛盾。这里保持性是要应用的不变量的独立前提，并非把待证分离结论当假设。',names[0])]
 elif id=='smith-cokernel-decomposition':
  steps=[step('右乘只更换关系坐标','因为V:ℤᵐ→ℤᵐ双射，AVℤᵐ=Aℤᵐ，商群完全相同。'),step('左乘给出商同构','U在目标ℤⁿ上是整数双射，x+Aℤᵐ↦Ux+UAℤᵐ有逆U⁻¹，所以余核同构。'),step('对角商逐坐标分解','对角矩阵的像在前r个坐标分别为dᵢℤ，其他坐标为0。映射到各个模dᵢ类与余下整数坐标，核恰为该像且满射，得到所述直和。')]
 elif id=='integer-presentation-abelianization':
  steps=[step('自由生成的交换群','任何到交换群的映射只由n个生成元像决定，因此自由群交换化的泛性质由ℤⁿ实现。'),step('关系只剩指数向量','在交换群中任意共轭wrw⁻¹与r像相同，逆关系给负向量，关系乘积给向量和。因此正规闭包的像恰为各关系指数向量生成的整数子群。'),step('双向泛性质','从给定群交换化和整数商分别把同名生成元送到对方；各自关系消失。这两个同态在所有生成元上互逆，因而是逆同构。')]
 elif id=='primitive-torus-embedding':
  names=['KnotLab.Surgery.bezout_completion'];deps=['primitive-slope'];steps=[step('互素推出单射','若ps、qs与pt、qt分别同余模整数，Bézout系数a,b满足ap+bq=1，所以s−t=a p(s−t)+b q(s−t)为整数。'),step('单射提升为嵌入','圆紧且环面Hausdorff，因此连续单射是到其像的同胚。'),step('有公因数则不单射','若d>1同时整除p,q，参数0与1/d不同但映到同一点。')];gaps=['Lean只覆盖整数Bézout，尚未构造环面商拓扑与紧Hausdorff嵌入链。']
 elif id=='torus-fundamental-group':
  deps=['van-kampen'];steps=[step('一维骨架','正方形边识别后的一维骨架是两圆楔和，群为F(μ,λ)。'),step('加二维胞腔','边界字μλμ⁻¹λ⁻¹由附加圆盘杀死，于是群呈示为⟨μ,λ|[μ,λ]⟩。'),step('识别整数对','交换关系使每字可写为μᵐλⁿ。向两个圆投影的绕数给(m,n)，反向送到μᵐλⁿ，两映射互逆。')]
 elif id=='solid-torus-fundamental-group':
  steps=[step('写出形变收缩','H_s(z,u)=((1−s)z,u)在D²×S¹内连续，s=0为恒等，s=1落到{0}×S¹，且核心始终固定。'),step('应用同伦不变性','形变收缩诱导基本群同构；核心圆的基本群由绕数识别成ℤ。经线界定D²×{u}，因此为单位。')]
 else: gaps=['完整的本地证明尚未完成；目前保留精确陈述、原课程入口和待证明范围。']
 theorem(id,name,english,statement,hyp,steps,names,deps,lessons=ls,domain='经典拓扑与代数',status=status,gaps=gaps)


theorem('dehn-surgery-homology','单结 p/q 手术的完整第一同调公式','First homology of Dehn surgery',
 '若 K⊂S³ 为定向驯结，p,q 互素，则 H₁(M_{p/q}(K);ℤ)≅ℤ/pℤ，p=0时为ℤ。',
 ['使用正经线与首选零链接纬线；(p,q)为本原非零整数对。'],
 [step('识别外部同调','单结外部H₁由经线生成且首选纬线映为0；这是meridian-longitude中的拓扑结论。'),
  step('交换化填充群','由surgery-group，填充把μᵖλᑫ的正规闭包杀死。交换化时共轭消失，新关系为p[μ]+q[λ]=p[μ]=0。'),
  step('识别循环商','整数群对pℤ取商为ZMod |p|，p=0时没有新增关系。此代数步骤有正式Lean证明。','KnotLab.Surgery.fillingQuotientEquiv')],
 ['KnotLab.Surgery.filling_relation','KnotLab.Surgery.fillingQuotientEquiv'],
 deps=['meridian-longitude','surgery-group','abelianization-h-one','surgery-homology'],
 formula=r'H_1(M_{p/q}(K);\mathbb Z)\cong\mathbb Z/p\mathbb Z',lessons=['dehn-homology-examples'],domain='经典拓扑与代数',status='B',
 gaps=['Lean已证明给定整数关系后的循环商；外部同调、Hurewicz与填充群的拓扑链尚未全部形式化。'])


theorem('trefoil-fox-cofactor','三叶结实际 Fox 余子式','Trefoil Fox cofactor instance',
 '对当前三叶图实际弧标签，删末行列的Fox矩阵为[[-1,t],[1−t,−1]]，其行列式为1−t+t²；乘t⁻¹得到t⁻¹−1+t。',
 ['矩阵对应标准正两股三叶图；本条是固定图的符号计算，不是一般余子式定理。'],
 [step('展开二阶行列式','按ad−bc得(−1)(−1)−t(1−t)=1−t+t²。','KnotLab.FoxAlexanderExamples.trefoil_minor'),
  step('乘单位归一化','乘t⁻¹，将最低和最高指数移到−1与1；所得t⁻¹−1+t在t=1为1且关于反演对称。','KnotLab.FoxAlexanderExamples.trefoil_normalized')],
 ['KnotLab.FoxAlexanderExamples.trefoil_minor','KnotLab.FoxAlexanderExamples.trefoil_normalized'],
 formula=r'\det\begin{pmatrix}-1&t\\1-t&-1\end{pmatrix}=1-t+t^2',lessons=['fox-alexander-matrix'],status='E',kind='instance',domain='固定计算实例',
 gaps=['形式证明仅覆盖所列矩阵与单位乘法；该矩阵由图提取以及一般Alexander余子式定理未由此形式化。'])
theorem('figure-eight-fox-cofactor','八字结实际 Fox 余子式','Figure-eight Fox cofactor instance',
 '对当前八字图的实际弧标签，删末行列矩阵为[[-1,t,1−t],[0,−1,t⁻¹],[1−t,0,−1]]；其行列式为1−3t+t²，乘−t⁻¹得到3−t−t⁻¹。',
 ['对应三股闭辫[1,−2,1,−2]的当前图；u=t⁻¹，即tu=1。'],
 [step('使用六项公式','三阶行列式只有三项非零：−1+t·u·(1−t)+(1−t)²。使用tu=1，展开合并为1−3t+t²。','KnotLab.FoxAlexanderExamples.figure_eight_minor'),
  step('规范单位','乘−u后为3−t−u；其指数关于0对称且代入t=u=1为1。','KnotLab.FoxAlexanderExamples.figure_eight_normalized')],
 ['KnotLab.FoxAlexanderExamples.figure_eight_minor','KnotLab.FoxAlexanderExamples.figure_eight_normalized'],
 formula=r'\Delta_{4_1}(t)=3-t-t^{-1}',lessons=['fox-alexander-matrix','alex-minor'],status='E',kind='instance',domain='固定计算实例',
 gaps=['不是一般单结的余子式定理，也不是TypeScript实现的精化证书。'])

# Previously implicit textbook results used by the surgery/covering lessons.
theorem('meridian-filling-sphere','经线填充恢复三维球面','Meridional filling restores the three-sphere',
 '对S³中任意驯结K，沿经线斜率(1,0)的Dehn填充得到与原S³同胚的流形。',
 ['E(K)=S³∖int N(K)，μ是所取管状邻域的边界经线。','课程按经纬线整数矩阵的标准边界粘合代表定义斜率填充。'],
 [step('选回原管状邻域的粘合','把填充实心环面选作原N(K)，边界用原包含映射识别。它的经线正是μ；于是E(K)与N(K)的粘合按定义恢复原S³。'),
  step('证明补充纬线选择不影响结果','两个同斜率整数粘合矩阵的补充列相差k倍经线。差异在∂(D²×S¹)上为(θ,φ)↦(θ+kφ,φ)，它通过F(z,e^{iφ})=(e^{ikφ}z,e^{iφ})延拓到实心环面，逆映射取−k。共同方向反号也可由(z,u)↦(z̄,ū)延拓。因此改变补充列可吸收在填充实体内部，不改变所得同胚型。'),
  step('避免用群反推流形','结论来自明确的粘合与延拓同胚；随后由群填充公式得到经线正规生成是推论，而不是先只算π₁=1再猜测S³。')],
 lessons=['dehn-filling-group'],status='C',domain='经典拓扑与代数',formula=r'M_{1/0}(K)\cong S^3',
 references=[{'sourceId':'martelli-geometric-topology-2025','locator':'§11.3.3，Proposition11.3.6，p.357（Iteration03已核读）','supports':'经线填充的几何识别'}])
theorem('unknot-zero-surgery','平凡结零手术得到S²×S¹','Zero surgery on the unknot',
 '对标准平凡结U⊂S³，使用首选零链接纬线的0手术流形与S²×S¹同胚。',
 ['U为平凡结；λ为首选纬线，(p,q)=(0,1)。','采用课程标准边界线性粘合约定。'],
 [step('辨认外部实心环面的经线','把S³写为两个标准实心环面的Heegaard分解；取其中一个的核心为U。另一实体是E(U)，其可缩经线在结的外围坐标中恰为λ。'),
  step('取产品粘合代表','0填充把新D²×S¹的经线送到λ，所以可选沿两圆盘边界的反向识别并保持S¹因子的粘合。两个D²沿边界粘成S²；产品的商映射给(D²∪_{S¹}D²)×S¹≅S²×S¹。'),
  step('核对斜率而非某个额外选择','其他补充纬线相差经线扭转；上一经线填充证明给出的F(z,e^{iφ})=(e^{ikφ}z,e^{iφ})延拓吸收这个变化。故同斜率代表给同一流形。H₁=ℤ是之后的核对，未用于从同调猜测同胚型。')],
 lessons=['dehn-homology-examples'],status='C',domain='经典拓扑与代数',formula=r'M_0(U)\cong S^2\times S^1',
 references=[{'sourceId':'calegari-floer-2023','locator':'§1.1.3，Examples1.2–1.3，p.3（Iteration03已核读）','supports':'平凡结手术几何与第一同调的区别'}])
theorem('mayer-vietoris-sequence','奇异同调Mayer–Vietoris长正合列','Mayer–Vietoris sequence in singular homology',
 '若X=U∪V为开覆盖，则整数奇异同调有自然长正合列⋯→Hₙ(U∩V)→Hₙ(U)⊕Hₙ(V)→Hₙ(X)→Hₙ₋₁(U∩V)→⋯；前两映射分别为(i_*,-j_*)及k_*+l_*。',
 ['U,V为X的开子空间；采用整数系数奇异链与同调；n≥0的通常长正合列约定。'],
 [step('已明确但未补全的证明路线','先以足够细分的奇异链得到只落在U或V中的子链复形，并证明细分不改变同调；再从短正合列0→C_*(U∩V)→C_*(U)⊕C_*(V)→C_*^{U,V}(X)→0构造连接同态，其中末项仅含落于某个覆盖片的细链；细链到全部奇异链的包含须先证明诱导同调同构。完整链同伦、符号、良定义与各处正合尚未在本项目逐步完成。')],
 lessons=['knot-exterior','dehn-homology-examples'],status='D',domain='经典拓扑与代数',
 gaps=['需要完整奇异链细分/切除论证、连接同态及长正合性；无匹配Lean证明。范畴论Mayer–Vietoris square不等于此定理。'],
 references=[{'sourceId':'hatcher-algebraic-topology-2002','locator':'§2.2，Mayer–Vietoris，pp.149–152（Iteration03已核读）','supports':'结外部与填充的同调计算所用长正合列'}])
theorem('covering-space-classification','带基点连通覆盖的子群分类','Classification of connected covering spaces',
 '若X道路连通、局部道路连通且半局部单连通，带基点的道路连通覆盖同构类与π₁(X,x₀)的子群一一对应；忘记覆盖基点后对应子群的共轭类。',
 ['全部基点覆盖同构都保持指定纤维基点；三个局部/整体连通假设同时成立。'],
 [step('当前研究提纲','对每个子群用起于基点的路径类构造覆盖，并以局部路径邻域赋拓扑；提升判据给同子群覆盖的互逆映射，改变覆盖基点产生子群共轭。路径空间商的覆盖性、所有提升步骤与自然对应尚未完整写出。')],
 lessons=['alexander-module'],status='D',domain='经典拓扑与代数',
 gaps=['覆盖构造、局部拓扑及提升唯一性的完整本地论证与Lean证明尚未完成。'],
 references=[{'sourceId':'hatcher-algebraic-topology-2002','locator':'§1.3，Theorem1.38，p.67；本轮补读定理及相邻唯一性证明','supports':'经线指数核对应的连通覆盖'}])
theorem('regular-cover-deck-group','正规覆盖的甲板群','Deck group of a regular covering',
 '设连通覆盖对应子群H≤π₁(X,x₀)。其甲板群同构于N(H)/H；覆盖正规当且仅当H正规，此时甲板群为π₁(X,x₀)/H。',
 ['X道路连通且局部道路连通，覆盖空间道路连通；H为覆盖诱导基本群的像。','甲板同胚须在X上的投影保持不变；N(H)为群内正规化子。'],
 [step('当前研究提纲','提升基点环路得到纤维点变化；恰有正规化子元素保持相应覆盖子群，故能诱导甲板同胚。核是闭合提升的环路H；要补齐提升判据、乘法方向及满射的完整证明。')],
 deps=['covering-space-classification'],lessons=['alexander-module'],status='D',domain='经典拓扑与代数',
 gaps=['尚未在本项目完整证明提升与群同态的对应，更没有正式Deck群商同构。'],
 references=[{'sourceId':'hatcher-algebraic-topology-2002','locator':'§1.3，Proposition1.39，p.71；本轮补读陈述及证明','supports':'正规经线无限循环覆盖的甲板群为ℤ'}])

# Finite worked identities are examples even when the arithmetic is Lean checked.
for id,name,formula,ls,names in [
('trefoil-bracket-instance','三叶结八态 Laurent 合并',r'\langle3_1\rangle=-A^5-A^{-3}+A^{-7}',['state-sum'],['KnotLab.LessonExamples.groupedBracket']),
('trefoil-jones-instance','三叶结 writhe 归一化',r'V_{3_1}(t)=t+t^3-t^4',['jones-normalize'],['KnotLab.LessonExamples.trefoilNormalization']),
('trefoil-alexander-instance','三叶结余子式实例',r'\Delta_{3_1}(t)=t^{-1}-1+t',['alex-minor','fox-alexander-matrix'],['KnotLab.LessonExamples.trefoilCofactor','KnotLab.ClassicalCourse.trefoil_seifert_polynomial']),
('hopf-smith-instance','Hopf 标架(2,2)的 Smith 与余核',r'\operatorname{coker}\begin{pmatrix}2&1\\1&2\end{pmatrix}\cong\mathbb Z/3',['framed-link-homology'],['KnotLab.Surgery.hopf_smith_factorization','KnotLab.Surgery.hopfCokernelEquiv']),
]:
 theorem(id,name,'Audited worked example',name+'：只对给定输入断言这条计算结果，不能代替一般算法正确性。',['输入与所列课节的固定案例一致；与当前自定义绘图实例无自动证书绑定。'],[step('按原课节展开','完整手算与解释保留在对应课程；下方源码给出实际已编译的有限输入代数等式。',names)],names,formula=formula,lessons=ls,status='E',kind='instance',domain='固定计算实例',gaps=['仅实例等式；一般算法的执行正确性和输入几何识别另须证明。'])

# All educational records carry explicit mathematical assumptions, including
# unfinished topology statements. A placeholder sentence is not a hypothesis.
assumptions={
'mirror':['非空定向经典平面链环图；反射时翻转所有上下穿，保留对应分支方向。','使用单圈bracket值1、δ=−A²−A⁻²及f_D=(−A³)^(−w)⟨D⟩，A=t^(−1/4)。'],
'seam-component-count':['有限端点与有限无不动点配对；上下层接缝宽度一致，外部匹配作用于全部外露端点。','内部圈定义为不接触外露边界的连通分支，所有已有圈均独立计入。'],
'seam-boundary-partner':['有限两层配对沿等宽接缝粘合；每个外露顶点度数1，每个接缝顶点度数2。','伙伴由含该外露端点的连通分支中的另一个外露端点定义。'],
'seam-planarity':['两层均为圆周有序边界上的无交错无不动点配对；被粘接边界宽度一致，粘合次序按模型定义。'],
'seam-bracket-weight':['相容平面配对与同一外部匹配；外露边界非空。','采用每一额外闭圈乘δ、保留一个基准圈的归一化闭包权。'],
'seam-associativity':['三层有限平面配对，顶/中/底接缝宽度逐对相容；累计每一次脱离边界的内部圈。','允许宽度0；最终配对相等时使用相同外露顶点的自然重标号。'],
'r2-universal-expansion':['完整有向闭辫证书由正式check接受；全部生成元合法，股数为正。','值域为正式定义的非交换Laurent二次商代数，只使用eᵢ²=δeᵢ。'],
'matching-algebra':['固定相容的有限边界宽度；系数环为整数Laurent环；基底是无交错无不动点配对。','基底相乘先真实粘合，所有新增闭圈计数进入δ幂。'],
'annular-state-sum':['股数n≥1、合法有限有符号生成元字；闭合按同列环带约定。','每个状态使用同一A/B权重并计全部闭圈，包括贯通旁路生成的圈。'],
'port-circle-count':['有限接线图与有限端口嵌入；端口弧关系恰为接线连通关系在端口上的限制。','独立圈数恰为无端口连通分支数；比较两侧加入同一平滑配对。'],
'port-annular-count':['合法闭辫的完整环带骨架及其标准交叉端口；采用一个完整A/B选择。','端口弧与骨架限制连通性相符，独立圈数计全无端口分支。'],
'smoothing-state-check':['输入属于现行完整单态证书格式，检查器check返回true；合法闭辫、方向、端口及状态绑定为同一输入。','结论只覆盖此一完整状态的圈数与Laurent贡献，不断言所有状态总和或一般几何嵌入。'],
'braid-permutation-count':['n≥1；有限合法n股有向辫；每条股从顶端到末端，闭合连接同列末端与起点。'],
'pd-relabeling':['合法非空定向平面四端口图；弧标签双射。','每处逆时针端口循环、上下穿、入出方向、边连接及独立圈数同时保留。'],
'state-expansion-order':['有限非空平面链环图，A/B局部平滑确定；系数在可交换的Laurent环中。','单圈取1，附加独立圈乘δ；完整状态保留每个交叉的选择，权重乘积按指数相加。'],
'extra-loop-normalization':['非空平面链环图；完整平滑后的总圈数k≥1。','单圈bracket值1，附加独立无交叉圈乘δ=−A²−A⁻²。'],
'smoothing-circle-change':['经典平面图，固定单个小盘外的完整平滑连接，盘内有四个不同端点。','盘外连接可在平面实现且无交叉；比较盘内A/B两种相邻配对，不用于任意非平面抽象接线。'],
'jones-chirality-test':['K为经典单结；已采用Jones完整不变性与镜像变量反演关系。','比较相同变量和归一化下的精确Laurent多项式；仅不等方向推出不等价。'],
'alexander-fixed-vector':['n≥1；B为项目未约化Burau正负生成元块的有限乘积；t可逆。','列向量的n个条目全为1；矩阵在Λ=ℤ[t,t⁻¹]上。'],
'alexander-unit-normalization':['P为非零整数Laurent多项式，代表经典单结Alexander单位类；单位为±tᵏ。','采用单结互反性和P(1)=±1；算法必须检查对称及取值条件，不能修改系数制造对称。'],
'van-kampen':['X=U∪V；U,V均为X中含共同基点的开集；U,V,U∩V道路连通。','所有基本群与包含诱导同态使用该基点；商掉交集中同一环路的两像差异生成的正规子群。'],
'abelianization-h-one':['X为道路连通拓扑空间并选定基点；H₁是整数系数奇异同调。','从环路到奇异1循环的自然映射，目标同构是群交换化。'],
'wirtinger-presentation':['S³中的定向驯单结及其正则平面图；所有交叉为横截二重点并指定上下穿。','生成元来自最大下穿间弧，使用相容基点路径及经线方向；无交叉时保留一个生成元。'],
'surgery-group':['E(K)为驯结外部，边界环面含固定基点及连接路径；μ,λ为同一外围同态的经纬线像。','(p,q)为非零本原整数对；附加实心环面把该斜率作为其经线杀死。'],
'linking-matrix':['S³中的定向n分支整数标架链环；经线采用相容方向，纬线按首选零链接约定。','A对角为整数标架，非对角为有符号链接数；只断言手术边界整数H₁。'],
'surgery-trace':['从定向B⁴仅沿n分支整数标架链环附加二柄；无一柄或其他未列柄。','自然H₂生成元由二柄核心与B⁴内封口曲面构成，交叉符号与边界方向约定一致。'],
'fox-product-rule':['F为集合S上的自由群；值域是非交换整数群环ℤF。','Dⱼ由正生成元δᵢⱼ和有向字前缀规则定义，并通过自由消去相容下降。'],
'fox-fundamental-identity':['F=F(x₁,…,xₙ)有限生成；值域是非交换整数群环ℤF。','Dⱼ为自由群上的Fox导数；乘法次序是Dⱼ(w)(xⱼ−1)，不得任意交换因子。'],
'alexander-cofactor-theorem':['S³中驯单结的正则平面图；标准经线Wirtinger生成元与关系字、所有经线映到t。','采用真实Wirtinger几何识别、平面冗余关系及无限循环覆盖边界对应；不得用于任意群呈示或多分支链环。'],
}
for id,hyp in assumptions.items(): reviews.setdefault(id,{})['hypotheses']=hyp
manual_dependencies={
 'mirror':['crossing-sign-reversal','state-expansion-order'],
 'jones-chirality-test':['mirror','jones-topological-invariance'],
 'alexander-unit-normalization':['laurent-integer-units','alexander-knot-symmetry'],
 'surgery-group':['van-kampen','primitive-slope','solid-torus-fundamental-group','torus-fundamental-group'],
 'linking-matrix':['mayer-vietoris-sequence','surgery-group','integer-presentation-abelianization'],
 'meridian-longitude':['mayer-vietoris-sequence'],
 'trefoil-group':['presentation-universal-property'],
 'alexander-cofactor-theorem':['alexander-cover-chain-model','alexander-boundary-kernel-basis','fox-relator-consequence','wirtinger-redundant-relation'],
}
for id,deps in manual_dependencies.items(): reviews.setdefault(id,{})['dependencies']=deps


out=P/'data/knowledge/iteration-04/theorem-review.json'
out.write_text(json.dumps({'version':1,'reviews':reviews,'supplemental':supp},ensure_ascii=False,indent=2)+'\n')
print('explicit inherited reviews',len(reviews),'supplemental records',len(supp))
