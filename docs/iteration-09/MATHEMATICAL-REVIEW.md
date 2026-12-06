# Iteration09 · 数学与形式接口审查

## 结论与审查口径

本轮既有 **`alexander-cofactor-theorem` 的自然证明由 D 改为 C**：它已把任意合法余子式接到同一个绝对 Alexander 模的非零零阶 Fitting 理想，并证明选择无关及单位歧义。该一般命题没有完整匹配 Lean，不能改 A。

本轮新增 **受限三股当前输入 RIII 协议**，其真实接受定理把结论接到提交的原始 before/after 的有限环带 bracket。它没有完成任意平面 RIII 局部盘识别，原 `bracket-r3-invariance` 仍为 B；一般 Reidemeister 完备性仍为 D。

实际注册表仍为107记录＝101教学命题＋6固定实例；A/B/C/D/E为 **49/13/34/5/6**，自然完整96，完整匹配Lean49。正式技术审计为 **497声明/299 theorem**；新增18/6来自单个 `R3Check.lean`，没有增加教学命题分母。来源为 [`theorems.json`](../../data/knowledge/theorems.json)、[`lean-audit.json`](../../data/knowledge/lean-audit.json) 和生成器维护的 [THEOREM-COVERAGE](THEOREM-COVERAGE.md)。

审查区分四件事：中文论证是否闭合；具体数学对象是否与实际输入相连；Lean究竟证明哪一个类型；真实软件是否在当前输入返回接受。结构检查、代理审读、原生测试与最终发布验证各有不同证据，不能互相冒名。

## 1. 一般 Alexander 余子式的具体命题

对象是有至少一个交叉的定向驯单结正则图及其标准 Wirtinger 呈示。程序生成元为 `x_i=μ_i⁻¹`，指数 `φ(x_i)=1`、`φ(μ_i)=−1`，使用左 `Λ=ℤ[t,t⁻¹]` 模；Fox矩阵行标关系、列标生成元，列链坐标的二维边界为 `Jᵀ`。若与正经线变量文献比较，必须整套转换 `t=t_geom⁻¹`，不能借尚未完成的一般互反性隐去变量方向。

对每个删行 `r`、删列 `c`，记 `Q_rc=J^{删除r行,删除c列}`。已完成自然论证的结论是：

\[
A_K=H_1(\widetilde E;\mathbb Z)\cong_\Lambda\operatorname{coker}(Q_{rc}^{\mathsf T}),
\qquad
\operatorname{Fitt}_0(A_K)=(\det Q_{rc})\ne(0).
\]

任意两个这样的非零行列式代表同一 `±t^k` 单位类。零交叉平凡结另取绝对模零、单位类1；不是给不存在的空Fox方阵硬删行列。

### 审查通过的关键步骤

1. **绝对与相对区别明确。** 完整Fox余核是相对第一同调，正合列的商是 `(t−1)Λ`；具体截面把额外自由Λ方向定位出来。呈示复形与结外部的覆盖一阶模通过同一指数核的交换化识别，不假设呈示复形是整个外部的形变收缩。
2. **任意删行依靠真正的正规冗余。** 已有07关系恒等式把被删关系写成其余关系的共轭乘积。交换化Fox乘积、逆和共轭公式给出被删行的Λ线性组合；这里用到每个关系指数和为0，不能只拿矩阵行和为0替代。
3. **任意删列是可逆核坐标。** `∂₁(a)=(t−1)Σa_j`，因此差基 `e_j−e_c` 的逆恰为丢弃第c坐标。余子矩阵的转置确实呈示绝对模，正文没有把矩阵与其转置的余核混同。
4. **Fitting不变性没有PID漏洞。** 固定生成元的关系列组合给双向子式理想包含；添加定义生成元给可逆三角变换后的单位块；两份任意有限呈示通过共同生成元满射比较。这覆盖真正的生成元/关系变化，不假设任意同构呈示只差同阶可逆矩阵。
5. **实际群生成元变化运输指数。** 加 `y=w` 时使用 `φ(y)=φ(w)`，旧生成元也保留各自 `m_j`。新关系边界为 `e_y−ΣD̄_jw e_j`，Fox基本恒等式使其一边界为0，形成二维—一维单位可缩块。不能把每个新生成元都擅自设成指数1。
6. **非零性来自单分支几何。** `J_i(1)=e_underIn−e_underOut`。沿单结下穿弧的全部遍历构成一个循环；删任意边形成树，删任意根列的关联行列式经叶展开为±1。因此余子式非零，伴随矩阵又给出挠性。
7. **主理想与单位类的理由明确。** 每个选择已得到同一绝对模的方阵呈示，所以零阶Fitting理想由该单一最大子式生成。整环中相同非零主理想的生成元相差单位；极端指数论证给出Laurent单位恰为 `±t^k`。没有声称所有Λ理想都是主理想。
8. **边界与拓扑量词处理完整。** `n=1` 的唯一关系自由化简为恒等、边界核为零，0×0余子式取1。零交叉另保留一个经线和零关系，乘 `t−1` 单射使绝对模为零。保持有向结的环境同痕运输同一个指数和覆盖模，因此不依赖未闭合的一般Reidemeister完备性来比较不同选图。

