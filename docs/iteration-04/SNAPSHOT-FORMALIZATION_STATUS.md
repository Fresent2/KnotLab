# Lean 形式化状态

Lean `v4.24.0`，Mathlib `v4.24.0`。`npm run formal:verify` 建立本页的实证基础，随后用 `npm run data:export` 更新图谱。源文件、直接依赖和传递公理报告可在 [lean-audit.json](data/knowledge/lean-audit.json) 中核对。

「查定理」可按全名、短名或中文主题定位对应的说明。源位置索引逐项覆盖已审计声明。知识条目的静态审计和当前证书的实际回执都有各自的状态文字，后者随所选证书更新。[源码位置索引](data/knowledge/declaration-index.json) · [工作台范围](docs/limitations.md)

<!-- ITERATION04:START -->
## Iteration 04 · 当前状态（2026-12-04，America/Los_Angeles）

固定 Lean / Mathlib **4.24.0** 的本轮正式库已经实际重新构建：**327 个审计声明，其中 211 条 theorem**。相对原288/182，新增39个声明、29条 theorem；全部传递公理在原白名单 `propext`、`Classical.choice`、`Quot.sound` 内。最终 Lake 构建2943 jobs成功，并实际通过8份RII正反输入、9份单态接受输入、12份篡改拒绝输入。三份新模块分别以 `-DwarningAsError=true` 独立编译成功。[完整验证记录](docs/iteration-04/LEAN-VALIDATION.md) · [机器可读结果](evidence/iteration-04/lean/result.json)

| 本轮新模块 | 声明 / theorem | 精确范围 |
| --- | ---: | --- |
| [FoxDerivative.lean](formalization/KnotLab/FoxDerivative.lean) | 29 / 21 | 共同经线交换化Fox导数；自由消去；实际下降到Mathlib.FreeGroup；群级乘积、逆元、基本公式；正负Wirtinger行、重复标签及行和；2ⁿ平滑状态计数。 |
| [GroupCourse.lean](formalization/KnotLab/GroupCourse.lean) | 4 / 4 | 自由群与呈示群泛性质；自由消去终止；唯一约化代表。 |
| [FoxAlexanderExamples.lean](formalization/KnotLab/FoxAlexanderExamples.lean) | 6 / 4 | 实际三叶/八字Fox矩阵的余子式与单位归一化；固定实例E。 |

全库统一注册表当前有 **97 个去重教学定理**、6 个另计固定实例：完整中文证明70，完整匹配Lean陈述46，**A双重证明35/97（36.08%）**；B=11、C=24、D=27。原49个定理节点按同一口径回审为A=17、B=5、C=12、D=15。本轮新形式模块实际完成12条核心双重证明；旧正文补登记不当作新增数学证明。[逐项覆盖与识别边界](docs/iteration-04/THEOREM-COVERAGE.md) · [统一注册表](data/knowledge/theorems.json)

新Fox代码证明的是交换化导数，并已真正构造自由群上的函数；一般非交换群环Fox保留B。三叶关系的群元素消元引理不等于具体PresentedGroup同构，原教学节点因此仍为B。新矩阵E实例不替代一般Alexander余子式拓扑定理。没有新增自由绘图Jones/Fox实时Lean证书，也没有证明TypeScript实现全部精化正确。[Mathlib结构调查与未完成任务](docs/iteration-04/LEAN-PROOF-GAPS.md)

当前类型由实际已编译环境导出，包含原先可能被源码 `:=` 截断的完整let结论。原37份正式源/清单中35份逐字节保留，仅扩展根imports和Audit；新增3份模块。原正式证明模块、Main、工具链与锁文件均未改写。[逐文件保留核对](evidence/iteration-04/lean/source-preservation.json)

当前正式源 SHA-256：

```text
f3debf856c1605e3ee589b16f38521be0b335e960e80580200ec66893fe43975
```

下方 Iteration 03 及更早的原记录保留用于追溯，其中的旧计数、旧“本轮”叙述和旧哈希仅适用于该历史轮次。
<!-- ITERATION04:END -->

