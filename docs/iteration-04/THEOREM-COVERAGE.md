# Iteration 04 · 定理覆盖与逐项审查

本报告由当前 `data/knowledge/theorems.json` 生成。数学审查决策的可编辑来源是 `scripts/author-theorem-reviews.py` 及其产物 `data/knowledge/iteration-04/theorem-review.json`；课程正文来自 `curriculum.json`，原知识节点与原证明来自 `nodes.json`、`teaching.json`。它不是把 Lean 声明数量换成教学定理数量。

## 当前结果

| 口径 | 本轮发布数据 |
| --- | ---: |
| 注册表总记录（含实例） | 103 |
| 去重独立教学定理 | 97 |
| 完整自然语言证明 | 70 |
| 与完整陈述匹配的 Lean 证明 | 46 |
| A：完整双重证明 | 35 |
| B：自然语言完整、仅部分形式化 | 11 |
| C：自然语言完整、尚待形式化 | 24 |
| D：自然语言证明尚未完成 | 27 |
| E：固定计算实例，另计 | 6 |
| 双重证明覆盖率 | 35/97 = 36.08% |
| 正式审计声明 / 其中 theorem | 327 / 211 |

完整 Lean 数大于 A 数，是因为部分旧中文材料仍只给证明结构。即使相应正式定理已经编译，这些记录也保持 D，直到中文论证足以让具有前置知识的读者完整阅读。E 不计入教学定理分母；固定三叶矩阵和固定八字矩阵符号恒等式不能冒充一般 Alexander 定理。

## 恢复基线与增量

原 ZIP 的盘点保存于 [baseline-inventory.json](../../evidence/iteration-04/lean/baseline-inventory.json)，包含全部 75 个原节点 ID、49 个定理类节点 ID、32 个原课 ID、12 处原课程显式 theorem 段及原审计计数。所有这些 ID 和原声明均保留。

| 原 49 个独立教学节点，按同一标准回审 | 数量 |
| --- | ---: |
| A | 17 |
| B | 5 |
| C | 12 |
| D | 15 |
| 原节点自然语言完整 / Lean 完整 / 双重完整 | 34 / 28 / 17 |

本轮真正新增并完成范围匹配的核心双重证明为 **12 项**；新正式模块合计 **39 个声明、29 条 theorem**，使旧 288/182 增至 327/211。这两个增量不相互替代：多个技术引理可组成同一教学定理。

注册表同时补登记了旧正文中已有的数学结论，例如四端口对合、Burau 三股关系、Seifert 型行列式互反、Smith 给定分解的余核公式。这些“新登记”不算新发现或新形式化。`baseline.expandedInheritedReview` 表示**本轮对继承命题的当前覆盖审查**，并不是原包没有统一注册表时的历史覆盖率。不能以现在的扩充分母直接减去旧49得到本轮新增数学定理数。

## 本轮 12 个完整对应的核心定理

