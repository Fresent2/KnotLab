# Iteration 06 · 教学定理覆盖与审查

本报告由当前注册表生成，并经发行审读补充形式前提与自动校验范围。可编辑审查源为 `data/knowledge/iteration-06/theorem-review.json`；原创证明写作源为同目录 `author-proof-reviews.py`。知识正文、课程证明与正式类型通过统一注册表连接。历史 Iteration05 审查及其证据逐字保留，不以本轮运行覆盖历史结果。

## 输入与本轮实际统计

| 口径 | 输入 Iteration05 | 当前 Iteration06 | 差值 |
| --- | ---: | ---: | ---: |
| 独立教学定理 | 100 | 100 | 0 |
| 完整自然语言证明 | 75 | 90 | 15 |
| 完整匹配 Lean | 48 | 48 | 0 |
| A 完整双重证明 | 39 | 48 | 9 |
| B 部分形式化 | 11 | 13 | 2 |
| C 自然证明完整、待形式化 | 25 | 29 | 4 |
| D 证明尚未完成 | 25 | 10 | -15 |
| E 固定实例（另列） | 6 | 6 | 0 |
| 双重证明覆盖率 | 39/100 = 39% | 48/100 = 48% | 保留实际分母 |
| Lean 技术声明 / theorem | 410 / 246 | 416 / 251 | +6 / +5 |

输入快照位于 `evidence/iteration-06/curriculum/baseline-theorems.json`。所有旧ID、旧数学陈述和原未完成条目保留；技术辅助引理、固定实例不加入教学定理分母。

## 本轮补全的自然证明

- `seam-component-count`：配对拼接的闭包分支分解。原已有同范围完整Lean；本轮补全自然论证，成为A。
- `seam-boundary-partner`：拼接后外露端点的唯一配对。原已有同范围完整Lean；本轮补全自然论证，成为A。
- `seam-planarity`：垂直拼接保持平面配对。原已有同范围完整Lean；本轮补全自然论证，成为A。
- `seam-associativity`：带圆环计数的拼接结合律。原已有同范围完整Lean；本轮补全自然论证，成为A。
- `r2-universal-expansion`：任意股数 RII 的代数展开保持性。原已有同范围完整Lean；本轮补全自然论证，成为A。
- `annular-state-sum`：闭辫线性求值等于平滑态和。原已有同范围完整Lean；本轮补全自然论证，成为A。
- `port-circle-count`：端口压缩保持平滑圈数。原已有同范围完整Lean；本轮补全自然论证，成为A。
- `port-annular-count`：闭辫端口环与完整接线。原已有同范围完整Lean；本轮补全自然论证，成为A。
- `smoothing-state-check`：当前平滑态的 Lean 核验。原已有同范围完整Lean；本轮补全自然论证，成为A。
- `van-kampen`：van Kampen 粘合定理。完整自然推导，尚无匹配Lean，状态C。
- `abelianization-h-one`：第一同调与基本群的交换化。完整自然推导，尚无匹配Lean，状态C。
- `jones-topological-invariance`：Jones 的完整拓扑不变性。完整自然推导与明确的局部Lean子结论，状态B。
- `bracket-r3-invariance`：一般图的 bracket RIII 不变性。完整自然推导与明确的局部Lean子结论，状态B。
- `mayer-vietoris-sequence`：奇异同调Mayer–Vietoris长正合列。完整自然推导，尚无匹配Lean，状态C。
- `regular-cover-deck-group`：正规覆盖的甲板群。完整自然推导，尚无匹配Lean，状态C。

新登记 0 项，独立教学命题变化 0；自然证明净增 15，双重证明净增 9。其中 9 项双重完成来自既有Lean的中文补全；没有把这部分宣称为新增Lean定理。具有本轮新形式化且完整匹配的教学定理新增 0 项。

## 新Lean的精确边界

