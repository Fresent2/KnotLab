# Iteration07 · 教学定理覆盖

注册表的本轮作者源为 `data/knowledge/iteration-07/author-proof-reviews.py`，审查数据为同目录 `theorem-review.json`。比较基线是输入Iteration06的逐字快照；历史Iteration04–06报告与证据保持原样。

## 实际口径

| 口径 | 输入Iteration06 | 当前Iteration07 | 差值 |
| --- | ---: | ---: | ---: |
| 独立教学定理 | 100 | 100 | 0 |
| 完整自然语言证明 | 90 | 94 | 4 |
| 完整匹配 Lean | 48 | 48 | 0 |
| A 完整双重证明 | 48 | 48 | 0 |
| B 部分形式化 | 13 | 13 | 0 |
| C 自然证明完整、待形式化 | 29 | 33 | 4 |
| D 证明尚未完成 | 10 | 6 | -4 |
| E 固定实例（另列） | 6 | 6 | 0 |
| 双重证明覆盖率 | 48/100 = 48% | 48/100 = 48% | 分母保持100 |
| 技术Lean声明 / theorem | 416 / 251 | 470 / 287 | +54 / +36 |

全部106个原ID、原数学陈述和6个实例保留；没有新增教学命题扩大分母。唯一假设术语勘误是Fox行中“正经线映到t”精确改为“选定生成元正字母映到t”，同时注明当前Diagram的几何正经线映到逆变量。其他旧假设逐字保护；具体前后文见NATURAL-PROOF-AUDIT。

## 本轮自然证明补全

- `wirtinger-presentation`：从弧与交叉构造 Wirtinger 表示。输入D → 当前C；9个连续论证步骤。
- `wirtinger-redundant-relation`：连通结图的 Wirtinger 冗余关系。输入D → 当前C；6个连续论证步骤。
- `covering-space-classification`：带基点连通覆盖的子群分类。输入D → 当前C；9个连续论证步骤。
- `alexander-cover-chain-model`：呈示复形覆盖与结外部的 Alexander 模。输入D → 当前C；9个连续论证步骤。

自然证明净增4，双重证明净增0。本轮具有新完整匹配Lean的教学定理新增0项；技术Lean增量不能充作教学覆盖率。完整中文推导可使用已明确列出的经典定理，不声称全部拓扑基础已在Lean从零重建。

## RIII形式化的实际推进

`SixPort.lean` 构造六个循环有序边界点的实际不交叉配对，接缝图含上下两层共12个不同顶点。有限连通分量计数通过已有商集合语义定理连接到真实内部圈；四个零圈拼接和原一圈平方定理给出两个平方关系、两个夹心关系，再应用LocalSkein。SixPortLayers再接原PortDiagram的真实A/B匹配与指数，证明全部六种合法高度型、任意固定三股前后文、完整接缝图态和及有限外部配对闭合。精确对象与合法符号表见SIX-PORT-RIII及LEAN-PROOF-GAPS。

一般几何RIII与Jones整体不变性仍为B：任意几何盘、图数据解释、全部拓扑接口及当前输入RIII证书没有因此自动完成。仍未证明的经典Reidemeister定理保持D。

## 完整局部推导仍有的项目内依赖

当前3条完整自然证明依赖至少一个注册D条目；界面明确展示可跳转的未完成依赖：

- `jones-chirality-test` → `reidemeister-theorem`。
- `alexander-unit-normalization` → `alexander-knot-symmetry`、`seifert-alexander-formula`。
- `jones-topological-invariance` → `reidemeister-theorem`。

自然Wirtinger与覆盖分类补全后，三叶群的几何识别依赖已在自然语言层面闭合；Lean层面的同范围几何识别仍未完成。Alexander余子式、Seifert公式及一般互反性的剩余缺口继续单列。

## 自动检查的能力范围

导出与验证检查结构、ID、依赖环、状态条件、来源反向索引、源码/输入哈希以及注册Lean类型是否逐字匹配实际elaborated输出。它们不判断中文定理与Lean类型在数学语义上是否等价；范围匹配来自明确记录的代理数学审查。真人教师与学生试用均为0。

当前正式源码SHA-256：`91e10a0a958b825aa3d8986e899080f1ff7667850b51f3a3f6eca35ff043536d`。实际编译证据：`evidence/iteration-07/lean/formal-verify-layers-development.log`；发布门禁及独立解压见本轮VALIDATION，不从日志文件存在推断命令成功。

## 全量登记

