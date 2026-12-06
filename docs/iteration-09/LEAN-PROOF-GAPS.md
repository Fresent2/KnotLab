# Iteration09 · Lean 证明范围与待证义务

## 1. “尚未 Lean 化”与“自然证明未完成”分开

实际注册表为107条记录，含101条独立教学命题和6个单列实例；A/B/C/D/E为 **49/13/34/5/6**。自然完整96，完整匹配Lean49。实际技术审计为 **497声明/299 theorem**，相对08新增18/6。数字来源为 [`theorems.json`](../../data/knowledge/theorems.json) 和 [`lean-audit.json`](../../data/knowledge/lean-audit.json)。

一般 `alexander-cofactor-theorem` 的自然证明已经闭合并经独立代理审阅，D→C；不能把它的自然论证再次写成未完成提纲。但它仍没有完整匹配的Lean。RIII本轮接通受限当前三股闭辫的真实协议，也不能据此升级量化任意平面局部盘的旧一般命题。

正式开发Lean构建、公理审计和原生CLI已经实跑；最终冻结候选、生产浏览器与独立解包结果见 [`VALIDATION`](VALIDATION.md)。这里列数学义务与已核验类型，不预填尚未完成的发布结果。

## 2. 新RIII检查器的定义域

`R3Check.Claim` 包含版本、完整原始 before/after `Braid.Diagram`、窗口数据及前后两份 `SmoothingCheck.Claim`。数学对象是有限三股闭辫词及其标准环带接线。

- `Header`：版本1，两侧已有 `Diagram.valid=true`，两份单态账本的 braid 分别与本侧完整输入相等。已有 `Diagram.valid` 包含最多12交叉的生产预算。
- `CoreFacts`：两侧宽度均为3；偏移等于共同前缀长度；前后完整整数词分别等于同一前缀、规定源/目标三层窗口、同一后缀的拼接；高度、前缀跟踪的原始股身份、同向边界和解码类型相符。
- `checkCore`：从真实 before 词取前后缀，核对这些有限条件。它不比较计算得到的多项式。
- `check`：上述条件与两份旧 `SmoothingCheck.check` 同时通过。

旧六端口模块从实际匹配与接缝圈数得到平方/夹心关系；`SixPortLayers` 连接旧 `PortDiagram` A/B层、六种严格高度类型、态和及闭合。本轮 `context_invariance` 使用那条真实定理，随后将类型化词与实际提交原始图接通。

### 2.1 六个新theorem的实际类型

下面内容按本轮审计JSON的 `type` 字段原样列出。`⋯` 是Lean打印器省略的证明项，例如具体 `0 < 3` 的证明；不是新增假设、未证明目标或占位声明。完整源码保留这些证明项与所有imports，见 [`R3Check.lean`](../../formalization/KnotLab/R3Check.lean)；机器来源见 [`r3-declarations.json`](../../evidence/iteration-09/lean/r3-declarations.json)。

#### `KnotLab.R3Check.context_invariance`

```lean
∀ (kind : KnotLab.SixPortLayers.MoveKind) (reverse : Bool)
  (leftCtx rightCtx : List (KnotLab.MatchingStates.SignedCrossing 3)),
  KnotLab.StateWiring.wiredBracket ⋯ (leftCtx ++ KnotLab.R3Check.sourceWord kind reverse ++ rightCtx) =
    KnotLab.StateWiring.wiredBracket ⋯ (leftCtx ++ KnotLab.R3Check.targetWord kind reverse ++ rightCtx)
```

量化任意六类型、方向和有限合法三股前后缀；没有`check=true`前提，也没有把目标多项式相等放进假设。此数学引理本身不含12交叉上限。它只关乎标准三股接线，不识别任意平面局部盘。

实际公理：`Classical.choice`、`Quot.sound`、`propext`。

#### `KnotLab.R3Check.checkCore_sound`

