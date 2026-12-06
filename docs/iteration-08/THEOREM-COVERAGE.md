# Iteration08 · 教学定理覆盖与证明追溯

## 口径

输入基线为核对指纹的Iteration07，快照在 evidence/iteration-08/curriculum/baseline-theorems.json。旧106个定理/实例ID、数学陈述、假设均逐字保留。

| 口径 | 输入07 | 当前08 |
| --- | ---: | ---: |
| 教学命题 | 100 | 101 |
| 完整中文证明 | 94 | 95 |
| 完整匹配Lean | 48 | 49 |
| 固定实例（另列） | 6 | 6 |
| A | 48 | 49 |
| B | 13 | 13 |
| C | 33 | 33 |
| D | 6 | 6 |
| 技术声明 / theorem | 470 / 287 | 479 / 293 |

原100条教学命题的完整Lean仍为 **48/100**；新增条件系数命题后当前库为 **49/101 (48.51%)**。分母变化来自明确的新命题，不代表旧几何缺口闭合。技术增量是+9声明、+6 theorem。

## 新教学命题

- kauffman-ri-normalization：对任意交换环 $R$、单位 $a\in R^\times$、整数 $w$ 及 $L,L_+,L_-\in R$，若 $L_+=aL$，则 $a^{-(w+1)}L_+=a^{-w}L$；若 $L_-=a^{-1}L$，则 $a^{-(w-1)}L_-=a^{-w}L$。这里的卷曲律是明确前提，本条不构造一般图上的 $\Lambda$。 状态A。

二元Kauffman的卷曲律在此是前提；一般Lambda存在唯一性、RII/RIII、图上RI对应都没有因此被形式化。旧curl-normalization仍为B。

## 五条逐项核对

项目代理语义审查在 data/knowledge/iteration-08/proof-traces.json；原作者生成器只供有意识修改，标准发布不重放。页面精确类型、源码位置、公理来自同次实际Lean导出；直接依赖分别来自类型与证明项。evidence/iteration-08/proof-contracts.json含可复核整份对照。

| 教学ID | 开头范围句 | 对应Lean |
| --- | --- | --- |
| fox-certificate-soundness | 对解码为当前 `Claim` 的证书 $c$，在 Lean 检查器满足 `check c = true` 时，可推出所提交字列表的 Fox 矩阵、指定余子式、行列式及单位倍规范式正确，并由配套引理得到弧与端口地址的唯一归属。 | KnotLab.FoxCheck.check_sound; KnotLab.FoxCheck.check_unit; KnotLab.FoxCheck.check_arc_owner; KnotLab.FoxCheck.check_port_owner |
| fox-wirtinger-row | 对任意可判等生成元标签和交换环中的互逆 $t,u$，四字母关系 $o^{\varepsilon}a o^{-\varepsilon}b^{-1}$ 的交换化 Fox 行等于 $(1-t^{\varepsilon})e_o+t^{\varepsilon}e_a-e_b$，且三个角色的标签可以重复。 | KnotLab.FoxDerivative.wirtinger_positive; KnotLab.FoxDerivative.wirtinger_negative |
| annular-state-sum | 对股数大于零且每个生成元合法的有限环带闭辫，配对代数中的逐层 bracket 求值等于保留完整接线、按所有平滑态闭圈数加权的态和。 | KnotLab.AnnularBraid.bracket_eq_wiredBracket |
| curl-normalization | 对在同一小盘外接线一致、盘内相差一次合法正或负 RI 卷曲的有向图，单圈归一化括号乘以 $-A^{\pm3}$，writhe 改变 $\pm1$，因此校正值保持。 | KnotLab.ClassicalCourse.positive_curl_factor; KnotLab.ClassicalCourse.negative_curl_factor; KnotLab.ClassicalCourse.positive_curl_normalization; KnotLab.ClassicalCourse.negative_curl_normalization |
| kauffman-ri-normalization | 对任意交换环 $R$、单位 $a$、整数 $w$ 和系数值 $L$，在明确给定 $L_+=aL$ 或 $L_-=a^{-1}L$ 的卷曲律时，归一化值 $a^{-w}L$ 在相应的 $w\pm1$ 后相等。 | KnotLab.Kauffman.positive_curl_normalization; KnotLab.Kauffman.negative_curl_normalization |