| 唯一 ID | 教学陈述 | 实际正式声明（同一命名空间下） |
| --- | --- | --- |
| `fox-wirtinger-row` | Wirtinger关系的Fox矩阵行 | `KnotLab.FoxDerivative.wirtinger_positive`<br>`KnotLab.FoxDerivative.wirtinger_negative` |
| `abelianized-fox-generator-rules` | 交换化 Fox 导数的生成元公式 | `KnotLab.FoxDerivative.derivative_nil`<br>`KnotLab.FoxDerivative.derivative_positive`<br>`KnotLab.FoxDerivative.derivative_negative` |
| `abelianized-fox-product-rule` | 交换化 Fox 乘积规则（自由群级） | `KnotLab.FoxDerivative.value_append`<br>`KnotLab.FoxDerivative.derivative_append`<br>`KnotLab.FoxDerivative.groupDerivative_mul` |
| `abelianized-fox-free-cancellation` | 交换化 Fox 导数在自由消去下不变 | `KnotLab.FoxDerivative.inverse_letter_value`<br>`KnotLab.FoxDerivative.value_cancel`<br>`KnotLab.FoxDerivative.derivative_cancel`<br>`KnotLab.FoxDerivative.derivative_cancel_context` |
| `fox-free-group-descent` | 交换化 Fox 导数下降到自由群 | `KnotLab.FoxDerivative.groupDerivative`<br>`KnotLab.FoxDerivative.groupDerivative_mk` |
| `abelianized-fox-inverse-rule` | 交换化 Fox 逆元规则 | `KnotLab.FoxDerivative.groupDerivative_inv` |
| `abelianized-fox-fundamental-identity` | 交换化 Fox 基本公式（自由群级） | `KnotLab.FoxDerivative.letter_fundamental`<br>`KnotLab.FoxDerivative.fundamental_identity`<br>`KnotLab.FoxDerivative.group_fundamental_identity` |
| `fox-row-sum-zero` | Wirtinger–Fox 矩阵行和为零 | `KnotLab.FoxDerivative.wirtinger_row_sum` |
| `smoothing-state-count` | n 个交叉恰有 2ⁿ 个完整状态 | `KnotLab.FoxDerivative.smoothing_state_count` |
| `free-word-normal-form` | 命题：每个自由字恰有一个约化代表 | `KnotLab.GroupCourse.reduced_representative_unique`<br>`KnotLab.GroupCourse.free_reduction_terminates` |
| `free-group-universal-property` | 定理：自由群的泛性质 | `KnotLab.GroupCourse.freeGroup_universal` |
| `presentation-universal-property` | 命题：关系赋值的充要条件 | `KnotLab.GroupCourse.presentedGroup_universal` |

新 Fox 模块构造的是**所有正经线取同一个可逆值 t 的交换化 Fox 导数**。它先定义有向字的前缀递推，证明任意上下文自由消去兼容，再用 `Quot.lift` 真正下降到 Mathlib 的 `FreeGroup`；乘积、逆元及基本公式均在该实际群上成立。一般非交换群环 ℤF 值的 Fox 定理另保留为 B。二者的数学对象、值域和教学 ID 分开记录。

## 如何识别与去重

1. 遍历全部正式知识节点，强制纳入每个 `theorem`、`proposition`、`lemma`；不得因未证明而删除。
2. 遍历全部课程 `sections`：显式定理类段落以及任何带 `theoremId` 的正文或证明都必须能解析。当前保存 **114 处带位置的引用**；同一结论的定理段、证明段和另一课引用合并到同一 ID。
3. 人工核读旧短课、算例和定义旁的实质性命题，使用审查源显式补登记。每条记录保留 `occurrences`（课 ID 与 section ID）、来源、完整陈述、假设、步骤与缺口。
4. 精确同义引用用显式别名处理：`jones-mirror` → `mirror`；`fox-inverse-rule` → `fox-product-rule`（原节点本来同时陈述乘积和逆元规则）。条件代数结论与完整拓扑定理不合并，例如 `surgery-homology` 和 `dehn-surgery-homology` 分开。
5. 技术定义、每一条 Lean 辅助引理和同一陈述的重复展示不新增教学计数。固定算例单列 E。

**识别边界**：对课程自由文本中没有结构标记的隐含命题，完整性仍依赖作者清单与人工核读；当前工具不能从任意中文自动识别全部数学命题，也没有形式化证明“本盘点穷尽所有自然语言陈述”。自动校验保证已标记的节点和课程引用全部入表、无悬空映射及重复 ID，不能代替下一轮持续的内容审查。后续撰写正式命题应显式添加唯一 `theoremId`。

## 审查修正与拒绝虚假覆盖

- 正负 Wirtinger 局部关系分别展示四个前缀贡献，且三个弧标签允许重合。A 记录引用两条实际 Lean 定理，不把只有正交叉的证明冒充 ε=±1。
- 一般非交换 Fox 乘积、自由消去、基本公式保持 B；相应交换化版本才具有 A。商下降是实际代码中的 `Quot.lift`，不是把“自由字”改名成“自由群”。
- A 的证明义务不再保留“证明未完成”模板；C 只记录待形式化，不否认已给出的完整中文证明。
- Lean 类型直接由已编译环境的 `Meta.ppExpr info.type` 导出，不通过源码首个 `:=` 截断。类型中的内部证明项可由 Lean pretty printer 显示为 `⋯`；完整外层假设、局部 let 和结论均保留，完整源模块可下载。
- 当前普通绘图结果没有新的实时 Fox / Alexander Lean 证书。静态定理构建、矩阵实例审计、TypeScript 回归和实际 checker 回执分别呈现。