```lean
∀ {c : KnotLab.R3Check.Claim},
  KnotLab.R3Check.checkCore c = true → ∃ kind leftCtx rightCtx, KnotLab.R3Check.CoreFacts c kind leftCtx rightCtx
```

唯一前提是`checkCore c=true`；它只导出完整词/窗口的组合见证，不单独宣称版本预算或两份单态检查已通过。

实际公理：`propext`。

#### `KnotLab.R3Check.check_sound`

```lean
∀ {c : KnotLab.R3Check.Claim},
  KnotLab.R3Check.check c = true →
    KnotLab.R3Check.Header c ∧
      ∃ kind leftCtx rightCtx,
        KnotLab.R3Check.CoreFacts c kind leftCtx rightCtx ∧
          KnotLab.StateWiring.wiredBracket ⋯ (leftCtx ++ KnotLab.R3Check.sourceWord kind c.move.reverse ++ rightCtx) =
              KnotLab.StateWiring.wiredBracket ⋯
                (leftCtx ++ KnotLab.R3Check.targetWord kind c.move.reverse ++ rightCtx) ∧
            KnotLab.SmoothingCheck.check c.beforeState = true ∧ KnotLab.SmoothingCheck.check c.afterState = true
```

唯一主前提是`check c=true`。结论同时包含Header、实际完整词的CoreFacts、态和相等以及两份真实单态检查通过。通过旧`SmoothingCheck.check_sound`可进一步追到各账本的实际接线、圈数和系数语义；不声称两个选定单态逐项对应。

实际公理：`Classical.choice`、`Quot.sound`、`propext`。

#### `KnotLab.R3Check.accepted_heights`

```lean
∀ {c : KnotLab.R3Check.Claim},
  KnotLab.R3Check.check c = true →
    ∃ kind,
      c.move.heights = KnotLab.R3Check.heightList kind ∧ Function.Injective (KnotLab.SixPortLayers.heightRank kind)
```

同一接受前提导出提交的高度列表确为六类型之一，且相应Fin3高度函数是单射；这不是任意空间三个点的高度连续性定理。

实际公理：`Classical.choice`、`Quot.sound`、`propext`。

#### `KnotLab.R3Check.bracket_of_values`

```lean
∀ (word : List (KnotLab.MatchingStates.SignedCrossing 3)),
  KnotLab.AnnularBraid.bracket { strands := 3, word := List.map Subtype.val word } ⋯ =
    KnotLab.StateWiring.wiredBracket ⋯ word
```

对任意已携带生成元合法性证明的三股词，去掉证明后构成的原始Braid.Diagram与该类型化词给出同一bracket。它是编码桥梁，不单独声称发生RIII，也不含12交叉上限。

实际公理：`Classical.choice`、`Quot.sound`、`propext`。

#### `KnotLab.R3Check.bracket_of_check`

```lean
∀ {c : KnotLab.R3Check.Claim},
  KnotLab.R3Check.check c = true →
    ∃ (beforePositive : 0 < c.before.strands) (afterPositive : 0 < c.after.strands),
      KnotLab.AnnularBraid.bracket c.before beforePositive = KnotLab.AnnularBraid.bracket c.after afterPositive
```

同一接受前提最终推出实际c.before/c.after的正股数证据及原始AnnularBraid.bracket相等；这些正股数证据在结论中构造，不是额外输入假设。新增接受定理的主要语义结论是bracket，未另宣称当前协议已形式化一般Jones拓扑不变性。

实际公理：`Classical.choice`、`Quot.sound`、`propext`。

### 2.2 新协议仍未形式化的内容

`Main.lean` 的JSON解码、HTTP Schema、完整`inputKey`、独立`intent`与React请求生命周期不在上述数学命题中。原生程序回显字符串，HTTP层比较完整提交内容，前端撤销旧回执；这些有实际原生/浏览器测试，**不是Lean对JSON身份或网络协议的形式证明**。

