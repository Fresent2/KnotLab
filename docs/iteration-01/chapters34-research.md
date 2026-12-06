# 第 3、4 章文献核读与数学核验记录

日期：2026-12-03。范围：同一份 KnotLab 源码中的 Jones 与 Alexander 课程、对应知识条目、来源索引。本文记录的是本轮作者/代理的资料核读、数学复算和数据检查；独立代理复核与真人教师试用分别记录，不把二者合并为教学效果证明。

## 交付内容与计数

- `data/knowledge/iteration-01/chapters34.json`：保持原后 12 个 lesson ID，逐课加入具体文献定位、完整或局部手算例、含提示答案的练习、易错边界和证据范围；新建 8 个知识条目及其教学页。原有 24 课的编号体系不变。
- `data/knowledge/iteration-01/sources34.json`：16 份互不重复作品的定点核读记录。所有 16 份已经在本稿课程或条目的正文引用；没有仅题录条目，也没有把单篇多个镜像、同一课程每张习题页分别计数。
- 本稿还引用前两章共用的 `roberts-knotes-2015` 与 `kauffman-state-models-1987`，因此第 3、4 章合计使用 18 个去重来源 ID；这两个共享作品不在本稿来源文件重复建档。
- 按各章 lesson 的 `references` 与 `workedExample.steps.references` 并集计，第 3 章引用 10 份，第 4 章引用 12 份。这里是实际正文覆盖，不是只在总书目出现。
- 12 个 workedExample、17 道含提示与答案的新增练习、7 个可直接加载真实预设的例题。完整主例是三叶 Jones 与八字 Alexander；三叶 Seifert 矩阵作为同一不变量的独立构造核对。

“核读”表示确实打开并阅读表列小节或页码，部分扫描页下载到临时目录后渲染查看；不表示通读整部作品、逐题求解，或已验证文献中所有定理。下列 16 项中，12 项直接用于核心构造、教学或独立例值，另 4 项用于明确构造/判别/变量适用边界：Jones 1987、Morton 1998、Ramadevi 等 1994、Cimasoni 2004。数量不代替这些用途的相关性。

## 来源与实际阅读范围