设R为交换环，S为不要求交换的环，并给定`Algebra R S`，使R的系数作用为中央标量。令a,b∈R，e,f∈S，δ:=−(a²+b²)，C(a,b,e):=a•1+b•e。`LocalSkein.lean`的定义和五条定理具有不同的明确前提：

- `inverse_crossing`在ab=1与e²=δ•e下证明C(a,b,e)C(b,a,e)=1。
- `triple_expansion`仅使用e²=δ•e、efe=e给出三层展开，不要求ab=1；其系数为a³•1+(2a²b+ab²δ+b³)•e+a²b•f+ab²•(ef+fe)。
- `braid_relation`在ab=1、e²=δ•e、f²=δ•f、efe=e、fef=f下证明C(a,b,e)C(a,b,f)C(a,b,e)=C(a,b,f)C(a,b,e)C(a,b,f)。
- `mirror_braid_relation`在同一组前提下交换a、b，得到全镜像恒等式。
- `closure_braid_relation`另给定任意left,right∈S及R-线性映射`closure : S →ₗ[R] R`，把上述等式送入固定左右乘法上下文和该线性映射。

平方与夹心关系均不是待证RIII等式本身；模块不构造任意几何外部闭包，也不证明任意六端口图到该代数的对应。

该模块没有构造任意三维嵌入、任意六端口几何圆盘或从几何到该代数的完整Lean表示。故一般图RIII仍为B，Jones整体拓扑不变性也只为B。已有RI、RII、Fox证书与群呈示模块继续保留。固定4.24.0工具链的源码、类型、imports、依赖和公理来自实际编译导出。

## 局部证明完整与依赖链闭合分开

自然证明“完整”表示本条在明确列出的定义及经典定理下推导完整，不自动表示全套拓扑基础都在本项目从零证明。注册表为每条记录计算 `unprovedDependencies`，界面在正文前显示可直接跳转的未完成依赖。当前 4 条完整自然证明仍使用至少一项注册状态D的依赖：

- `jones-chirality-test` → `reidemeister-theorem`。
- `alexander-unit-normalization` → `alexander-knot-symmetry`、`seifert-alexander-formula`、`covering-space-classification`。
- `trefoil-group` → `wirtinger-presentation`。
- `jones-topological-invariance` → `reidemeister-theorem`。

例如Jones完整不变性的最后一步明确调用Reidemeister定理；后者仍保留D，不把有限次投影实验或局部代数恒等式算作整个拓扑定理的证明。正合列、第一Hurewicz与van Kampen的新证明分别给出链/路径构造和必要的选择无关性，不能只凭定理名称提升状态。

## 全库审查与剩余缺口

对全部 100 条独立教学定理核对唯一ID、原陈述保留、适用域、自然步骤、直接数学依赖、Lean覆盖及原始类型。所有声明保持从属关系：人工课程先修、人工数学依赖、从elaborated证明项导出的Lean常量依赖分别记录。自动校验不声称穷尽任意中文中的所有隐含数学命题。

仍为D的条目：