## 历史记录 · Iteration 03 状态（2026-12-03，America/Los_Angeles）

固定 Lean / Mathlib **4.24.0** 的正式库当前审计 **288 个声明，其中 182 条定理**。本轮新增三个模块，共 **61 个声明、40 条定理**；定义、带证明字段的群等价和课程文字没有混计为定理。`npm run formal:verify` 已真实完成 **2937 jobs** 的构建、公理审计，以及本机 checker 的 **29 份正反例**：8 份 RII、9 份单态接受输入、12 份篡改拒绝输入。三个新模块还分别以 `-DwarningAsError=true` 编译通过。[本轮真实核验](docs/iteration-03/lean-verification.md) · [机器可读结果](evidence/iteration-03/lean/result.json)

| 新模块 | 声明 / 定理 | 精确覆盖 |
| --- | ---: | --- |
| [Surgery.lean](formalization/KnotLab/Surgery.lean) | 42 / 26 | Wirtinger 关系消元与交换化；具体非交换 S₃ 换位见证；本原斜率与 Bézout；给定经纬线同调前提后的循环商；完整 Hopf 与奇异 Hopf 余核同构；具体 Smith 见证和受限矩阵合同。 |
| [PeripheralAlgebra.lean](formalization/KnotLab/PeripheralAlgebra.lean) | 5 / 3 | 交换子关系与交换性等价；给定外围整数映射后的核、商及首选纬线修正唯一性。 |
| [ClassicalCourse.lean](formalization/KnotLab/ClassicalCourse.lean) | 14 / 11 | 交叉行列式恒等式；正负卷曲 Laurent 因子；任意整数 writhe 下的条件性 Jones 补偿；三股局部 Burau 辫关系；任意有限方阵的条件性 Seifert 行列式互反公式及固定三叶算例。 |

本轮八节新增课程均接入与实际步骤相符的 Lean 代码；原有四章也增加了上述相应的代数证明。课程中完整的几何论证、采用文献的证明思路、精确算法结果、已审计声明与本次输入的接受回执仍分别标识。按步骤阅读代码及其前提，见 [Lean 课程指南](docs/iteration-03/LEAN_COURSE_GUIDE.md)；发现并修正的声明映射问题见 [数学交叉复核](docs/iteration-03/mathematical-review.md)。

### 当前形式化边界

新代码完整证明了它们实际类型中的代数命题。例如，`fillingQuotientEquiv` 构造 `ℤ/⟨p⟩ ≃+ ZMod |p|`，`hopfCokernelEquiv` 构造给定 Hopf 关系矩阵的余核同构；识别这些代数模型与某个流形的 H₁，仍需要课文所列的拓扑前提。`trefoilAbelianEquiv` 处理明确的整数表示商，并不单独证明任意图提取出的表示就是其纽结群。

`trefoil_noncommuting_permutations` 对 `Fin 3` 的两个相邻换位严格证明 `xyx=yxy=swap 0 2` 且 `xy≠yx`。这是课文 S₃ 算例的有限见证；表示群同态的构造、满射性与几何纽结群的识别仍是另外的论证，没有因这条有限计算被一并形式化。

van Kampen、第一维 Hurewicz、Mayer–Vietoris、纽结外部与外围结构的几何识别、一般整数手术呈现定理、任意 Kirby 操作、完整一般 Smith 算法及其浏览器执行正确性尚未由这三个模块形式化。原有完整 Jones 与一般 Alexander 的拓扑不变性也没有因新增局部代数恒等式而自动完成。[逐课覆盖范围](docs/iteration-03/mathematical-review.md)

### 已审计代码与当前输入回执

本轮**没有新增 Dehn 手术、手术矩阵或 Wirtinger 实验的实时 Lean 证书类型**。新实验可以阅读已编译、已审计的源码，并运行各自的精确整数计算；它们不会把静态声明显示为当前输入已获 Lean 接受。既有实时 checker 仍只处理受支持的 RII 与完整单态输入，必须实际调用并收到接受回执，才能显示该次输入已验证。纯静态站没有本机 Lean 服务。CLI 的 29 份执行结果不替代浏览器 HTTP 验收。[既有 checker](formalization/Main.lean) · [证据边界](docs/limitations.md)

