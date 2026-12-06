# Iteration 07：六端口 RIII 的独立概念审查

本报告由空间数学内核代理独立只读完成，未编写、修改或重新构建所审查的 Lean 源码。真人参与数为 0。审查对象为当前 `formalization/KnotLab/SixPort.lean` 与 `SixPortLayers.lean`，并追读 `FiniteConnectivity`、`Gluing`、`VerticalStack`、`MatchingAlgebra`、`LocalSkein`、`PortDiagram`、`MatchingStates`、`StateWiring`、`AnnularStateSum` 的相关定义及证明接口。实际 Lean 构建结果应查证明代理保存的日志；本报告不是第二次 Lake 构建。

**结论：在声明的三股组合层、真实接缝与有限外部匹配范围内，没有发现目标塞入假设、循环依赖、圈数遗漏或符号表错误。一般几何 RIII 与当前 Diagram 的输入合法性桥接仍缺，当前 B 分类与此范围一致。**

## 1. 12 个顶点的接缝确实产生配对与圈数

`StackVertex 3 3 3` 是两个不同副本的 `Fin 6` 之和；并非把接缝顶点预先合并成同一标签。上、下层各保留实际匹配边，再加入三条接缝。按当前边界编号，接缝为上层 5、4、3 分别连接下层 0、1、2；外边界为上层 0、1、2 与下层 3、4、5。下端逆序与循环边界顺序一致。

`stackEdges` 枚举全部 12×12 个候选有向端点对，再按 matching/seam 条件筛选。`stackEdges_setoid` 证明该边表生成的等价关系就是已有 `stackSetoid`。`FiniteConnectivity.partition_iff` 从逐次合并标签的算法证明标签相等恰等于图连通；`countOutside_eq` 通过明确的商类与标签双射证明缺少外端点的类数。因此 `internalCircleCount_eq` 不是另设一个数值约定来代替圈数。

本代理另用独立 Python BFS 重算源文件中的配对表，保留 12 个不同顶点：

| 拼接 | 外部配对伙伴表 | 新内部圈数 |
|---|---|---:|
| E·E | 1,0,3,2,5,4 | 1 |
| F·F | 5,2,1,4,3,0 | 1 |
| E·F | 1,0,5,4,3,2 | 0 |
| F·E | 3,2,1,0,5,4 | 0 |
| (E·F)·E | 1,0,3,2,5,4 | 0 |
| (F·E)·F | 5,2,1,4,3,0 | 0 |

所以 EFE=E、FEF=F 两步均无遗漏的 δ 因子；平方关系各有恰好一个内部圈。独立脚本是有限表交叉核对，不替代 Lean 中的一般接缝语义证明。

## 2. 代数关系由真实图得到，不是额外假设

`MatchingAlgebra δ 3` 的底层是平面匹配上的有限支撑自由模。乘法是 `compose` 的双线性扩张，单项乘法明确使用 `verticalMatching` 与 `δ ^ verticalCircles`；结合律来自外部匹配及内部圈数的结合证明。

旧 `LocalSkein.braid_relation` 本身带平方/夹心假设，但新 `positive_braid` 用上述具体 E/F 及已经证明的四个关系逐项实例化，未向最终使用者索取待证 RIII。唯一系数条件 `a*b=1` 是通常的互逆平滑权，并在实际 Laurent 专化中由 `TL.weight_inverse` 提供。任意交换系数环也允许平凡环，这不会使一般定理空洞：结论同时专化到实际整数 Laurent 多项式环。

混合型使用由具体平方关系构造的真实 Units；私有 `mixed_relations` 从已经证明的 braid 等式左右乘逆元并取逆得到四式。它的 braid 参数只在这个内部引理中使用，最终 `portExpansion_r3` 并未把目标或同义目标放进参数。

## 3. 正负层与六个高度次序一致

`portLayer` 直接使用既有 `PortDiagram.localState g .a/.b` 的真实匹配。`localSmoothing_partner` 对应四端口伙伴，`localSmoothing_exponent` 对任意符号仍给 A/B 指数 +1/−1。正层为 a·1+b·E/F；负层的 A/B 几何选择交换，得到 b·1+a·E/F。这里不是只给新抽象元素重新命名。