## 仍待完成的证明

| ID | 状态 | 具体义务 |
| --- | --- | --- |
| crossing-sign-reversal | B | Lean 证明精确的二维行列式恒等式；尚未把数值投影、拓扑交叉及 $\operatorname{sgn}$ 的完整对象链形式化。 |
| curl-normalization | B | Lean 完整覆盖局部 Laurent 因子与任意 $w$、$P$ 的代数补偿；尚缺一般图的卷曲/盘外上下文对应。 |
| burau-inverse-block | B | 现有正式定理覆盖任意一行的正负更新互逆；任意维嵌块的完整矩阵陈述尚未独立包装。 |
| meridian-longitude | B | Lean 覆盖明确给定的整数边界映射的核与商；Mayer–Vietoris、结外部与 Seifert 曲面的几何识别尚未覆盖。 |
| trefoil-group | B | 两个实际 PresentedGroup 的互逆同态现已在独立 A 条目 trefoil-presentation-equivalence 中完成；原节点仍含 $\pi_1(E(3_1))$ 的几何识别，须形式化相应 Wirtinger 定理后才能计入完整双重证明。 |
| surgery-trace | D | 目前有定位文献与证明提纲；完整的本地自然语言证明和匹配的拓扑 Lean 证明均未完成。 |
| fox-product-rule | B | 现有 Lean 覆盖共同经线交换化后 R 值的定理；非交换群环 ℤF 值导数的完整构造尚未形式化。 |
| fox-fundamental-identity | B | 现有 Lean 覆盖共同经线交换化后 R 值的定理；非交换群环 ℤF 值导数的完整构造尚未形式化。 |
| alexander-cofactor-theorem | D | 覆盖分类、Wirtinger、任一平面关系冗余、Fox覆盖胞腔边界及核基已完整自然证明；本条已据此得到各合法删行列的同模方阵呈示。 尚缺零阶Fitting/初等理想对有限呈示不变、方阵行列式生成该理想及与Alexander模之阶/单位类的完整识别；还须给出所需非零性的一般单结论证。 只有补完这些步骤，才能从任意删行列呈示推出行列式相差$\pm t^k$；当前保持D，不能以Λ上的任意Smith断言或固定实例代替。 |
| fox-free-cancellation | B | 所列 Lean 是共同经线交换化后的版本；完整非交换群环值的微分与商提升尚未实现。 |
| reidemeister-theorem | D | 尚缺相对端点的一般位置定理、有限奇异事件分类及全部局部变换的环境同痕延拓；上文是证明路线，不计入完整自然证明。 Lean尚未建立驯链环、正则投影与一般环境同痕对应的完整对象和定理。 |
| jones-topological-invariance | B | 自然证明明确调用Reidemeister定理；该经典定理在本项目仍未完整证明，依赖链未在项目内部闭合。 Lean只覆盖RI代数补偿、RII相关模块和局部RIII代数恒等式；尚无任意驯链环、所有正则投影与环境同痕的整体形式化定理。 |
| bracket-r3-invariance | B | Lean已构造真实六端口配对，从接缝/圈数推出平方和夹心关系；原PortDiagram的A/B层与该对象相连，全部六种合法高度型、任意三股前后文、完整接缝图态和及有限外部配对闭合已证明。 仍缺任意几何RIII圆盘到此标准六端口对象的完整空间表示，以及与当前Diagram绑定的局部盘合法性和RIII证书可靠性；原完整几何结论保持B。 |
| burau-alexander-closure | D | 尚缺穿孔盘群作用与当前矩阵约定的严格对应、闭包覆盖链复形识别及第一主余子式比例的完整证明。 上文为证明路线；现有矩阵关系和有限算例不能升级为完整自然证明或Lean拓扑证明。 |
| seifert-alexander-formula | D | 尚缺切开Seifert曲面的覆盖构造、两侧推离同调映射及Alexander模呈示的完整本地证明。 Lean的任意矩阵互反恒等式不覆盖Seifert矩阵的几何来源及其Alexander解释。 |
| alexander-knot-symmetry | D | 尚缺Seifert公式，以及真实Seifert配对反对称化等于曲面整数交叉配对、辛基与幺模性的完整本地论证。 已完成的任意矩阵互反步骤只覆盖证明的一部分；本条仍不计入完整自然证明。 |
| primitive-torus-embedding | B | Lean只覆盖整数$B$ézout，尚未构造环面商拓扑与紧Hausdorff嵌入链。 |
| dehn-surgery-homology | B | Lean已证明给定整数关系后的循环商；外部同调、Hurewicz与填充群的拓扑链尚未全部形式化。 |
| wirtinger-abelianization | B | Lean覆盖每条共轭关系的交换化；一般单分支的弧循环传播和全呈示商同构尚未整体形式化。 |

