# Iteration06 Lean 证明范围与缺口

## 实际覆盖

独立教学定理100条中，**48条具有完整匹配的Lean陈述**；13条只形式化了明确中间结论；29条自然证明完整但尚未形式化；另10条自然证明本身仍未完成。6条固定实例不进入教学分母。

本轮正式审计从410声明/246 theorem增至416/251，新增1定义、5 theorem。完整匹配教学定理的Lean增量为 **0**。A由39增至48是九条既有形式证明补齐自然语言论证；不得把这个变化描述成新形式化了九条拓扑定理。

## 本轮 LocalSkein 的准确对象

代码位于 `formalization/KnotLab/LocalSkein.lean`。R为交换环，S为任意非交换环且带 `Algebra R S`；中央标量a、b互逆，回接e、f满足平方关系及两个相邻夹心关系。当前定义并证明：

| 实际审计声明 | 类别 | 数学作用 |
| --- | --- | --- |
| `KnotLab.LocalSkein.crossing` | definition | 交叉的贯通/回接二项线性组合 |
| `KnotLab.LocalSkein.inverse_crossing` | theorem | 平方关系下的反向交叉互逆 |
| `KnotLab.LocalSkein.triple_expansion` | theorem | 保留ef与fe顺序的三层完整展开 |
| `KnotLab.LocalSkein.braid_relation` | theorem | 中央互逆权下的正RIII代数恒等式 |
| `KnotLab.LocalSkein.mirror_braid_relation` | theorem | 交换两个权的镜像RIII恒等式 |
| `KnotLab.LocalSkein.closure_braid_relation` | theorem | 同一左右上下文与给定线性闭合保持该等式 |

这些证明**没有**构造任意空间纽结、一般平面六端口图的解释、全部混合型形式化或一个可执行RIII证书检查器。自然语言的 `bracket-r3-invariance` 因而为B；`jones-topological-invariance` 也为B。它们不会通过邻近代码自动成为A。

## 13条B：形式证明还差哪一段

| 教学ID | 当前完整结论尚缺 |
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
| `bracket-r3-invariance` | Lean已证明中央系数的非交换代数三层展开、正/镜像RIII恒等式及固定线性闭合保持等式；尚未形式化任意六端口平面图到该代数的几何解释、所有混合局部型及任意盘外闭合接口。 |
| `primitive-torus-embedding` | Lean只覆盖整数$B$ézout，尚未构造环面商拓扑与紧Hausdorff嵌入链。 |
| `dehn-surgery-homology` | Lean已证明给定整数关系后的循环商；外部同调、Hurewicz与填充群的拓扑链尚未全部形式化。 |
| `wirtinger-abelianization` | Lean覆盖每条共轭关系的交换化；一般单分支的弧循环传播和全呈示商同构尚未整体形式化。 |

## 29条C：自然证明已可供下一轮形式化

| 教学ID | 已完成的自然证明对象 |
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
| `surgery-group` | 领圈明确满足van Kampen开覆盖/连通假设，新核心可逆消去给正规商，无外围单射要求。 |
| `linking-matrix` | 补强多边界Mayer–Vietoris核计算、链接数对偶坐标与逐个填充的列关系余核。 |
| `smith-cokernel-decomposition` | 在已给定幺模分解前提下构造两次商同构和对角分解；不宣称Smith存在性已证明。 |
| `integer-presentation-abelianization` | 自由交换群泛性质及正规闭包指数像，双向生成元同态给完整商同构。 |
| `torus-fundamental-group` | 补穿孔正方形与小盘开覆盖，交集生成元的交换子像及Z²双向同态。 |
| `solid-torus-fundamental-group` | 显式产品形变收缩和经线填充圆盘；基本群同伦不变性用途清楚。 |
| `jones-knot-exponent-integrality` | 单次平滑模4差为0，再由有向平滑分支奇偶性确定指数余类。 |
| `meridian-filling-sphere` | 明确恢复原管状邻域，补充纬线差异由实心环面内扭转延拓吸收。 |
| `unknot-zero-surgery` | 两个实心环面产品粘合直接给S²×S¹，并调用经线扭转延拓控制代表选择。 |
| `mayer-vietoris-sequence` | 新补支撑保持细分链同伦、小链同调双向、真实短正合列、连接映射、三处正合及自然性。 |
| `regular-cover-deck-group` | 新补提升、右陪集Hg纤维、正规化子条件、连续延拓与群律；给定覆盖不需分类存在性。 |
| `seifert-circle-band-euler` | 盘/带Euler计数、带边界亏格公式、生成树基本循环独立生成；不声称最小结亏格。 |
| `ambient-isotopy-complement-homeomorphism` | 限制映射与限制逆均落在补空间且连续；不推断反向补空间识别。 |
| `writhe-regular-isotopy` | RI新增一符号，RII成对反号，RIII按三对股追踪横截行列式不变。 |
| `alexander-boundary-kernel-basis` | 消去非零t-1而不求其逆，坐标给差基生成与独立，包含n=1空基。 |
| `fox-relator-consequence` | 重写为一般正规闭包假设下的共轭/逆关系线性组合；Wirtinger几何仅后续应用条件。 |
| `laurent-integer-units` | 最高最低支撑相加逼迫宽度零，整数系数互逆只能±1；完整双向论证。 |

