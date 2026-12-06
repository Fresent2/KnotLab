# KnotLab 形式化状态 · Iteration10

本轮着重课程与结理论历史，**新增Lean声明0、新增theorem0、教学状态升级0**。45个既有数学模块逐字节保留，连同根入口、Main、Audit仍为48个Lean源文件。固定Lean/Lake与Mathlib4.24.0；课程、历史关系、原创SVG与有限独立检查器不计成形式化覆盖。

实际正式审计为497个声明、299个theorem，公理白名单仍为 `propext`、`Classical.choice`、`Quot.sound`。开发重编原始日志见 [formal-verify.log](evidence/iteration-10/lean/formal-verify.log)，命令时间与退出码见同目录 `formal-verify-result.json`；最终独立新目录的真实重编、公理、CLI与浏览器回执以 [VALIDATION](docs/iteration-10/VALIDATION.md) 和 [INDEPENDENT-UNPACK](docs/iteration-10/INDEPENDENT-UNPACK.md) 为准。

| 教学注册口径 | 不可变09输入 | 当前10 |
| --- | ---: | ---: |
| 全部注册记录 | 107 | 107 |
| 独立教学命题 | 101 | 101 |
| 单列固定实例 E | 6 | 6 |
| 自然证明完整 | 96 | 96 |
| 完整匹配Lean A | 49 | 49 |
| 部分形式化 B | 13 | 13 |
| 自然完整、尚待形式化 C | 34 | 34 |
| 自然证明未完整 D | 5 | 5 |

完整匹配率仍为49/101（48.51%）。`alexander-cofactor-theorem`在09已完成D→C，10保持C；没有新的完整Lean一般余子式证明。三条自然完整推导仍有项目内未闭合依赖，见末节。

[逐字段比较](evidence/iteration-10/review/theorem-record-field-diff.json)核对107条原注册记录：只有课程回链、引用出现位置和来源页段因课程扩写发生变化；陈述、假设、自然证明步骤、形式契约、缺口及每条状态都保留。[核心字节比较](evidence/iteration-10/review/core-byte-comparison.json)核对42数学内核、45数学Lean模块和3份锁，差异0。中文语义审读、人工教学先修与Lean自动类型／证明项直接依赖继续分开。

09相对08的18声明／6theorem技术增量属于历史成果；以下详细说明其当前继承范围，不把它们重复登记为10增量。

## 继承的受限三股当前输入 RIII（09引入）

**对恰好三股、满足已有输入预算的完整闭辫证书，如果原生 `R3Check.check` 接受，则提交的 before 与 after 的有限环带 bracket 相等。**数学结论落到实际提交的原始 `Braid.Diagram`，并非只给一条与输入脱开的局部等式。

检查器从真实 before 词提取一个连续三交叉窗口和共同前后缀，核对两侧完整词、偏移、同向边界、原始股身份与六种严格高度类型。操作正反方向均可。它还分别调用旧 `SmoothingCheck.check` 核验两侧完整 A/B 单态的真实端口接线、圈数和系数。两份单态账本不是 RIII 的逐项一一对应；总和不变来自既有六端口层定理。

| 09引入的 theorem | 实际前提与结论 |
|---|---|
| `KnotLab.R3Check.context_invariance` | 任意六高度类型、方向和有限三股前后缀，源/目标词的 `wiredBracket` 相等。这里不需要先假设多项式相等。 |
| `KnotLab.R3Check.checkCore_sound` | `checkCore c = true` 推出实际完整词、窗口、股身份和高度的 `CoreFacts` 见证。 |
| `KnotLab.R3Check.check_sound` | `check c = true` 推出 `Header`、共同上下文、实际态和相等及两份真实单态检查通过。 |
| `KnotLab.R3Check.accepted_heights` | 同一接受前提推出所提交高度等于某个六类型的高度表，该高度函数为单射。 |
| `KnotLab.R3Check.bracket_of_values` | 任意已携带三股生成元合法性证明的有限词，其整数值所构成原始图的 bracket 等于该词的接线态和。 |
| `KnotLab.R3Check.bracket_of_check` | 同一接受前提推出提交的两侧均有正股数，并且 `AnnularBraid.bracket c.before = AnnularBraid.bracket c.after`。 |

`context_invariance`、`bracket_of_values` 对任意有限三股词陈述；生产 `check` 另通过 `Header` 中的既有 `Diagram.valid` 限制到最多 12 交叉。不能把软件预算写成所有引理的额外数学假设，也不能从一般引理反过来绕过运行时上限。