| 稳定 ID | 作者、年份、作品 | 实际核读定位 | 在本轮中的用途 |
| --- | --- | --- | --- |
| `jones-original-1985` | Vaughan F. R. Jones，1985；[A Polynomial Invariant for Knots via von Neumann Algebras](https://metaphor.ethz.ch/x/2019/fs/401-3574-61L/files/Jones_original_1985.pdf) | pp. 103–105, Theorems 1–3；p. 107, Theorem 15 | 核心构造与性质；Jones 的经典不变性、链环指数奇偶与镜像变量反演；V_L(1)=(-2)^(分支数-1)的检查值 |
| `jones-hecke-1987` | Vaughan F. R. Jones，1987；[Hecke Algebra Representations of Braid Groups and Link Polynomials](https://ymsc.tsinghua.edu.cn/__local/3/3F/62/1293A0A1D1BE2BC710A48385251_F41A5764_34E7A6.pdf) | §5, Theorem 5.1, pp. 343–344；§6, Definition 6.1 and Proposition 6.2, p. 348 | 构造边界；辫代数构造需要满足闭包条件的特定迹与归一化，不能用任意矩阵的普通迹替代 |
| `jones-survey-2005` | Vaughan F. R. Jones，2005；[The Jones Polynomial](https://math.berkeley.edu/~vfr/jones.pdf) | §1, pp. 1–4；§2, pp. 5–6 | 核心例值与说明；三叶结和八字结的Jones值；bracket、writhe校正、镜像关系与辫表示背景 |
| `bnv-polynomial-time-2019` | Dror Bar-Natan；Roland van der Veen，2019；[A Polynomial Time Knot Polynomial](https://arxiv.org/pdf/1708.04853) | arXiv v3 (18 March 2018), §4.2, pp. 8–9 | 核心算法公式；未约化Burau正块[[1-t,t],[1,0]]；I-B删第一行第一列的Alexander余子式公式及单位歧义 |
| `birman-brendle-braids-2005` | Joan S. Birman；Tara E. Brendle，2005；[Braids: A Survey](https://arxiv.org/pdf/math/0409205) | §1.1–1.2, pp. 3–5；§2.1, pp. 12–13；§4.2, pp. 46–47 | 核心表示与约定；闭辫、辫乘积与闭包；未约化/约化Burau须区分；约化行列式附有分母因子 |
| `morton-alexander-1998` | H. R. Morton，1998；[The Multivariable Alexander Polynomial for a Closed Braid](https://arxiv.org/pdf/math/9803138) | §1, p. 1；§2 and §2.1, pp. 2–3, Theorem 1 | 表示/变量边界；约化Burau的闭包公式含(1-t)/(1-t^n)；多变量需给各分支记录颜色变量，单变量计算不自动提供完整多变量信息 |
| `rolfsen-braids-2010` | Dale Rolfsen，2010；[Tutorial on the Braid Groups](https://arxiv.org/pdf/1010.4051) | §1, pp. 4–6；The Burau representation, pp. 20–21, Exercise 3.11 | 核心矩阵几何来源；Burau矩阵由穿孔圆盘覆盖的同调作用得到；同一块可按行向量右乘解释；交叉约定必须固定 |
| `collins-seifert-2007` | Julia Collins，2007；[An Algorithm for Computing the Seifert Matrix of a Link from a Braid Representation](https://webhomes.maths.ed.ac.uk/~v1ranick/julia/SeifertMatrix.pdf) | 2013-07-30 corrected version, §2.1, pp. 3–5；§2.2, pp. 6–7；§3.1–3.3, pp. 8–11 | 核心独立构造；Seifert曲面、正推离和链接数矩阵；从三叶辫[1,1,1]得到两个基环和S=[[-1,0],[1,-1]]；det(S-tSᵀ)与单变量Alexander单位类 |
| `akveld-eth-2019` | Meike Akveld；Tommaso Goldhirsch，2019；[Introduction to Knot Theory, Spring 2019 — Lecture Summaries and Exercises](https://metaphor.ethz.ch/x/2019/fs/401-3574-61L/) | Weeks 5–6: Jones polynomial；Weeks 12–14: Seifert matrices and Alexander；Example_Seifertmatrix.pdf p. 1；Knot_Examples.pdf pp. 1–3 | 教学图例；由bracket到Jones再到镜像比较的教学顺序；用Seifert矩阵核对Alexander，比较不变量相同与不同的例子 |
| `watson-ubc-2023` | Liam Watson，2023；[Math 309: Topics in Geometry — Introduction to Knot Theory (Winter 2023)](https://personal.math.ubc.ca/~liam/Courses/2022/Math309/) | Lectures 17–20；Lectures 27–30；Assignment 4, problems 1–2；Assignment 6, problems 1–3 | 教学练习；正负卷曲校正和三叶镜像的计算任务；Seifert曲面到矩阵的次序，分裂链环Alexander为零 |
| `gardner-seifert-notes` | Robert (Bob) Gardner，2021；[Introduction to Knot Theory Class Notes — Sections 6.1 and 6.2 (after Livingston)](https://faculty.etsu.edu/gardnerr/Knot-Theory/Notes-Livingston.htm) | §6.1, pp. 3–4: positive push-off and matrix；§6.2, Theorem 6.2.1 and Corollaries 6.2.2, 6.2.4, pp. 1, 5 | 核心矩阵定理说明；Seifert矩阵定义依赖曲面、基和正法向；det(V-tVᵀ)给Alexander单位类，S等价导致±t^k歧义 |
| `sage-knots-reference` | SageMath developers；Miguel Angel Marco Buzunariz；Amit Jamadagni；Sebastian Oehms，持续更新，核读于 2026-12-03；[SageMath Reference Manual: Links — Knot Theory](https://doc.sagemath.org/html/en/reference/knots/sage/knots/link.html) | Version 10.10, alexander_polynomial examples；jones_polynomial examples and conventions；Link construction: unused braid strands warning | 独立软件例值；同辫词[1,-2,1,-2]的Alexander为−t⁻¹+3−t；单位归一化及独立实现核对的边界；不能忽略Sage Link构造删除闲置股的行为 |
| `spherogram-reference` | Spherogram and SnapPy developers，持续更新，核读于 2026-12-03；[SnapPy Documentation: Links — Planar Diagrams and Invariants](https://snappy.computop.org/spherogram.html) | SnapPy 3.3.2, Tutorial: figure-eight braid；alexander_polynomial example for 4_1；seifert_matrix and sage_link examples | 独立软件例值；八字结辫[1,-2,1,-2]；独立算法给4_1的Alexander代表t²−3t+1；单位变换后与项目一致；Seifert矩阵可提供另一条验证链 |
| `alexander-invariants-1928` | J. W. Alexander，1928；[Topological Invariants of Knots and Links](https://homepages.math.uic.edu/~kauffman/Alex.pdf) | p. 275, introduction and trefoil value；§3–4, pp. 278–281: region equations, deleted-column determinant and trefoil calculation | 原始构造与例值；Alexander原始图式矩阵构造与三叶结1−t+t²；不同图式矩阵和Burau实现可以给同一单位类 |
| `ramadevi-chirality-1994` | P. Ramadevi；T. R. Govindarajan；R. K. Kaul，1994；[Chirality of Knots 9₄₂ and 10₇₁ and Chern–Simons Theory](https://arxiv.org/pdf/hep-th/9401095) | §1, pp. 1–2；§2, p. 3, equation (1) | 判别边界反例；Jones变量反演判据只有一个方向；9₄₂有手性却有对称Jones，是不可逆推的具体反例 |
| `cimasoni-seifert-2004` | David Cimasoni，2004；[Studying the Multivariable Alexander Polynomial by Means of Seifert Surfaces](https://arxiv.org/pdf/math/0406150) | §2, pp. 1–3, Proposition 2.1 | 单/多变量边界；多分支的一元Alexander与多变量等值代换相差额外(t−1)因子；单变量计算不能仅凭改变量标签就升级成多变量不变量 |


### 题录与版权处理

BNV 的期刊发表年是 2019，所读 arXiv v3 是 2018-03-18，首次预印本是 2017；索引区分三者，并记录 DOI `10.1090/proc/14166`。UBC 页面明确写 Winter 2023，虽 URL 包含 2022，故索引年是 2023。Roberts 的当前 UCSD 稿为 2015 版；Collins 的 2007 稿包含 2013-07-30 更正。

AMS 的 Jones 1985 原站本次未能抓取时，使用 ETH 提供的同一作品镜像；只计一份。Sage 和 Spherogram 是持续更新官方文档，未凭网站当前年份虚构出版年，`year` 留空，阅读日和可见版本在说明中记录。

公开可读不自动等于可再分发全文或原图。本轮没有确认这些作品的第三方全文/图像再分发许可，因此只在包内保存题录、链接、定位和原创中文解释。第三方 PDF 与渲染页仅作临时阅读资料，没有进入源码目录或交付包。曲面、卷曲、端口和矩阵图由项目矢量组件原创绘制。

## 第 3 章：读者可完成的计算链

### 正三叶的完整 Jones 主例

固定输入是两股正辫 `[1,1,1]`，不是“任意当前页面对象”。原图逐交叉读出 `w=3`，按完整状态的 A/B 个数和闭环数得到四组贡献：

\[
A^3\delta+3A+3A^{-1}\delta+A^{-3}\delta^2
=-A^5-A^{-3}+A^{-7},\qquad\delta=-A^2-A^{-2}.
\]

这里的 `3A` 是三个不同状态各出现一次，不能因为三行相同就只算一次。随后把同一个校正单项式乘到所有项：

\[
(-A^3)^{-3}=-A^{-9},\qquad
f_D=A^{-4}+A^{-12}-A^{-16}.
\]

最后按项目约定 `A=t^(-1/4)` 得到 `t+t^3-t^4`。特别标出末项路径：BBB 中最低幂贡献 `+A^-7`，校正使其成为 `-A^-16`，换元后是 `-t^4`。负系数来自校正，指数 4 来自 `(-16)(-1/4)`；这两个来源在讲解中分开处理。经典外部值使用 Jones 2005 p.1 与 Roberts §4.4 的同一最终 t 约定核对。

正卷曲例从一个圆出发。原图是一个正交叉的闭包，A 接法闭成两圈、B 接法闭成一圈，故乘子为 `Aδ+A^-1=-A^3`。w 增 1 后的归一化因子正好多乘其逆。这一局部推导解释 RI 校正，并没有声称当前工作台已经支持任意 RI 拖动或一般 RI 的 Lean 证书。

镜像通过交换上下穿使全部状态的 A/B 对换、w 变号。三叶原式与镜像式的 t¹ 系数分别为 1 和 0，结合经典 Jones 不变性才能排除同痕。练习同时提供八字的反演对称式与 9₄₂ 的具体反例，要求读者解释相等为什么不能推出无手性。

### 本章的边界检查

- 整条单结反向时，每处两股都反向，行列式符号保留；镜像则交换上下穿，两种操作不同。
- 投影切向量共线时行列式为零，属于退化投影，不能把它当成“零号交叉”。
- writhe 依赖图式，八字 `w=0` 也不是平凡结。
- Hopf 的最终 t 幂为半整数，`-A^-10` 应变成 `-t^(5/2)`，不能取整。
- 特殊代数迹满足闭包条件，不能任取 Burau 矩阵的普通迹当成 Jones。该说明用 Jones 1987 作构造边界，没有声称实现了 Hecke 迹算法。

## 第 4 章：八字右乘矩阵的完整主例

固定输入是三股闭辫 `[1,-2,1,-2]`。矩阵按词序右乘，正、负局部块是

\[
G_+=\begin{pmatrix}1-t&t\\1&0\end{pmatrix},\quad
G_-=\begin{pmatrix}0&1\\t^{-1}&1-t^{-1}\end{pmatrix}.
\]

四层分别得到：

\[
B_1=\begin{pmatrix}1-t&t&0\\1&0&0\\0&0&1\end{pmatrix},\quad
B_2=\begin{pmatrix}1-t&0&t\\1&0&0\\0&t^{-1}&1-t^{-1}\end{pmatrix},
\]
\[
B_3=\begin{pmatrix}(1-t)^2&t-t^2&t\\1-t&t&0\\t^{-1}&0&1-t^{-1}\end{pmatrix},
\]
\[
B_4=\begin{pmatrix}(1-t)^2&1&-t^2+2t-1\\1-t&0&t\\t^{-1}&t^{-1}-t^{-2}&1-2t^{-1}+t^{-2}\end{pmatrix}.
\]

第四层第 `(3,2)` 格专门拆开：乘前的相邻两格是 `(0,1-t^-1)`，负块的目标列是 `(0,t^-1)`，所以结果为 `(1-t^-1)t^-1=t^-1-t^-2`。运算同时保留乘前的两个值，避免原地覆盖导致右格用到新左格。

先用 I 减 B，再删除首行和首列；这个次序在步骤中明确写出。得到

\[
M=\begin{pmatrix}1&-t\\t^{-2}-t^{-1}&2t^{-1}-t^{-2}\end{pmatrix},\qquad
\det M=-t^{-2}+3t^{-1}-1.
\]

单结指数中心为 −1，所以乘单位 t 得对称代表 `-t^-1+3-t`，并核对在 t=1 时为 1。Sage 官方示例采用同辫词并直接给同一对称代表；Spherogram 的 `t²−3t+1` 乘 `-t^-1` 后一致。本轮实际做的是核读官方示例，没有声称本地安装和运行这两套外部软件。

### 单结、链环与表示边界

每个 Burau 块的行和为 1，乘积也固定全 1 列向量，因而 `det(I-B)=0`。这只解释为什么整块行列式无用；“首主余子式给经典 Alexander 单位类”是另一条带文献依据的结论，不能从奇异性单独推出，也不能任意替换删取位置。约化 Burau 的公式另有因子，不与本项目的未约化首主余子式混搭。

- 两股三叶首主余子式是 `1-t+t²`，乘 `t^-1` 得 `t^-1-1+t`。
- 正 Hopf 的一元代表 `1-t` 在 1 处为 0，不能强行套单结 `Δ(1)=1`。
- 两股空辫给零余子式；零多项式没有最高、最低指数，不能求中心。
- 一股空辫删除后留下 0×0 矩阵，其行列式按空乘积约定为 1。
- 多分支的一元 Alexander 与多变量对角特化之间可能有额外 `(t-1)` 因子。本工作台只展示一元对象，不把改变量标签当成多变量实现。
- 输入的闲置股必须保留。Sage 的 `Link(braid)` 构造有删除闲置股的已记录行为，因此独立软件对照前必须核对股数与分支数。

## 同一三叶的 Seifert 独立核对

按 Collins §3.1 的基环次序，取跨第 1/2 带和第 2/3 带的两个基环，按其正推离约定定义 `S_ij=lk(α_i,α_j⁺)`。§3.2 的两个正交叉给两个对角元 −1，§3.3 case 3 的共享正交叉给 `S_12=0`、`S_21=1`，所以

\[
S=\begin{pmatrix}-1&0\\1&-1\end{pmatrix},\qquad
S-tS^T=\begin{pmatrix}t-1&-t\\1&t-1\end{pmatrix},
\]
\[
\det(S-tS^T)=(t-1)^2+t=1-t+t^2.
\]

这与三叶 Burau 余子式相同。对称标准代表仍是 `t^-1-1+t`；在 −1 处取绝对值得到 3。图仅示意两盘三带、基环与推离方向，四个链接数的依据是 Collins 的有向带步骤，不能由一张示意图单独宣布。改变正法向、基或镜像时矩阵可能改变，不能照抄四格；Alexander 本来不能区分三叶的两个镜像。

当前工作台的实际算法仍为 Burau 余子式。Seifert 内容是独立的纸笔推导与来源解释，没有加入通用曲面构造器，也没有声称实现自动 Seifert 矩阵算法。

## 新增条目及证明范围

| ID | 增量 | 本条完成的论证 | 仍依赖的经典输入 |
| --- | --- | --- | --- |
| `crossing-sign-reversal` | 区分镜像与方向反转 | 行列式的列交换与变号计算 | 图式与空间取向的约定 |
| `curl-normalization` | 正负 RI 卷曲为何需要 −w | 两态、圆环因子、w 的抵消 | 完整环境同痕需再结合 RII/RIII 与 Reidemeister 定理 |
| `jones-term-trace` | 最终项到原 bracket 项 | 固定三叶的系数与指数链、仿射指数映射单射 | 一般 Jones 不变性 |
| `jones-chirality-test` | 可判手性的充分条件 | 不变性前提下反证、三叶同指数比较 | 镜像公式及 9₄₂ 文献反例 |
| `burau-inverse-block` | 正负块和行更新互逆 | 两种次序的符号运算 | 一般辫表示及闭包不变性 |
| `alexander-fixed-vector` | 首主余子式之前的冗余方向 | 行和为 1、归纳保持、整块行列式为 0 | 首主余子式对应经典 Alexander |
| `alexander-unit-normalization` | 单结标准代表唯一 | 中心移位、符号选择与唯一性 | 所有单结的对称性及 P(1)=±1 |
| `seifert-matrix-check` | 曲面来源与同例交叉核对 | 四格依据、完整 2×2 行列式、单位转换 | 曲面/基选择无关性的完整拓扑理论 |

已有 Lean 声明保留原名。固定三叶归一化、行更新互逆、固定三叶余子式，以及抽象反证逻辑分别说明实际覆盖；没有新增或修改 Lean 源码，没有把定理已审计误写成当前 TypeScript 计算已有 Lean 回执。`proofScope` 与每课 `evidence.scope` 明确承认尚未形式化的一般定理。

## 本稿验证与待完成验收

本稿本地检查已完成：12 课与 8 节点及教学页通过当前 JSON Schema；16 来源通过来源 Schema；106 处公式/数学图面板使用 KaTeX 的 `throwOnError: true` 和严格模式解析，无错误。检查新节点的前置/相关/用途链接、实验 ID、步骤依据和 Lean 名称，无悬空引用或重复 Lean 主映射。17 题均有提示与答案。引用递归检查覆盖 81 条引用实例，18 个来源 ID 均有对应记录或明确共享记录。

另用独立 SymPy 符号计算复核三叶四组态和及归一化、Burau 正负块左右互逆、八字四层矩阵与每层行和、指定余子式和归一化、三叶 Seifert 行列式，均相等。这些是例题一致性核验，不替代一般数学定理或全项目运行测试。

独立代理复核首先确认 RI 正负乘子、三叶末项、八字矩阵、余子式和 Collins 四格，并发现以下内容已据原文/图式修正：Roberts 的 writhe 引用应到 §4.2 p.52；八字删取示意应为 3×3 删除后留下 2×2，不能沿用三叶 2×2 删到 1×1 的示意；卷曲例明确写“额外圆环的乘子为δ”；Seifert 条目的曲面假设补全为紧致、连通、有向且嵌入有向 S³，边界为单结。完整 UI、生产构建、手机视口和打包解压结果由主交付记录给出；本报告不代报这些检查通过。

尚待真人教师/初学者试用：能否只按图文独立完成 8 态合并、辨认原图与平滑图中的 writhe 对象、理解多分支与单位类、从 Seifert 基环说明链接数的正推离。试用人数本稿为 0。后续应保存实际操作耗时、出错步骤与解释原话，再判断课程难度和示意图是否充分。