### 固定版本与源码保留

所有新增声明的传递公理都在原白名单 `propext`、`Classical.choice`、`Quot.sound` 内。原有 32 份正式源码/固定清单逐字节不变，包括原证明模块、`Main.lean` 与锁定依赖；仅根导入和审计目录扩展，另新增三份模块，当前正式源及清单共 37 份。[源码比较](evidence/iteration-03/lean/source-diff.json) · [最终完整性核对](evidence/iteration-03/lean/integrity-final.json)

当前审计对应的形式源哈希为：

```text
4b1288d42c0b833c4d4387a7bf117beabf3e9acf6a15a6c51ca4c8c1630590b1
```

以下带轮次的记录用于历史追溯；其中的旧声明数、旧环境缺失与旧哈希不代表当前 Iteration 03 状态。

## 历史记录 · Iteration 02 的证据边界（2026-12-03，America/Los_Angeles）

Iteration 02 当时仅改变知识阅读布局及导航，没有新增 Lean 声明或改变数学约定。34 个 Lean 源与固定清单、正式数据和相关计算/桥接文件与恢复的 Iteration 01 包逐字节一致，见 [87 文件完整性核对](evidence/iteration-02/source-integrity.json)。这是源码完整性证据，不是重新执行 Lean。

Iteration 02 当时环境没有恢复 `.lake` 中的 checker，也未运行 `formal:verify`。三项真实 Lean 浏览器专项因缺少可执行文件明确跳过；普通静态/前端检查验证不可用提示，没有伪造接受。下面 Iteration 01 的真实构建、公理审计和回执仍作为历史记录保存。新机器的实时发布候选需要按固定工具链恢复后重跑对应检查。

## 历史记录 · Iteration 01 的重新核验（2026-12-03，America/Los_Angeles）

Iteration 01 当时在 Linux 中恢复固定 Elan 4.5.0 与 Lean/Mathlib 4.24.0，完成真实 `npm run formal:verify`：Lake 构建 2874 个任务成功；227 个声明、其中 142 条定理的传递公理均在既有白名单内；可执行检查器通过 8 个 RII 正反例、9 个单态接受例和 12 个单态篡改拒绝例。

与输入 ZIP 逐字节核对的 34 个项目 Lean 源与固定清单均未变化，审计 JSON 也相同。源哈希保持 `caa9e9a2921dfbdfac594f4ab7e26ba99c8644eb2c8c90812b2275adc7d0fe3a`。Iteration 01 当时增加 16 个中文教学条目，未增加形式化定理数。当时的 56 个条目中 32 个直接关联实际声明，其余按各自文献和证明范围显示。

生产预览另实际调用本机 HTTP 桥接：20 份输入得到 11 个接受与 9 个拒绝，没有模拟接受回执。界面也实际提交 RII、AAA 和 ABA，并验证换态、撤销/恢复以及倾斜投影后的旧状态处理。原有模拟延迟 HTTP 用例仅作为前端生命周期测试。详细命令、失败准备记录与重试见 [Lean 验证记录](docs/iteration-01/lean-verification.md) 与 [真实 HTTP 证据](evidence/iteration-01/real-lean/http-receipts.json)。

该阶段课程 Schema 开始允许纯文献课程的 `lean: []`，并强制非空定位引用和 `evidence.kind = literature`。`follow-components` 与 `crossing-arrows` 使用该路径；其余课程只列实际存在的声明，并明确局部覆盖。静态站不会执行本机 checker。ZIP 排除 `.lake` 和二进制，其他机器须先准备固定环境才能复验实时接口。

## 入门课程的可查依据

