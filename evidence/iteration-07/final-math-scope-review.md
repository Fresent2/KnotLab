# Iteration07 第二候选阶段：最终数学范围复核

复核时间：2026-12-05 04:56 UTC。复核者：本轮证明执行代理（AI）；真人教师、学生和外部数学专家参与均为0。本代理也是新增证明的作者之一，因此本记录是最终一致性与范围复核，不冒称另一位独立作者的数学审查。既有独立审查见 `independent-proof-review.md` 与 `independent-six-port-review.md`。

**结论：当前自然证明注册表、Lean实际审计、发布说明及Iteration08提示词在本次检查范围内一致，未发现需要改变数学状态、修改Lean或扩大覆盖声明的矛盾。** 本次没有运行Lake、导出器、单元测试或浏览器，没有修改runtime、Lean、data、scripts、tests、dist或根文档；唯一新增文件是本报告。第二候选的最终构建、浏览器及独立解包回执由发布记录另行承担。

## 1. 直接重算的数字

通过只读Node比较从实际JSON重算，不仅抄写报告摘要；并同输入Iteration06的实际快照比较。

| 口径 | 当前核对结果 |
| --- | ---: |
| 教学定理 / 单列实例 | 100 / 6 |
| 完整自然证明 | 94 / 100 |
| 完整匹配Lean / 完整双重证明 | 48 / 100、48 / 100 |
| A / B / C / D / E | 48 / 13 / 33 / 6 / 6 |
| 技术审计声明 / theorem | 470 / 287 |
| 相对06新增技术声明 / theorem | 54 / 36 |
| 新增完整匹配教学Lean | 0 |
| KnotLab模块 / 全部正式Lean源文件 | 43 / 46（后者含顶层、Main、Audit） |

54个新增登记项全部属于 `KnotLab.SixPort` 或 `KnotLab.SixPortLayers`；原416个登记名称仍存在。470是明确catalog中的定义及定理合计，不是470条教学定理，也不是所有编译器辅助常量的总数。444/271只出现在标明“首次开发构建”的历史记录中；后续470/287记录明确单列，没有用新数量改写旧日志。

全部106个原数学陈述与ID保持；全部假设除已披露的 `fox-wirtinger-row` 几何术语勘误外逐字一致。100项自然审查记录的内容SHA-256、状态及未闭合依赖均与当前注册表逐项一致。这里的自动比较只验证结构、字符串和哈希，不机器判断中文与Lean的数学语义等价。

## 2. 自然证明与尚未闭合的输入

四项本轮D→C仍为：

| ID | 当前自然步骤 | 关键范围 |
| --- | ---: | --- |
| `wirtinger-presentation` | 9 | 几何开覆盖、自由基、完整核、van Kampen全部关系、符号字典及零交叉情形 |
| `wirtinger-redundant-relation` | 6 | 施加关系前自由群中的共轭乘积身份，解任意指定一条关系，保留指数与胞腔数据 |
| `covering-space-classification` | 9 | 路径类片层构造、独立提升、基本群像、任意覆盖双向同构与共轭分类 |
| `alexander-cover-chain-model` | 9 | 呈示复形到结外部的π₁同构、核覆盖及Deck相容H₁、实际提升胞腔、左模Jᵀ、绝对核除像 |

本次确认此前独立审查要求的杯弧下方封盘、相容须系统限制、绝对/相对H₁及μ/x约定仍由当前文本保留。四条均未被写成完整几何Lean证明。本记录没有把其余继承条目的最终状态核对称为重新独立证明全100项。

“仍有3项未闭合依赖”的准确含义是**3条自然完整推导各依赖至少一个项目内D条目**；不是总共只有3条依赖边。

| 自然完整条目 | 当前仍为D的直接或传递输入 |
| --- | --- |
| `jones-chirality-test` | `reidemeister-theorem` |
| `jones-topological-invariance` | `reidemeister-theorem` |
| `alexander-unit-normalization` | `alexander-knot-symmetry`、`seifert-alexander-formula` |

三叶群的自然Wirtinger输入已经闭合，不再被误列入这一表。完整自然推导仍可显式调用已标明的经典输入；它不意味着这些输入全部在项目或Lean中从零证明。

