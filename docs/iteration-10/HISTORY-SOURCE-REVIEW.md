# Iteration10 · 结理论历史脉络与来源核读

本轮将历史整理成一条可以回到课程、数学对象与证明状态的阅读路线。新增页入口为 `#history`，具体里程碑入口为 `#history/<id>`。原 `#invariants` 的四个历史 ID、固定十二点三叶参考和三条理论路线均保留。

核读日期为 **2026-12-05 America/Los_Angeles**；命令回执与来源记录使用 **2026-12-06 UTC**。历史编写、数学互审和浏览器检查由代理完成；真人教师、学生、真人审稿人数及真实教学试用场次均为 **0**。这是一份开发和内容审查记录，冻结候选的完整验收另见 `VALIDATION.md`、`INDEPENDENT-UNPACK.md`。

## 1. 实际新增对象

`data/knowledge/iteration-10/knot-history.json` 含13个里程碑、4个阅读阶段、14条带明示含义的关系、13个带提示答案的学习任务及4个跨节点辨析题。13个里程碑中4个 ID 沿用既有历史数据，9个为本轮新增。

每站写明研究问题、具体贡献、三段解释、不能外推的边界、实际核读范围和原文位置，并链接已有课 ID、知识节点 ID 和原注册证明页。历史任务单独计数，不把它们加进课程的207道附加题，也不把历史节点计成新的教学定理。

原知识图谱的229条关系保留。新增14条历史关系放在独立数据文件中，按如下语义标注：

| 关系种类 | 条数 | 可作何种解释 |
| --- | ---: | --- |
| historical-motivation | 3 | 有来源的历史动机或人工教学问题衔接 |
| representation | 2 | 换一个对象或表示来研究原问题 |
| computation | 2 | 指明输入与输出的计算路线 |
| normalization | 2 | 给出公式、变量与所需系数环的归一化／特化 |
| theorem-application | 3 | 有假设的经典定理应用 |
| limitation | 2 | 具有限定量词的反例或信息边界 |

这些边全部是人工整理。它们不冒充由 Lean 证明项自动提取的形式依赖；原有证明页上的实际声明、类型、公理及依赖继续负责后一种核查。

## 2. 一手核读与准确定位

本轮历史正文实际使用12份既有或新增作品。其中8份复用原作品 ID，新增4份：Thomson、Tait、Alexander–Briggs、Seifert。中央来源表当前为48份作品，47项标 `read`、1项仍为 `metadata-only`。**`read` 表示记录中的原文页段已核读，绝不表示整篇全文都读过。Thomson 特别只核读了官方开放原文摘录。**

完整阅读范围、下载副本的实际字节数与 SHA-256、来源 URL 及检索记录位于 `evidence/iteration-10/history/reading-ledger.json`。下载的整篇论文和 OCR 不放入发布包；包内只有原创说明、元数据、链接与原创数学图。

