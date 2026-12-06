# Iteration08 · 读者可执行的数学核查路径

这是一条从页面陈述追到实际形式类型、再回到当前计算的核查路径。编写与执行记录来自项目代理；**真人数学审稿、教师参与、学生试用均为0**。下列供读者执行的命令，不表示每位读者已经执行，也不把结构验证当作自动判断中文与Lean语义等价。

## 1. 从固定版本开始

在解包后的项目根目录工作。依 `START-HERE.md` 安装Node ≥22.12、Git和Lean/Lake 4.24.0；项目锁定Mathlib 4.24.0。先确认版本，再安装锁文件中的依赖：

```sh
node --version
lean --version
lake --version
npm exec --yes --package=npm@11.13.0 -- npm ci --ignore-scripts
npm run formal:prepare
```

只读阅读不要求先编译。要验证形式证明，请继续下一步。不要为验证而重放 `author-proof-traces.py` 或其他作者编辑脚本；它们用于有意识修改内容，验证入口是标准命令。

## 2. 重新取得形式证据

```sh
npm run formal:verify
node scripts/validate-proof-traces.mjs
```

第一条实际构建项目、运行Audit和既有CLI案例；第二条核对五条追溯记录与实际导出声明、源码及引用。最终结果应结合完整日志判断，不能只读取进度文字或一张既有截图。

对照 `data/knowledge/lean-audit.json` 与 `evidence/iteration-08/proof-contracts.json`：前者给真实类型、公理及类型/证明项直接依赖，后者把它们和中文合同列在一起。当前目录有 **479项技术声明，其中293个theorem**；它们不是479个完整教学定理。旧100条教学命题中完整匹配Lean仍48条；新增条件Kauffman命题后当前为49/101。

Audit只接受原有标准公理白名单，并检查项目声明中的占位证明及未批准公理/opaque。读者仍要逐句比较下面的数学对象与结论。

## 3. 逐项读五份合同

打开应用中的“定理、证明与Lean”，也可使用页面片段 `#theorem/<ID>`。先读中文陈述和连续自然证明，再展开实际Lean类型。按以下顺序核对：

| 页面ID | 必须在实际类型中找到 | 不能从这个类型推出的结论 |
| --- | --- | --- |
| `fox-certificate-soundness` | `c : Claim`、`check c = true`；矩阵、指定minor、Mathlib.det、规范乘子四个等式。另读 `check_unit`、`check_arc_owner`、`check_port_owner`。 | 鼠标坐标实现正确纽结、补空间群识别或一般Alexander余子式定理。 |
| `fox-wirtinger-row` | 任意标签类型、可判等、交换环、`t*u=1`；正负两个四字母字；`o,a,b,j`任意。 | 不得添加标签互异假设，也不能把交换化R值导数扩大为完整非交换群环构造。 |
| `annular-state-sum` | 任意 `Braid.Diagram`、`0<strands`、每个字母满足 `GeneratorValid`；`bracket = wiredBracket`。 | 不是只证明一个固定三叶例，也不是任意自由绘图或任意空间模型的无条件定理。 |
| `curl-normalization` | 整数Laurent环中的正负因子，以及任意整数 `w`、任意Laurent多项式 `P` 的补偿。 | 同一盘外上下文、实际RI窗口和几何writhe变化未由这四个代数声明构造；教学状态仍B。 |
| `kauffman-ri-normalization` | 任意交换环、`a : Rˣ`、`w : ℤ`、`base curled : R`；正型显式假设 `curled=a*base`，负型显式假设 `curled=a⁻¹*base`。 | 不包含一般图或z参数；不能据此宣称一般Λ存在唯一、几何RI识别、RII/RIII或任意输入二元证书。 |

闭辫条目中的“非空”是股数大于零，有限字允许为空；形式类型没有6股或12交叉的软件预算条件。实际声明位于 `formalization/KnotLab/AnnularStateSum.lean`，命名空间为 `KnotLab.AnnularBraid`。

### Fox地址唯一性需要特别检查

`check_arc_owner` 的地址和归属标签都是自然数：给定 `a : Nat` 及 `a < c.diagram.arcs.length`，在同一个接受前提下得到 `∃! g : Nat, (a,g) ∈ arcAssignments c.presentation`。端口版把地址界改为 `a < 4*c.diagram.crossings.length` 并使用 `portAssignments`。不要把这些量词改成未经类型给出的 `Fin`，也不要删掉接受前提。

四个代数等式本身不单独证明规范因子可逆。`check_unit` 才给出 `IsUnit (sign*T shift)`。JSON语法、256 KiB请求上限、HTTP输入绑定和形式结构体量词属于不同层次；形式 `check` 内部则确实包含版本、组合图检查、关系重建和规范条件。

### 两种卷曲校正需要特别检查

单变量bracket使用额外圈因子 `−A²−A⁻²`、卷曲因子 `−A³` 或 `−A⁻³`。二元Kauffman使用原始和式、卷曲因子a或a⁻¹。两者的名称相近，系数约定并不相同。

在新增模块中，正型只需核对 `−(w+1)+1=−w`，负型核对 `−(w−1)−1=−w`，并查看整数幂属于单位群。三个圆例是指定系数的实例。`circle_sum_skein` 另要求 `z : Rˣ`，给出

\[
a+a^{-1}=z\bigl(1+z^{-1}(a+a^{-1})-1\bigr).
\]

