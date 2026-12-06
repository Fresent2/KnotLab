# Iteration 05 · 教学定理覆盖与审查

本报告由当前注册表生成。当前可编辑审查源为 `data/knowledge/iteration-05/theorem-review.json`；自然证明来自该文件、`teaching.json` 与 `curriculum.json`。真实声明类型、公理与源码位置来自固定 Lean / Mathlib 4.24.0 的实际审计。历史 Iteration04 审查、报告与证据保持原样，不能以本轮重建覆盖历史结果。

## 直接以验证过的输入包为基线

| 口径 | 输入 Iteration04 | 当前 Iteration05 | 差值 |
| --- | ---: | ---: | ---: |
| 独立教学定理 | 97 | 100 | 3 |
| 完整自然语言证明 | 70 | 75 | 5 |
| 完整匹配 Lean | 46 | 48 | 2 |
| A 完整双重证明 | 35 | 39 | 4 |
| B 部分形式化 | 11 | 11 | 0 |
| C 尚待形式化 | 24 | 25 | 1 |
| D 证明尚未完成 | 27 | 25 | -2 |
| E 固定实例（单独计数） | 6 | 6 | 0 |
| 双重证明覆盖率 | 35/97 = 36.08% | 39/100 = 39% | 分母按实际新增命题更新 |
| Lean 技术声明 / theorem | 327 / 211 | 410 / 246 | +83 / +35 |

输入基线逐项快照位于 `evidence/iteration-05/curriculum/baseline-theorems.json`，85节点和38课程ID的快照另在同目录 `baseline.json`。保留旧ID、旧未完成条目与旧数学陈述；不把技术辅助引理或固定实例加入教学定理分母。

## 本轮实际完成的双重证明变化

- `seam-bracket-weight`：拼接压缩的圆环权重。原已有完整 Lean，本轮补完中文推导；仅计自然证明补全。 对应：`KnotLab.Gluing.verticalClosedWeight_eq`。
- `matching-algebra`：平面配对的 Laurent 乘法。原已有完整 Lean，本轮补完中文推导；仅计自然证明补全。 对应：`KnotLab.MatchingAlgebra.basis_mul_basis`。
- `fox-certificate-soundness`：当前 Fox 矩阵与规范余子式证书的可靠性。本轮新增准确匹配的正式结论与完整中文证明。 对应：`KnotLab.FoxCheck.check_sound`、`KnotLab.FoxCheck.check_unit`、`KnotLab.FoxCheck.check_arc_owner`、`KnotLab.FoxCheck.check_port_owner`。
- `trefoil-presentation-equivalence`：三叶三元与二元呈示群的具体同构。本轮新增准确匹配的正式结论与完整中文证明。 对应：`KnotLab.TrefoilPresentation.exists_equivalence`。

新登记 3 项，新独立教学命题 3 项；中文完整数净增 5，双重完整数净增 4。其中 2 项具有本轮新完成的正式证明，2 项是原 Lean 已完整条目的中文补全。新增登记与形式化工作分别统计。

## 本轮证明范围

Fox 证书的正式结论连接有限整数列表、Mathlib 自由群、整数 Laurent 环及 Matrix.det：矩阵格确为提交关系字的交换化 Fox 值，规范余子式、原始行列式、单位倍数相符；实际有限弧与端口分配拥有唯一归属。检查器的输入键和JSON绑定、几何数值交点、Wirtinger补空间识别及一般Alexander余子式拓扑定理仍分别记录范围。当前证书预算最多6交叉，普通精确计算仍按其12交叉上限运行。

三叶两个实际 PresentedGroup 现有具体互逆同态；旧 `trefoil-group` 仍含补空间基本群公式，继续保留B，并将尚缺的几何Wirtinger识别写明。没有删除原几何陈述以换取A。

Seifert圈带的Euler、构造亏格和图循环秩给出完整自然证明，登记C。没有通用正推离、链接数矩阵或最小纽结亏格的Lean证明。自由图RI使用实际几何窗口和见证，卷曲代数补偿有既有Lean；显式空间弧同痕及环境同痕延拓与该代数结论分开。

## 状态规则与数据校验

A要求完整自然证明、同范围完整Lean、当前编译和公理审计。B/C/D/E都不计A；原固定6个实例仍单列E。当前有 9 项虽然Lean覆盖完整，但中文仍未达到完整证明标准，因此仍保留D。

