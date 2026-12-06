# Iteration07 · Lean范围与剩余缺口

## 教学覆盖与技术增量

100条教学命题中，完整匹配Lean48条；B13条；C33条；D6条；固定实例6条另列。与06相比，技术声明416→470，theorem 251→287。**新完整匹配教学Lean为0条**；不能以技术引理增长宣称完整拓扑覆盖增长。

## 真实六端口对象

`SixPort.lean` 使用现有BoundaryMatching6、MatchingAlgebra δ 3和Gluing实际接缝；上方点左到右，下方点右到左。E=[1,0,3,2,5,4]，F=[5,2,1,4,3,0]。12顶点的partner/seam边列表与既有stackSetoid相等；有限分量算法的零圈检查经countOutside_eq转换为内部商分支数。E²、F²的一圈来自原真实回接平方定理，EF、FE及再接E/F的零圈和外配对共同给EFE=E、FEF=F。它们已不再是使用RIII时的外加假设。

系数R为任意交换环，a,b∈R且ab=1，δ=−(a²+b²)。具体MatchingAlgebra由现有真实拼接给出非交换环及中央R代数结构。LocalSkein的代数结论在这些具体E/F上应用；不是把目标RIII等式当作前提。`SixPortLayers.lean` 从原PortDiagram.localState的实际A/B配对出发。四个slot/sign层等于E/F上的相应交叉；localSmoothing_exponent与stateTerm把Laurent系数、内部圈实际连起来。heightRank使用三条输入股的有限高度秩，证明六个严格排列完备，并核对两侧逐对高低比较的符号。四个混合型通过已证明的交叉互逆与正RIII在具体代数的单位群中推导；公共定理没有夹心/RIII目标假设。

| 高度最高→最低 | 左侧signed word（槽1,2,1） | 右侧signed word（槽2,1,2） |
| --- | --- | --- |
| a,b,c | [1,2,1] | [2,1,2] |
| c,b,a | [-1,-2,-1] | [-2,-1,-2] |
| a,c,b | [1,2,-1] | [-2,1,2] |
| b,a,c | [-1,2,1] | [2,1,-2] |
| c,a,b | [1,-2,-1] | [-2,-1,2] |
| b,c,a | [-1,-2,1] | [2,-1,-2] |

循环上下穿型+-+/-+-不在此类型中。portExpansion_eq_stateSum把乘积连到全部实际平滑态；stateTerm_stack已证明权和圈数保乘，wiredBracket_context_r3进一步给出保留全部接缝顶点的闭合分支态和相等，允许任意固定三股signed-word前后文。close_portExpansion_r3给任意固定代数前后文与有限真实六端口外部配对展开的闭合。这里的单圈归一化bracket不等于已经证明全空间Jones不变性。

每条实际类型可在定理页展开核对；详细接口见SIX-PORT-RIII。