| 唯一ID | 名称 | 状态 | 自然证明 | Lean范围 | 输入06状态 | 未完成注册依赖 |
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
| `seam-component-count` | 配对拼接的闭包分支分解 | A | 完整 | complete | A | 无 |
| `seam-boundary-partner` | 拼接后外露端点的唯一配对 | A | 完整 | complete | A | 无 |
| `seam-planarity` | 垂直拼接保持平面配对 | A | 完整 | complete | A | 无 |
| `seam-bracket-weight` | 拼接压缩的圆环权重 | A | 完整 | complete | A | 无 |
| `seam-associativity` | 带圆环计数的拼接结合律 | A | 完整 | complete | A | 无 |
| `braid-layer-loops` | 任意股数的回接闭包圈数 | A | 完整 | complete | A | 无 |
| `braid-turnback-square` | 回接复合产生一个圆环 | A | 完整 | complete | A | 无 |
| `state-product-expansion` | 逐层展开与状态枚举 | A | 完整 | complete | A | 无 |
| `r2-universal-expansion` | 任意股数 RII 的代数展开保持性 | A | 完整 | complete | A | 无 |
| `matching-algebra` | 平面配对的 Laurent 乘法 | A | 完整 | complete | A | 无 |
| `annular-state-sum` | 闭辫线性求值等于平滑态和 | A | 完整 | complete | A | 无 |
| `port-local-smoothing` | 闭辫四端口与平滑层 | A | 完整 | complete | A | 无 |
| `port-circle-count` | 端口压缩保持平滑圈数 | A | 完整 | complete | A | 无 |
| `port-annular-count` | 闭辫端口环与完整接线 | A | 完整 | complete | A | 无 |
| `smoothing-state-check` | 当前平滑态的 Lean 核验 | A | 完整 | complete | A | 无 |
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
| `alexander-unit-normalization` | Alexander 单位类与单结标准代表 | C | 完整 | none | C | alexander-knot-symmetry、seifert-alexander-formula |
| `van-kampen` | van Kampen 粘合定理 | C | 完整 | none | C | 无 |
| `abelianization-h-one` | 第一同调与基本群的交换化 | C | 完整 | none | C | 无 |
| `meridian-longitude` | 经线、首选纬线与外部同调 | B | 完整 | partial | B | 无 |
| `wirtinger-presentation` | 从弧与交叉构造 Wirtinger 表示 | C | 完整 | none | D | 无 |
| `trefoil-group` | 三叶群表示的可逆消元 | B | 完整 | partial | B | 无 |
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
| `alexander-cofactor-theorem` | 单结Wirtinger余子式定理 | D | 未完成 | none | D | 无 |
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
| `jones-topological-invariance` | Jones 的完整拓扑不变性 | B | 完整 | partial | B | reidemeister-theorem |
| `bracket-r3-invariance` | 一般图的 bracket RIII 不变性 | B | 完整 | partial | B | 无 |
| `burau-alexander-closure` | Burau 余子式与 Alexander 单位类 | D | 未完成 | none | D | 无 |
| `seifert-alexander-formula` | Seifert 矩阵的 Alexander 公式 | D | 未完成 | none | D | 无 |
| `alexander-knot-symmetry` | 单结 Alexander 的互反性与在1处取值 | D | 未完成 | none | D | seifert-alexander-formula |
| `smith-cokernel-decomposition` | 给定 Smith 分解的余核公式 | C | 完整 | none | C | 无 |
| `integer-presentation-abelianization` | 有限表示的交换化指数矩阵 | C | 完整 | none | C | 无 |
| `primitive-torus-embedding` | 本原环面参数曲线的嵌入判据 | B | 完整 | partial | B | 无 |
| `torus-fundamental-group` | 环面的基本群 | C | 完整 | none | C | 无 |
| `solid-torus-fundamental-group` | 实心环面的基本群 | C | 完整 | none | C | 无 |
| `wirtinger-redundant-relation` | 连通结图的 Wirtinger 冗余关系 | C | 完整 | none | D | 无 |
| `jones-knot-exponent-integrality` | Jones 指数的分支奇偶性 | C | 完整 | none | C | 无 |
| `invariant-separation` | 不同不变量值排除等价 | A | 完整 | complete | A | 无 |
| `dehn-surgery-homology` | 单结 p/q 手术的完整第一同调公式 | B | 完整 | partial | B | 无 |
| `trefoil-fox-cofactor` | 三叶结实际 Fox 余子式 | E | 未完成 | instance | E | 无 |
| `figure-eight-fox-cofactor` | 八字结实际 Fox 余子式 | E | 未完成 | instance | E | 无 |
| `meridian-filling-sphere` | 经线填充恢复三维球面 | C | 完整 | none | C | 无 |
| `unknot-zero-surgery` | 平凡结零手术得到S²×S¹ | C | 完整 | none | C | 无 |
| `mayer-vietoris-sequence` | 奇异同调Mayer–Vietoris长正合列 | C | 完整 | none | C | 无 |
| `covering-space-classification` | 带基点连通覆盖的子群分类 | C | 完整 | none | D | 无 |
| `regular-cover-deck-group` | 正规覆盖的甲板群 | C | 完整 | none | C | 无 |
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
| `alexander-cover-chain-model` | 呈示复形覆盖与结外部的 Alexander 模 | C | 完整 | none | D | 无 |
| `alexander-boundary-kernel-basis` | 引理：核中的差基 | C | 完整 | none | C | 无 |
| `fox-relator-consequence` | 正规冗余关系给出 Fox 行冗余 | C | 完整 | none | C | 无 |
| `laurent-integer-units` | 整数 Laurent 多项式环的单位 | C | 完整 | none | C | 无 |
| `wirtinger-abelianization` | 单分支 Wirtinger 表示的交换化 | B | 完整 | partial | B | 无 |