本轮未把原有D条目升级。自然完整但仍有未闭合注册依赖的条目：jones-chirality-test → reidemeister-theorem; alexander-unit-normalization → alexander-knot-symmetry, seifert-alexander-formula; jones-topological-invariance → reidemeister-theorem。

## 全量索引

| ID | 状态 | 自然完整 | Lean范围 | 输入07状态 |
| --- | --- | --- | --- | --- |
| mirror | C | 是 | none | C |
| r2-algebra | A | 是 | complete | A |
| r2-bracket | A | 是 | complete | A |
| certificate-splice | A | 是 | complete | A |
| certificate-sound | A | 是 | complete | A |
| r2-two-strand-bracket | A | 是 | complete | A |
| r2-two-strand-jones | A | 是 | complete | A |
| r2-two-strand | A | 是 | complete | A |
| r2-exterior-closure | A | 是 | complete | A |
| seam-component-count | A | 是 | complete | A |
| seam-boundary-partner | A | 是 | complete | A |
| seam-planarity | A | 是 | complete | A |
| seam-bracket-weight | A | 是 | complete | A |
| seam-associativity | A | 是 | complete | A |
| braid-layer-loops | A | 是 | complete | A |
| braid-turnback-square | A | 是 | complete | A |
| state-product-expansion | A | 是 | complete | A |
| r2-universal-expansion | A | 是 | complete | A |
| matching-algebra | A | 是 | complete | A |
| annular-state-sum | A | 是 | complete | A |
| port-local-smoothing | A | 是 | complete | A |
| port-circle-count | A | 是 | complete | A |
| port-annular-count | A | 是 | complete | A |
| smoothing-state-check | A | 是 | complete | A |
| r2-annular | A | 是 | complete | A |
| braid-r3 | C | 是 | none | C |
| braid-permutation-count | C | 是 | none | C |
| pd-relabeling | C | 是 | none | C |
| state-expansion-order | C | 是 | none | C |
| extra-loop-normalization | C | 是 | none | C |
| smoothing-circle-change | C | 是 | none | C |
| crossing-sign-reversal | B | 是 | partial | B |
| curl-normalization | B | 是 | partial | B |
| jones-chirality-test | C | 是 | none | C |
| burau-inverse-block | B | 是 | partial | B |
| alexander-fixed-vector | C | 是 | none | C |
| alexander-unit-normalization | C | 是 | none | C |
| van-kampen | C | 是 | none | C |
| abelianization-h-one | C | 是 | none | C |
| meridian-longitude | B | 是 | partial | B |
| wirtinger-presentation | C | 是 | none | C |
| trefoil-group | B | 是 | partial | B |
| trefoil-abelianization | A | 是 | complete | A |
| primitive-slope | A | 是 | complete | A |
| surgery-group | C | 是 | none | C |
| surgery-homology | A | 是 | complete | A |
| linking-matrix | C | 是 | none | C |
| surgery-trace | D | 否 | none | D |
| handle-slide | A | 是 | complete | A |
| fox-product-rule | B | 是 | partial | B |
| fox-fundamental-identity | B | 是 | partial | B |
| fox-wirtinger-row | A | 是 | complete | A |
| alexander-cofactor-theorem | D | 否 | none | D |
| abelianized-fox-generator-rules | A | 是 | complete | A |
| abelianized-fox-product-rule | A | 是 | complete | A |
| abelianized-fox-free-cancellation | A | 是 | complete | A |
| fox-free-group-descent | A | 是 | complete | A |
| abelianized-fox-inverse-rule | A | 是 | complete | A |
| abelianized-fox-fundamental-identity | A | 是 | complete | A |
| fox-row-sum-zero | A | 是 | complete | A |
| smoothing-state-count | A | 是 | complete | A |
| opposite-port-involution | A | 是 | complete | A |
| crossing-determinant-identity | A | 是 | complete | A |
| ri-normalization-compensation | A | 是 | complete | A |
| burau-braid-relation | A | 是 | complete | A |
| seifert-determinant-reciprocity | A | 是 | complete | A |
| fox-free-cancellation | B | 是 | partial | B |
| reidemeister-theorem | D | 否 | none | D |
| jones-topological-invariance | B | 是 | partial | B |
| bracket-r3-invariance | B | 是 | partial | B |
| burau-alexander-closure | D | 否 | none | D |
| seifert-alexander-formula | D | 否 | none | D |
| alexander-knot-symmetry | D | 否 | none | D |
| smith-cokernel-decomposition | C | 是 | none | C |
| integer-presentation-abelianization | C | 是 | none | C |
| primitive-torus-embedding | B | 是 | partial | B |
| torus-fundamental-group | C | 是 | none | C |
| solid-torus-fundamental-group | C | 是 | none | C |
| wirtinger-redundant-relation | C | 是 | none | C |
| jones-knot-exponent-integrality | C | 是 | none | C |
| invariant-separation | A | 是 | complete | A |
| dehn-surgery-homology | B | 是 | partial | B |
| trefoil-fox-cofactor | E | 否 | instance | E |
| figure-eight-fox-cofactor | E | 否 | instance | E |
| meridian-filling-sphere | C | 是 | none | C |
| unknot-zero-surgery | C | 是 | none | C |
| mayer-vietoris-sequence | C | 是 | none | C |
| covering-space-classification | C | 是 | none | C |
| regular-cover-deck-group | C | 是 | none | C |
| trefoil-bracket-instance | E | 否 | instance | E |
| trefoil-jones-instance | E | 否 | instance | E |
| trefoil-alexander-instance | E | 否 | instance | E |
| hopf-smith-instance | E | 否 | instance | E |
| seifert-circle-band-euler | C | 是 | none | C |
| fox-certificate-soundness | A | 是 | complete | A |
| trefoil-presentation-equivalence | A | 是 | complete | A |
| kauffman-ri-normalization | A | 是 | complete | 新增 |
| free-word-normal-form | A | 是 | complete | A |
| free-group-universal-property | A | 是 | complete | A |
| presentation-universal-property | A | 是 | complete | A |
| ambient-isotopy-complement-homeomorphism | C | 是 | none | C |
| writhe-regular-isotopy | C | 是 | none | C |
| alexander-cover-chain-model | C | 是 | none | C |
| alexander-boundary-kernel-basis | C | 是 | none | C |
| fox-relator-consequence | C | 是 | none | C |
| laurent-integer-units | C | 是 | none | C |
| wirtinger-abelianization | B | 是 | partial | B |

源码SHA-256：ba23453e372f6e7672ebb05f0731537232801afaee1800d210f9aff6f7f77bc1。Lean/Mathlib固定4.24.0。结构检查不自动证明中文与Lean语义等价；项目代理逐项数学核读范围严格限于五条核心命题与受影响内容。真人教师/学生参与均为0。