| 新实际审计声明 | 类别 |
| --- | --- |
| `KnotLab.SixPort.leftTurnback` | definition |
| `KnotLab.SixPort.rightTurnback` | definition |
| `KnotLab.SixPort.leftTurnback_partner` | theorem |
| `KnotLab.SixPort.rightTurnback_partner` | theorem |
| `KnotLab.SixPort.leftRight` | definition |
| `KnotLab.SixPort.rightLeft` | definition |
| `KnotLab.SixPort.stackEdges` | definition |
| `KnotLab.SixPort.stackEdges_setoid` | theorem |
| `KnotLab.SixPort.internalCircleCount` | definition |
| `KnotLab.SixPort.internalCircleCount_eq` | theorem |
| `KnotLab.SixPort.glue_left_right` | theorem |
| `KnotLab.SixPort.glue_right_left` | theorem |
| `KnotLab.SixPort.glue_left_right_left` | theorem |
| `KnotLab.SixPort.glue_right_left_right` | theorem |
| `KnotLab.SixPort.circles_left_right` | theorem |
| `KnotLab.SixPort.circles_right_left` | theorem |
| `KnotLab.SixPort.circles_left_right_left` | theorem |
| `KnotLab.SixPort.circles_right_left_right` | theorem |
| `KnotLab.SixPort.leftElement` | definition |
| `KnotLab.SixPort.rightElement` | definition |
| `KnotLab.SixPort.left_square` | theorem |
| `KnotLab.SixPort.right_square` | theorem |
| `KnotLab.SixPort.left_sandwich` | theorem |
| `KnotLab.SixPort.right_sandwich` | theorem |
| `KnotLab.SixPort.positive_braid` | theorem |
| `KnotLab.SixPort.mirror_braid` | theorem |
| `KnotLab.SixPort.close_positive` | theorem |
| `KnotLab.SixPort.close_mirror` | theorem |
| `KnotLab.SixPortLayers.leftPositive` | definition |
| `KnotLab.SixPortLayers.leftNegative` | definition |
| `KnotLab.SixPortLayers.rightPositive` | definition |
| `KnotLab.SixPortLayers.rightNegative` | definition |
| `KnotLab.SixPortLayers.portLayer` | definition |
| `KnotLab.SixPortLayers.portLayer_left_positive` | theorem |
| `KnotLab.SixPortLayers.portLayer_left_negative` | theorem |
| `KnotLab.SixPortLayers.portLayer_right_positive` | theorem |
| `KnotLab.SixPortLayers.portLayer_right_negative` | theorem |
| `KnotLab.SixPortLayers.portLayer_eq_stateTerms` | theorem |
| `KnotLab.SixPortLayers.MoveKind` | definition |
| `KnotLab.SixPortLayers.heightRank` | definition |
| `KnotLab.SixPortLayers.heightRank_injective` | theorem |
| `KnotLab.SixPortLayers.heightRank_complete` | theorem |
| `KnotLab.SixPortLayers.leftWord` | definition |
| `KnotLab.SixPortLayers.rightWord` | definition |
| `KnotLab.SixPortLayers.leftWord_height_signs` | theorem |
| `KnotLab.SixPortLayers.rightWord_height_signs` | theorem |
| `KnotLab.SixPortLayers.portExpansion` | definition |
| `KnotLab.SixPortLayers.portExpansion_append` | theorem |
| `KnotLab.SixPortLayers.portExpansion_eq_stateSum` | theorem |
| `KnotLab.SixPortLayers.portExpansion_r3` | theorem |
| `KnotLab.SixPortLayers.portExpansion_context_r3` | theorem |
| `KnotLab.SixPortLayers.stateSum_context_r3` | theorem |
| `KnotLab.SixPortLayers.wiredBracket_context_r3` | theorem |
| `KnotLab.SixPortLayers.close_portExpansion_r3` | theorem |

这些结果不自动给任意空间嵌入到六端口对象的全局表示，也没有新增当前输入RIII的CLI检查器。一般几何RIII、Jones整体拓扑不变性保持B；经典Reidemeister定理保持D。

## B：完整教学结论的剩余边界

| 教学ID | 尚缺部分 |
| --- | --- |
| `crossing-sign-reversal` | Lean 证明精确的二维行列式恒等式；尚未把数值投影、拓扑交叉及 $\operatorname{sgn}$ 的完整对象链形式化。 |
| `curl-normalization` | Lean 完整覆盖局部 Laurent 因子与任意 $w$、$P$ 的代数补偿；尚缺一般图的卷曲/盘外上下文对应。 |
| `burau-inverse-block` | 现有正式定理覆盖任意一行的正负更新互逆；任意维嵌块的完整矩阵陈述尚未独立包装。 |
| `meridian-longitude` | Lean 覆盖明确给定的整数边界映射的核与商；Mayer–Vietoris、结外部与 Seifert 曲面的几何识别尚未覆盖。 |
| `trefoil-group` | 两个实际 PresentedGroup 的互逆同态现已在独立 A 条目 trefoil-presentation-equivalence 中完成；原节点仍含 $\pi_1(E(3_1))$ 的几何识别，须形式化相应 Wirtinger 定理后才能计入完整双重证明。 |
| `fox-product-rule` | 现有 Lean 覆盖共同经线交换化后 R 值的定理；非交换群环 ℤF 值导数的完整构造尚未形式化。 |
| `fox-fundamental-identity` | 现有 Lean 覆盖共同经线交换化后 R 值的定理；非交换群环 ℤF 值导数的完整构造尚未形式化。 |
| `fox-free-cancellation` | 所列 Lean 是共同经线交换化后的版本；完整非交换群环值的微分与商提升尚未实现。 |
| `jones-topological-invariance` | 自然证明明确调用Reidemeister定理；该经典定理在本项目仍未完整证明，依赖链未在项目内部闭合。 Lean只覆盖RI代数补偿、RII相关模块和局部RIII代数恒等式；尚无任意驯链环、所有正则投影与环境同痕的整体形式化定理。 |
| `bracket-r3-invariance` | Lean已构造真实六端口配对，从接缝/圈数推出平方和夹心关系；原PortDiagram的A/B层与该对象相连，全部六种合法高度型、任意三股前后文、完整接缝图态和及有限外部配对闭合已证明。 仍缺任意几何RIII圆盘到此标准六端口对象的完整空间表示，以及与当前Diagram绑定的局部盘合法性和RIII证书可靠性；原完整几何结论保持B。 |
| `primitive-torus-embedding` | Lean只覆盖整数$B$ézout，尚未构造环面商拓扑与紧Hausdorff嵌入链。 |
| `dehn-surgery-homology` | Lean已证明给定整数关系后的循环商；外部同调、Hurewicz与填充群的拓扑链尚未全部形式化。 |
| `wirtinger-abelianization` | Lean覆盖每条共轭关系的交换化；一般单分支的弧循环传播和全呈示商同构尚未整体形式化。 |

