# 本轮内容增量与稳定 ID

本表直接从最终课程、知识图及文献数据导出。保留旧版全部 40 个节点 ID 与四章 24 个课程 ID；教学正文扩写与新增条目不代表新增 Lean 证明。

## 四章实际增量

| 章 | 保留小节 | 完整固定例 | 新结构化练习 | 进入正文的去重作品 |
| --- | ---: | ---: | ---: | ---: |
| 纽结基础 | 6 | 3 | 12 | 12 |
| Kauffman bracket | 6 | 3 | 12 | 10 |
| Jones 多项式 | 6 | 6 | 8 | 10 |
| Alexander 多项式 | 6 | 6 | 9 | 12 |

合计 **18 个固定手算例、41 道带提示与答案的新结构化练习**；原有 24 节的主问题与答案仍保留，不将其重复计入 41 道。全目录核读作品为 **32**，正文实际引用 **32**，仅题录 **0**。同一作品可能用于多章，因此章节列不能直接相加作为总作品数。

## 16 个新增条目

| 稳定 ID | 条目 | 推导步骤 | 直接 Lean 关联 |
| --- | --- | ---: | --- |
| `knot-link-components` | 纽结、链环与分支数 | 4 | 无；文献依据／具体复算 |
| `braid-permutation-count` | 闭辫置换怎样数分支 | 4 | 无；文献依据／具体复算 |
| `pd-relabeling` | 弧号重标不会改动结图 | 5 | 无；文献依据／具体复算 |
| `projection-degeneracy` | 退化投影为什么不能继续数交叉 | 4 | 无；文献依据／具体复算 |
| `state-expansion-order` | 态和为什么与展开顺序无关 | 5 | 无；文献依据／具体复算 |
| `extra-loop-normalization` | 额外圆环与非空归一化 | 5 | 无；文献依据／具体复算 |
| `trefoil-eight-states` | 正三叶结的八态账本 | 6 | 无；文献依据／具体复算 |
| `smoothing-circle-change` | 切换一处平滑，圈数恰差一 | 5 | 无；文献依据／具体复算 |
| `crossing-sign-reversal` | 交叉符号：镜像与反向 | 3 | 无；文献依据／具体复算 |
| `curl-normalization` | 正负卷曲与 Jones 校正 | 4 | 无；文献依据／具体复算 |
| `jones-term-trace` | 三叶 Jones 的末项从哪里来 | 4 | 已有声明：`KnotLab.LessonExamples.trefoilNormalization` |
| `jones-chirality-test` | Jones 判手性的充分条件 | 4 | 无；文献依据／具体复算 |
| `burau-inverse-block` | Burau 正负块互逆 | 4 | 已有声明：`KnotLab.LessonExamples.generatorRows_cancel` |
| `alexander-fixed-vector` | 为什么先删行列：Burau 的固定向量 | 4 | 无；文献依据／具体复算 |
| `alexander-unit-normalization` | Alexander 单位类与单结标准代表 | 4 | 无；文献依据／具体复算 |
| `seifert-matrix-check` | Seifert 矩阵：独立核对三叶 Alexander | 4 | 无；文献依据／具体复算 |

新增条目均含命题条件、结论、原创图、逐步解释、具体用途与带定位的原文出处。直接 Lean 关联仅指条目引用既有声明；必须按对应声明和条目的证明范围阅读。全图 56 节点中 32 个有直接 Lean 关联，图中 145 条边的结构关系与 40 条从 elaborated Lean 依赖导出的关系分开标注。

## 核读与复算证据

- [第一、二章核读记录](chapters12-research.md)与[第三、四章核读记录](chapters34-research.md)。
- [第一、二章数学复算](chapters12-math-check.json)、[对第一、二章的交叉审查](peer-review-12.md)、[对第三、四章的交叉审查](peer-review-34.md)。
- [任务书覆盖审查](taskbook-audit.md)、[知识数据源](../../data/knowledge/)、[机器可读统计](../../evidence/iteration-01/content-inventory.json)。

独立数学脚本使用 Python 3 与 SymPy；用于复算固定例，并非对普遍结论的形式化证明。所有实际教师／学生试用人数当前为 0，试用方案见 [teacher-trial.md](teacher-trial.md)。