| 历史节点 | 原作与实际定位 | 支持的内容与限制 |
| --- | --- | --- |
| 1867 涡旋动机 | Thomson, *On Vortex Atoms*，Cambridge 官方 Extract；所列会议卷6，pp.94–105 | 开篇原文讨论理想无黏流体中的涡旋持续性与原子模型。只读开放摘录，不记为全文核读。 |
| 1877 列举与图表 | Tait, *On Knots*；所读1898再版 pp.273–275，对应原刊1877 pp.145–147 | Tait 本人叙述物理动机，讨论投影与列举，并承认 Listing 1847 的先行工作。三页不能支持“任意结已完整分类”。 |
| 1927 局部变形 | Alexander–Briggs, *On Types of Knotted Curves*，§2 p.563、§3 p.564、§4 pp.565–567 | 原文的整个三角形区域须避开其余结；投影基本变化使用原作四类编号，不能直接换成现代三类编号。 |
| 1927 补空间与覆盖 | 同文 §1 pp.562–563、§10 pp.577–580 | 引言说明补空间群与覆盖同调的联系；§10 是有限分支循环覆盖，不能偷换成现代无限循环覆盖。不是对 Wirtinger 首创年份的主张。 |
| 1928 Alexander | Alexander, *Topological Invariants of Knots and Links*，§3–4 pp.278–281，(3.3)、(3.4)、(4.1)–(4.7) | 区域变量、删取规则及单位因子；三叶式 `1−t+t²`。区域矩阵不是当前实际 Fox 矩阵。 |
| 1935 Seifert | Seifert, *Über das Geschlecht von Knoten*，pp.571–573 | 最小亏格定义、跨越曲面构造、`h=(d−f+1)/2`。原符号 d/f 对应课程 c/s；构造曲面的亏格不自动是最小亏格。 |
| 现代配对接口 | Collins, *An algorithm for computing the Seifert matrix…*，§2.1 Definitions2.10–2.11，p.5（2007稿、2013更正） | 现代基环、正法向推离及链接配对定义。用于补充现代学习接口，不将其内容归给1935原文所读三页。 |
| 1954 Fox | Fox, *Free Differential Calculus II*，§1 pp.196–198、§2 pp.198–201，Theorem(2.1) p.200 | 关系作行、生成元作列；Tietze 变换引起的矩阵操作。1954是第二篇论文刊年，不是 Alexander 多项式诞生年。 |
| 1985 Jones | Jones, *A Polynomial Invariant for Knots via von Neumann Algebras*，pp.103–107，Theorems1–3/12/15 | 闭辫、迹、镜像变量取逆及日期。页面的具体变量规范另按1987 Theorem2.8核对。 |
| 1987 括号态和 | Kauffman, *State Models and the Jones Polynomial*，§2 pp.396–400，Definition2.1、Proposition2.2、Theorems2.6/2.8 | 非空链环、单圈1、额外圈因子、两平滑状态、writhe校正。单变量括号不冒充二元 F。 |
| 1987 最小交叉问题 | 同文 Proposition2.9、Theorem2.10、Dual State Lemma2.11，pp.400–403 | 连通约化交替图有跨度等式，一般连通图有上界；保留连通条件和与 Murasugi、Thistlethwaite 同时研究的说明。 |
| 1988 二元 Kauffman | Kauffman, *New Invariants in the Theory of Knots*，§V pp.220–223，特别 pp.222–223 | 原始和式、正/负卷曲律、writhe归一化及进入 Jones 的代换。1988是该公开阐述的刊年，不主张首次发现年。 |
| 1990 存在唯一性 | Kauffman, *An Invariant of Regular Isotopy*，Definition2.2、Theorem2.3 p.421；§VI pp.452–465，Definition6.4、Lemmas6.6/6.9/6.10/6.11 | 归纳构造、基点选择无关、局部关系与RII/RIII。实际补读指定定义与引理，并与08原核读记录互核；不把条件卷曲补偿当成这一完整证明。 |
| 2003 相同值反例 | Eliahou–Kauffman–Thistlethwaite，pp.155–156、Theorem3.3/Corollary3.3.1 p.164、Theorem4.1及后续段落 p.165 | 量词严格为每个 `k≥2`；特定二分支族的偶数参数同时给出平凡的 Jones/Alexander 值。不能外推成单结反例。 |

“原文已有严格命题”“本项目已有完整自然证明”“本项目已有匹配的 Lean 声明”“当前证书被实际接受”仍是四种不同状态。历史年份不产生新的证明徽章。

## 3. 日期和数学边界的实际修正

**日期。** Thomson 所读官方页面把内容归入1866–67会议，而会议卷6标1869，数字上线在2014；页面还保留1867年脚注。历史页同时说明这些事件。Tait 原刊1877与本次读取的1898再版分开定位。Alexander–Briggs 卷标1926–1927、收稿1927。Seifert 官方出版社明确1934年6月收稿、1935年12月卷期。Jones 原文明确1984年8月收稿、1985年1月刊出。EKT2003的2001收稿和2003卷期分开，版权行2002不替代刊年。

**最小交叉。** 独立审阅指出，从连通图的跨度界到“所有表示”的最小性交接应显式限制对象。正文已修订为：先讨论单结 K，其任何结图 E 都连通，故可对全部 E 应用上界；多分支链环的断开投影另行处理。Kauffman1987 p.403 的扫描已目视核对：一般上界是 `≤`，不是 OCR 容易读出的严格 `<`。

**余子式。** 1928 的区域关系保留自己的生成元和删列条件；项目的 Wirtinger/Fox 路线通过覆盖链、边界核差基与模阶接口识别单位类。一般余子式沿用09状态C，未改为A；行和零不足以得到任意余子式单位等价，整数 Laurent 环不能无条件套用 PID 的 Smith 正规形。

**二元 Kauffman。** 原始和式与 Dubrovnik 差式分开。`a=−A³, z=A+A⁻¹` 的一般代换在 `Q(A)` 或适当局部化中解释；归一化使用同一有向图的 writhe。不新增 F→Alexander 特化边。不把已编译的条件 RI 代数补偿称为一般求值器、存在唯一性或几何 RI 识别。

**反例范围。** EKT2003 的多分支定理不回答单结的 Jones=1 问题；论文描述的“写作当时未知”没有被重复为2026的当前事实。当前软件 Fox 仅单结，因此文献的二分支 Alexander=0 也不会被显示为实时 Fox 计算输出。

## 4. 两幅历史数学图与独立有限核算

生成器为 `scripts/export-knot-history-figures.mjs`。它调用原有绘图和括号内核，从 `makeDrawingExample("trefoil")` 的实际十二点输入重新计算，不从期待多项式倒填结果，也不修改旧数学模块。

**图50 `history-shadow-switch`：同一影子与一次交叉切换。** 左右坐标、点序和方向相同，唯一变化是 `C1` 的上下穿选择；这不是全镜像，也不是已认证无碰撞运动。两图真实结果为：

