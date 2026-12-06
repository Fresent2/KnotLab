# Iteration07 · 自然证明审查

## 范围、方法与真实统计

本轮保留输入的100条独立教学定理和6个单列实例，所有106个数学陈述逐字不变。完整自然证明从90增至 **94/100**；A/B/C/D/E 为 **48/13/33/6/6**。完整匹配Lean及完整双重证明均为48/100。技术Lean声明为470，其中287 theorem；这些数量不充作教学覆盖率。

Iteration07 AI证明执行代理；新增高风险自然证明由root与独立AI数学代理交叉审阅。继承条目保留06审查并核对当前注册范围；不是外部专家或真人试教。 教师0人、学生0人。本轮对四项新增完整证明及受影响符号/依赖作新的数学审查；其余条目保留前轮数学判断，并核对当前陈述、假设、数据和形式范围。没有把生成器遍历100项冒称重新独立证明100项。

- 全部106个原ID及数学陈述逐字保留；100教学定理/6实例分母不变。
- 四项新增自然证明检查实际构造、正反方向、零交叉/局部条件和未隐含目标为前提；继承判断与本轮新审查范围分开记录。
- 唯一Fox行假设术语勘误明确记录源句/新句；几何正经线μ与当前Diagram程序字母x=μ⁻¹区分。
- A/B/C/D/E按原完整陈述判定；具体六端口进展不把一般几何RIII自动升A。
- 自动检查限结构、哈希、状态条件、实际类型及公理；数学语义范围由代理审阅，human0。
- 所有形式化证据来自固定Lean/Mathlib4.24.0真实编译与实际执行检查器。

作者源为 `data/knowledge/iteration-07/author-proof-reviews.py`；当前审查JSON和100项备注在同目录。每条内容哈希及审查范围写入 `evidence/iteration-07/natural-proof-audit.json`。自动运行能发现结构/哈希/字符串不一致；中文与Lean的语义匹配仍由明确的数学审阅承担。

## 新补全的4项

| ID | 输入→当前 | 完成的关键论证 |
| --- | --- | --- |
| `wirtinger-presentation` | D → C | 新补真实上下平凡弧系开覆盖、切盘自由基、下方映射完整核、van Kampen推挤及无交叉边界；yz截面重新核定μ/x符号。 |
| `wirtinger-redundant-relation` | D → C | 新补穿孔盘切开身份，每个交叉关系恰一次；外圈在上方自由群缩零，解出任意指定关系，保留Fox胞腔/指数数据。 |
| `covering-space-classification` | D → C | 新补路径等价类、好邻域片层拓扑、覆盖/连通、独立提升构造、基本群像、任意覆盖同构与基点共轭；三个空间假设逐处使用。 |
| `alexander-cover-chain-model` | D → C | 新补P→E基本群同构、两核覆盖及Deck相容Hurewicz；逐字母真实起层给Jᵀ，树基证明绝对H1的核除像并区别相对余核。 |

### Wirtinger没有省去的两道关口

上方最大下穿间弧和下方杯弧来自实际正则图的桥圆盘分解，两个补空间均以切盘/一柄证明自由经线基。穿孔切平面对下方的映射满射，核恰由围住每个杯两端的圈正规生成；再用van Kampen推挤泛性质得到全部关系，既证明生成又证明无遗漏。单条局部共轭式成立没有被误当作完整呈示。

冗余证明在上方**自由群**中构造所有关系的共轭乘积身份，而非在施加全部关系后的群里循环验证。穿孔盘切开给每个关系恰出现一次，外圈沿投影外圆柱上推并在高处收缩，故能解出任意指定的一条。用于Fox删行时固定原生成元、指数、定向字和二胞腔对应。

### 覆盖链没有把邻近代数当作拓扑桥

覆盖分类给实际路径类点集、拓扑基、互不相交片层、道路连通性、一般路径/同伦提升、与任意已有覆盖的同构及共轭分类。覆盖链模型以相容核识别基本群，经自然Hurewicz识别H1，明确验证Deck作用使其为左Λ模同构。逐个正负字母的实际起层给Fox项；关系作行而链元作列，故边界为Jᵀ。提升图的整数直线生成树另证明所需低维核除像公式，明确区分绝对与相对H1。

