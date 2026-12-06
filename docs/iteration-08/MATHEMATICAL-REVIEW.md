# Iteration08 · 数学范围与证明追溯审查

审查者为项目证明代理；独立源码审查来自另一项目代理。**真人审稿、教师参与、学生试用均为 0**。本记录区分实际 Lean 构建、逐项数学核读、独立有限算术以及尚未进行或未形式化的工作，不把自动结构检查称为自然语言语义证明。

## 审查结论

五个核心教学命题的 13 份声明合同已对照实际 Lean 类型、源码和证明项依赖核对。新二元 Kauffman 模块完成明确条件下的 RI 系数补偿，实际正式构建通过。新理论页保留同一三叶结输入上的 Jones 与 Fox 两条计算路线，并明确一般拓扑解释、闭辫表示接口和二元多项式构造的范围。

当前公开审计目录为 **479 声明 / 293 theorem**，比输入07增加 **9/6**。原100条教学命题的完整中文证明仍为94条、完整匹配Lean仍为48条；加入条件Kauffman命题后当前为 **95/101 自然完整、49/101 完整匹配Lean**。六项D以及三个仍有未闭合注册依赖的自然完整条目没有因为此次新增而消失。原几何 RIII 与 Jones `curl-normalization` 仍为 B。

这里的“95条自然完整”指注册表中的完整自然证明正文，不能表述为95条已经在项目内无缺口闭合的独立数学依赖链。三个自然完整条目的未闭合路径为：

| 自然完整条目 | 当前状态 | 实际未闭合依赖 |
| --- | --- | --- |
| `jones-chirality-test` | C | `jones-chirality-test → reidemeister-theorem (D)` |
| `alexander-unit-normalization` | C | `alexander-unit-normalization → alexander-knot-symmetry (D)`；`alexander-unit-normalization → seifert-alexander-formula (D)`；另有 `alexander-knot-symmetry → seifert-alexander-formula (D)` 的后续路径。 |
| `jones-topological-invariance` | B | `jones-topological-invariance → reidemeister-theorem (D)` |

该数字按“自然完整且有未闭合注册依赖的条目”计数；D条目本身也可依赖另一个D，不能将两种计数混为一谈。最终再次只读核对五条核心合同的13个实际类型、相关源证明及六项D状态，未发现需要更改Lean类型或降低证明状态的实质问题；发现的旧β/b记号问题已按 `FOX-NOTATION-ERRATA.md` 限定修正。

## 五个命题与实际量词

| 教学条目 | 本次核对结果 | 应保持的边界 |
| --- | --- | --- |
| `fox-certificate-soundness` | `check_sound` 对任意 Lean `Claim` 及 `check c = true` 推出四个代数等式；`check_unit` 和两个地址归属引理补足单位及唯一归属。 | 不把 JSON 解码来源、HTTP 几何绑定或完整 Alexander 拓扑解释写成同一个形式定理。 |
| `fox-wirtinger-row` | 任意可判等标签类型、任意交换环、互逆的 t 与 u；正负关系字的交换化 Fox 行公式成立，标签允许重复。 | 只证明共同交换化后的值；不声称该条已经构造完整非交换群环值 Fox 微分。 |
| `annular-state-sum` | 任意正股数、合法有限生成元字的闭辫；逐层配对代数求值等于完整接线的有限平滑态和。 | 形式类型没有演示器的6股/12交叉预算，也没有把任意自由绘图自动表示成这个闭辫对象。 |
| `curl-normalization` | 旧模块证明正负局部 Laurent 因子和任意整数 writhe、任意多项式的代数补偿。 | 原教学陈述含一般图的局部卷曲及同一盘外上下文，仍有几何接口未形式化，状态保持B。 |
| `kauffman-ri-normalization` | 任意交换环、显式单位a、整数w、给定卷曲系数等式；正负两型归一化相等。 | 条件卷曲律不等于几何定理。没有一般Λ存在唯一、正则同痕或当前输入二元证书。 |

### Fox 的四个等式和两个唯一性量词

`KnotLab.FoxCheck.check_sound` 的四个合取依次是：提交矩阵的值逐格等于提交关系字的自由群级交换化 Fox 导数；提交 minor 等于语义上固定删除末行末列的矩阵；raw 等于该矩阵的 Mathlib 行列式；normalized 等于 `sign * T shift * raw`。`check_unit` 单独给出该乘子确实可逆，不能用第四个等式单独推断可逆性。

`check_arc_owner` 量化自然数弧地址 `a`，在 `a < arcs.length` 下，结论是存在唯一**自然数**标签 `g`，使 `(a,g)` 属于实际 `arcAssignments` 列表。`check_port_owner` 的地址界为 `a < 4 * crossings.length`，使用实际 `portAssignments`，同样是自然数标签。合同没有将这些量词误写成 `Fin` 类型，亦没有把任意坐标点当作弧/端口地址。