## 数据与 UI 验证

`scripts/validate-theorems.mjs` 检查注册表输入哈希、正式源哈希、全部定理节点与课程标记覆盖、引用、状态条件、声明名和实际源码位置、公理白名单，以及人工定理依赖无环。`tests/unit/theorem-registry.test.ts` 包含 6 项针对范围与数据一致性的测试；`tests/e2e/proof-registry.spec.ts` 包含 4 项真实浏览器路径：筛选未完成拓扑定理、精确自由群 Fox 陈述及完整模块下载、一般/交换化范围区别、手机原生滚轮与深色主题。

界面入口为 `#proofs` 与 `#theorem/<id>`。类型、imports、步骤对应、完整模块下载、公理列表和源码哈希均取自当前审计。数学证明依赖、人工学习前置及 Lean elaborated 直接依赖分别存储和显示。按需展开源码后，正文继续使用主文档纵向滚动，长代码独立横向滚动。

当前正式源 SHA-256：

```text
f3debf856c1605e3ee589b16f38521be0b335e960e80580200ec66893fe43975
```

## 原 49 节点逐项复审

| ID | 中文名称 | 状态 | Lean 范围 |
| --- | --- | --- | --- |
| `mirror` | 镜像变量反演 | C | 尚无完整证明 |
| `r2-algebra` | 可逆权重的局部抵消 | A | 完整匹配 |
| `r2-bracket` | RII 的局部 Laurent 恒等式 | A | 完整匹配 |
| `certificate-splice` | 拼接检查的可靠性 | A | 完整匹配 |
| `certificate-sound` | RII 证书可靠性 | A | 完整匹配 |
| `r2-two-strand-bracket` | 两股闭包的 bracket 保持性 | A | 完整匹配 |
| `r2-two-strand-jones` | 两股闭包的 Jones 保持性 | A | 完整匹配 |
| `r2-two-strand` | 两股闭辫的 RII 多项式不变性 | A | 完整匹配 |
| `r2-exterior-closure` | RII 在四端外部展开下的保持性 | A | 完整匹配 |
| `seam-component-count` | 配对拼接的闭包分支分解 | D | 完整匹配 |
| `seam-boundary-partner` | 拼接后外露端点的唯一配对 | D | 完整匹配 |
| `seam-planarity` | 垂直拼接保持平面配对 | D | 完整匹配 |
| `seam-bracket-weight` | 拼接压缩的圆环权重 | D | 完整匹配 |
| `seam-associativity` | 带圆环计数的拼接结合律 | D | 完整匹配 |
| `braid-layer-loops` | 任意股数的回接闭包圈数 | A | 完整匹配 |
| `braid-turnback-square` | 回接复合产生一个圆环 | A | 完整匹配 |
| `state-product-expansion` | 逐层展开与状态枚举 | A | 完整匹配 |
| `r2-universal-expansion` | 任意股数 RII 的代数展开保持性 | D | 完整匹配 |
| `matching-algebra` | 平面配对的 Laurent 乘法 | D | 完整匹配 |
| `annular-state-sum` | 闭辫线性求值等于平滑态和 | D | 完整匹配 |
| `port-local-smoothing` | 闭辫四端口与平滑层 | A | 完整匹配 |
| `port-circle-count` | 端口压缩保持平滑圈数 | D | 完整匹配 |
| `port-annular-count` | 闭辫端口环与完整接线 | D | 完整匹配 |
| `smoothing-state-check` | 当前平滑态的 Lean 核验 | D | 完整匹配 |
| `r2-annular` | 闭辫的 RII 多项式不变性 | A | 完整匹配 |
| `braid-r3` | 辫关系与 RIII | C | 尚无完整证明 |
| `braid-permutation-count` | 闭辫置换怎样数分支 | C | 尚无完整证明 |
| `pd-relabeling` | 弧号重标不会改动结图 | C | 尚无完整证明 |
| `state-expansion-order` | 态和为什么与展开顺序无关 | C | 尚无完整证明 |
| `extra-loop-normalization` | 额外圆环与非空归一化 | C | 尚无完整证明 |
| `smoothing-circle-change` | 切换一处平滑，圈数恰差一 | C | 尚无完整证明 |
| `crossing-sign-reversal` | 交叉符号：镜像与反向 | B | 仅所列步骤 |
| `curl-normalization` | 正负卷曲与 Jones 校正 | B | 仅所列步骤 |
| `jones-chirality-test` | Jones 判手性的充分条件 | C | 尚无完整证明 |
| `burau-inverse-block` | Burau 正负块互逆 | B | 仅所列步骤 |
| `alexander-fixed-vector` | 为什么先删行列：Burau 的固定向量 | C | 尚无完整证明 |
| `alexander-unit-normalization` | Alexander 单位类与单结标准代表 | C | 尚无完整证明 |
| `van-kampen` | van Kampen 粘合定理 | D | 尚无完整证明 |
| `abelianization-h-one` | 第一同调与基本群的交换化 | D | 尚无完整证明 |
| `meridian-longitude` | 经线、首选纬线与外部同调 | B | 仅所列步骤 |
| `wirtinger-presentation` | 从弧与交叉构造 Wirtinger 表示 | D | 尚无完整证明 |
| `trefoil-group` | 三叶群表示的可逆消元 | B | 仅所列步骤 |
| `trefoil-abelianization` | 三叶交换化的无限循环商 | A | 完整匹配 |
| `primitive-slope` | 本原斜率与 Bézout 补基 | A | 完整匹配 |
| `surgery-group` | 填充群的正规商公式 | C | 尚无完整证明 |
| `surgery-homology` | 单结手术同调的循环商 | A | 完整匹配 |
| `linking-matrix` | 整数标架链接矩阵与边界同调 | C | 尚无完整证明 |
| `surgery-trace` | 二柄附加与交叉形式 | D | 尚无完整证明 |
| `handle-slide` | 受限柄滑动的矩阵合同 | A | 完整匹配 |