## C：自然证明完整，仍待同范围Lean

| 教学ID | 已完成自然对象 |
| --- | --- |
| `mirror` | 逐态交换A/B、保留圈数并反转writhe；自然推导完整，未形式化任意图镜像。 |
| `braid-r3` | 显式三股空间路径保持端点且无碰撞，投影交叉时刻交换；自然证明完整。 |
| `braid-permutation-count` | 闭包分支与端点置换循环实际双射，含固定点和空辫；删去不相关圈权前提。 |
| `pd-relabeling` | 弧标签双射同时保留端口顺序、方向、上穿及独立圈，逐态构造图同构。 |
| `state-expansion-order` | 展开树叶与完整状态双射，权重和圈数由状态固定，给存在与唯一性。 |
| `extra-loop-normalization` | 从单圈值1对非空圈数归纳，保持k-1指数；不非法求逆圈因子。 |
| `smoothing-circle-change` | 盘外平面性只允许两种无交错配对，明确数为m+1/m+2；删除检查器作为证明前提。 |
| `jones-chirality-test` | 不等不变量排除镜像等价；显式保留Jones/未完Reidemeister依赖及逆命题反例。 |
| `alexander-fixed-vector` | 逐块行和与乘积归纳证明全一向量固定，进而奇异；余子式识别另列D应用链接。 |
| `alexander-unit-normalization` | 指数中心与在1处符号唯一性；Alexander互反/取值经典输入明确显示未闭合依赖。 |
| `van-kampen` | 新补开覆盖细分、辅助路径选择无关、同伦网格逐格核分析及泛性质双逆。 |
| `abelianization-h-one` | 新补闭路链映射、基点路径逆映射、二维边界消失与两次合成；不假定待证Hurewicz。 |
| `wirtinger-presentation` | 新补真实上下平凡弧系开覆盖、切盘自由基、下方映射完整核、van Kampen推挤及无交叉边界；yz截面重新核定μ/x符号。 |
| `surgery-group` | 领圈明确满足van Kampen开覆盖/连通假设，新核心可逆消去给正规商，无外围单射要求。 |
| `linking-matrix` | 补强多边界Mayer–Vietoris核计算、链接数对偶坐标与逐个填充的列关系余核。 |
| `smith-cokernel-decomposition` | 在已给定幺模分解前提下构造两次商同构和对角分解；不宣称Smith存在性已证明。 |
| `integer-presentation-abelianization` | 自由交换群泛性质及正规闭包指数像，双向生成元同态给完整商同构。 |
| `torus-fundamental-group` | 补穿孔正方形与小盘开覆盖，交集生成元的交换子像及Z²双向同态。 |
| `solid-torus-fundamental-group` | 显式产品形变收缩和经线填充圆盘；基本群同伦不变性用途清楚。 |
| `wirtinger-redundant-relation` | 新补穿孔盘切开身份，每个交叉关系恰一次；外圈在上方自由群缩零，解出任意指定关系，保留Fox胞腔/指数数据。 |
| `jones-knot-exponent-integrality` | 单次平滑模4差为0，再由有向平滑分支奇偶性确定指数余类。 |
| `meridian-filling-sphere` | 明确恢复原管状邻域，补充纬线差异由实心环面内扭转延拓吸收。 |
| `unknot-zero-surgery` | 两个实心环面产品粘合直接给S²×S¹，并调用经线扭转延拓控制代表选择。 |
| `mayer-vietoris-sequence` | 新补支撑保持细分链同伦、小链同调双向、真实短正合列、连接映射、三处正合及自然性。 |
| `covering-space-classification` | 新补路径等价类、好邻域片层拓扑、覆盖/连通、独立提升构造、基本群像、任意覆盖同构与基点共轭；三个空间假设逐处使用。 |
| `regular-cover-deck-group` | 继承给定覆盖的提升、右陪集Hg及正规化子甲板构造；分类已另补全，但本条不增不必要分类假设。 |
| `seifert-circle-band-euler` | 盘/带Euler计数、带边界亏格公式、生成树基本循环独立生成；不声称最小结亏格。 |
| `ambient-isotopy-complement-homeomorphism` | 限制映射与限制逆均落在补空间且连续；不推断反向补空间识别。 |
| `writhe-regular-isotopy` | RI新增一符号，RII成对反号，RIII按三对股追踪横截行列式不变。 |
| `alexander-cover-chain-model` | 新补P→E基本群同构、两核覆盖及Deck相容Hurewicz；逐字母真实起层给Jᵀ，树基证明绝对H1的核除像并区别相对余核。 |
| `alexander-boundary-kernel-basis` | 消去非零t-1而不求其逆，坐标给差基生成与独立，包含n=1空基。 |
| `fox-relator-consequence` | 正规闭包有限共轭乘积的Fox导数仍无循环推导；Wirtinger几何冗余现为后续已完成应用，非本条前提。 |
| `laurent-integer-units` | 最高最低支撑相加逼迫宽度零，整数系数互逆只能±1；完整双向论证。 |