## 几何经线/程序正字母的明确勘误

在当前Diagram固定的 ε=det(over,under)、上方基点和路径先左后右约定下，局部yz截面给几何正经线关系 μ_v=μ_o^(−ε) μ_u μ_o^ε。因此原算法字 v=o^ε u o^(−ε) 的正确解释是 **x=μ⁻¹**。程序x映到t，几何正μ映到t⁻¹；若几何正经线变量记t_geom，则t_geom=t⁻¹。两个指数核相同，甲板生成元相反，矩阵和左右两端的模作用必须整体代换。

此澄清只限定当前Diagram的生成元，不偷换手术预设里按自己外围数据定义的抽象x。原 `wirtinger-abelianization` 数学陈述“正经线送到1”保留，以几何链接数同态解释；程序共同指数为其负号，证明中写明两者。

唯一假设术语修改如下：

- 原句：关系字严格为 $o^{\varepsilon}a o^{-\varepsilon }b^{-1}$；所有正经线映到$t$。
- 新句：关系字严格为 $o^{\varepsilon}a o^{-\varepsilon}b^{-1}$；所有选定生成元的正字母映到$t$。当前Diagram中生成元为几何正经线的逆，几何正经线映到$t^{-1}$。

相关Fox行、三叶群、覆盖链证明和知识节点正文已同步解释；核心关系字、算法、Lean类型及原定理陈述未变。

## 尚未闭合的项目内依赖

| 完整自然证明 | 仍为D的直接或传递输入 |
| --- | --- |
| `jones-chirality-test` | reidemeister-theorem |
| `alexander-unit-normalization` | alexander-knot-symmetry、seifert-alexander-formula |
| `jones-topological-invariance` | reidemeister-theorem |

当前共3项。三叶群的Wirtinger输入已自然补全；一般Reidemeister、Seifert公式和Alexander几何互反性的缺口没有因此抹去。

## 仍为D的6项

| ID | 保留的真实缺口 |
| --- | --- |
| `surgery-trace` | 目前有定位文献与证明提纲；完整的本地自然语言证明和匹配的拓扑 Lean 证明均未完成。 |
| `alexander-cofactor-theorem` | 覆盖分类、Wirtinger、任一平面关系冗余、Fox覆盖胞腔边界及核基已完整自然证明；本条已据此得到各合法删行列的同模方阵呈示。 尚缺零阶Fitting/初等理想对有限呈示不变、方阵行列式生成该理想及与Alexander模之阶/单位类的完整识别；还须给出所需非零性的一般单结论证。 只有补完这些步骤，才能从任意删行列呈示推出行列式相差$\pm t^k$；当前保持D，不能以Λ上的任意Smith断言或固定实例代替。 |
| `reidemeister-theorem` | 尚缺相对端点的一般位置定理、有限奇异事件分类及全部局部变换的环境同痕延拓；上文是证明路线，不计入完整自然证明。 Lean尚未建立驯链环、正则投影与一般环境同痕对应的完整对象和定理。 |
| `burau-alexander-closure` | 尚缺穿孔盘群作用与当前矩阵约定的严格对应、闭包覆盖链复形识别及第一主余子式比例的完整证明。 上文为证明路线；现有矩阵关系和有限算例不能升级为完整自然证明或Lean拓扑证明。 |
| `seifert-alexander-formula` | 尚缺切开Seifert曲面的覆盖构造、两侧推离同调映射及Alexander模呈示的完整本地证明。 Lean的任意矩阵互反恒等式不覆盖Seifert矩阵的几何来源及其Alexander解释。 |
| `alexander-knot-symmetry` | 尚缺Seifert公式，以及真实Seifert配对反对称化等于曲面整数交叉配对、辛基与幺模性的完整本地论证。 已完成的任意矩阵互反步骤只覆盖证明的一部分；本条仍不计入完整自然证明。 |

## 全100条审查记录

