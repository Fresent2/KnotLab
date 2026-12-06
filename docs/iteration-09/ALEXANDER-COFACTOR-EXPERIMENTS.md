# Alexander 余子式：真实有限账本与独立检查

本文件记录 Iteration09 的有限实验。一般定理由 [完整自然证明](ALEXANDER-COFACTOR-PROOF.md) 给出；这些有限值既不代替一般证明，也不产生新的 Lean 接受回执。开发阶段结果与冻结后的最终验收分开保存。

## 1. 输入来自哪里

导出器 scripts/export-alexander-cofactor-cases.mjs 实际调用现有自由绘图例、投影分析、Diagram、Wirtinger 和 Fox 核心。每例只创建一份 Diagram，从其原始端口接线提取所有后续对象。完整原始绘图、输入身份、Diagram、原生成元标签、关系字、导数项、Fox 矩阵及每个删行列选择保存在 data/knowledge/iteration-09/cofactor-cases.json。所调用的四个已有几何/代数源码的 SHA-256 随账本保存；本轮没有为这些实验重写旧内核。

这里的十二点三叶、384 点八字和 318 点五叶是本账本的实际采样。它们不是原 36 点空间投影例，交叉编号不能跨采样混用。

| 输入 | 控制点 | 交叉 | 实际检查的删行列选择 | 默认原余子式 | 显示值所乘单位 |
|---|---:|---:|---:|---|---|
| 三叶 | 12 | 3 | 9 | $1-t+t^2$ | $t^{-1}$ |
| 八字 | 384 | 4 | 16 | $1-3t+t^2$ | $-t^{-1}$ |
| 五叶 | 318 | 5 | 25 | $1-t+t^2-t^3+t^4$ | $t^{-2}$ |
| 零交叉圆 | 16 | 0 | 1 个独立边界约定 | $1$ | $1$ |
| 一个 RI 卷曲的圆 | 70 | 1 | 1 | $1$ | $1$ |

前三例共 50 个余子式，另有 2 个边界检查，共 52 项。每项同时保存原行列标签与实际单位，不只是比较一个预期答案。默认删行、列均为零基 0；零交叉例没有可删关系行，deletedRow 明确为 null，保留一生成元后删其列。

实际得到的显示值依次为

\[
t^{-1}-1+t,\qquad 3-t^{-1}-t,\qquad
t^{-2}-t^{-1}+1-t+t^2,\qquad 1,\qquad 1.
\]

前三个 Laurent 单位类互不相同。这里只核对这些输入的显示归一化，尚未完成的一般互反性不能由这三例推出。

## 2. 三个实际矩阵

矩阵的关系作行、生成元作列，覆盖边界映射是其转置。下列矩阵直接取自导出账本；图的原始端口标签和关系字须一同保存，不能按熟悉的答案重排编号而不说明。

三叶：

\[
J_{3_1}=
\begin{pmatrix}
-1&t&1-t\\
1-t&-1&t\\
t&1-t&-1
\end{pmatrix}.
\]

八字：

\[
J_{4_1}=
\begin{pmatrix}
-1&t^{-1}&0&1-t^{-1}\\
0&-1&1-t&t\\
t&1-t&-1&0\\
1-t^{-1}&0&t^{-1}&-1
\end{pmatrix}.
\]

五叶：

\[
J_{5_1}=
\begin{pmatrix}
-1&0&0&t&1-t\\
1-t&-1&0&0&t\\
t&1-t&-1&0&0\\
0&t&1-t&-1&0\\
0&0&t&1-t&-1
\end{pmatrix}.
\]

零交叉圆的完整 Fox 矩阵是 $0\times1$，而非先假定一个 $0\times0$ 的完整矩阵。其绝对覆盖模为零，故零阶 Fitting 理想是整个环；相应空方阵呈示采用行列式为 1 的独立约定。一个 RI 卷曲的圆有完整矩阵 $(0)$，删唯一行列后也得到空方阵。这两条路径已分别执行。

## 3. 独立检查器到底检查什么

scripts/check-alexander-cofactor-cases.py 只使用 Python 标准库，不导入生产 TypeScript 算法。它执行以下不同算法路径：