检查器内部确有最多6交叉的组合图有效性检查及关系重建；JSON语法、请求大小和HTTP几何绑定属于外层协议。形式定理的对象是Lean结构体，即使它并非来自JSON也受同一量词覆盖。

### Fox 行及程序经线字典

对于正交叉关系字 `o a o⁻¹ b⁻¹`，实际系数为

\[
(1-t)[o=j]+t[a=j]-[b=j].
\]

负交叉将t替换为u=t⁻¹。指示函数取环中的0或1，重复标签时贡献相加。新页面的关系字、矩阵列及生成弧定位使用既有程序约定 `x=μ⁻¹`，其中μ是上方基点及先左后右路径乘法约定的几何正经线；`x↦t`，故 `μ↦t⁻¹`。此字典针对当前Diagram生成器，没有把旧手术预设的抽象外围生成元一概改释。

## 自动依赖信息能说明什么

`Audit.lean` 使用真实Lean环境和实际证明项，分别从 `info.type.getUsedConstants` 与 `info.value? true` 的常量集导出类型依赖、证明/定义体依赖。页面展示的类型、位置、公理及直接依赖因此可回到同次构建的源码。直接常量出现并不自动决定某句中文对应哪一步，也不是完整拓扑依赖图。

本轮修正了合同中12处容易扩大范围的措辞，包含Fox对象/地址量词、闭辫输入范围和代理审查身份。新命题关于真实图的应用边界从假设列表移到注意事项，保留交换环、单位与显式卷曲律条件。作者源与JSON逐项一致，13合同及68个引用的结构检查通过。

证据为 `evidence/iteration-08/lean/proof-contract-scope-corrections.json`、`proof-trace-structural-review.json` 和根级 `evidence/iteration-08/proof-contracts.json`。自动检查负责结构、ID、实际声明、源码哈希与注册条件；自然语言语义对应由本节所述代理核读承担。

## 二元 Kauffman 的新增证明及文献核对

`Kauffman.lean` 的正负核心定理显式假设 `curled=a*base` 或 `curled=a⁻¹*base`。整数指数分别合并为 `−(w+1)+1=−w`、`−(w−1)−1=−w`。实际证明依赖单位的整数幂律，不依赖 `SumSkein`，没有将所需几何结论作为目标的同义前提后冒充几何构造。

三个圆例只给定系数与writhe。额外圆系数 `z⁻¹(a+a⁻¹)−1` 的证明另外要求z为单位。这些额外代数例用于解释定义和避免符号错误，不增加旧几何定理的覆盖。

