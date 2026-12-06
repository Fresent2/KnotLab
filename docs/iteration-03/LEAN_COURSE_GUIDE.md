# 新课程的 Lean 证明阅读指南

本轮完整证明代码在 [`Surgery.lean`](../../formalization/KnotLab/Surgery.lean)、[`PeripheralAlgebra.lean`](../../formalization/KnotLab/PeripheralAlgebra.lean) 与 [`ClassicalCourse.lean`](../../formalization/KnotLab/ClassicalCourse.lean)。课程与知识条目引用实际声明；从声明入口可以查看精确假设、完整证明和编译审计。整个文件使用固定 Lean/Mathlib 4.24.0，未引入项目自定义公理或未完成证明。

## 先区分证明的两层

拓扑层回答“这个几何对象为什么具有这个群或同调表示”。代数层回答“给定这个表示，如何严格求出群、关系和同调”。新文件主要完整验证第二层；van Kampen、Hurewicz 的一维结论、纽结外部的经纬线识别、Dehn 填充与整数手术表示定理仍由课程中的文献证明提供。不能把一个代数商群等价解释为整个手术构造已经形式化。

## 从课程到声明

下表名称都以 `KnotLab.Surgery.` 开头。声明是定理还是带完整证明字段的等价构造，以实际 Lean 类型为准；两者都经过编译与公理审计，但统计时分别计数。

| 学习问题 | 直接阅读的 Lean 声明 | 实际覆盖范围 |
| --- | --- | --- |
| 环面中的交换子关系意味着什么？ | `torus_commutator_iff` | 对任意群证明交换子为单位等价于两个元素可交换；不把环面的拓扑群表示作为已形式化输入。 |
| 首选纬线的经向修正为何唯一？ | `peripheralHom`、`peripheral_kernel`、`peripheralQuotientEquiv`、`preferred_longitude_unique` | 给定边界整数映射 `(a,b)↦a+kb`，完整求核、商及纬向系数固定为 1 时的唯一性；边界映射的几何识别依赖 Mayer–Vietoris。 |
| 为什么交换化让共轭的经线相同？ | `conjugation_abelianizes`、`wirtinger_abelianizes` | 对任意到交换群的同态成立，假设中明确给定交叉关系。 |
| 三叶结的三生成元表示如何化简？ | `trefoil_wirtinger_iff`、`trefoil_third_relation` | 消去第三个生成元得到 `xyx=yxy`，并证明遗漏的第三个关系可推出。几何图到表示是另外一步。 |
| 哪个具体非交换像说明交换化会损失信息？ | `trefoil_noncommuting_permutations` | 对 `Equiv.Perm (Fin 3)` 中 x=`swap 0 1`、y=`swap 1 2`，核验 `xyx=yxy=swap 0 2` 且 `xy≠yx`。0、1、2 对应课文 1、2、3；表示群到 S₃ 的同态构造、满射性及拓扑群识别不是本条类型的结论。 |
| 三叶结的交换化为何是一个自由整数生成元？ | `trefoil_abelian_relation`、`trefoil_additive_relation`、`trefoil_relation_kernel`、`trefoilAbelianEquiv` | 不止验证一个等式：显式构造 `ℤ²/⟨(1,−1)⟩ ≃+ ℤ`，使用指数和映射及其核。 |
| 为什么 `(p,q)` 和 `(-p,-q)` 描述同一条无向斜率？ | `primitive_neg_iff`、`slope_neg_relation`、`peripheral_slope_inverse` | 本原性保持及对应群元互逆。后一条只要求两个外围群元可交换，不要求整个纽结群交换。 |
| 本原斜率能否补成环面的整数基？ | `bezout_completion` | 从 `gcd(p,q)=1` 构造整数 `r,s` 使 `ps−qr=1`。这是代数基的补全；定向边界粘合另行约定。 |
| 非本原输入和一般分数是否处理正确？ | `nonprimitive_two_four`、`primitive_five_two` | 固定算例的精确判定。网页一般输入由独立 BigInt 算法处理，未因此自动产生实时 Lean 回执。 |
| 为什么手术的一阶同调关系不含 q？ | `filling_relation`、`filling_kills_iff` | 假设首选纬线在外部一阶同调中为零，再消去 `q[λ]`。零纬线前提未被省略。 |
| 手术同调的代数商群是什么？ | `fillingQuotientEquiv`、`zeroFillingEquiv`、`filling_class_zero_iff` | 构造 `ℤ/⟨p⟩ ≃+ ZMod |p|`；包含负 p 与 p=0，其中 `ZMod 0` 是整数。 |
| p=1 可以得到什么结论？ | `unit_filling_trivial` | 该一阶同调的代数商群是平凡群。不能推出基本群平凡或流形为三维球面。 |
| (2,2)-标架 Hopf 链环为何给出 ℤ/3？ | `hopf_smith_factorization`、`hopf_unimodular`、`hopf_kernel`、`hopfCokernelEquiv` | 显式整数可逆行列变换，并完整构造 `ℤ²/im(A) ≃+ ZMod 3`；不只比较行列式。 |
| 奇异矩阵为何会留下自由部分？ | `singular_hopf_factorization`、`singular_hopf_kernel`、`singularHopfCokernelEquiv` | 对 `A=[[1,1],[1,1]]` 构造 cokernel 与整数群的等价。 |
| 柄滑动如何改变链接矩阵？ | `slide_congruence`、`slide_inverse` | 对任意整数参数证明 `PᵀAP` 的四个分量以及 P 的整数逆。它描述基变换的代数结果，不是任意图形操作合法的证明。 |