这个额外圆恒等式不把z可逆的条件偷偷加到核心RI命题，也不构造任意图的值。

## 4. 在同一张图上检查两条计算路线

按主说明启动应用，进入 `#invariants`。Jones与Fox路线共同使用同一12点有向三叶输入；在计算账本中核对 `inputKey`、Diagram和交叉编号，再检查以下对应：

1. Jones：三处交叉的八个真实A/B态、每态闭圈数、部分和、writhe校正，以及 `A=t⁻¹/⁴` 的指数换算。
2. Fox：实际生成弧、关系字、每个字母的前缀贡献、矩阵对应格、固定末行末列删除、原始行列式和单位乘子。
3. 变量字典：当前Diagram程序字母 `x=μ⁻¹`，`x↦t`，几何正经线 `μ↦t⁻¹`；不要把程序字母误说成此约定中的几何正经线。
4. 在Fox路线最后一步实际请求本机Lean回执，再用页面提供的改系数例提交；应分别得到接受与拒绝。静态模块编译、先前截图和下载账本都不能替代这一次运行。

需要不依赖浏览器的有限账本检查时，可执行：

```sh
node scripts/export-invariant-reference.mjs --check
```

这个命令只验证固定同图参考账本。它没有证明任意绘图到拓扑对象的完整识别，也没有把这个自由绘图自动变成 `annular-state-sum` 所量化的闭辫形式对象。

## 5. 核对六幅图确实来自同一个生成器

```sh
node scripts/export-invariant-figures.mjs --check
```

该命令重新SSR渲染真实 `KauffmanLocalFigure`，逐字比较六个独立SVG和 `data/knowledge/iteration-08/figure-catalog.json`。图录包含组件、模型、样式、导出器与SVG的SHA-256。组件中即使只改了页面landmark而没有改图，也会触发图录源码哈希过期；维护者应统一重新导出，不能通过放宽 `--check` 忽略差异。

直接打开 `apps/web/public/figures/iteration-08/` 的六个SVG，核对共同外接 `(0,3)、(1,2)`，两种平滑的内部配对，以及正负卷曲的全局箭头。四幅无向图不应强加平滑取向。交叉/0平滑/∞平滑的闭合分量数应为1/1/2。

有限独立算术的源脚本为 `evidence/iteration-08/lean/check-route-math.py`，记录为 `route-math-finite-checks.json`。它验证指定例子的分量数、行列式符号、Bezier箭头与系数，不是一般拓扑证明。

## 6. 对照一手来源，而不是只看题录

在 [Kauffman官方作者PDF](https://homepages.math.uic.edu/~kauffman/IRH.pdf) 中依次查看：

- 印刷421页：Definition2.2和Theorem2.3，区分定义规则和一般存在唯一性。
- 印刷422–423页：writhe归一化、Figure4(1)的额外圈因子。正文422页的加一与图解不一致；由 `a+a⁻¹=z(1+δ)` 得到的是减一。
- 印刷423页Figure4(3)：文献固定三叶的原始二元式；Figure4(2)是中间Hopf计算。
- 印刷432页Proposition3.2：`a=−A³`、`z=A+A⁻¹` 的Jones特化。由于 `A+A⁻¹` 在整数Laurent环中不可逆，先在有理函数域或局部化解释。
- 印刷466页：Dubrovnik差式、对应旋转约定和转换公式；原文明确省略一般转换证明。项目仅做注明范围的有限核对。

1990是正式刊年，1988是这篇论文的收稿年。1988 Monthly的介绍、1987 bracket论文、1985 Jones迹构造及1928 Alexander区域矩阵是不同作品与构造；精确链接和本轮读取范围见 `INVARIANT-SOURCE-REVIEW.md`。不得把1928区域矩阵直接称为当前Fox矩阵，也不得把文献三叶二元式说成程序从当前图自动求得。

## 7. 最后核对仍开放的范围

当前六个D条目为：`surgery-trace`、`alexander-cofactor-theorem`、`reidemeister-theorem`、`burau-alexander-closure`、`seifert-alexander-formula`、`alexander-knot-symmetry`。

三个自然证明完整但仍有未闭合注册依赖的条目及实际路径如下：

| 自然完整条目 | 当前状态 | 到D条目的依赖路径 |
| --- | --- | --- |
| `jones-chirality-test` | C | `jones-chirality-test → reidemeister-theorem (D)` |
| `alexander-unit-normalization` | C | `alexander-unit-normalization → alexander-knot-symmetry (D)`；`alexander-unit-normalization → seifert-alexander-formula (D)`；前一条另继续 `alexander-knot-symmetry → seifert-alexander-formula (D)`。 |
| `jones-topological-invariance` | B | `jones-topological-invariance → reidemeister-theorem (D)` |

因此 **95条自然完整** 的统计表示注册表中的完整自然证明正文，其中这些三条仍明确引用项目内未完成的经典依赖；不能表述成95条在项目内独立闭合、毫无缺口的数学依赖链。D条目自身也可依赖其他D条目，不应把全部有依赖的记录数误称为这个“三项”的统计。

原几何RIII仍B。既有六端口形式证明覆盖标准对象和六种合法高度型，并不自动完成任意几何RIII盘到该对象的接口。少数有限算例、一次当前输入接受、文献中的一般定理以及项目中的完整自然/Lean证明，应分别核对各自的对象和前提。