原自然依赖 `wirtinger-presentation`、`wirtinger-redundant-relation`、`alexander-cover-chain-model` 等在07已经完成，本轮实际调用这些结论。详细原文及依赖见 [ALEXANDER-COFACTOR-PROOF](ALEXANDER-COFACTOR-PROOF.md)。

### 独立审查与一手核读记录

作者代理撰写正文；根项目代理独立重读并记录了上述完整链、Fox II 与 Stacks 官方正文定位。RIII/Lean代理未参与该证明撰写，又独立逐段核对了模呈示、非PID Fitting、符号和零/单交叉边界，未发现阻止C状态的缺口。第二代理没有重新浏览原文页码，报告明确限制为自足数学推导的第二意见。

- [主审原始记录](../../evidence/iteration-09/research/root-cofactor-review.json)：含实际审阅文档身份、逐项检查、原文入口和后续指数说明的复核。
- [第二代理独立意见](ALEXANDER-COFACTOR-SECOND-REVIEW.md)：含实际审阅字节身份、具体检查与未重新核读外文的边界。
- 一手核读定位按作者正文及主审记录登记：Fox *Free Differential Calculus II* 的 §1–2 与 §4（印刷pp.197–205的相应定理/定义）；Stacks Lemma15.8.2 / Tag07Z8与定义Tag07Z6。作者另记录了既有 *Grid Homology* 版的绝对/相对字典。没有把metadata-only条目当作已读，也没有随包分发原论文全文或原图。

**真人数学审稿人数为0。**上述是明确署为项目代理的独立审阅，不冒称人类专家审稿或Lean对中文证明的语义验证。

## 2. 有限算例用于核对约定，不替代一般证明

实际生产路径生成三叶、八字、五叶及零/单交叉边界的关系字、矩阵、全部合法余子式和单位类。独立Python路径核对导出的有限Diagram/关系字、闭式Fox行、标签、Leibniz行列式、在1取值及单位类；不是宣称独立重建了所有数值几何。

| 案例 | 输入点数 | 交叉 | 独立核对的余子式 | 最低指数移到0后的单位类代表 |
|---|---:|---:|---:|---|
| 十二点三叶 | 12 | 3 | 9 | `1−t+t²` |
| 八字 | 384 | 4 | 16 | `−1+3t−t²` |
| 五叶 | 318 | 5 | 25 | `1−t+t²−t³+t⁴` |
| 零交叉平凡结 | 16 | 0 | 1个独立空呈示约定 | `1` |
| RI单交叉平凡结 | 70 | 1 | 1 | `1` |

合计5个输入、52项有限核对，实际结果在 [cofactor-independent.json](../../evidence/iteration-09/research/cofactor-independent.json)。零交叉条目不是在不存在的方阵上虚构一个删行号；显示的账本保留一生成元、零关系、`deletedRow=null` 和空行列式定义。

这组数据检查符号、行列标签与实现；一般结论仍由第1节的论证建立。它不证明一般互反性、Alexander模由阶完全分类或任何有限多项式能够完全识别结型。

## 3. RIII的实质形式增量与可信边界

新 `KnotLab.R3Check` 只服务于恰好三股的有限闭辫词：检查真实连续窗口、完整前后词、共同窗外、同向边界、前缀跟踪的原始股身份和六种严格高度。它不把不变量值相等用作操作合法条件。