Iteration 03 时全库计数为 288 个声明、182 条定理；现行总数以本页 Iteration 04 首节为准。原有课程模块中的九条手算定理，以及正负 Burau 行定义、四端口对径和行更新互逆的源码继续保留；本轮三个新增模块补充其代数证明链。[课程 Lean 模块](formalization/KnotLab/LessonExamples.lean) · [逐条公理复核](docs/workbench-proposal/learning-path/LessonExamples.lean)

`generatorRows_cancel` 在任意交换环中假设 `t * u = 1`，证明对同一行的两格先应用正块后应用负块、以及按相反次序，都恢复原行。`trefoilCofactor` 验证正两股三层辫的余子式。任意当前矩阵仍由精确 Laurent 算法计算。本轮已证明实际三股 Burau 块的局部辫关系；任意股数统一嵌入、Markov 稳定化及其与经典 Alexander 的一般对应仍待证明。[课程范围与讲义](docs/workbench-proposal/learning-path/README.md)

## 闭辫四端口与平滑接线

| 声明 | 已证明的结论 |
| --- | --- |
| `PortDiagram.layerPort_injective` | 对每个合法有符号生成元，四个标准端口嵌入当前配对层时互不重合，底边按反序编号。 |
| `PortDiagram.localSmoothing_partner`、`localSmoothing_exponent` | 两种符号下，浏览器标准 A/B 端口规则与 Lean 层的伙伴相同。A 的指数为 1，B 的指数为 −1。 |
| `PortDiagram.smoothedCircleCount_eq` | 如果弧在端口上生成的连通关系与完整骨架的限制一致，且独立圆环数计全所有不含端口的分支，那么加入同一组局部平滑边后，压缩图与完整接线图的分支数相同。 |
| `PortDiagram.globalPort_injective` | 所有交叉索引和四端口的有序对可单射嵌入完整接线图的顶点。 |
| `PortDiagram.annularSkeleton_restore`、`openSmoothing_eq_wiring` | 在旁路贯通、全部接缝和环带闭合边构成的骨架上，加入指定的 A/B 配对得到完整平滑接线的连通关系。 |
| `PortDiagram.smoothedCircleCount_eq_annular` | 若端口弧确实反映骨架连通性，独立圈数也与不含端口的分支数一致，压缩端口图的闭环数等于 Lean 完整环带接线的闭环数。 |

## 单次平滑的可执行证明

| 声明 | 已证明的结论 |
| --- | --- |
| `FiniteConnectivity.partition_iff`、`countOutside_eq` | 可执行的分量标签相等恰好表示由输入边生成的连通关系。未在指定边界出现的标签数恰好为无边界端口的分支数。 |
| `PortDiagram.annularSkeletonEdges_eq` | 从闭辫逐层生成的旁路、接缝、末层贯通及闭合边给出既有环带骨架。 |
| `SmoothingCheck.portFit_sound` | 成功比较各端口之间的标签并核对独立圈数后，得到端口压缩定理的两个前提。 |
| `SmoothingWeight.coefficients_value` | 可执行的整数 Laurent 系数列表解释为精确的 $A^{a-b}\delta^{k-1}$。 |
| `SmoothingCheck.check_sound` | 对已接受的版本 1 输入，提交的旋转图可解码为与骨架相合的弧，并为这一完整 A/B 状态证明闭合圈数与 Laurent 项。 |

两个前提现在由 Lean 检查器针对每份输入计算并验证。浏览器数值投影与空间中心线的对应沿用数值检查。从 TypeScript 遍历算法直接推出所有合法输出都能通过这些检查的统一定理仍待建立，当前完整态和及 Jones 也仍使用 Worker 的结果。[端口骨架](formalization/KnotLab/PortDiagram.lean) · [本机单态核验](formalization/KnotLab/SmoothingCheck.lean)

历史上的端口模块阶段新增六条定理和四个导出定义，当时共计 203 个声明、125 条定理。现行总数见本页顶部。检查器的 8 个 RII 正反例已通过。[自动审计](data/knowledge/lean-audit.json)

## 任意股数的环带态和与 RII

