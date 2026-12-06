# Iteration 04 · Lean 范围、Mathlib 调查与后续证明义务

## 当前确实完成的对象链

本轮固定使用 Lean 4.24.0 与 Mathlib 4.24.0，未升级工具链。新模块 `formalization/KnotLab/FoxDerivative.lean` 从有向字的前缀递推开始，证明评价和导数对任意上下文中的相邻逆字母消去不变，然后通过 `Quot.lift` 构造 **Mathlib.FreeGroup 上的函数**。因此自由群级乘积、逆元与基本公式不只是形式字检查，也不只是固定三叶算例。

其值域是交换环 R，所有正经线映到同一个可逆元素 t，逆经线映到 u，前提为 tu=1。在整数 Laurent 环中取 u=t⁻¹，得到程序使用的共同经线交换化公式。一般非交换群环 ℤF 值的 Fox 微分仍是另一条证明任务。课程与注册表明确将这两个范围分开。

`GroupCourse.lean` 复用 Mathlib 的自由群、自由约化和 `PresentedGroup`，证明任意消去过程终止、每个等价类唯一约化代表、自由群泛性质，以及关系赋值延拓到呈示群的存在唯一性。这里的正式对象是已有的群和商群，没有重造一个没有联系的“教学自由群”。

`FoxAlexanderExamples.lean` 只证明当前实际三叶与八字余子式的符号行列式和单位归一化。这两个记录为 E，不计一般教学定理覆盖率。原有代数、环带态和、RII 和单态检查器源文件继续保留。

## 已实际查阅的 Mathlib 4.24 结构

固定 revision：`f897ebcf72cd16f89ab4577d0c826cd14afaafc7`。本轮在恢复后的 `.lake/packages/mathlib/Mathlib` 中按源路径及声明检索，证据在 `evidence/iteration-04/lean/mathlib-topology-search.txt` 和 `mathlib-existing-structures.txt`。以下是本轮核查到的可复用基础，不表示其上方所有经典定理已存在。

| 已有文件 | 当前用途或研究入口 |
| --- | --- |
| `GroupTheory/FreeGroup/Basic.lean` | 有向字的商、`FreeGroup.mk`、生成元、`FreeGroup.lift`；新 Fox 模块实际使用。 |
| `GroupTheory/FreeGroup/Reduce.lean` | 约化、唯一代表、基本消去关系；新自由群课程模块实际使用。 |
| `GroupTheory/PresentedGroup.lean` | 正规关系商、`toGroup` 与唯一性；新泛性质包装实际使用。 |
| `GroupTheory/Abelianization/Defs.lean` | 群交换化的正式结构；下一步应连接一般 Wirtinger 呈示。 |
| `Algebra/MonoidAlgebra/Basic.lean` | 非交换群环可用的基础；下一轮应在 `MonoidAlgebra ℤ (FreeGroup α)` 上构造真正的 Fox 导数。 |
| `Algebra/Polynomial/Laurent.lean` | 正式 Laurent 系数结构；原有 Jones/Seifert 模块继续使用。 |
| `AlgebraicTopology/FundamentalGroupoid/FundamentalGroup.lean` | 基本群、群胚及已有映射结构。 |
| `Topology/Covering.lean` | 覆盖映射的拓扑基础。 |
| `AlgebraicTopology/SingularHomology/Basic.lean` | 奇异同调基础；存在基础文件不等于已有当前课程全部同调定理。 |

检索还命中了 `CategoryTheory/Limits/VanKampen.lean` 的 **van Kampen colimit**、`Topology/Sheaves/MayerVietoris.lean` 的 **Mayer–Vietoris square** 和覆盖映射的 **Hurewicz fibration**。它们分别是范畴余极限性质、层论方形与提升性质，不能按名称直接当作课程需要的 π₁ van Kampen、奇异同调 Mayer–Vietoris 长正合列或 H₁≅π₁ᵃᵇ。按本轮固定版本路径和关键词核查，尚未找到能够直接导入并用于当前结外部证明的完整结论；这是一份有限检索记录，不是对整个 Mathlib 的不存在性定理。

## 优先推进的精确缺口

### 1. 非交换群环 Fox 微分

目标是在 `FreeGroup α → MonoidAlgebra ℤ (FreeGroup α)` 上构造 Dⱼ，满足 Dⱼ(gh)=Dⱼ(g)+gDⱼ(h)，其中第二项是真正群环左乘。先在字上使用 `MonoidAlgebra.single` 构造前缀贡献，再证明两种相邻逆对消去，下降到自由群。之后证明逆元公式、基本公式及其沿经线群环同态的交换化等于本轮 `groupDerivative`。

已有子引理：本轮完整的字/自由群交换化证明给出了归纳与商下降的组织；但其 `CommRing` 假设不允许直接把非交换群环塞入。不得通过把群环假定交换来消除关键困难。注册表 `fox-product-rule`、`fox-free-cancellation`、`fox-fundamental-identity` 保持 B。

### 2. 一般 Wirtinger 呈示及三叶呈示同构

