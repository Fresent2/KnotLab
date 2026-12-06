# 三股闭辫的当前输入 RIII 证书

本轮接口针对**恰好三股、最多十二交叉的有向闭辫**：当原生检查器接受完整前后词、一个连续三交叉窗口、严格高度次序、相同窗外及两份单态账本时，前后**实际有限环带接线的 bracket 总和相等**。它没有把不变量相等用作操作的合法判据，也没有证明任意空间结的环境同痕。

## 1. 如何从当前对象进入

从几何工作台打开“RIII 当前输入”。“载入三股 RIII 示例”执行普通模型加载，得到 `[1,1,2,1,-2]`；可认证窗口的位置为 1，原始入窗股身份为 `[1,0,2]`。把 `[1,2,1]` 改为 `[2,1,2]` 后得到完整词 `[1,2,1,2,-2]`，首尾窗外仍为 `[1]` 和 `[-2]`。

页面列出完整输入身份、高度、原始股身份、前后词和前后各一个完整全 A 态。点击“用 Lean 核验当前 RIII 证书”才发出本机请求。原生检查器接受并且回执仍绑定当前完整证书时，“应用已核验 RIII”才可用。应用进入原有撤销/重做历史；切换历史帧将撤下旧回执。

“改动前态系数”将真实全 A 态的第一个非零系数取相反数。它生成另一次明确意图和新提交身份；再次核验应由**原生 Lean** 拒绝。可恢复真实账本。“重新绑定当前输入”保持几何但创建新意图，也会撤下旧接受结果。

普通静态站保留教学、计算、源码和证书下载。静态站没有执行本机二进制的能力，按钮返回“本机 RIII 核验不可用”，不能显示当前证书已核验。

## 2. 数学对象与合法窗口

符号 `+1,+2` 分别为 `σ₁,σ₂`，负号表示逆交叉。全部股沿同一个扫掠方向。`prefix` 与 `suffix` 是同一完整 before 词在窗口两侧的原样子词。严格高度表按**局部入窗位置**编号，0 最低、2 最高；原始股身份由前缀实际相邻交换从 `[0,1,2]` 跟踪得到。

| 类型 | 入窗高度 | 左窗口 | 右窗口 |
|---|---|---|---|
| 正型 | `[2,1,0]` | `[1,2,1]` | `[2,1,2]` |
| 镜像 | `[0,1,2]` | `[-1,-2,-1]` | `[-2,-1,-2]` |
| 混合 ++− | `[2,0,1]` | `[1,2,-1]` | `[-2,1,2]` |
| 混合 −++ | `[1,2,0]` | `[-1,2,1]` | `[2,1,-2]` |
| 混合 +−− | `[1,0,2]` | `[1,-2,-1]` | `[-2,-1,2]` |
| 混合 −−+ | `[0,2,1]` | `[-1,-2,1]` | `[2,-1,-2]` |

两个方向均可。表格使用旧 `SixPortLayers.heightRank`、`leftWord`、`rightWord`，其高度方向已由 `leftWord_height_signs` / `rightWord_height_signs` 核对。循环高低关系 `[1,-2,1]` 或 `[-1,2,-1]` 不来自严格三高度，因此当前八字闭辫 `[1,-2,1,-2]` 没有此类可认证窗口，不能因为计算结果巧合相等而放行。

## 3. 接受前提究竟检查了什么

新模块是 `formalization/KnotLab/R3Check.lean`。旧数学模块不需要改写。

1. `Header` 核对协议版本、两侧已有 `Braid.Diagram.valid` 的有限预算，以及每份单态账本的 braid 与本侧完整输入完全相同。
2. `decodeWord` 给 before 词的每个字母附上 `GeneratorValid 3` 的证明；`decodeKind` 只解码表中的六类型。
3. `checkCore` 从该真实 before 词取 `take offset`、`drop (offset+3)`，随后比较 `CoreFacts`。完整 before 必须恰为 `prefix ++ sourceWord ++ suffix` 的整数值，完整 after 必须恰为 `prefix ++ targetWord ++ suffix`。窗口偏移、三股宽度、严格高度、前缀原始股身份、方向和类型代码逐一匹配。
4. 前后两份账本分别执行旧 `SmoothingCheck.check`：核对端口图与该完整闭辫接线、全部 A/B 选择、实际圈数和 Laurent 贡献。错误圈数/系数与不完整态不能靠改动 JSON 外层身份绕过。

检查器没有计算前后多项式并把相等当作合法条件。窗口合法性由整词、上下文和严格高度判定；多项式相等是接受后推出的结论。

## 4. 证明链和准确量词

`KnotLab.R3Check.check_sound` 的唯一主前提是 `check c = true`。它导出 Header，并构造六类型之一、有限前缀和后缀，证明它们对应提交的原词，且对应两侧 `StateWiring.wiredBracket` 相等；同时保留两个真实单态检查通过的前提。