| 声明 | 已证结论与适用范围 |
| --- | --- |
| `Gluing.verticalMatching_identity_left/right`、`Gluing.verticalCircles_identity_left/right` | 在任意宽度的相容边界上粘合贯通层，保持配对且无新增圆环。下单位律采用真实接缝图的反射。 [VerticalUnit.lean](formalization/KnotLab/VerticalUnit.lean) |
| `MatchingAlgebra.compose_single`、`compose_assoc`、`compose_unit_left/right` | Laurent 有限和上的乘法对任意相容矩形宽度双线性、结合，并有双侧单位。基底乘积的系数是新增圆环数决定的 δ 幂。固定股数得到一个含单位的代数。 [MatchingAlgebra.lean](formalization/KnotLab/MatchingAlgebra.lean) |
| `AnnularBraid.realize_expansion` | 二次商代数中的整段辫词展开经代数同态映为实际平面配对上的 Laurent 展开。 [AnnularBraid.lean](formalization/KnotLab/AnnularBraid.lean) |
| `StateWiring.annularCircles_eq`、`AnnularBraid.bracket_eq_wiredBracket` | 对任意正股数和合法生成元字，在每个平滑态保留完整的分层接线图与闭包边。其全图圆环数等于逐层压缩的圈数，逐态加权总和等于有限 Laurent 展开后的环带求值。 [StateWiring.lean](formalization/KnotLab/StateWiring.lean) · [AnnularStateSum.lean](formalization/KnotLab/AnnularStateSum.lean) |
| `AnnularBraid.invariants_of_check`、`wiredBracket_of_check` | Lean 检查器接受的闭辫 RII 证书使匹配模型下的 bracket 和归一化 Jones 分别相等。直接数完整闭合接线图得到的 bracket 也相等。 [AnnularBraid.lean](formalization/KnotLab/AnnularBraid.lean) · [AnnularStateSum.lean](formalization/KnotLab/AnnularStateSum.lean) |

拼接时逐层压缩仍可到达边界的路径。每个从边界脱离的圆环留下一个 δ 因子。结合律保证累计圆环数和最终配对与分组无关，所以复合可以双线性延拓。对单个平滑态，先于代数中乘开，再沿同列完成环带闭包，得到权重 `A^(a−b) δ^(c−1)`，其中 `c` 是完整闭合接线图的连通分支数。

合法逆交叉对在配对代数中等于单位贯通层。给定接受的证书，可靠性定理将输入变换转为准确的辫词重写。因此相同的前后上下文和环带闭包仍给出同一 bracket。两个交叉的符号和为零，归一化 Jones 也保持。Lean 模型的求值与浏览器实际端口图求值的比较仍依靠算法核对。

## 任意宽度的平面配对复合

下表命名空间省略 `KnotLab`。各行均为已编译的定理，包含导出的 elaborated 依赖与白名单公理记录。

| 声明 | 已证结论及范围 | 源文件 |
| --- | --- | --- |
| `MatchingSurgery.splice_noncrossing` | 圆盘边界上连接并删除一对相邻端点后，剩余配对依旧无交错。 | [MatchingSurgery.lean](formalization/KnotLab/MatchingSurgery.lean) |
| `Gluing.verticalMatching_represents`、`Gluing.exteriorNoncrossing` | 逐对消去任意宽度的接缝，得到真实外露连通关系，诱导对合无交错。允许空边界。 | [GluingPlanarity.lean](formalization/KnotLab/GluingPlanarity.lean) |
| `Gluing.verticalClosedWeight_eq` | 对非空外露边界，使用算法构造的配对计算归一化闭包权。每个已闭合内部环提供一个 δ 因子。 | [GluingPlanarity.lean](formalization/KnotLab/GluingPlanarity.lean) |
| `Gluing.tripleSetoid_assoc`、`Gluing.LoopMatching.stack_assoc` | 三层粘合图在顶点标签重结合后连通关系一致。任意两个拼接次序给出相同最终配对与累计圆环数，允许宽度为零或最终边界为空。 | [GluingAssociativity.lean](formalization/KnotLab/GluingAssociativity.lean) · [VerticalStack.lean](formalization/KnotLab/VerticalStack.lean) |
| `Gluing.LoopMatching.stack_turnback`、`BraidGluing.turnbackStack_closedWeight` | 任意宽度上，同一对相邻股的回接平方保留回接并产生一圈。在任意相容外部配对下由此多出因子 δ。 | [VerticalStack.lean](formalization/KnotLab/VerticalStack.lean) · [BraidGluing.lean](formalization/KnotLab/BraidGluing.lean) |