| 已编译的新theorem | 审查关注点 |
|---|---|
| `context_invariance` | 从旧具体六端层的恒等式得到任意固定三股前后缀中的相等，正反方向均处理。 |
| `checkCore_sound` | 接受有限整词检查后构造实际上下文，未把目标等式放入检查条件。 |
| `check_sound` | 同时导出版本/预算、完整词见证、态和等式及两份单态检查通过。 |
| `accepted_heights` | 接受的高度列表确来自六类型，原高度函数单射。 |
| `bracket_of_values` | 类型化词与原始整数词构成的图之间的真正编码桥梁。 |
| `bracket_of_check` | 最终结论落到 `c.before`、`c.after` 原始图的 `AnnularBraid.bracket`，正股数证据在结论中构造。 |

六个实际完整类型与公理见 [LEAN-PROOF-GAPS](LEAN-PROOF-GAPS.md) 第2节及 [实际声明导出](../../evidence/iteration-09/lean/r3-declarations.json)。唯一新增数学模块有18审计声明/6 theorem；旧44数学模块逐字节相同。新定理只用允许的 `propext`、`Classical.choice`、`Quot.sound`，其中 `checkCore_sound` 仅依赖 `propext`。

两份账本调用旧单态检查器核对真实端口、完整A/B选择、圈数和系数。它们各自有效，不声称选定单态逐项对应；RIII等式是全部态的和。开发阶段原生CLI真实接受13例、拒绝12例，包含非法高低、错误窗外、错误圈数/系数等；这些运行证明可执行接线的行为，不替代一般几何定理。

**JSON身份另属传输层。**`intent`、完整`inputKey`、Schema、HTTP及React生命周期不在Lean的`Claim`类型中。runner回显字符串、HTTP比较完整内容、前端取消和匹配当前请求，是有真实测试的工程绑定；不能写成“Lean已形式化JSON身份”。

原 `bracket-r3-invariance` 的完整教学量词仍含任意平面局部盘，其几何识别与盘外同构没有交付，故仍B。生成器覆盖表中的一般Diagram缺口不否认本轮已交付的受限闭辫协议。一般图RI接口、任意空间同痕与Reidemeister完备性也没有由本模块关闭。

## 4. 五命题十三契约及同图阅读链

实际契约记录仍为五命题十三份：Fox证书4、Fox行2、环带态和1、单变量卷曲4、二元Kauffman条件归一化2。数据见 [proof-contracts.json](../../evidence/iteration-09/proof-contracts.json) 和 [本轮审查源](../../data/knowledge/iteration-09/proof-traces.json)。

Fox读者必须看见 `check c=true` 前提：`check_sound` 给四个有限代数合取，`check_unit` 才补规范因子是单位，弧/端口地址由另两个引理提供唯一标签。它们不单独证明真实补空间群、覆盖模或一般任意余子式的拓扑识别。新自然余子式证明补的是一般数学链，不把数值Diagram提取改写成已经Lean化。

可编辑同图页现从明确提交的当前绘图生成同一个Diagram，再交给Jones与Fox。状态沿实际弧闭合；生成弧、关系字、负字母下降后的前缀贡献、矩阵格和余子式标签取自实际数据。多分支可保留Jones而明确停用Fox；12交叉浏览器精确计算与6交叉本机Fox证书分别标限。固定十二点参考和当前输入保留不同来源，不混用三十六点空间图编号。

这些输入与交互实现有实际运行证据，数学审查不据此宣称任意数值投影到拓扑对象的完整Lean桥已经存在。中文对应由代理核对；人工教学先修、自动Lean直接依赖与公理闭包分别标示。自动结构检查只负责字段、引用、源码和导出一致，不负责证明中文语义等价。

## 5. 二元Kauffman与Seifert范围没有扩张

二元Kauffman继续使用原始和式

\[
\Lambda_++\Lambda_-=z(\Lambda_0+\Lambda_\infty),\qquad
F_D(a,z)=a^{-w(D)}\Lambda_D(a,z).
\]

四图保留相同盘外。旧 `KnotLab.Kauffman` 在交换环和单位a上，以正/负卷曲律为显式前提证明归一化补偿；核心不需要z可逆，额外圈系数例需要。`SumSkein`只是给定系数的等式谓词。一般存在唯一性由所引原文支持，未在本项目Lean重建；一般RII/RIII、几何卷曲识别、一般Jones特化、当前任意输入二元F求值器/证书均未交付。