把任意平面Diagram接到一般RIII定理，还需在同一输入对象上给出可核验局部盘：边界六个不同端点、内部恰有指定三交叉、完整端口/方向/上下穿识别、盘内无额外图元，以及同一盘外接线的明确同构。不能把“该图就是所需六端对象”作为目标的同义假设后宣称完成接口。新闭辫词协议没有实现这些一般几何检查。

空间Reidemeister完备性另需一般位置、奇异事件分类与局部变换的环境同痕延拓；有限闭辫词的态和恒等式不会自动给出这些结论。

## 3. 一般Alexander余子式：已经完成的自然桥与剩余Lean桥

当前自然命题量化有效有向**单结**的标准Wirtinger图，并固定 `x_i=μ_i⁻¹`、左 `Λ=ℤ[t,t⁻¹]` 模、关系作行的Fox矩阵和 `∂₂=Jᵀ`。其自然证明已经完成：

1. 循环覆盖的绝对 `H₁=ker ∂₁/im ∂₂`，与完整Fox相对余核相差一个可定位的自由Λ方向。
2. 任一交叉关系的正规冗余在交换化Fox微分下给出被删行的线性组合。
3. `e_j−e_c` 差基与丢弃第c坐标的逆，把删列变为核坐标变换；每个余子矩阵的转置都呈示同一个绝对模。
4. 通过关系列组合、定义生成元的单位稳定化和共同生成元比较，证明Fitting理想的有限呈示不变性；不用PID或Smith标准形。
5. `t=1` 时单分支下穿弧形成循环；删边、删根的树关联矩阵行列式为±1，得到非零性与挠性。
6. 方阵呈示给主 `Fitt₀`；同一非零主理想的生成元在整环上相差单位，单位恰为 `±t^k`。零交叉与一个交叉分别处理。

因此下列项目是**尚未交付的形式化目标**，不是自然证明仍为D的理由，也不是已经存在的Lean声明名：

| 待证形式接口 | 需要在同一对象上证明的具体内容 |
|---|---|
| 几何Wirtinger对应 | 从实际有效图构造结外部、经线接入路径和呈示，得到保持指数/变量约定的基本群同构。 |
| 相容无限循环覆盖 | 构造覆盖及deck作用，识别 `H₁` 与核的交换化，保持左Λ作用；不能只证明某个有限商群。 |
| Fox边界模型 | 原关系字、胞腔提升、前缀层号与 `∂₂=Jᵀ` 对应，链条件与绝对/相对区别完整接通。 |
| 任意删行与核基 | 形式化真实正规关系后果的Fox行组合和核差基同构，推出每个合法 `Q_rcᵀ` 是同一绝对模的呈示。 |
| 非PID的Fitting不变性 | 在有限呈示的交换环模上核验列组合、稳定化、共同生成元及子式理想；不能未经条件调用Smith标准形。 |
| 非零与单位类 | 形式化下穿循环的约化关联行列式、方阵 `Fitt₀`、非零主理想的单位等价、零/单交叉边界。 |
| 拓扑量词 | 有向环境同痕保持外部及固定指数覆盖模，进而保持该单位类；不能用有限例值相等替代。 |

`KnotLab.FoxCheck.check_sound` 证明的是接受证书中的有限代数合取；它不独自提供这些几何/覆盖/Fitting桥梁。本轮自然证明、当前有限计算及其Lean接受必须分别标示。[自然证明正文](ALEXANDER-COFACTOR-PROOF.md)及[独立审查](MATHEMATICAL-REVIEW.md)给出已闭合的论证。

## 4. 原五命题十三契约中的覆盖边界