上述六个 theorem（09引入） 的实际完整类型、前提展开、公理和未覆盖部分见 [LEAN-PROOF-GAPS](docs/iteration-09/LEAN-PROOF-GAPS.md) 与 [原始声明导出](evidence/iteration-09/lean/r3-declarations.json)。前端提供声明全文、自动直接依赖和完整模块下载。`checkCore_sound` 的公理为 `propext`；其余五个仅使用既有白名单中的三个公理。

### 仍然独立的边界

- 新协议只覆盖标准同向三股闭辫的有限词与接线，不构造任意平面图的局部盘，也不证明任意空间变形。
- 原 `bracket-r3-invariance` 的量词包含任意合法平面 RIII 盘及相同盘外，仍为 B；`curl-normalization` 仍为 B；一般 Reidemeister 完备性仍为 D。
- `intent`、完整 JSON `inputKey`、Schema、HTTP 和 React 请求生命周期属于传输/交互层。原生 runner 回显身份；`R3Check.Claim` 的数学定理**不形式化 JSON 字符串身份或 HTTP 绑定**。
- 数值绘图/xyz 到 Diagram、空间嵌入到环境同痕的延拓、一般几何盘识别均未因本接口而形式化。

## 一般 Alexander 余子式：自然证明闭合，Lean 仍有明确义务

既有 `alexander-cofactor-theorem` 在09已从循环覆盖的**绝对** Alexander 模出发：区分完整 Fox 余核的相对自由方向；用正规关系后果证明任意删行保持边界像；用核的差基说明任意删列是可逆坐标变换；显式证明有限呈示的 Fitting 理想不变；在 `t=1` 用单分支下穿循环的约化树关联矩阵证明非零；最后由同一非零主理想推出 `±t^k` 单位等价。零交叉平凡结独立定义，`n=1` 的空余子式也已处理。

这条证明不用 Laurent 环上的 Smith 标准形，不调用仍为 D 的 Seifert 公式、Burau 闭包、一般互反性或 Reidemeister 完备性。项目约定保持 `x_i=μ_i⁻¹`、`φ(x_i)=1`、左 `Λ=ℤ[t,t⁻¹]` 模、关系作行以及 `∂₂=Jᵀ`。主审与第二代理均按这些约定审阅，真人数学审稿人数为 0。

详细证明与审查见 [一般余子式证明](docs/iteration-09/ALEXANDER-COFACTOR-PROOF.md)、[MATHEMATICAL-REVIEW](docs/iteration-09/MATHEMATICAL-REVIEW.md)、[第二代理意见](docs/iteration-09/ALEXANDER-COFACTOR-SECOND-REVIEW.md)。缺少的完整 Lean 命题包括几何 Wirtinger/覆盖模识别、相容链模型、核基呈示、有限模 Fitting 不变性和同一对象上的任意余子式单位类识别。有限 `FoxCheck.check_sound` 不替代这些义务。

## 五命题、十三份中文—Lean 契约保持

| 既有教学 ID | 契约数 | 实际形式范围 |
|---|---:|---|
| `fox-certificate-soundness` | 4 | `check_sound` 的四个有限代数合取，配套单位引理及弧/端口地址唯一归属。 |
| `fox-wirtinger-row` | 2 | 正负四字母 Fox 行，标签允许重复并按同列累加。 |
| `annular-state-sum` | 1 | 合法、非空闭辫的逐层代数 bracket 与完整接线态和相同。 |
| `curl-normalization` | 4 | 局部 Laurent 系数恒等式和任意 writhe 的代数补偿；一般局部盘识别未覆盖。 |
| `kauffman-ri-normalization` | 2 | 显式给定正/负卷曲律时的条件代数归一化。 |

逐项审查在 [iteration-09/proof-traces.json](data/knowledge/iteration-09/proof-traces.json)，机器对照在 [当前proof-contracts.json](evidence/iteration-10/proof-contracts.json)。页面入口仍为 `#theorem/<id>`。中文量词/假设/结论的对应由项目代理审读；教学先修边是人工整理；形式直接依赖由 Lean 实际类型和证明/定义项自动提取。结构与哈希检查不自动证明中文语义等价，直接引用也不声称是最小必要引理集合。

Fox 的数学前提是 `KnotLab.FoxCheck.check c = true`。JSON 语法、256 KiB 传输上限、当前绘图绑定不混写成这个定理的形式前提。固定删末行列的正确有限证书仍只证明提交数据的代数正确性；新自然余子式证明并没有把数值几何接口补成 Lean 拓扑定理。