| ID | 状态 | 审查结论 |
| --- | --- | --- |
| `mirror` | C | 逐态交换A/B、保留圈数并反转writhe；自然推导完整，未形式化任意图镜像。 |
| `r2-algebra` | A | 分别计算贯通与回接坐标，显式使用ab=1及中央圈系数；完整匹配两股代数类型。 |
| `r2-bracket` | A | 整数Laurent互逆单项式代入两股恒等式；四项展开包含内部圈项。 |
| `certificate-splice` | A | 从布尔拼接接受提取take/drop分解及合法生成元，构造实际插入见证。 |
| `certificate-sound` | A | 插入、消去两个分支均给正式关系；没有从多项式相同推断合法移动。 |
| `r2-two-strand-bracket` | A | 仅两股正式闭包，逆交叉局部相等送入同一闭合线性评价。 |
| `r2-two-strand-jones` | A | 两股bracket保持加上逆对符号和零，得到同一个writhe校正因子。 |
| `r2-two-strand` | A | 以实际接受证书和两股条件合成可靠性、bracket及Jones等式。 |
| `r2-exterior-closure` | A | 任意有限四端外部配对展开的双线性闭合；不冒充所有空间嵌入识别。 |
| `seam-component-count` | A | 新补内部类/触边类的不交分类与压缩展开双射，含空边界情形。 |
| `seam-boundary-partner` | A | 新补有限度1/2图路径必终止、唯一另一端点及反向追踪，推出无不动点对合。 |
| `seam-planarity` | A | 新补相邻接缝两种剪接情形、无交叉细通道与连通关系限制，按宽度归纳。 |
| `seam-bracket-weight` | A | 圈数分解后分别处理自然数减一；非空闭包前提没有被省略。 |
| `seam-associativity` | A | 新补共同三层图、路径压缩不变及内部圈早/晚脱离的互斥穷尽计数。 |
| `braid-layer-loops` | A | 贯通/回接闭包的有限端点追踪；证明范围保持已定义的合法辫层。 |
| `braid-turnback-square` | A | 重复回接精确形成一个内部圈，其他伙伴逐项保留。 |
| `state-product-expansion` | A | 字长归纳与分配律枚举全部状态，重复配对的系数相加而不删状态。 |
| `r2-universal-expansion` | A | 新补非交换商代数逆对计算及固定前后文，最后调用接受证书的精确语义。 |
| `matching-algebra` | A | 有限支撑线性延拓、圈指数加法与原配对结合律共同给代数乘法。 |
| `annular-state-sum` | A | 新补状态项保乘、完整有限枚举和非零股数保证闭包圈数至少1。 |
| `port-local-smoothing` | A | 正负交叉的实际四端口伙伴与指数约定逐项匹配；不只比较图形外观。 |
| `port-circle-count` | A | 新补连通关系限制与无端口类数两个必要前提；正式port类型允许非单射映射。 |
| `port-annular-count` | A | 新补交叉内平滑、层间接缝及闭合边的恢复，再应用一般端口压缩公式。 |
| `smoothing-state-check` | A | 新补解析成功、全部端口对检查、独立圈、状态成员与精确贡献；范围只是一态。 |
| `r2-annular` | A | 合法全股数RII接受证书经代数实现和同一环带闭合保持不变量；未扩大到任意图。 |
| `braid-r3` | C | 显式三股空间路径保持端点且无碰撞，投影交叉时刻交换；自然证明完整。 |
| `braid-permutation-count` | C | 闭包分支与端点置换循环实际双射，含固定点和空辫；删去不相关圈权前提。 |
| `pd-relabeling` | C | 弧标签双射同时保留端口顺序、方向、上穿及独立圈，逐态构造图同构。 |
| `state-expansion-order` | C | 展开树叶与完整状态双射，权重和圈数由状态固定，给存在与唯一性。 |
| `extra-loop-normalization` | C | 从单圈值1对非空圈数归纳，保持k-1指数；不非法求逆圈因子。 |
| `smoothing-circle-change` | C | 盘外平面性只允许两种无交错配对，明确数为m+1/m+2；删除检查器作为证明前提。 |
| `crossing-sign-reversal` | B | 行列式非零假设控制符号，单列反向及交换列完整；Lean仍只覆盖代数部分。 |
| `curl-normalization` | B | 正负局部平滑因子与任意writhe补偿均处理；一般图RI解释仍未完整形式化。 |
| `jones-chirality-test` | C | 不等不变量排除镜像等价；显式保留Jones/未完Reidemeister依赖及逆命题反例。 |
| `burau-inverse-block` | B | 任意行向量正负更新双向复合恢复；一般维矩阵包装未在原Lean类型中。 |
| `alexander-fixed-vector` | C | 逐块行和与乘积归纳证明全一向量固定，进而奇异；余子式识别另列D应用链接。 |
| `alexander-unit-normalization` | C | 指数中心与在1处符号唯一性；Alexander互反/取值经典输入明确显示未闭合依赖。 |
| `van-kampen` | C | 新补开覆盖细分、辅助路径选择无关、同伦网格逐格核分析及泛性质双逆。 |
| `abelianization-h-one` | C | 新补闭路链映射、基点路径逆映射、二维边界消失与两次合成；不假定待证Hurewicz。 |
| `meridian-longitude` | B | Mayer–Vietoris同构限制到经线核给外部H1及首选纬线；Lean仅整数映射部分。 |
| `wirtinger-presentation` | C | 新补真实上下平凡弧系开覆盖、切盘自由基、下方映射完整核、van Kampen推挤及无交叉边界；yz截面重新核定μ/x符号。 |
| `trefoil-group` | B | 原可逆消元及非交换像保留；所需Wirtinger几何输入现已自然补全并澄清μ/x；Lean仍未识别真实三维外部。 |
| `trefoil-abelianization` | A | 总指数的核、满射及逆映射给整数关系商；不把它当一般几何Hurewicz证明。 |
| `primitive-slope` | A | Bézout补基与共同变号匹配整数Lean类型；额外嵌入论证在独立B条目区分。 |
| `surgery-group` | C | 领圈明确满足van Kampen开覆盖/连通假设，新核心可逆消去给正规商，无外围单射要求。 |
| `surgery-homology` | A | 显式已知外部同调/纬线零像下的整数循环商；零与负分子边界都包含。 |
| `linking-matrix` | C | 补强多边界Mayer–Vietoris核计算、链接数对偶坐标与逐个填充的列关系余核。 |
| `surgery-trace` | D | 边界替换与二柄核心交数仍只是路线；横截代表、自交与完整几何识别保持D。 |
| `handle-slide` | A | 一般整数k的合同矩阵与整数逆明确；不从矩阵恒等式推出几何滑动带存在。 |
| `fox-product-rule` | B | 前缀和按拼接分段给非交换乘积及逆元；依赖独立自由消去，Lean只交换化。 |
| `fox-fundamental-identity` | B | 按有序前缀差望远镜求和，负字母处理保留乘法次序；Lean特化边界明确。 |
| `fox-wirtinger-row` | A | 正/负关系前缀计算与真实Lean同范围；纠正“正经线”几何标签，实际类型只假定抽象生成元正字母映到t，Diagram μ映到t⁻¹。 |
| `alexander-cofactor-theorem` | D | 保留D及原完整陈述。新覆盖链/Wirtinger冗余/核基已给各合法删行列的同模方阵呈示；剩余零阶Fitting/初等理想呈示不变、非零性及Alexander模阶/单位类识别尚缺，不能套任意Smith或用固定余子式代替。 |
| `abelianized-fox-generator-rules` | A | 空字、正字母、负字母三种一般类型，未假设标签互异。 |
| `abelianized-fox-product-rule` | A | 字级递归及自由群商归纳，正式对象是Mathlib.FreeGroup而非仅预设字。 |
| `abelianized-fox-free-cancellation` | A | 两种相邻逆对、后缀前缀与任意上下文都处理，完整匹配实际消去定理。 |
| `fox-free-group-descent` | A | 尊重生成消去关系后经Quot.lift，涵盖其对称传递闭包。 |
| `abelianized-fox-inverse-rule` | A | 在g逆乘g上使用已证明乘积式，移项给精确前缀与负号。 |
| `abelianized-fox-fundamental-identity` | A | 有限全部生成元求和、正负字母、字长归纳及商归纳均有明确步骤。 |
| `fox-row-sum-zero` | A | 有限列基向量和为1后线性合并；同名列不影响证明。 |
| `smoothing-state-count` | A | 全部编号交叉的函数集合，归纳/有限函数基数给2^n；同权状态不混同。 |
| `opposite-port-involution` | A | 四个有限端口全量枚举覆盖完整定义域，非从少数未穷尽样本推一般结论。 |
| `crossing-determinant-identity` | A | 任意交换环二维双线性展开；不声称浮点交点判定已形式化。 |
| `ri-normalization-compensation` | A | 任意整数writhe与任意Laurent输入，正负因子互逆；局部几何另列。 |
| `burau-braid-relation` | A | 三阶一般参数矩阵九项同一多项式，保留非交换矩阵乘法次序。 |
| `seifert-determinant-reciprocity` | A | 矩阵转置、数乘行列式和tu=1给任意阶代数式；不等于真实结的互反定理。 |
| `fox-free-cancellation` | B | 两种逆对在完整非交换群环逐项抵消并下降；删除对乘积定理的循环前提。 |
| `reidemeister-theorem` | D | 补四步路线，明确相对一般位置、有限奇异事件及局部环境同痕延拓尚缺；保持D。 |
| `jones-topological-invariance` | B | 新补四类变化及两种RI后沿Reidemeister序列传递；经典Reidemeister仍D可直接跳转。 |
| `bracket-r3-invariance` | B | 继承完整自然RIII；新Lean从真实6端点接缝/圈数得平方与夹心，接原PortDiagram A/B层，覆盖六个合法高度型、三股前后文、完整接缝图态和与有限外部闭合。任意空间盘解释和当前输入证书仍缺，保持B。 |
| `burau-alexander-closure` | D | 补作用/覆盖/比例/闭包独立性的路线，未用有限Fox对照冒充拓扑识别；保持D。 |
| `seifert-alexander-formula` | D | 补切开曲面、无限覆盖及两侧推离矩阵的明确待证步骤；真实几何输入仍D。 |
| `alexander-knot-symmetry` | D | 区分已证偶数阶矩阵互反与缺失Seifert公式/曲面辛交叉配对；仍D。 |
| `smith-cokernel-decomposition` | C | 在已给定幺模分解前提下构造两次商同构和对角分解；不宣称Smith存在性已证明。 |
| `integer-presentation-abelianization` | C | 自由交换群泛性质及正规闭包指数像，双向生成元同态给完整商同构。 |
| `primitive-torus-embedding` | B | Bézout排除提前返回、紧Hausdorff单射成嵌入、非互素反例；Lean只整数部分。 |
| `torus-fundamental-group` | C | 补穿孔正方形与小盘开覆盖，交集生成元的交换子像及Z²双向同态。 |
| `solid-torus-fundamental-group` | C | 显式产品形变收缩和经线填充圆盘；基本群同伦不变性用途清楚。 |
| `wirtinger-redundant-relation` | C | 新补穿孔盘切开身份，每个交叉关系恰一次；外圈在上方自由群缩零，解出任意指定关系，保留Fox胞腔/指数数据。 |
| `jones-knot-exponent-integrality` | C | 单次平滑模4差为0，再由有向平滑分支奇偶性确定指数余类。 |
| `invariant-separation` | A | 保持性作为显式独立假设，反证只用函数值矛盾，证明与Lean范围一致。 |
| `dehn-surgery-homology` | B | 外部H1、正规填充、第一Hurewicz及循环商的完整自然推导；拓扑Lean链仍缺。 |
| `meridian-filling-sphere` | C | 明确恢复原管状邻域，补充纬线差异由实心环面内扭转延拓吸收。 |
| `unknot-zero-surgery` | C | 两个实心环面产品粘合直接给S²×S¹，并调用经线扭转延拓控制代表选择。 |
| `mayer-vietoris-sequence` | C | 新补支撑保持细分链同伦、小链同调双向、真实短正合列、连接映射、三处正合及自然性。 |
| `covering-space-classification` | C | 新补路径等价类、好邻域片层拓扑、覆盖/连通、独立提升构造、基本群像、任意覆盖同构与基点共轭；三个空间假设逐处使用。 |
| `regular-cover-deck-group` | C | 继承给定覆盖的提升、右陪集Hg及正规化子甲板构造；分类已另补全，但本条不增不必要分类假设。 |
| `seifert-circle-band-euler` | C | 盘/带Euler计数、带边界亏格公式、生成树基本循环独立生成；不声称最小结亏格。 |
| `fox-certificate-soundness` | A | 覆盖地址唯一性、Laurent列表语义、自由群Fox及Laplace行列式，接受推出完整代数结论。 |
| `trefoil-presentation-equivalence` | A | 两个实际PresentedGroup逐关系下降、双向同态与生成元上的复合恒等；几何识别另列。 |
| `free-word-normal-form` | A | 约化栈读逆对恢复的两种情况控制所有消去顺序，终止性和唯一性都证明。 |
| `free-group-universal-property` | A | 逐字评价尊重逆对消去，下降成同态，生成元像强制唯一性。 |
| `presentation-universal-property` | A | 自由延拓、正规闭包进核、商映射良定义及唯一性；补实际自由群定理依赖。 |
| `ambient-isotopy-complement-homeomorphism` | C | 限制映射与限制逆均落在补空间且连续；不推断反向补空间识别。 |
| `writhe-regular-isotopy` | C | RI新增一符号，RII成对反号，RIII按三对股追踪横截行列式不变。 |
| `alexander-cover-chain-model` | C | 新补P→E基本群同构、两核覆盖及Deck相容Hurewicz；逐字母真实起层给Jᵀ，树基证明绝对H1的核除像并区别相对余核。 |
| `alexander-boundary-kernel-basis` | C | 消去非零t-1而不求其逆，坐标给差基生成与独立，包含n=1空基。 |
| `fox-relator-consequence` | C | 正规闭包有限共轭乘积的Fox导数仍无循环推导；Wirtinger几何冗余现为后续已完成应用，非本条前提。 |
| `laurent-integer-units` | C | 最高最低支撑相加逼迫宽度零，整数系数互逆只能±1；完整双向论证。 |
| `wirtinger-abelianization` | B | 原正经线→1陈述保留；循环传播与整数反向映射证明同构，并明确程序共同指数为几何链接数的负号；一般弧循环Lean仍部分。 |