先形式化有限单分支四端口图上的最大下穿弧、局部共轭关系和关系字。证明零交叉时恰保留一个生成元；一般图的关系图按单分支方向连通。然后用 `Abelianization` 与 `PresentedGroup` 构造到 ℤ 的互逆同态。现有 `Surgery.conjugation_abelianizes` 只覆盖一条关系中的代数等式。

三叶关系的代数消元已经有完整 Lean 引理，但当前没有把这些引理实例化成两个指定 `PresentedGroup` 的互逆同态。因原 `trefoil-group` 教学节点含“呈示可消去 z”的结论，它保留 B；不能靠新增一个泛性质包装就声称这个具体群同构已编译。

几何 Wirtinger 定理还需把上述抽象呈示群与真实 `π₁(S³\K)` 识别。它依赖适当开覆盖、交叉处局部粘合、基点路径以及一般 van Kampen。有限群呈示输出也不等于解决群同构判定。

### 3. Alexander 覆盖模与余子式定理

先证明经线无限循环覆盖的胞腔链边界：∂₁=(t−1,…,t−1)，∂₂由交换化 Fox 矩阵给出，并明确行列约定。将呈示复形覆盖的 H₁ 与结外部覆盖的 H₁ 作为 Λ 模对应；需要相容的经线共轭/甲板作用，不只是底层阿贝尔群同构。

纯代数近期目标包括：Λ 为整环时 `ker ∂₁` 以 eⱼ−eₙ 为基；正规冗余关系给出 Fox 行线性冗余；在这些条件下余子式呈示绝对 Alexander 模。真实平面 Wirtinger 表示的关系冗余要另证。不得由每行和为零推断任意关系行都可删。

最后证明模的阶、合法删行列、Tietze 变化或相应不变性，再连接 Δ。当前 `alexander-cofactor-theorem` 使用明确拓扑条件；有限实例行列式不替代这条一般定理。多分支链环不能沿用本轮单结对称归一化规则。

### 4. Laurent 单位与规范代表

课程已给整数 Laurent 单位恰为 ±tᵏ 的支撑端点证明，及对称且 Δ(1)=1 代表的唯一性。下一轮应在 Mathlib `LaurentPolynomial ℤ` 上证明单位刻画、最低/最高指数的单位平移以及对称代表唯一性。单结 Δ 的对称性和在1处取值条件来自另外的拓扑/Seifert 定理；不能在 Lean 中把待证对称性作为未披露前提。

### 5. 一般图 Jones 与拓扑对应

本轮 n 个标签交叉的状态集合基数为 2ⁿ 已有完整形式证明。原有正式代码也保留真实有限连通、闭辫环带态和、外部配对 RII 及条件 RI 标量补偿。下一步需要一般平面旋转图的合法局部盘、真实 RIII 对照、状态镜像双射和完整归一化不变性。

已有局部代数等式不能同时提供一般图平面嵌入、几何 Reidemeister 定理和光滑/驯链环环境同痕的完整形式化。`reidemeister-theorem`、`jones-topological-invariance` 等仍显示实际缺口。

### 6. Dehn、同调、Smith 与 Kirby

已有条件整数商、外围映射核、Bézout、固定 Hopf 余核与矩阵合同恒等式继续有效。要得到完整拓扑定理，需形式化结外部 H₁、首选纬线的零同调、填充群的正规商和 Hurewicz 的对应。一般整数链环手术与几何 Kirby 操作还需要实际边界/柄附着模型。给定 Smith 分解后的商分解与一般 Smith 算法终止/正确性是不同任务。

## 计算实现与实时证书的边界

本轮没有新增自由绘图 Jones 或 Fox–Alexander 的实时 Lean 证书类型。已经编译的 Fox 引理并未证明 TypeScript 的线段相交、端口排序、最大弧提取、Laurent 运算或子集行列式实现与正式定义逐步精化。一般 Fox 结果显示其精确计算账本，不显示虚构的“当前输入 Lean 已接受”。

下一轮可先建立一个严格限额的 Fox 字/矩阵证书：绑定当前组合图、方向与上下穿版本；由 Lean 重新检查最大弧关系、各前缀行、删行列及精确行列式，再显示接受回执。数学关系检查不自动证明几何提取正确；证书范围须逐项标注。至少加入真实接受、系数篡改、交叉符号篡改、旧输入键、矩阵尺寸与重复生成元的拒绝测试。

既有 RII 与完整单态证书仍由同一个正式 checker 处理，本轮重新运行其29个正反 CLI 用例。静态站不含本机 Lean 服务；下载源码、查看当前审计与实际请求本机验证是不同操作。

## 维护约束

任何新 A 必须同时有完整数学陈述、全部假设、可独立阅读的中文证明和相匹配的实际编译类型。若只有子引理，则 B；仅完整纸面论证则 C；证明提纲则 D；固定有限例则 E。所有未完成项继续留在注册表，不能为提高比例移出分母。

优先复用本报告列出的 Mathlib 对象。未完成草稿可在研究目录写精确任务说明，但不以 `sorry`、`admit` 或自定义 `axiom` 纳入正式 imports 和 audit。每次修改正式源码，必须先实际构建、公理审计和 checker 正反核验，再重建注册表和覆盖报告。
