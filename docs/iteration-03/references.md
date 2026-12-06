# Iteration03：来源、版本与实际阅读记录

记录日期按任务的用户时区为 2026-12-03。这里记录本轮确实打开并阅读的原始资料位置；`read` 仅表示所列片段已经核读，不表示通读一本书，也不表示作者认可本项目。来源中的数学思想以原创中文讲义、原创公式图解和项目自己的可复算算例组织。项目包只保留书目信息、链接、定位与原创内容，不包含第三方 PDF、扫描页或原图。

本轮增加 5 个独立来源条目，并补读已有 Roberts、Kauffman、Collins 条目。已有来源按同一个 source ID 更新，不把同一作品的不同段落重复计数。课程、讲义小节、完整算例步骤和知识证明步骤的文献引用均参与来源反向索引。

## 本轮新增的五项来源

### Allen Hatcher，Algebraic Topology

- 作者章节页：[AT chapters](https://pi.math.cornell.edu/~hatcher/AT/ATchapters.html)。
- 实际阅读文件：[Chapter 1](https://pi.math.cornell.edu/~hatcher/AT/ATch1.pdf)、[Chapter 2](https://pi.math.cornell.edu/~hatcher/AT/ATch2.pdf)。原书 2002；当前章节 PDF 未提供可据以确认的修订日期，未捏造版本年份。
- 实际核读：§1.1 pp.25–28、34；§1.2 Theorem 1.20 及证明 pp.43–46、Proposition 1.26 p.50；§2.2 Mayer–Vietoris pp.149–152；§2.A Theorem 2A.1 及证明 pp.166–168。页码均为书内印刷页码，区别于单章 PDF 页序。
- 进入课程：基点闭路与同伦、粘合假设、环面群、第一同调与交换化、外部同调的正合序列。课程给出证明机制和具体算例；完整细分、链复形与拓扑构造仍归于所引理论，并未冒充本轮 Lean 结果。
- 条目：`hatcher-algebraic-topology-2002`。

### Danny Calegari，3-Manifolds，Chapter 0

- 作者 PDF：[Constructions and Examples](https://math.uchicago.edu/~dannyc/books/3manifolds/3_manifolds_chapter_0.pdf)。实际下载首页版本为 2024-11-19，51 个 PDF 页。
- 实际核读：§2.3–2.4 pp.16–20；§2.5 pp.21–22，尤其 Figures 20–21 与 Example 2.11 的三叶群表示。
- 进入课程：链接数与经纬坐标、p/q 约定、平凡结填充与透镜空间命名、三叶 Wirtinger 表示。文献的 a,c,b 明确映为项目 x,y,z，避免把不同生成元名称当作符号错误。
- 透镜空间仅沿 Example 2.5 的填充命名；不同著作的边界定向、参数或 q 的约定不自动换算。
- 条目：`calegari-three-manifolds-ch0-2024`。

### Danny Calegari，Floer Theories 的经典预备部分

- 作者 PDF：[Floer theory notes](https://math.uchicago.edu/~dannyc/courses/heegaard_2020/floer_theory_notes.pdf)。实际文件首页标 2023-11-08，共 42 个 PDF 页。作者目录页面保留较早日期 2020-02-25，项目按实际下载版本记录。
- 实际核读：§1.1.1–1.1.3 pp.1–3；§1.1.4 的 Lemma 1.5 及证明 pp.3–4；§1.1.5 p.4。
- 进入课程：外部同调、边界映射、手术同调、平凡结和正三叶 +1 手术的对照、二柄交叉形式与柄滑动矩阵。正三叶得到 Poincaré 同调球及其群阶 120 的识别按作者算例引用，项目未独立实现该几何识别。
- 只使用经典预备四页，不声称课程已经讲授或形式化 Floer 理论。
- 条目：`calegari-floer-2023`。

### Bruno Martelli，An Introduction to Geometric Topology，Version 4

- 作者 PDF：[Geometric topology](https://people.dm.unipi.it/martelli/Geometric_topology.pdf)。实际版权页为 Version 4 of September 2025；文件共 496 个 PDF 页、印刷正文至 488 页。
- 实际核读：§10.1.1 pp.305–306；§11.2.3 pp.348–349；§11.3.1–11.3.3 pp.355–358；§11.3.5–11.3.6 pp.359–360。
- 精确定位包括：Proposition 10.1.3 的填充群公式；Proposition 11.3.1 与 Corollary 11.3.2 的外部同调及首选纬线；Proposition 11.3.4 p.356 的 Seifert 纬线；Proposition 11.3.9 pp.357–358 的填充同调；Theorem 11.3.15 pp.359–360 的 Lickorish–Wallace 路线。
- 课程使用“正规闭包”表达被杀死斜率所生成的最小正规子群。正文的一处英文术语不能理解成通常群论的 normalizer；项目给出独立群消元说明来固定含义。
- 条目：`martelli-geometric-topology-2025`。

### SageMath 官方整数矩阵参考

- 官方方法页：[Matrix_integer_dense.smith_form](https://doc.sagemath.org/html/en/reference/matrices/sage/matrix/matrix_integer_dense.html#sage.matrix.matrix_integer_dense.Matrix_integer_dense.smith_form)。核读时文档版本 10.10。
- 实际核读方法接口、变换契约 `U A V = D` 与由 `range(9)` 构成的 3×3 矩阵示例，其对角为 1、3、0。
- 用途是标准形约定与独立可复算参照，不作为低维拓扑几何定理的来源。课程对奇异矩阵另行证明自由部分，未采用文档中可能使读者误以为余核总是有限群的概括措辞。
- 条目：`sage-matrices-smith-reference`。

## 已有来源的实际补读

| 来源与链接 | 本轮核读位置 | 对内容的具体影响 |
| --- | --- | --- |
| Justin Roberts，[Knotes](https://mathweb.ucsd.edu/~justin/Papers/knotes.pdf)，2015-01-27 稿 | §8.3 Exercises 8.3.15–8.3.16 p.124；§8.4 开头 p.125、Theorem 8.4.4 及证明 pp.125–126、Remark 8.4.14 p.128、Exercise 8.4.25 p.129 | 支持 Wirtinger 的几何证明、三叶有限群像和交换化练习；未验证的相邻 Example/Definition 编号已从本轮引用删除 |
| Louis Kauffman，[State models and the Jones polynomial](https://webhomes.maths.ed.ac.uk/~v1ranick/papers/kauffmanjones.pdf)，1987 | 实际重读 pp.397–400：Proposition 2.2、Lemmas 2.3–2.4、Proposition 2.5、Theorem 2.6、Proposition 2.7、Theorem 2.8 | 纠正旧 `r2-bracket` 中把 Lemma 2.4 写成 Proposition 2.4 的定位笔误；深化状态和、卷曲与 Jones 归一化 |
| Julia Collins，[An algorithm for computing the Seifert matrix of a link from a braid representation](https://webhomes.maths.ed.ac.uk/~v1ranick/julia/SeifertMatrix.pdf)，2007，2013-07-30 修订 | 核对首页版本及 §3.2–3.3 pp.9–11 的正交叉、正推离与相邻基环条目；此前条目的 §2.1 定义继续保留 | 支持固定三叶辫 [1,1,1] 的 S=[[-1,0],[1,-1]] 约定，并据此原创展开 det(S−tSᵀ) |

Roberts 的网络 PDF 阅读成功，但单独下载一度返回 503；记录仅以确实读取的段落为准。其他已有来源沿用先前版本的核读记录，未声称本轮重新通读它们。

## 仅核对目录或保留为后续阅读的资料

- Gompf–Stipsicz，[4-Manifolds and Kirby Calculus](https://doi.org/10.1090/gsm/020)：本轮核对官方书目与目录信息，可定位到 Handlebodies and Kirby Calculus 相关章节；没有取得并核读这些章节全文，因此未把未读页码写成课程定理的直接依据。
- Stipsicz，[Mini-course 页面](https://ttss.math.gatech.edu/stipsicz-mini-course/)：检索可见课程大纲与 Gompf–Stipsicz 的推荐章节，但页面直接访问出现错误。没有据此声称已经读过或“内置”该课程的完整讲义。
- Rolfsen 等推荐书目仍有后续学习价值；本轮新增手术路线主要由实际可读的 Hatcher、Calegari、Martelli、Roberts 文本支撑。

## 下载版本的可复核摘要

以下 SHA-256 仅标识本轮临时研究副本，便于以后核对页码与版本；研究副本不在交付项目中再分发。

| 文件所对应的资料 | SHA-256 |
| --- | --- |
| Hatcher Chapter 1 | `50b1632a200c66eeef2efba61fec49bb6d80442269f766df38817f23a01bde7c` |
| Hatcher Chapter 2 | `7d18d52c9ae10ec5275f967451f98352b3098a04f251423a67a11b88724f464c` |
| Calegari Chapter 0 | `06408bb62a32135d4f12ec145f35acddf4919acfcdf6f1469b046d051ee4fa2e` |
| Calegari Floer notes | `8e69b9d06c3551d0e7aa30b681b7af88774bb304a58a5937b31ae7d672cba813` |
| Martelli Version 4 | `66285ca091682ad54f75bc5f900aeb2d79becb0805761c4888c186096d2a19eb` |
| Collins 修订稿 | `780906f6260e9f523955c6036d690110d96d9d5f6d9aa4595a293356597d96cb` |

## 维护引用时的规则

`sourceId` 标识作品，`locator` 指向实际读到的定理、节或页，`supports` 说明本次引用支持哪个结论。不要把一本书的泛主页当作任意具体结论的证据，也不要把一个来源附在本课全部 Lean 代码上，暗示原作者已经给出了这些程序证明。来源反向索引从实际渲染的引用位置重建；知识教学边与 Lean 形式依赖分别维护。

本轮结构化来源—课程映射位于 `data/knowledge/iteration-03/source-map.json`，正文路线见 [course-map.md](course-map.md)，数学与形式证明边界见 [math-content-review.md](math-content-review.md)。