编号推导如下：

1. 从布尔接受拆出 `Header`、`checkCore` 与两份 `SmoothingCheck.check = true`。这是有限检查的反射，不增加目标结论的假设。
2. `checkCore_sound` 将实际解码和 `decide CoreFacts = true` 变成存在性见证；原始 before/after 的整数序列与类型化词逐字相同。
3. `context_invariance` 根据方向使用旧 `SixPortLayers.wiredBracket_context_r3` 或其对称等式。该旧定理由 `SixPort` 的具体六端接线、圈数和 `PortDiagram` 平滑层导出六类局部式，再乘同一前缀/后缀。
4. `bracket_of_values` 用 `checkedWord_values` 和 subtype 值映射的单射性，将类型化词的接线态和接回 `AnnularBraid.bracket` 对原始整词的定义。
5. `bracket_of_check` 用步骤 2 的完整输入等式替换实际原始 before/after，最终给出两侧正股数证明以及 **`AnnularBraid.bracket c.before = AnnularBraid.bracket c.after`**。因此结论不是只关于另造的局部对象。
6. 单态账本的每一条几何/系数含义由旧 `SmoothingCheck.check_sound` 接续。两边选择的全 A 态只是独立审计实例，**并未声称单态逐项一一对应**；RIII 的数学结论是全部态之和相等。

实际 Lean 类型、源码位置、直接类型/证明项依赖及公理，均在正式 `Audit.lean` 导出中列出。新声明的公理必须属于 `propext`、`Classical.choice`、`Quot.sound` 白名单；无 `sorry`、`admit`、新逃逸公理或占位 `opaque`。技术辅助声明不新增教学定理分母。

## 5. 输入身份与数学命题的分界

`intent` 和 `inputKey` 是**HTTP 传输和交互层**的元数据。`r3InputKey` 保存完整有序 JSON 数据，不使用短哈希或不变量值。HTTP Schema 检查形状和预算，`checkR3InputIdentity` 核对提交内容与身份；数学合法/非法数据继续交给原生二进制，不由 TypeScript 模拟 Lean 决定。

原生 `Main.lean` 解析 JSON、调用 `R3Check.check`，在接受结果中回显身份。`R3Check.Claim` 和数学定理**不形式化 JSON 字符串身份、HTTP、React 或进程通信**。不能把原生回显 `inputKey` 写成“Lean 证明了 JSON 身份”。可信边界包括解码器与运行平台，已与数学定理范围区分。

前端用当前证书对象、本次递增请求序号、AbortController 和回显的完整 inputKey 共同判别回执。换模型、切窗口、改系数、取消、同几何新意图及历史帧更换撤下旧回执。旧 Worker 对相同几何的结果可复用为计算数据，但它不能带回旧请求的接受状态。

## 6. 预算、反例和可复核文件

- 范围保持三股、≤12 交叉、16 KiB；本轮不扩大旧普通闭辫/空间预算。
- 生成器：`scripts/export-r3-fixtures.mjs`，可用 `--check` 检查固定导出。
- 原生 CLI：`scripts/test-r3-checker.mjs`，必须运行真实 `.lake/build/bin/knotcheck`。
- HTTP 与真实鼠标：`tests/e2e/r3.spec.ts`；迟到回执实验仅延迟真实原生 HTTP 的交付，不伪造接受值。
- 单元：`tests/unit/r3-certificate.test.ts`。独立跟踪实际股身份重算六类符号；对合法例独立算全态和；验证严格 Schema 允许数学反例进入 Lean。
- 固定反例包括等高、循环高低、错误入窗原股身份、错误偏移、合法但不同的窗外、错误圈数、错误系数、不完整态、账本属于别的完整输入、反方向标记和不存在的高度类型。

开发验证已真实通过：正式 Lean 构建、公理审计和旧 CLI 回归；新 RIII CLI 为 13 接受、12 拒绝；新模块增加 18 审计声明，其中 6 个 theorem，总审计为 497/299。12 交叉案例提交 6,214 字节，开发机单次原生进程测得约 2,326 ms（含启动，非通用性能保证）。44 个旧数学模块逐字节相同。

原始类型与依赖：`evidence/iteration-09/lean/r3-declarations.json`；原始原生回执：`evidence/iteration-09/lean/r3/cli-receipts.json`。实际通过数量、字节数、时间、退出码、可执行文件哈希与最终复测仍以 `evidence/iteration-09` 的候选验收日志为准。开发日志不冒充最终冻结候选验收。

## 7. 未完成的数学命题

本接口没有构造任意有向平面图的 RIII 局部盘并识别盘外接线，也没有证明空间 Reidemeister 完备性。它不自动升级原 `bracket-r3-invariance`、`curl-normalization` 或 `reidemeister-theorem`。没有新增任意空间几何的认证，也没有把计算一致性当作结型等价判据。