## D：数学论证仍待完成

| 教学ID | 未完成工作 |
| --- | --- |
| `surgery-trace` | 目前有定位文献与证明提纲；完整的本地自然语言证明和匹配的拓扑 Lean 证明均未完成。 |
| `alexander-cofactor-theorem` | 覆盖分类、Wirtinger、任一平面关系冗余、Fox覆盖胞腔边界及核基已完整自然证明；本条已据此得到各合法删行列的同模方阵呈示。 尚缺零阶Fitting/初等理想对有限呈示不变、方阵行列式生成该理想及与Alexander模之阶/单位类的完整识别；还须给出所需非零性的一般单结论证。 只有补完这些步骤，才能从任意删行列呈示推出行列式相差$\pm t^k$；当前保持D，不能以Λ上的任意Smith断言或固定实例代替。 |
| `reidemeister-theorem` | 尚缺相对端点的一般位置定理、有限奇异事件分类及全部局部变换的环境同痕延拓；上文是证明路线，不计入完整自然证明。 Lean尚未建立驯链环、正则投影与一般环境同痕对应的完整对象和定理。 |
| `burau-alexander-closure` | 尚缺穿孔盘群作用与当前矩阵约定的严格对应、闭包覆盖链复形识别及第一主余子式比例的完整证明。 上文为证明路线；现有矩阵关系和有限算例不能升级为完整自然证明或Lean拓扑证明。 |
| `seifert-alexander-formula` | 尚缺切开Seifert曲面的覆盖构造、两侧推离同调映射及Alexander模呈示的完整本地证明。 Lean的任意矩阵互反恒等式不覆盖Seifert矩阵的几何来源及其Alexander解释。 |
| `alexander-knot-symmetry` | 尚缺Seifert公式，以及真实Seifert配对反对称化等于曲面整数交叉配对、辛基与幺模性的完整本地论证。 已完成的任意矩阵互反步骤只覆盖证明的一部分；本条仍不计入完整自然证明。 |

## 下一轮可复核的接口

1. 将支持的真实交叉层/六端口RIII关系接到当前Diagram的合法局部盘和证书解析，分别证明接受可靠性、输入绑定和所有保留结构。
2. 覆盖分类、Wirtinger真实补空间及覆盖H1链模型已有完整中文；形式化需明确空间、路径、覆盖、群同构和自然同调对象，不能用名称相似的代数定理替代。
3. 非交换群环Fox导数仍只在自然证明层完整；现有Lean覆盖共同指数交换化版本。几何Alexander余子式和Seifert矩阵识别的D边界独立保留。

每项以实际类型、证明项及完整对象链判断。自动检查只核验注册结构、类型字符串、哈希、公理和依赖，不能机器判断中文/Lean语义等价。