当前恰有六项D：`surgery-trace`、`alexander-cofactor-theorem`、`reidemeister-theorem`、`burau-alexander-closure`、`seifert-alexander-formula`、`alexander-knot-symmetry`。

余子式D的现行缺口已经准确更新：覆盖分类、Wirtinger、任一关系冗余、Fox覆盖边界及核基是已完成的自然输入；剩余一般有限呈示下Fitting/初等理想不变、方阵det生成、模阶/Alexander单位类识别和所需非零性没有被宣布完成。Λ=ℤ[t,t⁻¹]不是PID，固定三叶/八字实例或任意Smith断言均不能补掉这些缺口。

## 3. 六端口Lean与旧CLI的准确范围

复读 `SixPortLayers` 的实际公共类型及证明链，并对照 `SixPort` 的接缝/圈数接口：真实六端口配对通过12顶点接缝图得到E²=δE、F²=δF、EFE=E、FEF=F；随后接到原 `PortDiagram.localState` 的A/B配对、真实指数、完整平滑态和内部圈权。

公共 `portExpansion_r3` 对任意交换环R、a,b∈R、ab=1及六种MoveKind证明两侧实际展开相等；δ=−(a²+b²)。原正型/镜像与四个混合型的目标没有被放进最终使用者假设。内部群引理的braid输入由已经证明的具体关系提供。

六个高度型对应**标准同向三股辫、固定槽位的辫生成元符号**。它不是任意定向Diagram的writhe符号分类；反向一条股会改变有向符号。全部态、固定三股前后文、真实完整接缝图 `wiredBracket` 和有限六端口外部展开的闭合接口已在当前类型中出现。

一般 `bracket-r3-invariance` 与 `jones-topological-invariance` 均仍为B。任意几何局部盘到当前Diagram和规范六端口对象的全部空间接口、所有定向类型的几何解释及当前输入RIII证书尚未完成；经典Reidemeister完备性仍D。

旧RII、单个平滑态、Fox三类CLI没有增加RIII或空间运动/投影协议。Fox接受有限组合对象及其代数计算，不因此证明xyz→Diagram几何桥；单平滑态接受不等于已核验任意图全部Jones不变性。静态审计与当前输入实际接受的界限在根说明中仍然明确。

只读重算当前正式源码哈希与审计一致：

`91e10a0a958b825aa3d8986e899080f1ff7667850b51f3a3f6eca35ff043536d`

当前checker字节SHA-256：

`b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f`

本次读取的470项审计公理并集仅有 `propext`、`Classical.choice`、`Quot.sound`；工具链文件仍为 `leanprover/lean4:v4.24.0`。这是只读现存产物及源码身份核对，不冒充本次再次编译。

## 4. μ/x字典与发布文档

检查了README、START-HERE、ARCHITECTURE、FORMALIZATION_STATUS、HANDOFF、conventions、limitations及本轮NATURAL-PROOF-AUDIT、THEOREM-COVERAGE、LEAN-PROOF-GAPS、LEAN-VALIDATION、SIX-PORT-RIII、MATHEMATICAL-REVIEW、CURRICULUM-ROADMAP、LATEX-REVIEW中相关数学段。

固定ε=det(over,under)、上方基点和先左后右路径乘法时，几何正经线关系为μ_v=μ_o^(−ε)μ_uμ_o^ε。当前Diagram程序字母x=μ⁻¹，故程序x→t对应μ→t⁻¹；若以几何正经线变量t_geom记，则t_geom=t⁻¹。指数核相同，甲板方向相反，链/矩阵和模作用需整体改变量。独立手术预设的正经线仍按其外围数据解释，不能全局取逆。

此前指出的根文档三处精度问题已经修正：Audit的全项目未完成项检查与470项catalog导出区分；μ/x明确限定当前Diagram；运动退化的uncertain与实质零长/重叠/接触blocked区分。当前未发现上述数学范围或数字相互矛盾。

## 5. NEXT-ITERATION-PROMPT复核

Iteration08提示词准确继承94/48、470/287与六D的07基线，并引用最终发布日志而不是硬编码进行中的测试数。

余子式主线从已完成覆盖/冗余/核基继续到有限方阵呈示、Fitting不变性、det生成、非零性和单位类；保持左Λ模、关系作行及Jᵀ边界，区别绝对核除像与相对余核；缺关键引理则继续D。

