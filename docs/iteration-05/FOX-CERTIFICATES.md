# 当前自由绘图的 Fox 计算证书

本轮增加可以实际执行、拒绝篡改并绑定当前输入的第一版 Fox 证书。它有独立的可执行检查器、可靠性定理、命令行测试、本机 HTTP 接口及绘图页回执。静态页面可以继续运行精确多项式算法；只有本机编译的 `knotcheck` 实际接受当前主张，界面才显示“Lean 已核验当前 Fox 计算”。

## 1. 已证明的结论与边界

设提交的生成元数为 $m\ge 1$，关系字列表为 $r_i$。每个字母保留生成元编号与 $+1/-1$ 指数，允许同一生成元多次出现。令

$$J_{ij}=\operatorname{ab}\!\left(\frac{\partial r_i}{\partial x_j}\right)\in\mathbb Z[t,t^{-1}].$$

版本 1 固定删除最后关系行及最后生成元列，保留 $0\le i,j<m-1$ 的子矩阵 $M$。对无交叉平凡结，$m=1$、关系列表为空、$M$ 为空矩阵，规定 $\det M=1$。

实际可靠性定理 `KnotLab.FoxCheck.check_sound` 证明：若 `check claim = true`，那么提交的完整矩阵各格，在 Mathlib 整数 Laurent 环中等于所提交自由群元素的交换化 Fox 微分；提交的余子式是上述规范子矩阵；提交的原始多项式 $Q$ 等于 Mathlib 的 $\det M$；提交的规范表达式等于所提交的 $s t^k Q$。

同一接受条件还接入了 `check_unit`、`check_arc_owner` 与 `check_port_owner`：所提交的符号单项式确实是 Laurent 单位，每条实际弧及每个交叉端口恰好归属于一个生成元。这些结论来自接在执行路径上的有限覆盖检查，仍不识别几何补空间的基本群。

| 层次 | 本轮实际处理 | 仍然不能据此声称 |
| --- | --- | --- |
| 可靠性定理 | 自由群关系字 → Fox 矩阵 → 规范余子式 → 精确行列式 → 给定单位倍 | 整个纽结补空间、Alexander 模或拓扑不变性已经形式化 |
| 已证明的有限覆盖条件 | 接受后，每条实际弧和每个端口具有唯一的生成元归属 | 下穿分段的全部几何解释、最长弧性质和补空间识别已完成 |
| Lean 可执行附加检查 | 端口入出、完整弧接线、单分支追踪、生成弧覆盖、局部关系字、每个前缀贡献、行和、规范删行列、对称性和在 1 的值 | 所有这些检查均已具有独立的一般组合可靠性定理 |
| JSON 绑定 | 输入键与全部控制点、分支方向、已确认上下穿及完整 Diagram 的数据一致 | JSON 比较证明了浮点曲线的几何真实性 |
| HTTP 数值边界 | 重新解析控制点，重新检测交叉并重建组合图，与提交 Diagram 逐项比较 | 数值几何提取或 TypeScript 源码已被全面形式化 |

这是一个计算证书，不是纽结等价判定器，也不把相同多项式当作局部变换的合法性证明。下穿切分的执行检查与矩阵语义证明在文件及课程中分别记录。[检查器](../../formalization/KnotLab/FoxCheck.lean) · [图追踪器](../../formalization/KnotLab/FoxDiagram.lean) · [统一定理记录](../../data/knowledge/theorems.json)

## 2. 两条独立的精确计算路径

浏览器 Worker 保留既有的 BigInt 稀疏 Laurent 算术与无除法子集动态规划。若 $S$ 为已选列集合，最后一行展开给出

$$D(S)=\sum_{j\in S}(-1)^{|S|-1+\operatorname{pos}_S(j)}M_{|S|-1,j}D(S\setminus\{j\}),\qquad D(\varnothing)=1.$$

Lean 使用另写的稀疏 Laurent 列表算法和首行 Laplace 递归，不读取 TypeScript 的动态规划缓存。`FoxAlgebra.determinant_value` 通过矩阵大小归纳，把这一可执行递归与 Mathlib 的 `Matrix.det` 对应。加法、乘法、单项式解释、自由字微分及其下降到 Mathlib `FreeGroup` 的语义另有已编译引理。

两条路径均不在多项式环中作未经检查的除法，不依赖非零主元，也不作浮点拟合。空矩阵、负指数、零格、行列式换行符号和重复生成元的相加按照各自定义处理。

证明依赖的主要接口是：