## 原有四章的新增代码

以下名称以 `KnotLab.ClassicalCourse.` 开头。

| 课程步骤 | 声明 | 形式化边界 |
| --- | --- | --- |
| 交叉符号在镜像/反向下变化 | `crossing_swap`、`crossing_reverse_one`、`crossing_reverse_both` | 验证平面有序切向量的行列式恒等式；几何图与切向量的对应仍须满足课文的正则投影假设。 |
| 正负 RI 卷曲的 bracket 乘子 | `positive_curl_factor`、`negative_curl_factor` | 真实 Laurent 环中的 `−A³`、`−A⁻³` 局部代数恒等式。 |
| writhe 如何抵消卷曲 | `normalization_successor`、`positive_curl_normalization`、`negative_curl_normalization` | 对任意整数 writhe 及任意 Laurent 多项式成立；局部几何确实产生该乘子和 writhe 变化仍是前提。 |
| Burau 表示为何符合局部辫关系 | `burau_braid_relation` | 对任意交换环、任意参数 t，验证两个实际 3×3 块的三重乘积恒等。未证明全部嵌入维数与 Markov 闭包不变性。 |
| Seifert 型多项式的互反关系 | `seifert_reciprocity` | 对任意有限方阵 S，在 `tu=1` 下严格证明 `det(S−tSᵀ)=(-t)^n det(S−uSᵀ)`；n 是矩阵大小。若来自亏格 g 的曲面，n=2g，但这一几何输入单独说明。 |
| 用曲面矩阵独立核对三叶结 | `trefoil_seifert_polynomial` | 对课程给定的 S=[[-1,0],[1,-1]] 得 `1−t+t²`。没有宣称任意结的曲面算法已完成。 |

## 自己运行

先按根目录 README 恢复 Elan 及固定工具链。然后在项目根目录执行：

```sh
npm run formal:prepare
npm run formal:verify
npm run data:export
```

只重新检查新课程文件时，在 `formalization/` 中执行：

```sh
lake env lean -DwarningAsError=true KnotLab/Surgery.lean
lake env lean -DwarningAsError=true KnotLab/PeripheralAlgebra.lean
lake env lean -DwarningAsError=true KnotLab/ClassicalCourse.lean
```

`formal:verify` 会编译整个项目与本机检查器、扫描项目正式声明、核验公理白名单，再实际运行原有 RII 与单态证书的正反例。新课程的静态证明与旧证书检查器不是同一个功能：本轮没有给 Dehn 实验添加浏览器输入的实时 Lean 证书接口。随包的静态网页可以阅读这些证明，不能假称自己在浏览器里执行了 Lean。

## 复核方式

尝试删除关键假设，观察证明是否还能通过，例如删除外围群元的交换性，或删除 `filling_relation` 的首选纬线为零条件。比较 `unit_filling_trivial` 的精确结论与课程中的拓扑结论，练习识别哪些推理依赖额外的几何定理。一般 Smith 算法的完整形式化、纽结外部的几何识别及通用 Kirby 演算继续列为未完成项。

## 使用的 Mathlib 接口

实际核对的是锁定提交 `f897ebcf72cd16f89ab4577d0c826cd14afaafc7` 的源代码：

- [整数商群与 ZMod 的等价](https://github.com/leanprover-community/mathlib4/blob/f897ebcf72cd16f89ab4577d0c826cd14afaafc7/Mathlib/Data/ZMod/QuotientGroup.lean)：`Int.quotientZMultiplesEquivZMod`、p 的绝对值与商群之间的桥接。
- [商群第一同构定理](https://github.com/leanprover-community/mathlib4/blob/f897ebcf72cd16f89ab4577d0c826cd14afaafc7/Mathlib/GroupTheory/QuotientGroup/Basic.lean)：`quotientKerEquivOfRightInverse`。本项目显式提供右逆，没有只断言商群同构。
- [整数 Bézout 系数](https://github.com/leanprover-community/mathlib4/blob/f897ebcf72cd16f89ab4577d0c826cd14afaafc7/Mathlib/Data/Int/GCD.lean)：`Int.gcdA`、`Int.gcdB` 与 `Int.gcd_eq_gcd_ab`。
- [可交换群元的整数幂](https://github.com/leanprover-community/mathlib4/blob/f897ebcf72cd16f89ab4577d0c826cd14afaafc7/Mathlib/Algebra/Group/Commute/Basic.lean)：`Commute.zpow_zpow`，用于外围群元的反向斜率关系。

这些是实际依赖的形式化库接口；它们不能替代课程中关于几何对象的原始文献来源。