| 命题ID | 契约数 | 已有形式结论 | 不能越过的范围 |
|---|---:|---|---|
| `fox-certificate-soundness` | 4 | 字列表Fox矩阵、指定余子式、行列式、规范式；配套单位和地址唯一性。 | 不是任意空间结的群/覆盖识别，不是任意余子式的一般拓扑定理。 |
| `fox-wirtinger-row` | 2 | 正负四字母关系的交换化Fox行；标签可重合。 | 完整非交换群环值Fox微分与几何关系来源不是该行公式的结论。 |
| `annular-state-sum` | 1 | 合法非空闭辫的逐层求值与真实接线态和相同。 | 任意自由图到该闭辫对象的无遗漏表示接口未由此建立。 |
| `curl-normalization` | 4 | 单变量卷曲系数与writhe代数补偿。 | 一般图局部盘、卷曲识别和相同盘外的几何接口仍缺。 |
| `kauffman-ri-normalization` | 2 | 给定正/负卷曲律时的条件代数归一化。 | 卷曲律是显式前提，不是已在任意图上证明的几何引理。 |

中文契约有项目代理的量词、定义域、假设与结论核对。教学先修边仍人工标识；形式直接依赖来自Lean实际类型/证明项。自动结构检查不证明中文与Lean的语义等价。

## 5. 仍为D的五个自然命题

| 既有ID | 具体未闭合内容 |
|---|---|
| `reidemeister-theorem` | 驯链环环境同痕到正则图的相对一般位置、有限奇异事件分类和全部合法局部移动；还有反向空间延拓。 |
| `burau-alexander-closure` | 穿孔盘群作用与当前Burau矩阵约定、闭包覆盖链、主余子式比例及单位/分支归一化。 |
| `seifert-alexander-formula` | 从实际Seifert曲面切开并构造循环覆盖，证明两侧推离的同调映射给出所需Alexander模呈示。 |
| `alexander-knot-symmetry` | 一般互反性所需几何配对、反对称交叉型与幺模性；在1取±1的单位类部分已由本轮余子式证明获得，但不足以关闭完整原命题。 |
| `surgery-trace` | 二柄附加产生的边界、H₂核心曲面基以及交叉形式等于链接矩阵的完整几何论证。 |

`jones-chirality-test`与`jones-topological-invariance`的自然推导仍调用项目内D的Reidemeister完备性；`alexander-unit-normalization`仍依赖一般互反性和Seifert公式。注册表明确跟踪这三条未闭合依赖路径，不能因新增局部系数/有限证书而隐藏。

07的Wirtinger呈示、任一关系冗余、覆盖分类与循环覆盖链模型保持自然完整C。它们尚待Lean并不意味着又回到自然证明提纲。

## 6. 二元Kauffman、空间与Seifert的额外边界

旧 `KnotLab.Kauffman` 的核心定理在交换环、单位a和整数w上，假设正/负卷曲律后证明 `a⁻ʷΛ` 补偿。核心不需要z可逆；额外圈系数例需要。`SumSkein` 是给定系数的等式谓词。一般Λ存在唯一性、一般RII/RIII、几何卷曲识别、Jones特化与当前输入二元证书仍未形式化。`a=−A³,z=A+A⁻¹` 的一般特化需适当局部化，不能把后者当Laurent单位。

真实xyz运动见证与完整投影证据是精确程序证明对象，尚没有任意空间嵌入、连续族、角度邻域或环境同痕延拓的Lean总接口。Seifert的真实空间闭基环、全局法向及无碰撞正推离账本也未完成；不能从预期Alexander多项式倒填矩阵。

## 7. 审计与交付纪律

18个新审计声明、6个新theorem全部来自新增 `R3Check.lean`；旧44数学模块逐字节保留。审计白名单只有 `propext`、`Classical.choice`、`Quot.sound`；没有放宽未完成证明、逃逸公理或占位声明门禁。技术数不抬高101条教学命题分母。

本文件仅记录当前已编译对象与精确数学缺口。最后的独立解包必须删除项目构建产物并真实重编，不能把旧`.olean`或旧dist当作成果；实际是否执行及结果以 [VALIDATION](VALIDATION.md) 和独立解包报告为准。真人教师、学生、数学审稿和教学试用场次均为0。