1. 从 Diagram 的实际外部弧和交叉上穿直通配对重建全部欠弧生成元；从全部交叉直通配对重建单个分支，检查端口无重复、无遗漏。按四个逆时针端口的方向重新算符号，再构造每个四字母关系。
2. 用闭式局部行 $(1-t^\varepsilon)e_o+t^\varepsilon e_u-e_v$ 独立重建矩阵，标签重合时累加。此处不重复生产的逐字前缀求导算法。
3. 对全部 $n^2$ 种删行列选择检查完整性、唯一性、原标签和子矩阵。用排列定义的 Leibniz 公式计算整数 Laurent 行列式，不复用生产的子集动态规划。
4. 检查实际欠弧图为单个循环，以及每个余子式在 $t=1$ 为 $\pm1$。它重算每项 Laurent 单位类与显示归一化。
5. 核对三种非平凡输入的单位类确实不同；另外检查零交叉与单卷曲的空呈示约定。

实际运行接受 5 个输入、52 项有限选择。结果及每项原始重算值在 evidence/iteration-09/research/cofactor-independent.json。

还实际执行两个错误副本实验：把首个矩阵系数从 $-1$ 改成 $2$，检查器以 “Fox matrix does not equal the independent local row formula” 拒绝；删除最后一个余子式选择，以 “Cofactor list must be complete and unique” 拒绝。这是独立 Python 检查器的真实拒绝，不称为 Lean 拒绝。

独立检查范围从有限 Diagram 开始。它没有另行证明原浮点折线提取的全部几何投影正确，也没有把一次成功例提升为任意空间结的拓扑证书。一般拓扑桥梁仍必须阅读自然证明中的对象与假设。

## 4. 两幅原创图怎样复核

scripts/export-cofactor-figures.py 从明确参数生成两幅 SVG；其精确输入与检查值在 data/knowledge/iteration-09/figure-fixtures.json，来源和 SHA-256 在同目录 figure-catalogue.json。两幅均加入原教材全局目录，图号为 46、47，旧 45 幅的对象和顺序保持。

- 欠弧循环图使用当前十二点三叶的真实关系：$C_1:x_2\to x_1$、$C_2:x_3\to x_2$、$C_3:x_1\to x_3$。删 $C_3$、以 $x_3$ 为根，图中显示的约化矩阵行列式为 1。箭头表示欠弧的转移，不伪装成真实空间结的几何线段。
- Fitting 稳定化图取 $p=1-t+t^2$、$H=\Lambda/(p)$，新增 $y=tx$。图上给出实际增广矩阵、可逆矩阵 $U$ 及逆矩阵，全部乘法在 Laurent 环上精确核对。关系作列的约定写在图中，避免和 Fox 的关系作行混淆。

scripts/check-cofactor-figures.py 独立读取 SVG 元素和精确输入，核对每条箭头的原交叉标签、方向、端点、唯一删除边与根；核对每个可见矩阵格的符号及数值；再独立算约化行列式、$UU^{-1}$ 和稳定化乘法。两幅均实际通过。

课程入口分别为 #course/fox-alexander-matrix 与 #course/alexander-module；同一组图也由既有 #theorem/alexander-cofactor-theorem 页面引用。用户可在图内放大、局部滚动，并下载对应 SVG。

## 5. 复现命令与证据边界

在项目根目录、已安装固定 npm 依赖后运行：

    node scripts/export-alexander-cofactor-cases.mjs --check
    python3 scripts/check-alexander-cofactor-cases.py
    python3 scripts/export-cofactor-figures.py --check
    python3 scripts/check-cofactor-figures.py

前两个导出检查不写生产内核。独立检查器写入各自的实际报告；报告明确记载时间和有限检查范围。Node/npm 的固定版本与项目主构建一致，Python 脚本仅需 Python 3 标准库。

开发期原始日志保留在 evidence/iteration-09/research；真实浏览器的课程、证明、来源、图形加载与下载测试位于 tests/e2e/cofactor-proof-iteration09.spec.ts，输出分组在 evidence/iteration-09/math-browser。最终生产及独立解包结果以本轮总 VALIDATION 为准。真人教师、学生、真人审稿人数均为 0。