- `FoxAlgebra.value_add`、`value_mul`、`value_mono`：列表算术解释为整数 Laurent 环算术。
- `FoxAlgebra.derivative_freeGroup`：递归字微分解释为已证明的自由群级交换化 Fox 微分。
- `FoxAlgebra.determinant_value`：递归行列式解释为 Mathlib 矩阵行列式。
- `FoxCheck.algebraCheck_sound`：合并提交矩阵、余子式、原式与单位倍的相等比较。
- `FoxCheck.check_sound`：从完整可执行检查接受中取得上述代数比较成立。
- `FoxCheck.check_unit`、`check_arc_owner`、`check_port_owner`：从同一接受条件取得单位性和实际弧/端口的唯一归属。

这里使用的是所有经线送到 $t$ 的交换化 Fox 微分。它与通常的形式导数不同；也不把本轮证明扩称为完整非交换群环 Fox 演算。

## 3. 版本 1 文件格式

可下载的 `KnotLab-Fox-certificate.json` 是一个主张，不包含任何可被信任的 `accepted` 标记。顶层严格包含 14 个字段：

| 字段 | 内容 |
| --- | --- |
| `kind`, `version` | `fox.alexander`、`1` |
| `inputKey` | 当前完整数学输入的确定性序列化键 |
| `drawing` | 版本 1 几何控制点、闭合状态、方向、明确确认的上下穿 |
| `diagram` | 全部逆时针四端口、入出方向、弧端与独立圆环 |
| `presentation` | 生成弧、实际端口及弧归属、每个交叉的有符号关系字 |
| `fox` | 每个字母的前缀指数、下一前缀、贡献、导数行及行和 |
| `matrix` | 完整 Fox 矩阵 |
| `deletedRow`, `deletedColumn` | 最后关系行、最后生成元列；空关系时为 `null`、`0` |
| `minor`, `raw` | 选定余子式与原始精确行列式 |
| `unit`, `normalized` | 符号 $s\in\{1,-1\}$、整数平移 $k$ 与乘积 $st^kQ$ |

Laurent 多项式统一编码为按指数严格递增的 `[exponent, "coefficient"]` 数组。系数是规范十进制整数字符串，零多项式为空数组；拒绝重复指数、零项、`-0`、前导零等非规范编码。没有以双精度浮点数保存整数系数。

格式上限为 **6 个交叉、单分支、640 个控制点、256 KiB 证书、至多 5 阶余子式**。这与浏览器一般精确计算的 12 交叉上限分开。超过证书预算时仍可保留计算结果，界面明确说明该次结果未取得实时证书。Hopf 与无链接双环继续使用已有 Jones 等功能，新单结 Fox 证书不适用。

结构规范在 [JSON Schema](../../data/schemas/fox-certificate.schema.json)，数学字段与生成器在 [TypeScript 证书模块](../../packages/certificate-engine/fox.ts)。Schema 通过只表示结构有效，不表示 Lean 已接受。

## 4. 输入绑定与过期回执

`drawingInputKey` 不是短散列，而是以下数据的完整确定性 JSON：分支 ID、闭合信息、按方向排列的每个控制点 ID/坐标、按键排序的上下穿确认、每个交叉的上穿奇偶及四个入出标志、全部有向弧端与独立圆环数。名称等展示元数据不参与数学身份。

Lean JSON 适配层解析该键，并按 JSON 数据值核对各部分，避免因两种语言打印小数的方式不同而误判。HTTP 边界额外从控制点重新提取 Diagram。CLI 的绑定检查并不独立证明控制点与组合图之间的几何识别；调用者若只运行 CLI，需把这个前提与已证明的代数结论区分。

服务是无状态的：旧文件仍可被作为一个独立旧输入重新核验，但不能因此变成当前画布的回执。浏览器必须同时核对：实际 HTTP 成功、`status = accepted`、完整 Lean 定理名称，以及回传的 `inputKey` 与所提交且仍在画布上的输入键严格一致。它还把回执绑定到当前不可变主张对象及本次请求控制器。

编辑、取消、重新计算、切换至不同输入都会同步隐藏旧回执并中止未结束请求。即使旧网络请求稍后返回，身份检查也阻止它写回新计算。撤销回到曾出现的同一数学图时，界面要求重新提交当前主张，不复用隐藏的接受状态。

## 5. 本机 HTTP 与实际拒绝来源

端点为 `POST /api/verify-fox`。它仅接受本机同源 JSON，限制并发、输入大小及超时，并使用无 shell 的进程调用运行固定构建的 `formalization/.lake/build/bin/knotcheck`。取消浏览器请求会终止相应子进程。