- `wirtinger-presentation`：从弧与交叉构造 Wirtinger 表示。目前有定位文献与证明提纲；完整的本地自然语言证明和匹配的拓扑 Lean 证明均未完成。
- `surgery-trace`：二柄附加与交叉形式。目前有定位文献与证明提纲；完整的本地自然语言证明和匹配的拓扑 Lean 证明均未完成。
- `alexander-cofactor-theorem`：单结Wirtinger余子式定理。需要逐步补全本条的自然语言证明并明确形式化对象、前提和完整结论；当前不得计入双重证明。
- `reidemeister-theorem`：Reidemeister 定理。尚缺相对端点的一般位置定理、有限奇异事件分类及全部局部变换的环境同痕延拓；上文是证明路线，不计入完整自然证明。 Lean尚未建立驯链环、正则投影与一般环境同痕对应的完整对象和定理。
- `burau-alexander-closure`：Burau 余子式与 Alexander 单位类。尚缺穿孔盘群作用与当前矩阵约定的严格对应、闭包覆盖链复形识别及第一主余子式比例的完整证明。 上文为证明路线；现有矩阵关系和有限算例不能升级为完整自然证明或Lean拓扑证明。
- `seifert-alexander-formula`：Seifert 矩阵的 Alexander 公式。尚缺切开Seifert曲面的覆盖构造、两侧推离同调映射及Alexander模呈示的完整本地证明。 Lean的任意矩阵互反恒等式不覆盖Seifert矩阵的几何来源及其Alexander解释。
- `alexander-knot-symmetry`：单结 Alexander 的互反性与在1处取值。尚缺Seifert公式，以及真实Seifert配对反对称化等于曲面整数交叉配对、辛基与幺模性的完整本地论证。 已完成的任意矩阵互反步骤只覆盖证明的一部分；本条仍不计入完整自然证明。
- `wirtinger-redundant-relation`：连通结图的 Wirtinger 冗余关系。尚缺标准平面图中关系身份的具体构造和逐项方向核验，尤其是能解出任意被删关系的共轭乘积。 自然语言内容为证明路线；不得把Fox行和为零或某个实例的行依赖当作一般冗余关系证明。
- `covering-space-classification`：带基点连通覆盖的子群分类。尚缺路径类空间的拓扑基、均匀覆盖性、与任意给定覆盖的双向同构及共轭分类的完整本地论证。 已有给定覆盖的甲板群证明不自动构造任意子群对应的覆盖；两条定理的假设和结论分开记录。
- `alexander-cover-chain-model`：呈示复形覆盖与结外部的 Alexander 模。尚须完整说明覆盖分类、Fox胞腔边界以及Hurewicz的相容作用；当前是明确依赖拓扑定理的论证。

数学审查由代理完成；真人教师、学生参与人数均为0，不能据此宣称已通过真人教学试用。

## 复现和证据

`npm run formal:verify` 运行实际Lake构建、公理白名单与原RII/单态/Fox执行检查器；随后运行 `npm run data:export` 和 `npm run data:validate`。自动校验检查结构与可追溯一致性：源码和输入哈希、唯一与悬空ID、显式数学依赖无环、注册类型及公理与elaborated审计一致、源码位置可定位，以及A/B/C/D/E标签与登记字段相容。例如A必须已有自然完整标记、complete覆盖标记、实际Lean声明和自然证明步骤。它不判断中文证明是否成立，也不自动证明中文数学陈述与Lean类型的语义等价；语义对应仍依赖逐条数学审读，Lean核验的是实际写出的形式陈述。正式源码SHA-256：`e658d3ce00e7cff1b1343ef4b2f293c66413b67019279b5525e9bc46965ba0d6`。最终发布运行日志：`evidence/iteration-06/lean/formal-verify-release.log`；实际日志与独立解压范围见LEAN-VALIDATION及最终VALIDATION。

## 全量记录

