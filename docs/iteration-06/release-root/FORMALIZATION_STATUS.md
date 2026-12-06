# 形式化状态 · Iteration 06

固定 **Lean 4.24.0 / Mathlib 4.24.0**。本轮真实构建与审计为 **416个声明，其中251条theorem**，相对Iteration05的410/246增加6/5。技术声明含定义、辅助引理与实现接口，不能与100项教学定理混为同一分母。

## 教学覆盖

| 统计 | Iteration05 | Iteration06 |
|---|---:|---:|
| 独立教学定理 | 100 | 100 |
| 完整自然语言证明 | 75 | 90 |
| 完整匹配Lean | 48 | 48 |
| A 完整双重证明 | 39 | 48 |
| B 自然完整、部分形式化 | 11 | 13 |
| C 自然完整、尚待形式化 | 25 | 29 |
| D 自然证明尚未完成 | 25 | 10 |
| E 固定计算实例，另列 | 6 | 6 |

九项已有完整Lean的条目补全自然推导后成为A；van Kampen、H1交换化、Mayer–Vietoris、正规覆盖Deck群四项成为C；RIII和Jones一般推导成为B。完整双重证明率为48/100=48%，未声称所有拓扑依赖已经在项目中完成。

四项自然推导明确列出未闭合依赖：Jones拓扑不变性和手性判别依赖Reidemeister定理；三叶结群的几何识别依赖Wirtinger呈示；Alexander单位归一化使用仍待完成的对称性、Seifert公式及覆盖分类链。定理页直接显示这些D依赖。

## 本轮Lean的真实增量

`KnotLab/LocalSkein.lean`增加定义`crossing`与五个定理：

- `inverse_crossing`：在明确二次关系与系数条件下消去互逆交叉。
- `triple_expansion`：非交换代数中的三重交叉完整展开。
- `braid_relation`：从`e²=δe`、`f²=δf`、`efe=e`、`fef=f`等关系推导RIII代数恒等式。
- `mirror_braid_relation`：交换系数的镜像形式。
- `closure_braid_relation`：把已证等式通过线性闭包映射传递。

这些陈述使用不要求交换的目标环S、交换系数环R和`Algebra R S`接口，系数是中央标量。令δ=−(a²+b²)：RIII及镜像定理要求ab=1以及列出的平方、夹心关系；`inverse_crossing`只需ab=1及一个平方关系，`triple_expansion`只需e²=δe和efe=e而不需ab=1。闭包定理另外给定固定左右上下文及R-线性映射`S →ₗ[R] R`；没有预先把RIII等式假设进去。它们尚未证明任意空间PL嵌入之间的Reidemeister完备性，也未形式化任意六端口几何图到该代数的忠实对应。故教学`bracket-r3-invariance`保持B，非A。

## 实际证书范围

保留真实RII、有限平滑态和Fox检查器。Fox回执验证有限端口归属、群字导数、矩阵、原始余子式行列式、单位调整和规范化，并限单分支、6交叉、5阶余子式。新空间页面实际鼠标建模后可进入该检查器；数值xyz嵌入和投影过程不在当前Lean证明范围内。

完整公理审计、当前源码指纹、命令与测试见 [LEAN-VALIDATION](docs/iteration-06/LEAN-VALIDATION.md)，逐项覆盖见 [THEOREM-COVERAGE](docs/iteration-06/THEOREM-COVERAGE.md)，未完成命题与接口见 [LEAN-PROOF-GAPS](docs/iteration-06/LEAN-PROOF-GAPS.md)。无` sorry`、`admit`或逃避证明的自定义公理。

## 十项自然证明仍待完成

`wirtinger-presentation`、`surgery-trace`、`alexander-cofactor-theorem`、`reidemeister-theorem`、`burau-alexander-closure`、`seifert-alexander-formula`、`alexander-knot-symmetry`、`wirtinger-redundant-relation`、`covering-space-classification`、`alexander-cover-chain-model`。

其中六项本轮细化了证明路线与缺失接口，仍然D；增加解释长度不等于完成关键论证。旧定理ID、命题和数学范围保留。唯一术语校正是把端口计数中错误的“嵌入”改为实际Lean允许的任意有限端口映射（不要求单射）；这扩大到真实陈述，而非缩小命题以刷覆盖率。