对这些条目，缺口是项目尚未给出与全部对象、假设和结论一致的正式证明。不能仅凭Mathlib中存在名称相近的定理就标记完成，也不能笼统断言Mathlib缺少某个整类理论。实现前必须在固定4.24.0版本检查可用API并构造明确桥接。

## 10条D：先完成数学论证与对象设计

| 教学ID | 必须补齐的数学工作 |
| --- | --- |
| `wirtinger-presentation` | 目前有定位文献与证明提纲；完整的本地自然语言证明和匹配的拓扑 Lean 证明均未完成。 |
| `surgery-trace` | 目前有定位文献与证明提纲；完整的本地自然语言证明和匹配的拓扑 Lean 证明均未完成。 |
| `alexander-cofactor-theorem` | 需要逐步补全本条的自然语言证明并明确形式化对象、前提和完整结论；当前不得计入双重证明。 |
| `reidemeister-theorem` | 尚缺相对端点的一般位置定理、有限奇异事件分类及全部局部变换的环境同痕延拓；上文是证明路线，不计入完整自然证明。 Lean尚未建立驯链环、正则投影与一般环境同痕对应的完整对象和定理。 |
| `burau-alexander-closure` | 尚缺穿孔盘群作用与当前矩阵约定的严格对应、闭包覆盖链复形识别及第一主余子式比例的完整证明。 上文为证明路线；现有矩阵关系和有限算例不能升级为完整自然证明或Lean拓扑证明。 |
| `seifert-alexander-formula` | 尚缺切开Seifert曲面的覆盖构造、两侧推离同调映射及Alexander模呈示的完整本地证明。 Lean的任意矩阵互反恒等式不覆盖Seifert矩阵的几何来源及其Alexander解释。 |
| `alexander-knot-symmetry` | 尚缺Seifert公式，以及真实Seifert配对反对称化等于曲面整数交叉配对、辛基与幺模性的完整本地论证。 已完成的任意矩阵互反步骤只覆盖证明的一部分；本条仍不计入完整自然证明。 |
| `wirtinger-redundant-relation` | 尚缺标准平面图中关系身份的具体构造和逐项方向核验，尤其是能解出任意被删关系的共轭乘积。 自然语言内容为证明路线；不得把Fox行和为零或某个实例的行依赖当作一般冗余关系证明。 |
| `covering-space-classification` | 尚缺路径类空间的拓扑基、均匀覆盖性、与任意给定覆盖的双向同构及共轭分类的完整本地论证。 已有给定覆盖的甲板群证明不自动构造任意子群对应的覆盖；两条定理的假设和结论分开记录。 |
| `alexander-cover-chain-model` | 尚须完整说明覆盖分类、Fox胞腔边界以及Hurewicz的相容作用；当前是明确依赖拓扑定理的论证。 |

## 后续可验证的推进顺序

1. 把六端口平面配对的e、f、拼接与内部圈解释接入现有MatchingAlgebra，逐一证明平方/夹心关系，再将LocalSkein的RIII代数式应用到真实组合对象；合法性和输入绑定应另有检查器可靠性定理。
2. 对已有自然证明中的纯代数C条目，先选择稳定的现有对象，例如整数呈示的交换化与给定Smith分解的余核；必须证明同构和完整量词，不能只增加一个固定矩阵实例。
3. 对van Kampen、奇异H1与Mayer–Vietoris，在固定Mathlib中明确基本群、奇异链、包含映射和自然同构之间的对象链。证明类型与教学陈述逐项一致后才可改变C状态。
4. 非交换群环Fox理论应独立于现有共同经线交换化实现。先完成群环值前缀导数的消去、商提升和乘积，再接覆盖胞腔边界；保持几何Alexander识别与执行代数证书的范围区别。

每一步以可编译类型、实际审计和具体完整自然证明作为交付单位，不以技术声明数量作为进度替代。