按三条入射股 0、1、2 的高度排名，左边依次比较 (0,1)、(0,2)、(1,2)，右边依次比较 (1,2)、(0,2)、(0,1)。本代理从实际源中解析高度表与左右词，并独立重算：

| kind | 高度 rank(0,1,2) | 左 1,2,1 符号 | 右 2,1,2 符号 |
|---|---|---|---|
| positive | 2,1,0 | +++ | +++ |
| mirror | 0,1,2 | −−− | −−− |
| ppn | 2,0,1 | ++− | −++ |
| npp | 1,2,0 | −++ | ++− |
| pnn | 1,0,2 | +−− | −−+ |
| nnp | 0,2,1 | −−+ | +−− |

六个 rank 恰为所有 3! 个排列。被排除的 +−+ 与 −+− 是这一固定三股比较模型中的循环高度关系。不能把这个事实宣传成“任意有向图的交叉 writhe 符号只能出现六种”；改变单条股方向会改变有向符号，而本定理使用固定槽位的 signed braid layers。

独立整数 Laurent 算术还重算了所有 8 个符号三元组的完整八态展开：合法六型匹配系数相等，两个循环型的展开确实不相等。因此合法型筛选不是未用的装饰条件。

## 4. 全部态、原始接缝图与闭包接口没有被跳过

`MatchingStates.smoothings` 对每个交叉保留 through/turnback 两个分支以及重合态的重数，长度证明为 2^k。`stateTerm` 同时携带平滑指数和已经脱离边界的圈权；`stateTerm_stack` 证明这种赋值保持真实几何拼接。`portExpansion_eq_stateSum` 因而对应全部态，并非仅三个局部系数或一个选定态。

`stateSum_context_r3` 允许任意固定的合法三股 before/after 词，经实际 annular closure 得闭态和相等。`StateWiring.wiring` 保留各层所有端点与接缝；其连通类语义及内部类计数已经接到压缩后的匹配。因此 `wiredBracket_context_r3` 确实是在该组合输入上的整张接缝图结论。

`close_portExpansion_r3` 的 outside 是实际 `BoundaryMatching 6` 上的有限展开，闭包用两匹配生成的真实商类数，并以总圈数减一归一化。六端口非空保证至少一圈，不会由自然数减法截断掩盖空图错误。已经脱离边界的圈包含在系数中。本代理额外独立枚举全部 5 个六端口非交错外匹配，对六种合法型做 30 次精确闭包比较，均相等。

任意固定代数前后文与任意有限外部展开的线性结论是已证代数接口；它没有自动证明任意嵌入盘外曲线都被一个当前解析器正确转成该数据。

## 5. 公理与宣传范围

两个新文件的源码未发现 `sorry`、`admit`、`axiom`、`unsafe`、`native_decide`、`extern` 或 `implemented_by` 逃逸声明。有限表使用 `decide`，其证明项由 Lean 内核检查。当前 `KnotLab.lean` 已导入两模块，`Audit.lean` 已列举有关声明并打印重要定理的公理。

本代理读取的当前 `data/knowledge/lean-audit.json` 对这两个命名空间共列 54 个定义/定理声明，不把它们冒充 54 条新增完整定理；公理并集仅为 `Classical.choice`、`Quot.sound`、`propext`。这是对已有实际构建审计产物的只读核对，非本代理重新运行编译。

已核对 `docs/iteration-07/LEAN-PROOF-GAPS.md` 与对应 theorem review：一般几何 RIII 与 Jones 的整体拓扑结论仍为 B；一般 Reidemeister 定理仍为 D。仍缺任意合法几何局部盘到标准六端口对象的完整形式化表示、当前 Diagram 的盘合法性及绑定检查，以及 RIII 专用 CLI 接受可靠性。空间运动证据也未由这两文件获得 Lean 认证。这些边界在当前说明中有明确保留。

## 原始有限核对材料

`independent-six-port-enumeration.py` 只用 Python 标准库，从当前 Lean 源读取配对、词和高度表；自己构造 BFS 接缝图及整数 Laurent 运算，不导入 Lean 或 TypeScript。实际运行通过，完整输入来源 SHA、6 个拼接结果、6 个高度词、2 个排除型、5 个外匹配及审计摘要保存在同名 `.json`/`.log`。这不是随机抽样，也不是一般几何定理的替代证明。
