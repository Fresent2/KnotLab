# Iteration 05：精确的形式化边界与后续义务

本页区分“检查器已经执行”“某个数学子步骤已形式化”和“完整拓扑定理已形式化”。完整教学覆盖统计由统一 theorem registry 的 A/B/C/D/E 状态给出；没有删除未完成条目，也没有收缩旧条目的陈述来提高覆盖率。

## 1. 本轮真正补上的接口

**当前 Fox 声明的代数可靠性。** `FoxAlgebra` 的稀疏整数 Laurent 运算及 Laplace 行列式拥有 Mathlib 环与 `Matrix.det` 语义证明。`FoxCheck.check_sound` 将当前接受声明的实际关系字连接到自由群导数、矩阵、固定余子式和精确结果；`check_unit` 证明规范乘子是实际 Laurent 单位。

**当前有限分配的全覆盖与唯一性。** `FoxCoverage` 的可执行检查只检查计数、范围与无重复，由 Lean 推出完整编号排列及唯一所有者。它已实际接入 `FoxDiagram.presentation?`，不是一个未被运行路径使用的孤立定理。接受回执具有全部真实有向弧/交叉端口的唯一生成元归属。

**三叶两个实际群呈示的具体同构。** `TrefoilPresentation` 构造 Mathlib `PresentedGroup` 之间的两个同态并证明互逆，包含消去的第三个生成元的像。原有只有群元素等式的消元引理继续保留并成为新证明的子步骤。

## 2. 当前证书仍没有完成的部分

| 接口 | 现在已经具备 | 仍须证明的精确内容 |
|---|---|---|
| 几何坐标 → Diagram | 数值一般位置检查、方向/交叉选择、完整键绑定、HTTP 重提取 | 在明确几何模型中证明横截检测、交叉次序、上下穿与平面旋转系统确实代表输入嵌入；当前浮点容差检查不是此定理 |
| 合法 Diagram → 最大 Wirtinger 弧 | 独立有界追踪、方向检查、每个实际弧/端口的接受后唯一归属 | 证明对所有满足完整输入假设的图追踪一定终止并接受，所得段恰是下穿切分的最大弧，以及所有局部关系的几何含义 |
| 生成弧和关系 → 补空间群 | 实际关系字、抽象 `PresentedGroup`、自由群及商群泛性质 | 构造结外部、经线和开覆盖，证明相应呈示与 `FundamentalGroup` 的具体同构 |
| Fox 原规则 | 任意交换系数环中共同经线交换化版本；已下降到 Mathlib `FreeGroup` | 非交换整数群环 $\mathbb Z[F]$ 上完整 Fox 导数、增广理想及相关普遍性质；当前不能称为完整非交换 Fox 理论 |
| 逐字贡献 → 导数 | 所有前缀字段和贡献实际重算，矩阵有自由群导数语义证明 | 把前端逐行贡献表本身进一步形式化为前缀求和定理；当前可靠性主定理直接证明最终矩阵，不宣称每个展示步骤都已有独立语义定理 |
| Fox 矩阵 → Alexander 模 | 标准关系矩阵及精确余子式 | 无限循环覆盖、提升胞腔、边界映射与 $H_1$ 的识别；证明标准 Wirtinger 冗余关系及删行列的适用条件 |
| 原式 → 拓扑不变量 | 精确单位因子、对称性和 $\Delta(1)=1$ 的可执行检查 | 证明不同合法余子式给同一个单位类、规范代表的一般唯一性及完整拓扑不变性；输入不能扩大到任意有限群呈示或多分支链环 |
| 浏览器算法 → Lean 算法 | 独立算法对当前提交值的实际接受/拒绝 | TypeScript 源码相对 Lean 规范的整体精化证明；当前接受回执不能扩大为所有浏览器执行都已形式化 |

这些缺口不影响已证明的条件结论：只要当前精确检查器接受，提交的字列表、矩阵和余子式确实具有所声明的代数语义。它们限制的是进一步的几何与拓扑解释。

## 3. RI 与 Seifert 实验的边界

本轮自由图 RI 使用真实局部圆盘检查、控制点替换和组合见证。它不把任意拖点当作环境同痕，也不依赖多项式相等来判定合法性。既有 `ClassicalCourse.positive_curl_normalization`、`negative_curl_normalization` 已证明 Laurent 因子与 writhe 的一般代数补偿；还没有把本轮每个几何圆盘见证接入一个完整 Lean 环境同痕构造。自由图 RI 不复用旧闭辫 RII 回执冒充自己的证明。