先按上层边界、下层边界排列所有端点。最内侧的接缝两端相邻。若它们本来互配，删除后那条分支成为内部环。若各有伙伴，则把原伙伴连起来。对每条保留弧，待删除的两端位于它的同一侧，因此接出的新弧也不会穿过保留弧。每次消去会压缩一段连通路径，保持剩余端点之间的连通关系。沿接缝归纳便得到整个复合。

三层中，先拼接哪两层只改变顶点标签的加括号方式和压缩次序。失去最后一个保留端点的连通分支成为内部环，后续拼接中只需累计它的计数。这个结果给出带圆环计数的配对复合的结合律。局部回接平方把两个接缝内的回接弧接成一圈，所有旁路弧贯通。

## 任意宽度的接缝与代数态和

| 定理 | 已证结论与条件 |
| --- | --- |
| `Gluing.stackDegree_eq` | 任意顶宽、接缝宽和底宽的两层配对，外露端点在粘合图中度数为 1，接缝端点度数为 2。 |
| `Gluing.boundaryClass_card_eq_two`、`exteriorPartner_involutive` | 每个含外露端点的连通分支恰有两个外露端点。诱导的无不动点对合精确表示整个外露连通关系。 |
| `Gluing.closedComponents_equiv`、`stackClosedComponentCount_eq` | 直接闭包的连通分支与既有内部环、压缩边界闭合后的分支之不交并等价。 |
| `Gluing.stackClosedWeight_eq` | 对非空外露边界，若给出的平面配对精确表示开放栈的外露连通关系，整个闭包的圆环权等于该配对的闭包权乘上已有内部环的 δ 幂。 |
| `Gluing.stackExteriorClosedWeight_eq` | 闭包权的通用引理。所需的无交错条件已由 `Gluing.exteriorNoncrossing` 对任意相容宽度证明。 |
| `Gluing.identityAbove_represents`、`identityAbove_noInternal`、`identityAbove_closedWeight` | 任意宽度的上层贯通与下层配对复合后恢复下层配对，且新增内部环数为零。 |
| `BraidMatching.loopCount_identity`、`loopCount_turnback` | 任意股数的贯通层与相邻回接层都是平面配对。它们分别以 n 与 n−1 个环作环带闭合。 |
| `BraidState.sum_stateProducts` | 二项平滑的逐层有序乘积等于对全部状态求和，即使在非交换半环中亦成立。 |
| `BraidState.universal_expansion_of_check`、`universal_invariants_of_check` | 任意股数的已接受 RII 证书保持非交换 Laurent 二次商代数中的整段展开。对该代数给定任一线性评价，保持其评价所得 bracket 与 writhe 归一化 Jones。 |

在一个含外露点的连通分支中，设外露点、顶点和边的数量为 `b`、`v`、`e`。握手引理给出 `2e=2v−b`，连通性给出 `e≥v−1`。因此 `b` 为正偶数且 `b≤2`，每个开放分支恰有两个外露端点。已经脱离边界的轮廓不会参与外部粘合，其他分支可用边界点的等价关系表示。

代数中每个回接算子满足 `Eᵢ²=δEᵢ`，逆交叉对相乘时回接系数 `A²+A⁻²+δ` 抵消。证明保留前后词序。`expand_of_step` 的数学结论对股数无上限，本机证书检查仍限六股和十二个交叉。

## 边界闭包与两股证书

