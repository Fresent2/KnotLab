# 参考项目与数学来源

2026 年 12 月 3 日通过项目主页、论文与固定版本源码核对。表中版本用于标明调研对象。工作台源码独立实现。

| 项目与版本 | 可复用的设计思想 | 许可和采用方式 |
| --- | --- | --- |
| KnotPlot 1.022，Windows 公开下载构建 5148 | 三维旋转操作、按数学类别选结、环面纽结生成、方向与管状显示、按表示法和 Tangle 构造。KnotLab 从有向闭辫程序化生成曲线，随后恢复可计算的 PD。 | 下载页由 Rob Scharein 保留软件及分发文件权利，并禁止未经授权重新托管。采用交互思路，自行生成模型。 [应用主页](https://www.knotplot.com/) · [下载与版权](https://www.knotplot.com/download/) · [TopoICE 与参数](https://knotplot.com/manual/parameters.html) |
| KnotPad，IEEE TVCG 2012 年论文 | 直接操作图、限制操作在合法 Reidemeister 关系内、记住操作序列。KnotLab 首先约束到可独立核验的 RII 辫窗口。 | 已查阅论文元数据与作者描述。此次调研未确认可再分发的应用或代码许可证。 [IEEE 论文，DOI 10.1109/TVCG.2012.242](https://ieeexplore.ieee.org/document/6327209/) |
| KnotInfo 与 LinkInfo，在线表 | 使用标准编号、区分最小交叉数和展示图交叉数，核对镜像和不变量。采用七个手写构造与少量独立的数学测试值。 | 官方页面要求引用并提供下载，已查阅页面未确认官网文件统一的再分发许可。`database_knotinfo` 的独立包装仓库提供 GPLv3 许可。本项目数据是少量数学事实和自行计算的几何，不附带外部表格、图像或批量 PD。 [项目说明](https://knotinfo.org/homelinks/about.html) · [下载说明](https://knotinfo.org/homelinks/database_download.php) · [包装仓库许可](https://github.com/soehms/database_knotinfo/blob/main/LICENSE) |
| SnapPy 3.3.2 文档与 Spherogram | API 的 `Link`、`PD_code`、辫闭包和有向分支便于独立检查。文档同时提供 Alexander 与 `seifert_matrix` 接口。比较输出时需要先对齐方向、变量和归一化。 | Spherogram 源仓库标明 GPLv2 或后续版本。只参考文档，当前基线用文献和公开表核对。 [SnapPy 3.3.2](https://snappy.computop.org/) · [Link API](https://snappy.computop.org/spherogram.html) · [Spherogram 许可](https://github.com/3-manifolds/Spherogram#license) |
| Isabelle/HOL AFP `Knot_Theory`，2016 条目 | 从 Tangle 边界和局部代数建立 Link 正则等价，先定义 Kauffman 矩阵再推进 bracket 不变性。KnotLab 选择两股配对坐标和独立证书关系，先完成组合子类。 | AFP 条目适用 BSD。调研匹配、拼接与不变性架构。 [AFP 条目](https://isa-afp.org/entries/Knot_Theory.html) · [证明提纲](https://isa-afp.org/browser_info/current/AFP/Knot_Theory/outline.pdf) |
| GeoGebra Classic 5/6 的公开手册 | 采用几何与对象属性联动、构造历史和工作区切换。将真实数学对象放在中央，状态和检查结果靠近当前对象。 | 源码及其他材料适用不同条款，图像和 UI 资源等有非商用条款。当前工作台使用原创界面。 [视图](https://geogebra.github.io/docs/manual/en/Views/) · [构造记录](https://geogebra.github.io/docs/manual/en/Construction_Protocol/) · [许可](https://www.geogebra.org/license) |
| Lean 4.24.0 与 Mathlib 4.24.0 | 复用 `LaurentPolynomial ℤ`、`LaurentPolynomial.T`、`T_add` 和 `T_zero`。从 `ConstantInfo` 的类型和值提取常量并保留模块名，配合 `collectAxioms` 检查传递公理。 | 两个上游使用 Apache-2.0。Mathlib 固定到 `f897ebcf72cd16f89ab4577d0c826cd14afaafc7`。这些导入及 API 已经通过本仓库的 `lake build`。 [Lean 发行版](https://github.com/leanprover/lean4/releases/tag/v4.24.0) · [固定版 Laurent 源码](https://github.com/leanprover-community/mathlib4/blob/v4.24.0/Mathlib/Algebra/Polynomial/Laurent.lean) · [Mathlib 许可](https://github.com/leanprover-community/mathlib4/blob/v4.24.0/LICENSE) |

Lean 生态已有 `shua/leanknot` 及 Hannah Fechtner 的 Artin 辫群与 Dehornoy 算法形式化。前者的公开仓库页面未确认再分发许可，后者在此阶段作为研究参考。比较各项目的定义域和模型前，先确认 pinned 版本和可复用声明。 [leanknot](https://github.com/shua/leanknot) · [Fechtner 预印本](https://arxiv.org/abs/2611.09787)

## 算法交叉核对

- Bracket 权重、圆环因子、归一化以及三叶结和 Hopf 链环的计算参考 Kauffman, *State Models and the Jones Polynomial*, 1987。 [论文](https://webhomes.maths.ed.ac.uk/~v1ranick/papers/kauffmanjones.pdf)
- 平面 Temperley–Lieb 图的乘法按边界配对粘合，移去的每个圆环给一个标量因子。Boyd 与 Hepworth 的图 1 画出同位回接的平方关系。KnotLab 使用从上到下的约定，在有限接缝图上证明外露配对和圈数。 [The homology of the Temperley–Lieb algebras，图 1](https://msp.org/gt/2024/28-3/gt-v28-n3-p11-s.pdf#page=12)
- 三叶结、八字结与 `5₂` 的编号、Jones 和 Alexander 采用 KnotInfo 的单结结果手工转入测试期望。`5₂` 使用六交叉的三股辫，标准最小交叉数为五。 [三叶结](https://knotinfo.org/results.php?desktopmode=0&mobilemode=0&searchmode=singleknot&singleknot=3_1&submittype=singleknot) · [八字结](https://knotinfo.org/results.php?desktopmode=0&mobilemode=0&searchmode=singleknot&singleknot=4_1&submittype=singleknot) · [5₂](https://knotinfo.org/results.php?desktopmode=0&mobilemode=0&searchmode=singleknot&singleknot=5_2&submittype=singleknot) · [Knot Atlas 五叶结](https://katlas.org/wiki/5_1)
- Bar-Natan 与 van der Veen 的 §4.2 给出未约化 Burau 主余子式。Morton 的闭辫条目给出多变量构造及单变量特化的背景。 [Burau 余子式](https://arxiv.org/abs/1708.04853) · [闭辫 Alexander 理论](https://arxiv.org/abs/math/9803138)

项目的研究重点是将程序生成的几何、真实组合编码、代数轨迹和可检查的证书置于同一实验路径。