| 输入 | 交叉数 | writhe | 原始括号 | Jones |
| --- | ---: | ---: | --- | --- |
| 原十二点正三叶 | 3 | 3 | `A⁻⁷−A⁻³−A⁵` | `t+t³−t⁴` |
| 仅切换C1 | 3 | 1 | `−A³` | `1` |

图意是：纯影子与交叉数均不足以确定结型。在经典 Jones 不变性前提下，不同值可以排除同痕；右图值1本身不构成对一般输入的平凡结识别证明。

**图51 `history-bracket-span`：八态系数、抵消与交叉数下界。** 每行展示当前三叶状态的实际圈数、a−b及四个次数上的整数系数。总和的 A¹ 项相消；非零支撑为 −7、−3、5，跨度12。writhe校正只平移次数，结合经典连通图上界得到 `c(E)≥3`；当前3交叉图提供匹配上界。图中有限计算和引用的一般定理明确分开。

输入、全部状态与计算结果位于 `data/knowledge/iteration-10/history-figure-fixtures.json`；两幅 SVG 的路径、原创来源与 SHA-256 位于 `history-figure-catalogue.json`。中央图号为50、51，与课程图48、49分开。

独立检查器 `scripts/check-knot-history-figures.py` 不导入项目几何或多项式实现。它将每个 binary64 顶点视作其精确有理值，对每份输入的54对非邻边完整求交，重新构造3个交叉、逆时针端口和所有有向弧，逐一核对三交叉的全部8个状态。整数 Laurent 运算另写，核对圈数、贡献、部分和、writhe、归一化及 Jones。还核对 SVG 实际路径、上穿间隙、方向箭头和系数文字，不只相信元数据。

独立程序还确认原三叶的沿结遇交顺序交替，底层有限图没有自环边或割交叉。它只认证这两个有限对象；一般空间提取、Reidemeister完备性和一般跨度定理仍是独立命题。

## 5. 实际检查与保留的失败

以下为已执行的内容开发检查，退出码均保存在 `evidence/iteration-10/history/`：

| 命令或场景 | 观察结果 | 原始记录 |
| --- | --- | --- |
| `node scripts/export-knot-history-figures.mjs --check` | 出口0，逐字节一致 | `export-figures-accessibility-fix.log` |
| `python3 scripts/check-knot-history-figures.py` | 出口0，两输入、16个状态独立核算 | `independent-figures-accessibility-fix.log` |
| `node scripts/validate-knot-history.mjs` | 出口0，schema、真实路由、旧ID和来源引用通过 | `validate-history.log` |
| 临时独立副本漏掉一个交叉 | 预期拒绝，出口1 | `intentional-missing-crossing.log` |
| 临时独立副本将一个态系数改为99 | 预期拒绝，出口1 | `intentional-altered-state-coefficient.log` |

两项损坏检查只修改临时副本，未碰正式输入或原证据。它们验证检查器确实会拒绝缺交叉和错系数，不计为新增数学定理，也不以镜像实现的小测试堆数量。

根代理集成单元测试发现新 SVG 的 `<title>` ID 未遵守既有 `${figure.id}-title` 契约；相关失败在 `evidence/iteration-10/development/unit-second.log` 保留。生成器已修复每图唯一标题 ID 和 `aria-labelledby`，真实重新生成 SVG 与目录，并重跑独立数学检查。首版数学检查日志仍保留。全量单元、正式 Lean、生产浏览器及独立解包的最终结果以根代理冻结验收文档为准。

课程代理用实际 Chromium159 渲染两图并独立目视核对，历史作者随后查看其真实截图。开发截图位于 `evidence/iteration-10/curriculum/figure-review/`；没有将这些开发图截图称为冻结候选验收。图的标题 ID 修复只改变可访问性标识，不改变渲染数学对象。

独立数学审阅详见 `HISTORY-INDEPENDENT-REVIEW.md`。本报告不把自动结构检查当作中文语义等价的证明，也不把代理审读或浏览器结果称为学生反馈。

## 6. 可直接复核的文件与保留范围

- 历史内容：`data/knowledge/iteration-10/knot-history.json`。
- schema与语义标记检查：`data/schemas/knot-history.schema.json`、`scripts/validate-knot-history.mjs`。
- 新作品定义：`data/knowledge/iteration-10/history-source-additions.json`。
- 来源范围与实际下载身份：`evidence/iteration-10/history/reading-ledger.json`。
- 图生成器、完整账本、目录和独立检查器：上节列出的四个文件。
- 原四历史ID、原课程/小节/习题、原知识节点、原证明页和正式Lean模块均保留；本轮历史和教材扩写没有新增或升级教学命题及 Lean 声明。

后续教学试用应分别观察：读者能否说明对象，能否复算某一步，能否指出缺失接口。能完成一次计算不等于能证明一般不变性，记住年份也不等于理解路线之间的关系。