## 全部补登记与新增条目

| ID | 中文名称 | 状态 | Lean 范围 |
| --- | --- | --- | --- |
| `fox-product-rule` | Fox乘积与逆元公式 | B | 仅所列步骤 |
| `fox-fundamental-identity` | Fox基本公式 | B | 仅所列步骤 |
| `fox-wirtinger-row` | Wirtinger关系的Fox矩阵行 | A | 完整匹配 |
| `alexander-cofactor-theorem` | 单结Wirtinger余子式定理 | D | 尚无完整证明 |
| `abelianized-fox-generator-rules` | 交换化 Fox 导数的生成元公式 | A | 完整匹配 |
| `abelianized-fox-product-rule` | 交换化 Fox 乘积规则（自由群级） | A | 完整匹配 |
| `abelianized-fox-free-cancellation` | 交换化 Fox 导数在自由消去下不变 | A | 完整匹配 |
| `fox-free-group-descent` | 交换化 Fox 导数下降到自由群 | A | 完整匹配 |
| `abelianized-fox-inverse-rule` | 交换化 Fox 逆元规则 | A | 完整匹配 |
| `abelianized-fox-fundamental-identity` | 交换化 Fox 基本公式（自由群级） | A | 完整匹配 |
| `fox-row-sum-zero` | Wirtinger–Fox 矩阵行和为零 | A | 完整匹配 |
| `smoothing-state-count` | n 个交叉恰有 2ⁿ 个完整状态 | A | 完整匹配 |
| `opposite-port-involution` | 四端口对径映射是无不动点的对合 | A | 完整匹配 |
| `crossing-determinant-identity` | 二维切向行列式的交换与反向恒等式 | A | 完整匹配 |
| `ri-normalization-compensation` | Jones 归一化的任意 writhe 代数补偿 | A | 完整匹配 |
| `burau-braid-relation` | 三股 Burau 局部辫关系 | A | 完整匹配 |
| `seifert-determinant-reciprocity` | Seifert 型行列式的代数互反 | A | 完整匹配 |
| `fox-free-cancellation` | 群环 Fox 导数在自由消去下不变 | B | 仅所列步骤 |
| `reidemeister-theorem` | Reidemeister 定理 | D | 尚无完整证明 |
| `jones-topological-invariance` | Jones 的完整拓扑不变性 | D | 尚无完整证明 |
| `bracket-r3-invariance` | 一般图的 bracket RIII 不变性 | D | 尚无完整证明 |
| `burau-alexander-closure` | Burau 余子式与 Alexander 单位类 | D | 尚无完整证明 |
| `seifert-alexander-formula` | Seifert 矩阵的 Alexander 公式 | D | 尚无完整证明 |
| `alexander-knot-symmetry` | 单结 Alexander 的互反性与在1处取值 | D | 尚无完整证明 |
| `smith-cokernel-decomposition` | 给定 Smith 分解的余核公式 | C | 尚无完整证明 |
| `integer-presentation-abelianization` | 有限表示的交换化指数矩阵 | C | 尚无完整证明 |
| `primitive-torus-embedding` | 本原环面参数曲线的嵌入判据 | B | 仅所列步骤 |
| `torus-fundamental-group` | 环面的基本群 | C | 尚无完整证明 |
| `solid-torus-fundamental-group` | 实心环面的基本群 | C | 尚无完整证明 |
| `wirtinger-redundant-relation` | 连通结图的 Wirtinger 冗余关系 | D | 尚无完整证明 |
| `jones-knot-exponent-integrality` | Jones 指数的分支奇偶性 | C | 尚无完整证明 |
| `invariant-separation` | 不同不变量值排除等价 | A | 完整匹配 |
| `dehn-surgery-homology` | 单结 p/q 手术的完整第一同调公式 | B | 仅所列步骤 |
| `trefoil-fox-cofactor` | 三叶结实际 Fox 余子式 | E | 固定实例 |
| `figure-eight-fox-cofactor` | 八字结实际 Fox 余子式 | E | 固定实例 |
| `meridian-filling-sphere` | 经线填充恢复三维球面 | C | 尚无完整证明 |
| `unknot-zero-surgery` | 平凡结零手术得到S²×S¹ | C | 尚无完整证明 |
| `mayer-vietoris-sequence` | 奇异同调Mayer–Vietoris长正合列 | D | 尚无完整证明 |
| `covering-space-classification` | 带基点连通覆盖的子群分类 | D | 尚无完整证明 |
| `regular-cover-deck-group` | 正规覆盖的甲板群 | D | 尚无完整证明 |
| `trefoil-bracket-instance` | 三叶结八态 Laurent 合并 | E | 固定实例 |
| `trefoil-jones-instance` | 三叶结 writhe 归一化 | E | 固定实例 |
| `trefoil-alexander-instance` | 三叶结余子式实例 | E | 固定实例 |
| `hopf-smith-instance` | Hopf 标架(2,2)的 Smith 与余核 | E | 固定实例 |
| `free-word-normal-form` | 命题：每个自由字恰有一个约化代表 | A | 完整匹配 |
| `free-group-universal-property` | 定理：自由群的泛性质 | A | 完整匹配 |
| `presentation-universal-property` | 命题：关系赋值的充要条件 | A | 完整匹配 |
| `ambient-isotopy-complement-homeomorphism` | 命题：环境同痕保留补空间同胚型 | C | 尚无完整证明 |
| `writhe-regular-isotopy` | 合法 Reidemeister 窗口中的 writhe 变化 | C | 尚无完整证明 |
| `alexander-cover-chain-model` | 呈示复形覆盖与结外部的 Alexander 模 | D | 尚无完整证明 |
| `alexander-boundary-kernel-basis` | 引理：核中的差基 | C | 尚无完整证明 |
| `fox-relator-consequence` | 正规冗余关系给出 Fox 行冗余 | C | 尚无完整证明 |
| `laurent-integer-units` | 整数 Laurent 多项式环的单位 | C | 尚无完整证明 |
| `wirtinger-abelianization` | 单分支 Wirtinger 表示的交换化 | B | 仅所列步骤 |

重建命令：先 `python3 scripts/author-theorem-reviews.py` 更新人工审查数据，再 `node scripts/build-theorem-registry.mjs`、`node scripts/validate-theorems.mjs`、`node scripts/write-theorem-report.mjs`。修改正式 Lean 源必须先重新 `npm run formal:verify`，旧哈希不会被接受。