| 唯一 ID | 名称 | 当前状态 | 自然证明 | Lean范围 | 输入05状态 | 未完成注册依赖 |
| --- | --- | --- | --- | --- | --- | --- |
| `mirror` | 镜像变量反演 | C | 完整 | none | C | 无 |
| `r2-algebra` | 可逆权重的局部抵消 | A | 完整 | complete | A | 无 |
| `r2-bracket` | RII 的局部 Laurent 恒等式 | A | 完整 | complete | A | 无 |
| `certificate-splice` | 拼接检查的可靠性 | A | 完整 | complete | A | 无 |
| `certificate-sound` | RII 证书可靠性 | A | 完整 | complete | A | 无 |
| `r2-two-strand-bracket` | 两股闭包的 bracket 保持性 | A | 完整 | complete | A | 无 |
| `r2-two-strand-jones` | 两股闭包的 Jones 保持性 | A | 完整 | complete | A | 无 |
| `r2-two-strand` | 两股闭辫的 RII 多项式不变性 | A | 完整 | complete | A | 无 |
| `r2-exterior-closure` | RII 在四端外部展开下的保持性 | A | 完整 | complete | A | 无 |
| `seam-component-count` | 配对拼接的闭包分支分解 | A | 完整 | complete | D | 无 |
| `seam-boundary-partner` | 拼接后外露端点的唯一配对 | A | 完整 | complete | D | 无 |
| `seam-planarity` | 垂直拼接保持平面配对 | A | 完整 | complete | D | 无 |
| `seam-bracket-weight` | 拼接压缩的圆环权重 | A | 完整 | complete | A | 无 |
| `seam-associativity` | 带圆环计数的拼接结合律 | A | 完整 | complete | D | 无 |
| `braid-layer-loops` | 任意股数的回接闭包圈数 | A | 完整 | complete | A | 无 |
| `braid-turnback-square` | 回接复合产生一个圆环 | A | 完整 | complete | A | 无 |
| `state-product-expansion` | 逐层展开与状态枚举 | A | 完整 | complete | A | 无 |
| `r2-universal-expansion` | 任意股数 RII 的代数展开保持性 | A | 完整 | complete | D | 无 |
| `matching-algebra` | 平面配对的 Laurent 乘法 | A | 完整 | complete | A | 无 |
| `annular-state-sum` | 闭辫线性求值等于平滑态和 | A | 完整 | complete | D | 无 |
| `port-local-smoothing` | 闭辫四端口与平滑层 | A | 完整 | complete | A | 无 |
| `port-circle-count` | 端口压缩保持平滑圈数 | A | 完整 | complete | D | 无 |
| `port-annular-count` | 闭辫端口环与完整接线 | A | 完整 | complete | D | 无 |
| `smoothing-state-check` | 当前平滑态的 Lean 核验 | A | 完整 | complete | D | 无 |
| `r2-annular` | 闭辫的 RII 多项式不变性 | A | 完整 | complete | A | 无 |
| `braid-r3` | 辫关系与 RIII | C | 完整 | none | C | 无 |
| `braid-permutation-count` | 闭辫置换怎样数分支 | C | 完整 | none | C | 无 |
| `pd-relabeling` | 弧号重标不会改动结图 | C | 完整 | none | C | 无 |
| `state-expansion-order` | 态和为什么与展开顺序无关 | C | 完整 | none | C | 无 |
| `extra-loop-normalization` | 额外圆环与非空归一化 | C | 完整 | none | C | 无 |
| `smoothing-circle-change` | 切换一处平滑，圈数恰差一 | C | 完整 | none | C | 无 |
| `crossing-sign-reversal` | 交叉符号：镜像与反向 | B | 完整 | partial | B | 无 |
| `curl-normalization` | 正负卷曲与 Jones 校正 | B | 完整 | partial | B | 无 |
| `jones-chirality-test` | Jones 判手性的充分条件 | C | 完整 | none | C | reidemeister-theorem |
| `burau-inverse-block` | Burau 正负块互逆 | B | 完整 | partial | B | 无 |
| `alexander-fixed-vector` | 为什么先删行列：Burau 的固定向量 | C | 完整 | none | C | 无 |
| `alexander-unit-normalization` | Alexander 单位类与单结标准代表 | C | 完整 | none | C | alexander-knot-symmetry、seifert-alexander-formula、covering-space-classification |
| `van-kampen` | van Kampen 粘合定理 | C | 完整 | none | D | 无 |
| `abelianization-h-one` | 第一同调与基本群的交换化 | C | 完整 | none | D | 无 |
| `meridian-longitude` | 经线、首选纬线与外部同调 | B | 完整 | partial | B | 无 |
| `wirtinger-presentation` | 从弧与交叉构造 Wirtinger 表示 | D | 未完成 | none | D | 无 |
| `trefoil-group` | 三叶群表示的可逆消元 | B | 完整 | partial | B | wirtinger-presentation |
| `trefoil-abelianization` | 三叶交换化的无限循环商 | A | 完整 | complete | A | 无 |
| `primitive-slope` | 本原斜率与 Bézout 补基 | A | 完整 | complete | A | 无 |
| `surgery-group` | 填充群的正规商公式 | C | 完整 | none | C | 无 |
| `surgery-homology` | 单结手术同调的循环商 | A | 完整 | complete | A | 无 |
| `linking-matrix` | 整数标架链接矩阵与边界同调 | C | 完整 | none | C | 无 |
| `surgery-trace` | 二柄附加与交叉形式 | D | 未完成 | none | D | 无 |
| `handle-slide` | 受限柄滑动的矩阵合同 | A | 完整 | complete | A | 无 |
| `fox-product-rule` | Fox乘积与逆元公式 | B | 完整 | partial | B | 无 |
| `fox-fundamental-identity` | Fox基本公式 | B | 完整 | partial | B | 无 |
| `fox-wirtinger-row` | Wirtinger关系的Fox矩阵行 | A | 完整 | complete | A | 无 |
| `alexander-cofactor-theorem` | 单结Wirtinger余子式定理 | D | 未完成 | none | D | alexander-cover-chain-model、wirtinger-presentation、covering-space-classification、wirtinger-redundant-relation |
| `abelianized-fox-generator-rules` | 交换化 Fox 导数的生成元公式 | A | 完整 | complete | A | 无 |
| `abelianized-fox-product-rule` | 交换化 Fox 乘积规则（自由群级） | A | 完整 | complete | A | 无 |
| `abelianized-fox-free-cancellation` | 交换化 Fox 导数在自由消去下不变 | A | 完整 | complete | A | 无 |
| `fox-free-group-descent` | 交换化 Fox 导数下降到自由群 | A | 完整 | complete | A | 无 |
| `abelianized-fox-inverse-rule` | 交换化 Fox 逆元规则 | A | 完整 | complete | A | 无 |
| `abelianized-fox-fundamental-identity` | 交换化 Fox 基本公式（自由群级） | A | 完整 | complete | A | 无 |
| `fox-row-sum-zero` | Wirtinger–Fox 矩阵行和为零 | A | 完整 | complete | A | 无 |
| `smoothing-state-count` | n 个交叉恰有 2ⁿ 个完整状态 | A | 完整 | complete | A | 无 |
| `opposite-port-involution` | 四端口对径映射是无不动点的对合 | A | 完整 | complete | A | 无 |
| `crossing-determinant-identity` | 二维切向行列式的交换与反向恒等式 | A | 完整 | complete | A | 无 |
| `ri-normalization-compensation` | Jones 归一化的任意 writhe 代数补偿 | A | 完整 | complete | A | 无 |
| `burau-braid-relation` | 三股 Burau 局部辫关系 | A | 完整 | complete | A | 无 |
| `seifert-determinant-reciprocity` | Seifert 型行列式的代数互反 | A | 完整 | complete | A | 无 |
| `fox-free-cancellation` | 群环 Fox 导数在自由消去下不变 | B | 完整 | partial | B | 无 |
| `reidemeister-theorem` | Reidemeister 定理 | D | 未完成 | none | D | 无 |
| `jones-topological-invariance` | Jones 的完整拓扑不变性 | B | 完整 | partial | D | reidemeister-theorem |
| `bracket-r3-invariance` | 一般图的 bracket RIII 不变性 | B | 完整 | partial | D | 无 |
| `burau-alexander-closure` | Burau 余子式与 Alexander 单位类 | D | 未完成 | none | D | alexander-cover-chain-model、wirtinger-presentation、covering-space-classification |
| `seifert-alexander-formula` | Seifert 矩阵的 Alexander 公式 | D | 未完成 | none | D | covering-space-classification |
| `alexander-knot-symmetry` | 单结 Alexander 的互反性与在1处取值 | D | 未完成 | none | D | seifert-alexander-formula、covering-space-classification |
| `smith-cokernel-decomposition` | 给定 Smith 分解的余核公式 | C | 完整 | none | C | 无 |
| `integer-presentation-abelianization` | 有限表示的交换化指数矩阵 | C | 完整 | none | C | 无 |
| `primitive-torus-embedding` | 本原环面参数曲线的嵌入判据 | B | 完整 | partial | B | 无 |
| `torus-fundamental-group` | 环面的基本群 | C | 完整 | none | C | 无 |
| `solid-torus-fundamental-group` | 实心环面的基本群 | C | 完整 | none | C | 无 |
| `wirtinger-redundant-relation` | 连通结图的 Wirtinger 冗余关系 | D | 未完成 | none | D | wirtinger-presentation |
| `jones-knot-exponent-integrality` | Jones 指数的分支奇偶性 | C | 完整 | none | C | 无 |
| `invariant-separation` | 不同不变量值排除等价 | A | 完整 | complete | A | 无 |
| `dehn-surgery-homology` | 单结 p/q 手术的完整第一同调公式 | B | 完整 | partial | B | 无 |
| `trefoil-fox-cofactor` | 三叶结实际 Fox 余子式 | E | 未完成 | instance | E | 无 |
| `figure-eight-fox-cofactor` | 八字结实际 Fox 余子式 | E | 未完成 | instance | E | 无 |
| `meridian-filling-sphere` | 经线填充恢复三维球面 | C | 完整 | none | C | 无 |
| `unknot-zero-surgery` | 平凡结零手术得到S²×S¹ | C | 完整 | none | C | 无 |
| `mayer-vietoris-sequence` | 奇异同调Mayer–Vietoris长正合列 | C | 完整 | none | D | 无 |
| `covering-space-classification` | 带基点连通覆盖的子群分类 | D | 未完成 | none | D | 无 |
| `regular-cover-deck-group` | 正规覆盖的甲板群 | C | 完整 | none | D | 无 |
| `trefoil-bracket-instance` | 三叶结八态 Laurent 合并 | E | 未完成 | instance | E | 无 |
| `trefoil-jones-instance` | 三叶结 writhe 归一化 | E | 未完成 | instance | E | 无 |
| `trefoil-alexander-instance` | 三叶结余子式实例 | E | 未完成 | instance | E | 无 |
| `hopf-smith-instance` | Hopf 标架(2,2)的 Smith 与余核 | E | 未完成 | instance | E | 无 |
| `seifert-circle-band-euler` | Seifert 圈带曲面的 Euler 特征与构造亏格 | C | 完整 | none | C | 无 |
| `fox-certificate-soundness` | 当前 Fox 矩阵与规范余子式证书的可靠性 | A | 完整 | complete | A | 无 |
| `trefoil-presentation-equivalence` | 三叶三元与二元呈示群的具体同构 | A | 完整 | complete | A | 无 |
| `free-word-normal-form` | 命题：每个自由字恰有一个约化代表 | A | 完整 | complete | A | 无 |
| `free-group-universal-property` | 定理：自由群的泛性质 | A | 完整 | complete | A | 无 |
| `presentation-universal-property` | 命题：关系赋值的充要条件 | A | 完整 | complete | A | 无 |
| `ambient-isotopy-complement-homeomorphism` | 命题：环境同痕保留补空间同胚型 | C | 完整 | none | C | 无 |
| `writhe-regular-isotopy` | 合法 Reidemeister 窗口中的 writhe 变化 | C | 完整 | none | C | 无 |
| `alexander-cover-chain-model` | 呈示复形覆盖与结外部的 Alexander 模 | D | 未完成 | none | D | wirtinger-presentation、covering-space-classification |
| `alexander-boundary-kernel-basis` | 引理：核中的差基 | C | 完整 | none | C | 无 |
| `fox-relator-consequence` | 正规冗余关系给出 Fox 行冗余 | C | 完整 | none | C | 无 |
| `laurent-integer-units` | 整数 Laurent 多项式环的单位 | C | 完整 | none | C | 无 |
| `wirtinger-abelianization` | 单分支 Wirtinger 表示的交换化 | B | 完整 | partial | B | 无 |