课程显式命题与定理引用共有 127 处位置记录，以唯一ID归并；每条辅助Lean声明不自动成为新的教学定理。人工数学依赖、人工学习先修和从 elaborated proof term 提取的Lean常量依赖分别保存。文本里未结构化的隐含命题仍需持续人工审查；自动工具不声称能穷尽任意中文数学论述。

重建先运行实际 `npm run formal:verify`，再 `npm run data:export` 和 `npm run data:validate`。校验器拒绝陈旧源哈希、输入哈希、悬空ID、依赖环、不匹配的实际类型或虚假A状态。本脚本只写本轮覆盖报告，不修改 `FORMALIZATION_STATUS.md` 的真实构建记录。

当前正式源 SHA-256：`a1c12541cd5cf01a525da7df246fd2d39f8e70d1c53adebaca3ea51d946833ce`。正式日志位置：`evidence/iteration-05/lean/formal-verify-release.log`；最终验证与独立解压结果以本轮VALIDATION及LEAN-VALIDATION报告为准。

## 全量记录，保留未完成内容

| 唯一 ID | 名称 | 当前状态 | 自然语言 | Lean范围 | 输入04状态 |
| --- | --- | --- | --- | --- | --- |
| `mirror` | 镜像变量反演 | C | 完整 | none | C |
| `r2-algebra` | 可逆权重的局部抵消 | A | 完整 | complete | A |
| `r2-bracket` | RII 的局部 Laurent 恒等式 | A | 完整 | complete | A |
| `certificate-splice` | 拼接检查的可靠性 | A | 完整 | complete | A |
| `certificate-sound` | RII 证书可靠性 | A | 完整 | complete | A |
| `r2-two-strand-bracket` | 两股闭包的 bracket 保持性 | A | 完整 | complete | A |
| `r2-two-strand-jones` | 两股闭包的 Jones 保持性 | A | 完整 | complete | A |
| `r2-two-strand` | 两股闭辫的 RII 多项式不变性 | A | 完整 | complete | A |
| `r2-exterior-closure` | RII 在四端外部展开下的保持性 | A | 完整 | complete | A |
| `seam-component-count` | 配对拼接的闭包分支分解 | D | 未完成 | complete | D |
| `seam-boundary-partner` | 拼接后外露端点的唯一配对 | D | 未完成 | complete | D |
| `seam-planarity` | 垂直拼接保持平面配对 | D | 未完成 | complete | D |
| `seam-bracket-weight` | 拼接压缩的圆环权重 | A | 完整 | complete | D |
| `seam-associativity` | 带圆环计数的拼接结合律 | D | 未完成 | complete | D |
| `braid-layer-loops` | 任意股数的回接闭包圈数 | A | 完整 | complete | A |
| `braid-turnback-square` | 回接复合产生一个圆环 | A | 完整 | complete | A |
| `state-product-expansion` | 逐层展开与状态枚举 | A | 完整 | complete | A |
| `r2-universal-expansion` | 任意股数 RII 的代数展开保持性 | D | 未完成 | complete | D |
| `matching-algebra` | 平面配对的 Laurent 乘法 | A | 完整 | complete | D |
| `annular-state-sum` | 闭辫线性求值等于平滑态和 | D | 未完成 | complete | D |
| `port-local-smoothing` | 闭辫四端口与平滑层 | A | 完整 | complete | A |
| `port-circle-count` | 端口压缩保持平滑圈数 | D | 未完成 | complete | D |
| `port-annular-count` | 闭辫端口环与完整接线 | D | 未完成 | complete | D |
| `smoothing-state-check` | 当前平滑态的 Lean 核验 | D | 未完成 | complete | D |
| `r2-annular` | 闭辫的 RII 多项式不变性 | A | 完整 | complete | A |
| `braid-r3` | 辫关系与 RIII | C | 完整 | none | C |
| `braid-permutation-count` | 闭辫置换怎样数分支 | C | 完整 | none | C |
| `pd-relabeling` | 弧号重标不会改动结图 | C | 完整 | none | C |
| `state-expansion-order` | 态和为什么与展开顺序无关 | C | 完整 | none | C |
| `extra-loop-normalization` | 额外圆环与非空归一化 | C | 完整 | none | C |
| `smoothing-circle-change` | 切换一处平滑，圈数恰差一 | C | 完整 | none | C |
| `crossing-sign-reversal` | 交叉符号：镜像与反向 | B | 完整 | partial | B |
| `curl-normalization` | 正负卷曲与 Jones 校正 | B | 完整 | partial | B |
| `jones-chirality-test` | Jones 判手性的充分条件 | C | 完整 | none | C |
| `burau-inverse-block` | Burau 正负块互逆 | B | 完整 | partial | B |
| `alexander-fixed-vector` | 为什么先删行列：Burau 的固定向量 | C | 完整 | none | C |
| `alexander-unit-normalization` | Alexander 单位类与单结标准代表 | C | 完整 | none | C |
| `van-kampen` | van Kampen 粘合定理 | D | 未完成 | none | D |
| `abelianization-h-one` | 第一同调与基本群的交换化 | D | 未完成 | none | D |
| `meridian-longitude` | 经线、首选纬线与外部同调 | B | 完整 | partial | B |
| `wirtinger-presentation` | 从弧与交叉构造 Wirtinger 表示 | D | 未完成 | none | D |
| `trefoil-group` | 三叶群表示的可逆消元 | B | 完整 | partial | B |
| `trefoil-abelianization` | 三叶交换化的无限循环商 | A | 完整 | complete | A |
| `primitive-slope` | 本原斜率与 Bézout 补基 | A | 完整 | complete | A |
| `surgery-group` | 填充群的正规商公式 | C | 完整 | none | C |
| `surgery-homology` | 单结手术同调的循环商 | A | 完整 | complete | A |
| `linking-matrix` | 整数标架链接矩阵与边界同调 | C | 完整 | none | C |
| `surgery-trace` | 二柄附加与交叉形式 | D | 未完成 | none | D |
| `handle-slide` | 受限柄滑动的矩阵合同 | A | 完整 | complete | A |
| `fox-product-rule` | Fox乘积与逆元公式 | B | 完整 | partial | B |
| `fox-fundamental-identity` | Fox基本公式 | B | 完整 | partial | B |
| `fox-wirtinger-row` | Wirtinger关系的Fox矩阵行 | A | 完整 | complete | A |
| `alexander-cofactor-theorem` | 单结Wirtinger余子式定理 | D | 未完成 | none | D |
| `abelianized-fox-generator-rules` | 交换化 Fox 导数的生成元公式 | A | 完整 | complete | A |
| `abelianized-fox-product-rule` | 交换化 Fox 乘积规则（自由群级） | A | 完整 | complete | A |
| `abelianized-fox-free-cancellation` | 交换化 Fox 导数在自由消去下不变 | A | 完整 | complete | A |
| `fox-free-group-descent` | 交换化 Fox 导数下降到自由群 | A | 完整 | complete | A |
| `abelianized-fox-inverse-rule` | 交换化 Fox 逆元规则 | A | 完整 | complete | A |
| `abelianized-fox-fundamental-identity` | 交换化 Fox 基本公式（自由群级） | A | 完整 | complete | A |
| `fox-row-sum-zero` | Wirtinger–Fox 矩阵行和为零 | A | 完整 | complete | A |
| `smoothing-state-count` | n 个交叉恰有 2ⁿ 个完整状态 | A | 完整 | complete | A |
| `opposite-port-involution` | 四端口对径映射是无不动点的对合 | A | 完整 | complete | A |
| `crossing-determinant-identity` | 二维切向行列式的交换与反向恒等式 | A | 完整 | complete | A |
| `ri-normalization-compensation` | Jones 归一化的任意 writhe 代数补偿 | A | 完整 | complete | A |
| `burau-braid-relation` | 三股 Burau 局部辫关系 | A | 完整 | complete | A |
| `seifert-determinant-reciprocity` | Seifert 型行列式的代数互反 | A | 完整 | complete | A |
| `fox-free-cancellation` | 群环 Fox 导数在自由消去下不变 | B | 完整 | partial | B |
| `reidemeister-theorem` | Reidemeister 定理 | D | 未完成 | none | D |
| `jones-topological-invariance` | Jones 的完整拓扑不变性 | D | 未完成 | none | D |
| `bracket-r3-invariance` | 一般图的 bracket RIII 不变性 | D | 未完成 | none | D |
| `burau-alexander-closure` | Burau 余子式与 Alexander 单位类 | D | 未完成 | none | D |
| `seifert-alexander-formula` | Seifert 矩阵的 Alexander 公式 | D | 未完成 | none | D |
| `alexander-knot-symmetry` | 单结 Alexander 的互反性与在1处取值 | D | 未完成 | none | D |
| `smith-cokernel-decomposition` | 给定 Smith 分解的余核公式 | C | 完整 | none | C |
| `integer-presentation-abelianization` | 有限表示的交换化指数矩阵 | C | 完整 | none | C |
| `primitive-torus-embedding` | 本原环面参数曲线的嵌入判据 | B | 完整 | partial | B |
| `torus-fundamental-group` | 环面的基本群 | C | 完整 | none | C |
| `solid-torus-fundamental-group` | 实心环面的基本群 | C | 完整 | none | C |
| `wirtinger-redundant-relation` | 连通结图的 Wirtinger 冗余关系 | D | 未完成 | none | D |
| `jones-knot-exponent-integrality` | Jones 指数的分支奇偶性 | C | 完整 | none | C |
| `invariant-separation` | 不同不变量值排除等价 | A | 完整 | complete | A |
| `dehn-surgery-homology` | 单结 p/q 手术的完整第一同调公式 | B | 完整 | partial | B |
| `trefoil-fox-cofactor` | 三叶结实际 Fox 余子式 | E | 未完成 | instance | E |
| `figure-eight-fox-cofactor` | 八字结实际 Fox 余子式 | E | 未完成 | instance | E |
| `meridian-filling-sphere` | 经线填充恢复三维球面 | C | 完整 | none | C |
| `unknot-zero-surgery` | 平凡结零手术得到S²×S¹ | C | 完整 | none | C |
| `mayer-vietoris-sequence` | 奇异同调Mayer–Vietoris长正合列 | D | 未完成 | none | D |
| `covering-space-classification` | 带基点连通覆盖的子群分类 | D | 未完成 | none | D |
| `regular-cover-deck-group` | 正规覆盖的甲板群 | D | 未完成 | none | D |
| `trefoil-bracket-instance` | 三叶结八态 Laurent 合并 | E | 未完成 | instance | E |
| `trefoil-jones-instance` | 三叶结 writhe 归一化 | E | 未完成 | instance | E |
| `trefoil-alexander-instance` | 三叶结余子式实例 | E | 未完成 | instance | E |
| `hopf-smith-instance` | Hopf 标架(2,2)的 Smith 与余核 | E | 未完成 | instance | E |
| `seifert-circle-band-euler` | Seifert 圈带曲面的 Euler 特征与构造亏格 | C | 完整 | none | 新增登记 |
| `fox-certificate-soundness` | 当前 Fox 矩阵与规范余子式证书的可靠性 | A | 完整 | complete | 新增登记 |
| `trefoil-presentation-equivalence` | 三叶三元与二元呈示群的具体同构 | A | 完整 | complete | 新增登记 |
| `free-word-normal-form` | 命题：每个自由字恰有一个约化代表 | A | 完整 | complete | A |
| `free-group-universal-property` | 定理：自由群的泛性质 | A | 完整 | complete | A |
| `presentation-universal-property` | 命题：关系赋值的充要条件 | A | 完整 | complete | A |
| `ambient-isotopy-complement-homeomorphism` | 命题：环境同痕保留补空间同胚型 | C | 完整 | none | C |
| `writhe-regular-isotopy` | 合法 Reidemeister 窗口中的 writhe 变化 | C | 完整 | none | C |
| `alexander-cover-chain-model` | 呈示复形覆盖与结外部的 Alexander 模 | D | 未完成 | none | D |
| `alexander-boundary-kernel-basis` | 引理：核中的差基 | C | 完整 | none | C |
| `fox-relator-consequence` | 正规冗余关系给出 Fox 行冗余 | C | 完整 | none | C |
| `laurent-integer-units` | 整数 Laurent 多项式环的单位 | C | 完整 | none | C |
| `wirtinger-abelianization` | 单分支 Wirtinger 表示的交换化 | B | 完整 | partial | B |