| 声明 | 已证结论与适用范围 |
| --- | --- |
| `KnotLab.Tangle.loopCount_pos`、`loopCount_comm` | 非空共同边界粘合至少形成一个圆环，交换内外两侧保持圆环数。 |
| `KnotLab.Tangle.closeBasis_extraLoops` | 已经脱离边界的圆环贡献可与闭包圆环因子合并，并正确保留一个基准圆环。 |
| `KnotLab.Tangle.closeAgainst_congr` | 任意相容的非空边界上，逐配对系数相等的局部展开在同一外部有限展开下得到相同闭包值。 |
| `KnotLab.Tangle.closeAgainst_through_eq_twoStrand_close` | 通过实际计算两种配对的连通分支数，证明环带闭包的线性权为贯通乘 δ、回接乘 1。 |
| `KnotLab.Tangle.close_generator_inverse` | 合法逆交叉对的两种排列，在任意四端外部平面配对展开下可替换为贯通配对。 |
| `KnotLab.TwoStrand.bracket_of_step`、`writhe_of_step`、`jones_of_step` | 两股环带闭包的 bracket 和归一化 Jones 由 RII 保持。writhe 保持性适用于该组合关系的所有股数。 |
| `KnotLab.TwoStrand.invariants_of_check` | 通过 Lean 检查且为两股的 RII 证书，蕴含两侧 Lean 闭包模型中的 bracket 与归一化 Jones 分别相等。 |

关键推导是按配对合并状态，然后在线性闭包中计算圆环权。逆交叉对保持展开向量，闭包便保持 bracket。逆交叉对的符号和为零，故归一化用的 Laurent 单项式保持。`TwoStrand.lean` 中还核验了两股空词、正负单交叉、三叶结的精确 Jones 值以及一份被接受的实际插入证书。

## 已编译、已审计的声明

下表使用 `Braid`、`Certificate`、`TL` 表示 `KnotLab` 下的同名命名空间。空公理集记为 `∅`。

| 声明 | 数学内容 | 状态 | 公理 | 阶段核心 |
| --- | --- | --- | --- | --- |
| `Braid.Diagram` | 有向闭辫的股数和符号词 | 定义已编译 | ∅ | |
| `Braid.GeneratorValid` | 非零生成元作用于有界相邻股 | 定义已编译 | ∅ | |
| `Braid.Diagram.valid` | 实验室可接受的有限输入域 | 定义已编译 | ∅ | |
| `Braid.spliceInversePair` | 在给定位置拼入逆生成元对 | 定义已编译 | ∅ | |
| `Braid.ReidemeisterStep` | 同一辫上下文中的有向 RII 插入与消去 | 归纳关系已编译 | ∅ | |
| `Braid.ReidemeisterStep.reverse` | 每次 RII 可反向执行 | 定理已证 | ∅ | |
| `Certificate.Certificate` | 所提窗口及完整两侧图 | 定义已编译 | ∅ | |
| `Certificate.checkInsert` | 比较完整长词与所提拼接 | 定义已编译 | ∅ | |
| `Certificate.checkInsert_sound` | 成功拼接构成合法插入步骤 | 定理已证 | ∅ | |
| `Certificate.check` | 核对格式、边界、方向及整段连接 | 定义已编译 | ∅ | |
| `Certificate.check_sound` | 接受证书蕴含一条有向闭辫 RII 关系 | 定理已证 | `propext` | 是，受限证书可靠性 |
| `TL.Pairing` | 贯通、回接两种配对的线性坐标 | 定义已编译 | ∅ | |
| `TL.unit` | 贯通配对 | 定义已编译 | ∅ | |
| `TL.stack` | 拼接配对并计入回接产生的圆环 | 定义已编译 | ∅ | |
| `TL.crossing` | 由两权重定义局部 Skein 展开 | 定义已编译 | ∅ | |
| `TL.loopValue` | 局部圆环的代数权 | 定义已编译 | `propext` | |
| `TL.weight` | 复用 Mathlib 的 Laurent 单项式 | 定义已编译 | `Classical.choice`、`Quot.sound`、`propext` | |
| `TL.weight_inverse` | `A` 与 `A⁻¹` 相乘为单位 | 定理已证 | `Classical.choice`、`Quot.sound`、`propext` | |
| `TL.inverse_crossings` | 任意交换环中互逆权重的交叉抵消 | 定理已证 | `propext` | |
| `TL.r2_laurent` | 整数 Laurent 环中的局部 RII 等式 | 定理已证 | `Classical.choice`、`Quot.sound`、`propext` | 是，局部代数恒等式 |
| `TL.stack_assoc` | 两股配对拼接满足结合律 | 定理已证 | `propext` | |
| `TL.stack_unit` | 两股贯通配对是右单位 | 定理已证 | `propext` | |
| `TL.inverse_crossings_context` | 任意左右两股拼接上下文中可消去逆交叉对 | 定理已证 | `propext` | 辅助核心证明链 |