`a=−A³,z=A+A⁻¹` 的一般特化要进入适当局部化，不能把 `A+A⁻¹` 当作整数Laurent单位。原文三叶定位继续为IRH Figure4(3)，(2)是Hopf；具体旧来源审查见 [08 INVARIANT-SOURCE-REVIEW](../iteration-08/INVARIANT-SOURCE-REVIEW.md)。固定参考公式没有冒充编辑后输入的二元F，未新增F→Alexander箭头。

Seifert现有圈、带和构造亏格继续保留；没有实际空间闭基环、全局法向及无碰撞正推离账本形成的配对矩阵。有限矩阵恒等式、示意推离图和期望Alexander不能替代这些几何来源，构造亏格也不等于最小亏格。

## 6. 教材与两幅新数学图

实际课程审计为8章38课、410小节、191附加题、38结构化手算例；旧398小节ID及顺序、183旧题的完整题干/提示/解答和顺序、旧手算例均保留。新增内容集中在 `fox-calculus`、`alexander-module`、`fox-alexander-matrix`、`alex-minor` 四门旧课，各增3节、2题，总计12节与8题。证据见 [curriculum-audit.json](../../evidence/iteration-09/research/curriculum-audit.json)。

教材SVG为47幅（22计算/精确参数、25示意），08的6幅局部/卷曲SVG另列。两幅新图有实际数学用途：

| 图ID | 数学对象与核对 |
|---|---|
| `alexander-underarc-cycle` | 从当前十二点三叶的实际欠弧标签得到有向循环，核对每个交叉的入/出弧、箭头、删边/根和约化关联行列式。它是关联图，不是空间结本身。 |
| `fitting-generator-stabilization` | 用精确有限Λ模例展示新增定义生成元后的块矩阵、可逆三角矩阵及其逆，逐项乘法和非零行列式保持均独立核算。 |

生成器为 `scripts/export-cofactor-figures.py`；参数和语义在 [图录](../../data/knowledge/iteration-09/figure-catalogue.json) 与对应fixture，独立核对在 [cofactor-figures-independent.json](../../evidence/iteration-09/research/cofactor-figures-independent.json)。新图没有使用生成图像替代精确数学图。代理目视检查与程序核算不计真人教学反馈。

## 7. 保持显式跟踪的未闭合命题

| ID | 本轮结束的数学状态 |
|---|---|
| `alexander-cofactor-theorem` | 自然C；一般完整Lean仍缺。 |
| `reidemeister-theorem` | D，一般完备性与空间/图接口未闭合。 |
| `burau-alexander-closure` | D，覆盖表示与闭包单位类连接未闭合。 |
| `seifert-alexander-formula` | D，一般几何配对与覆盖呈示未闭合。 |
| `alexander-knot-symmetry` | D，一般互反性仍缺；在1取±1的单位类部分已在新余子式证明获得。 |
| `surgery-trace` | D，二柄迹及交叉形式的几何论证未闭合。 |
| `curl-normalization` | B，一般RI局部盘几何接口仍缺。 |
| `bracket-r3-invariance` | B，已有真实六端层及本轮受限闭辫协议，一般平面RIII盘识别仍缺。 |

`jones-chirality-test`与`jones-topological-invariance`仍依赖D的Reidemeister完备性；`alexander-unit-normalization`仍依赖一般互反性及Seifert公式。自然局部推导完整不等于整条项目内依赖已经闭合。

## 8. 数学审查与最终验收分工

本轮实际开发正式Lean、公理、旧CLI及新RIII原生运行的日志已经保存，旧44模块字节比较、失败与修复记录也保留。开发浏览器验证包含真实接受、实际错误系数拒绝、旧意图/迟到回执隔离和完整模块下载；这些不冒充最终冻结候选的验收。

最终必须以 [VALIDATION](VALIDATION.md) 的实际命令、退出码、冻结身份、生产与普通静态浏览器、Firefox及独立解包重编结果复核。本文不提前填写候选测试数量或产物哈希，不把旧项目`.olean`、旧dist或历史截图称作新候选重建。数学审查不能替代运行验收，运行通过也不能把本文列出的未证命题变成已证。

真人教师、学生、数学审稿人与教学试用场次均为 **0**。本轮审阅均按实际来源注明为项目代理审阅、独立程序检查或真实浏览器自动化。