## 四类实时协议及静态回退

| 协议 | 实际接受支持的结论 | 运行范围 |
|---|---|---|
| 原 RII | 完整闭辫词的合法正逆交叉对窗口及相应有限组合代数 | 原预算保持 |
| `bracket.state` | 完整当前态的端口接线、圈数和 Laurent 贡献 | 原预算保持 |
| `fox.alexander` | 有限关系字、Fox 矩阵、指定余子式、行列式和单位规范 | 单结、最多 6 交叉、5 阶余子式、256 KiB |
| `braid.r3` | 严格高度的完整三股词窗口与实际有限 bracket 相等，附两份单态核验 | 恰好三股、最多 12 交叉、16 KiB |

当前自由绘图已能明确“送入同图推导”，Jones 与 Fox 从同一份重新提取的 Diagram 计算；当前对象与固定十二点参考有独立身份。计算分支的存在仍不等于它经过 Lean 几何提取证明。静态站可查看数学、计算、审计和源码，但不能运行本机 checker，也不能把历史接受回执当作当前接受。

## 二元 Kauffman 的旧范围保留

`KnotLab.Kauffman` 的核心仍是交换环 `R`、单位 `a`、整数 `w` 与环元素上，**假设** `λ₊=aλ` 或 `λ₋=a⁻¹λ` 后证明 `a⁻ʷλ` 的补偿等式。核心不要求 `z` 可逆；`loopFactor`、`circle_sum_skein` 的额外圈系数例另要求 `z` 是单位。`SumSkein` 只是给定系数的等式谓词。

一般二元 `Λ` 的存在唯一性、几何卷曲识别、一般 RII/RIII、Jones 特化及当前任意输入二元证书仍未在本项目 Lean 中完成。原始和式、正 `a` / 负 `a⁻¹`、`F=a⁻ʷΛ` 的约定保留；不能把单变量 bracket 态和改名为二元 F。详见 [08 精确范围](docs/iteration-08/KAUFFMAN-LEAN-SCOPE.md)。

## 尚未闭合的五项 D 与三条依赖路径

| ID | 尚缺的主要内容 |
|---|---|
| `reidemeister-theorem` | 相对一般位置、有限奇异事件分类与局部变换的空间同痕桥梁。 |
| `burau-alexander-closure` | 穿孔盘群作用、覆盖表示、闭包链复形与 Alexander 单位类的连接。 |
| `seifert-alexander-formula` | 真实曲面、推离与两侧同调映射形成的覆盖呈示。 |
| `alexander-knot-symmetry` | 一般互反性及对称规范化；09已在余子式单位类层面证明在 1 取 `±1`，但完整原命题仍有互反性义务。 |
| `surgery-trace` | 二柄迹、自然核心曲面基及其交叉形式与链接矩阵的几何证明。 |

三条自然完整但项目内依赖仍未闭合的路径不变：`jones-chirality-test`、`jones-topological-invariance` 依赖 `reidemeister-theorem`；`alexander-unit-normalization` 依赖 `alexander-knot-symmetry` 及 `seifert-alexander-formula`。

Wirtinger 呈示、任一交叉关系冗余、覆盖分类及循环覆盖链模型在07已有完整自然证明，继续为 C；不能再次列为未写出的提纲。

## 公理、源码与重建

白名单仍只有 `propext`、`Classical.choice`、`Quot.sound`。正式源目录扫描未完成证明和未经批准的公理/占位声明；Audit 从真实环境导出类型、模块、直接依赖和传递公理。本轮没有增改Lean模块，也没有放宽门禁。

```sh
npm exec --yes --package=npm@11.13.0 -- npm run formal:prepare
LEAN_NUM_THREADS=2 npm exec --yes --package=npm@11.13.0 -- npm run formal:verify
npm exec --yes --package=npm@11.13.0 -- npm run data:export
npm exec --yes --package=npm@11.13.0 -- npm run build
```

不要在同一 `.lake` 并行运行 Lake。模块下载包含完整 imports 与证明正文，须在固定项目依赖中重编；它不是脱离依赖的单文件编译承诺。最终独立解包验证必须重新构建项目 Lean 和生产 dist，只复用明确固定的第三方依赖缓存。实际完成情况及退出码见 [本轮 VALIDATION](docs/iteration-10/VALIDATION.md)。真人数学审稿、教师、学生和试用场次均为 **0**。