RIII主线要求从规范三股窗口选择受限类别、恢复实际股身份和高度型、构造真实接受可靠性并接到现有全部态/闭合接口。提示词明确新受限证书不会自动把一般教学RIII升A，并保留旧CLI与当前输入绑定边界。μ/x字典及手术预设例外明确，无约定回退。

空间改进仍要求真正的连续充分条件或有明示阈值的邻域证书，不能用有限样本替代一般结论。Seifert工作明确要求真实闭基环、法向、无碰撞推离及逐项链接账本，不从目标多项式倒填。这些下一轮要求与本轮未完成项相容。

## 6. 本次读取的关键文件身份

下表只固定这次复核的内容，不代替整包清单、冻结校验或候选02的独立发布门禁。

| 文件 | SHA-256 |
| --- | --- |
| `data/knowledge/theorems.json` | `ecea9e533d91040857bfaa4d15afb3ff65e8ee2ad7622a901724d74bc35b2859` |
| `data/knowledge/iteration-07/theorem-review.json` | `3ff6caf5fa6d3e3c26c352c6b275a593c8e8b931e099b61d1affd42038df08b2` |
| `data/knowledge/iteration-07/proof-audit-notes.json` | `7bd0bbcd8e6295bec7428629edc98079ba8b7d922f0ab07a9fbc95e42fef0c5d` |
| `evidence/iteration-07/natural-proof-audit.json` | `f4180d7fa0aab80d7c1f2bc1e64e046e6b33e1d18209a427d1b82c9f5c0a5269` |
| `data/knowledge/lean-audit.json` | `0b220b1b74d5fd8382949b80173997eb702c15046242b876911e97b53f264627` |
| `formalization/KnotLab/SixPort.lean` | `bf991ec119663bb946e51591b28d8b3f33f316171b20dd57654efd83fdc7d4bd` |
| `formalization/KnotLab/SixPortLayers.lean` | `f0141b4ee0e2fb7138aa2ec4d6bec91dd7541563ff3ca550e69d48f4faf46ee7` |
| `docs/iteration-07/NEXT-ITERATION-PROMPT.md` | `f6e30d09cfbd3f55c4b7940b78fc9afde7a14d1b0c83af4dd5cbc05693a441a6` |

## 7. 根入口文档的发行审读补充

2026-12-05 05:02 UTC，按根代理要求只读复核更新为07的 `PROGRESS.md`、`ROADMAP.md`、`REQUIREMENTS.md`。三份旧06原文已保存于 `docs/iteration-06/release-root/`；本次逐字节比较确认它们分别与实际Iteration06对应根文件一致。

**这次变动是发布入口说明从06更新为07，不是新增产品功能、数学证明或形式化声明。** 本次仅在本报告尾部追加审读记录，没有触碰根文档、runtime、Lean、data、scripts、tests或dist；不扩大冻结运行时的允许差异范围。发布允许变化与最终归档身份仍由根代理的冻结和归档记录确定。

三页一致报告自然完整94/100、完整匹配Lean48/100、470登记声明/287 theorem、新增54/36、四项D→C以及仍有六D、三条完整推导的D依赖。六端口成果限真实配对/接缝圈数、标准三股辫六高度型及全态/闭合；一般RIII保持B且尚无新当前输入RIII协议。单点直线运动的充分条件、有限角度/xyz实验与非开邻域保证均保留。

路线图准确从已完成Wirtinger、冗余、覆盖链及核基继续处理Fitting/初等理想、方阵det、非零性与单位类；不在非PID的Laurent环上套任意Smith。规范三股窗口证书不自动升级一般RIII，真实Seifert配对仍要求闭基环、法向、无碰撞推离及链接账本。μ/x字典仍关联本轮当前Diagram约定与完整约定页，没有恢复旧“程序正字母等于几何正经线”的错误。

未发现新的数学范围或统计矛盾。审读仅另提示一处行文歧义：PROGRESS的“拒绝保留原模型”宜明确为“检查拒绝时保留原模型”；此项是文字清晰度，不是实现、数学结论或测试结果变化。本补记不重新声明浏览器或独立构建通过，最终回执继续查VALIDATION与INDEPENDENT-UNPACK。