拒绝有明确来源：

- `stage: "transport"`：结构、预算、几何重建或完整输入键不匹配；尚未声称 Lean 拒绝了代数。
- `stage: "lean"`：合法有界主张原样交给真实编译检查器，检查器实际返回拒绝。
- `status: "unavailable"`：缺少本机二进制、超时、连接失败，或者没有收到与当前完整键相符的回执；不会显示接受。

HTTP 预检不重算 Fox 矩阵。错误系数、关系字、前缀、删除行列或规范单位，只要格式与输入绑定有效，都会真正送入 Lean 并由它决定。单元测试中的 `checkDrawingFoxCertificate` 是独立的完整 TypeScript 导出复核器，不能用来产生界面的 Lean 接受标记。

普通静态根路径和子路径没有这个本机接口；精确计算仍运行，点击核验明确显示不可用，并提供固定工具链的启动说明。

## 6. 重现命令

在固定依赖已安装的项目根目录：

```sh
node scripts/export-fox-certificates.mjs
npx vitest run tests/unit/fox-certificate.test.ts
npm run formal:verify
node scripts/test-fox-checker.mjs
npm run build
KNOTLAB_E2E_PREVIEW=1 npx playwright test tests/e2e/real-fox.spec.ts
npx playwright test tests/e2e/fox-certificate-lifecycle.spec.ts
npx playwright test --config playwright.static.config.ts tests/static/fox-certificate.spec.ts
```

`formal:verify` 也运行真实 Fox CLI 正反例。独立 CLI 测试如果缺少检查器会失败，不会把替身或跳过报告为通过。浏览器测试的实际路径和隔离竞态路径放在不同文件，并带有不同的 scope 注记。

## 7. 验证对象与证据位置

固定正例有 9 个：平凡结、正三叶、镜像三叶、八字、$T(2,5)$、正/负 RI 平凡结、反向三叶，以及六交叉的稳定化 $T(2,5)$ 图。后者验证实际证书预算边界。

33 个负例包含原式与矩阵系数、非规范系数、负指数、上穿、方向、弧端、独立圈、关系符号、重复生成元、生成弧覆盖、端口归属、Fox 前后缀及逐项贡献、行和、删行列、余子式、规范单位、规范值、几何坐标、未确认交叉、输入键、版本及伪造接受字段。另有两个强负例在修改上穿或弧端后重建输入键，要求实际 Lean 组合检查拒绝仍然沿用的旧生成弧/关系字。

真实鼠标测试从空白画布构造圆与十二点三叶，使用实际 Worker 计算，再通过本机接口取得真实回执。三叶测试还导出并核对完整主张、改变交叉重新核验、撤销后再次核验。隔离竞态测试控制网络响应，仅检验取消和旧回执丢弃，不计为 Lean 证据。

结果文件集中在 `evidence/iteration-05/fox/`：

- `cli-receipts.json`：真实编译检查器的逐例接受/拒绝与二进制 SHA-256。
- `http-receipts.json`：真实本机 HTTP 逐例结果，单独统计 Lean 拒绝与传输边界拒绝。
- `mouse-unknot-receipt.json`、`mouse-trefoil-receipts.json`：真实鼠标输入、实际提交内容、编辑前后完整输入键及回执。
- 对应 PNG 截图只在真实接受测试中保存。

最终生产执行与独立解压复测以 [本轮验证报告](VALIDATION.md) 为准；开发中首轮失败或环境准备记录保留，不以较晚通过记录覆盖失败。

## 8. 后续证明义务

实际弧与端口覆盖的唯一归属已通过 `FoxCoverage`、`FoxDiagram.presentation_arc_owner` / `presentation_port_owner` 接入当前接受条件。下一步应证明下穿切分的最大性、实际遍历路径语义与一般终止条件，并将局部共轭字的几何解释与这些组合结果衔接。有限覆盖定理不自动给出这些更强结论。

已证明接受时的符号单项式确实为单位；后续还应把规范判据与归一化唯一性定理直接组合，证明完整 trace 数据对应 Fox 规则的逐步语义，并研究不采用固定末行末列时的合法余子式证书。提高交叉上限前，需要独立评估 Lean 精确行列式的时间与内存，不能只提高常数。

从 Diagram 的拓扑实现、Wirtinger 呈示定理、无限循环覆盖的 Alexander 模，到该余子式确实给出拓扑不变量，仍属于明确保存的研究缺口。固定案例、额外执行检查或已编译的局部引理不代替这条完整拓扑证明链。