采用 [Kauffman 官方作者PDF](https://homepages.math.uic.edu/~kauffman/IRH.pdf)，正式刊年1990。印刷421–423页的和式、卷曲律、校正及Figure4构成约定来源；432页Proposition3.2给出Jones特化。422页正文的额外圆因子加一与423页图解/代数不一致，项目取由和式推导的减一并记录这一事实。一般存在唯一性证明引用第VI节452–465页作为外部文献，没有计为本轮本地证明。

Jones代换中 `A+A⁻¹` 不是整数Laurent环的单位。新页面明确先在有理函数域或适当局部化解释代换，经典特化定理再说明结果落回Laurent多项式。Lean未形式化这个特化。

新增模块已由另一代理逐行独立核读，未发现实质数学缺口；该审查没有再跑Lake，也没有宣称真人审稿。见 `evidence/iteration-08/independent-kauffman-review.md`。

## 新理论页的只读数学审查

审查文件为 `apps/web/src/components/InvariantRoutes.tsx` 与 `invariant-route-model.ts`，并追踪既有 `drawing-calculation.ts` 的输入流。

Jones与Alexander路线从同一12点有向三叶绘图重新提取Diagram；既有Worker向两个内核传入同一组合图。生成弧着色来自实际Fox弧分组；余子式保留原行列编号；逐字前缀贡献、态和部分和以及Jones指数换元来自计算结果。固定闭辫例的对照只说明该例计算相符，没有被表述为任意自由图到闭辫的形式化表示定理。当前输入Lean回执仍经原检查器发出，导出账本本身不代表接受。

Jones求和步现链接有限状态展开顺序，并在链接闭辫态和形式证明时明确对象接口尚未自动闭合。Alexander余子式页保留一般余子式定理D的提示；选定余子式及单位乘子的计算回执没有被扩大为一般拓扑识别。

Kauffman四图确实复用相同四端口与盘外接线，按数学平面逆时针编号0、1、2、3；固定外接为(0,3)、(1,2)。交叉、0平滑、∞平滑闭合后的分量数分别是1、1、2。无向四图没有强加不相容的平滑箭头。单独有向卷曲沿2→0、3→1行进，改变上穿股使行列式符号分别为正、负。

审查中发现并由页面作者修正了左外箭头方向、Jones求和依据链接及Jones特化系数环说明。修订后再次读取实际源文件确认：两条盘外箭头与各自Bezier弧精确重合且同向，四图全局取向相容。

独立证据脚本 `evidence/iteration-08/lean/check-route-math.py` 从真实源文件解析配对、坐标、Bezier控制点和额外圆系数，再用Python整数/Fraction重算：3项分量数、2项交叉符号、1项全局有向循环、2项精确Bezier子弧、2项额外圆恒等式及3项卷曲归一化，共 **13项通过**。结果与当时源文件SHA记录在 `route-math-finite-checks.json`。这是一组有限例子的独立算术，不是浏览器测试、任意图二元计算器或一般拓扑证明。

## 实际验证与未验证内容

本代理实际执行：旧模块无项目构建产物的基线构建、新Kauffman模块严格编译、全量 `npm run formal:verify`、合同结构核对和上述13项独立有限检查。正式源码哈希为 `ba23453e372f6e7672ebb05f0731537232801afaee1800d210f9aff6f7f77bc1`，实际CLI仍通过RII8、平滑9/12、Fox9/33。详细命令、字节保留、公理及基线快照竞态修复记录见 `LEAN-VALIDATION.md`。

本审查没有亲自运行整站浏览器门禁或独立解包测试，没有重新审完全部101个自然证明，也没有形式化数值绘图到拓扑纽结的完整识别。最终发布命令和浏览器回执以根代理的相应验证文档为准。

一般Alexander余子式/Fitting理想/模阶识别仍D；一般Reidemeister定理仍D；当前六端口形式RIII只覆盖既有标准对象及六种合法高度型，一般几何局部盘接口仍缺。证明可追溯与新增条件代数命题没有改变这些既有边界。

## 发布工件补充：同一组件的六幅独立 SVG

`scripts/export-invariant-figures.mjs` 通过Vite SSR加载页面原有的 `KauffmanLocalFigure`，再由 `react-dom/server.renderToStaticMarkup` 渲染四种无向局部图及有向正、负卷曲。没有另外实现路径生成器，也没有从截图描图；导出只补XML命名空间、独立尺寸、描述，以及从当前页面样式提取并固定为浅色值的笔画CSS。无HTTP监听或浏览器端口。

六个文件位于 `apps/web/public/figures/iteration-08/`，其输入props、四端口、共同外接、内部配对、分量数、适用方向、来源和SHA-256均保存在 `data/knowledge/iteration-08/figure-catalog.json`。图录还记录组件、模型、样式、导出器的精确源码哈希。四种无向图不附加平滑箭头；两种有向卷曲保留同一个全局方向，六图盘外SVG片段逐字相同。

实际导出及另一个进程中的 `--check` 均退出0；`--check` 逐字比较六个SVG与图录。另以XML解析核对六个文件、内部marker引用及文件SHA，并在当前源码重新执行13项有限数学检查，全部通过。证据为 `evidence/iteration-08/figure-export-validation.json`。独立SVG的浏览器资源与实际显示验证仍由根代理的发布测试承担，本项不扩张任何Lean覆盖。

## 教材入口与来源定位的最终定点修订

本轮新增教材最初把固定不变量工作台写成可直接编辑输入，可能让读者寻找不存在的交叉编辑按钮。现已把两段新正文、一道新实验题及相关教学摘要改为明确的两步：先在 `#invariants` 下载固定十二点三叶账本，再去 `#draw?example=trefoil` 的自由绘图区载入同一例并使用真实“镜像”按钮。对照页只切换推导步骤和选择。旧175道题的完整对象和顺序不变；派生字符数及08审计已同步。

Fox行的两段教学推导只定义标签o、a、b，却残留4处未定义的 `e_{\beta}`。这些位置精确改为 `e_b`，与关系的末字母b⁻¹及正式公式相符；原教学命题的陈述、假设、Lean代码与矩阵值不变。审核正文与可重生作者源由证明方向同步修正。

历史数据中的当前关系字→Fox矩阵边改引既有官方大学Fox讲义（`uzh-fox-calculus-2018`，Definitions4.4/4.9、Proposition4.6、Observation4.17）；Alexander1928仍作为历史区域矩阵的来源。固定三叶例明确说明一般单位类识别依赖经典外部理论、项目一般余子式仍为D，该固定例只能直接核对允许的单位倍。

另一代理再次指出来源图号不一致，两位代理均目视IRH原扫描印刷p.423 / PDF第8页：Figure4(1)为圈因子，(2)为Hopf的λ，(3)才是三叶的τ。三叶相关课程/教学reference和本轮报告已统一为Figure4(3)，sources所列范围改为(1)–(3)。原三叶公式、归一化和特化计算本来正确；没有把项目定位笔误说成原论文数学错误。

这些修订没有改变任何数值公式。独立有限代数12项与同Diagram账本11项重新执行通过，08教材与数学阅读10项通过，旧内容保留审计再次通过；当前仍398小节、183题。专题回执见 `evidence/iteration-08/research/late-scope-corrections.json`，完整发布门禁仍由 `VALIDATION.md` 记录。