## 本轮实际核读的一手来源

- [Hatcher, Chapter1](https://pi.math.cornell.edu/~hatcher/AT/ATch1.pdf)，印刷pp.64–68：路径片层、Proposition1.36与Theorem1.38；另沿用前轮已读路径提升/甲板群段落。
- [Hatcher, Chapter2](https://pi.math.cornell.edu/~hatcher/AT/ATch2.pdf)，印刷pp.137–141：胞腔同调与Cellular Boundary Formula；本项目另给本覆盖图的低维树基推导。
- [Roberts, Knots Knotes 2015](https://mathweb.ucsd.edu/~justin/Papers/knotes.pdf)，Theorem8.4.4印刷pp.125–126；重新核对作者的mirror提示，不照搬其图的符号。
- [Jae Choon Cha, POSTECH Math422 Chapter10, 2026](https://gt.postech.ac.kr/~jccha/math422-chapter-10-2026-spring/)，Theorem10.1与Addendum的Wirtinger及一般冗余证明。直接open失败，官方页面索引实际返回所列完整段落；未声称直接下载成功或通读课程。2018相关旧版不重复计为第二作品。

新来源只加Cha这一份作品；Hatcher和Roberts为补读范围扩展。所有证明中文、图与代码为项目原创组织，不附第三方全文或原图。来源核读不替代逐步逻辑审查；真人教学效果尚未验证。