当前 Seifert 实验展示有向平滑圈、交叉对应的带、圈带关系和其图论数据。完整 Seifert 矩阵还需要实际曲面一阶同调基、方向、正推离、嵌入与链接数的构造及可靠性。固定三叶/八字矩阵的旧符号等式不成为任意用户图的 Seifert 矩阵证明。

## 4. 固定 Mathlib 4.24.0 的实际调查

本轮直接核读固定 checkout，没有从名称猜测结论已经存在。可复用的基础包括：

- `Mathlib/GroupTheory/FreeGroup/Basic.lean`、`Reduce.lean`：自由群、约化与泛性质。
- `Mathlib/GroupTheory/PresentedGroup.lean`：正规闭包商、关系延拓和同态的生成元唯一性；新三叶同构实际使用这些定义。
- `Mathlib/Algebra/Polynomial/Laurent.lean`：整数 Laurent 环、单项式和单位。
- `Mathlib/LinearAlgebra/Matrix/Determinant/Basic.lean`：一般行列式和 `Matrix.det_succ_row_zero`；新精确算法的可靠性直接使用后者。
- `Mathlib/AlgebraicTopology/FundamentalGroupoid/FundamentalGroup.lean`：基于路径同伦群胚的基本群，以及沿路径变换基点的同构。
- `Mathlib/Topology/Covering.lean`、`Topology/Homotopy/Lifting.lean`：覆盖映射与提升相关基础。
- `Mathlib/AlgebraicTopology/SingularHomology/Basic.lean`：奇异链复形、奇异同调函子和全不连通空间的计算。

在该固定版本的 `Topology/Homotopy` 与 `AlgebraicTopology` 模块中，本轮检索没有找到可直接连接上述结外部模型的几何 Wirtinger、Seifert–van Kampen、第一 Hurewicz 或普通奇异同调 Mayer–Vietoris 的所需完整结论。这是所核读范围内的接口调查，不能据此宣称 Mathlib 没有代数拓扑基础。

特别需要避免同名误判：`CategoryTheory/Limits/VanKampen.lean` 讨论范畴论 van Kampen 余极限；`Topology/Sheaves/MayerVietoris.lean` 和 `CategoryTheory/Sites/MayerVietorisSquare.lean` 讨论层论方块结构。后者的模块说明仍把相应长正合列作为后续目标。这些对象不能直接冒充课程中基点基本群的 van Kampen 定理或奇异同调 Mayer–Vietoris 序列。覆盖映射是 Hurewicz fibration 的结论，也不是 $\pi_1(X)_{\mathrm{ab}}\cong H_1(X;\mathbb Z)$。

## 5. 下一轮推荐的可审查义务

1. **前缀贡献表语义。** 对任意有符号自由字证明贡献表按生成元累加等于现有 `groupDerivative`，并将当前 `traceSteps` 的所有字段连到该定理。
2. **弧追踪的全正确性。** 在已明确的有限有向四端口结构中证明下穿切分的终止性、最大性、端点关系及输出覆盖；保留“接受蕴含正确”和“所有合法输入都能接受”的区别。
3. **精确几何 RI 接口。** 选择可形式化的有理折线/局部圆盘模型，从明确隔离条件构造局部嵌入变形，证明生成的组合对应与代数 RI 因子；不把输入条件写成待证结论本身。
4. **标准呈示与覆盖链复形。** 先定义所需结外部或呈示复形，证明经线交换化对应的覆盖，再识别 Fox 边界映射。这是 Alexander 拓扑解释的实质工作。
5. **三叶具体群的进一步用途。** 在现有 `equivalence` 上构造非交换有限群商、经线对应与其他可检查映射；几何识别没有完成前仍明确属于抽象呈示层。
6. **手术与一般拓扑。** 分别推进边界经纬线、填充斜率、van Kampen 商关系、同调余核与三/四维几何识别。旧 Smith 和交叉形式的代数定理不能替代这些拓扑接口。

高级条目继续保留在库中，并按自然语言证明与 Lean 的真实范围标记 B/C/D；有限数值或固定矩阵计算仍标 E。教师、学生实际试用人数为 0，代理审查不计为真人教学验证。