上表是 0.1 的基础声明。当前声明总数见本页首节，学院验收条目按任务书口径另行统计。证书执行测试使用 [8 个共同正反例](tests/fixtures/r2-cases.json)。核心声明的公理还由 [Audit.lean](formalization/Audit.lean) 中的 `#print axioms` 检查。本轮主要定理仅依赖白名单 `propext`、`Classical.choice`、`Quot.sound`。`TL.weight` 是 Mathlib 定义的薄包装，非计算标记仅用于其符号证明用途。

## 核心证明的直观

**局部 RII 恒等式**。用 `I` 表示贯通配对，用 `E` 表示回接配对。两处回接叠在一起产生一个圆环，故 `E²=δE`。展开互逆交叉后，贯通项的系数是 `AA⁻¹=1`，回接项的系数 `A²+A⁻²+δ` 抵消。拼接结合律把这一步放入两股上下文。到知识图谱搜索 `r2_laurent` 可看四种配对图和证明源码。

**证书可靠性**。将短侧辫词分成 `take offset` 与 `drop offset`，合起来恢复原词。若长侧的每一个生成元都符合重新拼接的结果，就能构造 `ReidemeisterStep.insert`。对消去证书，先在反向建立插入关系，再使用已证明的可逆性。工作台把真实检查结果与本条定理关联。

## 尚待证明

| 方向 | 待验证的数学命题 |
| --- | --- |
| 浏览器端口图 | 证明 TypeScript 遍历按定义总能生成正确的下一入射端和独立圈。当前两个前提通过 Lean 对具体提交的核验建立。 |
| 完整计算回执 | 证明可执行状态枚举的覆盖与重数，核验 bracket 总和及 writhe 的 Jones 校正。 |
| 一般平面图 | 从任意合法端口图推导局部分解与外部展开，证明整图态和及逐层配对算法的适用条件 |
| Reidemeister | 证明 RIII 的相邻回接关系与不变性，建立几何 RI 模型及其与已证 Laurent 卷曲因子、writhe 变化的对应，拓宽证书模型。条件性 RI 代数补偿已在本轮证明。 |
| Jones | 归一化的完整 Reidemeister 不变性、镜像变量取逆、组合模型与经典纽结的对应 |
| Alexander | 任意股数 Burau 块嵌入的统一辫关系、Markov 变化及闭包余子式与标准 Alexander 理论的对应；Seifert 矩阵的几何来源与选择无关性。三股局部关系、条件性行列式互反与固定三叶矩阵已证明。 |
| 二元 Kauffman | 独立 skein 理论、归一化、Dubrovnik 约定及 Jones 特化 |
| 拓扑识别与手术 | 形式化 van Kampen、Hurewicz、外部/外围同调识别及 Dehn、整数链环手术的几何呈现，接通已证代数商模型。 |
| Smith 与 Kirby | 一般 Smith 算法正确性/终止性、与浏览器执行的对应，以及实际柄滑动/一般 Kirby 图的合法性。固定矩阵见证和受限合同恒等式不替代这些证明。 |
