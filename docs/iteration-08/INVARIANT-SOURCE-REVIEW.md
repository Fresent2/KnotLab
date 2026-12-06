# 不变量脉络、原文约定与可计算范围

本轮以五篇已存在的文献记录为依据，建立 Alexander、Jones、bracket 与原始二元 Kauffman 的历史和关系说明。**文献作品数没有增加，仍为 42；没有新建与既有作品重复的来源 ID。** 以下“读过”只指列明的页码和段落；原论文的下载副本用于阅读，未随发布包重新分发。读者可由原文链接、页码、短摘录及 SHA256 复查阅读依据。

本报告由代理完成；真人教师、学生、参与者均为 0。独立算术检查也由代理执行，不能称作真人教学效果验证。一般二元不变量的存在唯一性引用原论文；新增 Lean 声明的实际审计结果以本轮正式形式化报告为准。

## 1. 四个历史节点与第五篇证明依据

| 沿用来源 ID | 正式作品与刊年 | 本轮读取范围 | 在叙事中承担的作用 |
|---|---|---|---|
| `alexander-invariants-1928` | J. W. Alexander, *Topological Invariants of Knots and Links*, Trans. AMS 30(2), 275–306，1928 | 印刷 p.275、§3–4 pp.278–281；扫描 PDF 第 2、5–8 页 | 区域方程、删列行列式、单位歧义与三叶的原始计算 |
| `jones-original-1985` | V. F. R. Jones, *A Polynomial Invariant for Knots via von Neumann Algebras*, Bull. AMS (N.S.) 12(1), 103–111，1985 年 1 月 | pp.103–107，Theorems 1–3、Figure 2、Theorems 12、15 | 辫群表示与迹产生新的有向链环不变量；与后来状态模型分开讲 |
| `kauffman-state-models-1987` | L. H. Kauffman, *State Models and the Jones Polynomial*, Topology 26(3), 395–407，1987 | pp.395–400，尤其 Definition 2.1、Proposition 2.2、Lemmas 2.3–2.4、Proposition 2.5、Theorems 2.6、2.8 | 单圈归一化 bracket、平滑态和、卷曲因子与 Jones 换元 |
| `kauffman-new-invariants-1988` | L. H. Kauffman, *New Invariants in the Theory of Knots*, American Mathematical Monthly 95(3), 195–242，1988 年 3 月 | §V pp.220–223；作者 `Bracket.pdf` 第 27–30 页 | 原始二元和式、独立卷曲变量、与 HOMFLY 的区别和 Jones 特化的明确介绍 |
| `kauffman-regular-isotopy-1990` | L. H. Kauffman, *An Invariant of Regular Isotopy*, Trans. AMS 318(2), 417–471，1990 年 4 月 | pp.417–418、420–423、429–432、§VI pp.452–465、§VII p.466 | 二元一般存在唯一性的正式定理与证明位置、精确特化、Dubrovnik 比较 |

原文入口：[Alexander](https://homepages.math.uic.edu/~kauffman/Alex.pdf)、[Jones 原排印稿的 ETH 镜像](https://metaphor.ethz.ch/x/2019/fs/401-3574-61L/files/Jones_original_1985.pdf)、[1987 bracket](https://webhomes.maths.ed.ac.uk/~v1ranick/papers/kauffmanjones.pdf)、[1988 Monthly 作者副本](https://homepages.math.uic.edu/~kauffman/Bracket.pdf)、[1990 regular isotopy 作者副本](https://homepages.math.uic.edu/~kauffman/IRH.pdf)。精确 DOI、短摘录和副本哈希见[阅读账本](../../evidence/iteration-08/research/reading-ledger.json)。

这里的 1988 是 Monthly 作品的正式刊年，不宣称二元不变量首次发现于该年。作者网页目录曾把这篇列为 1987，但期刊封面为 1988；同标题的 Astérisque 163–164 (1988), 137–219 是另一篇作品，未拿它替代 Monthly。1990 年论文的收稿日期为 1988 年 7 月 13 日，也不能用来改写刊年。IRH 扫描多一个 JSTOR 封页，因此 PDF 页码等于印刷页码减 415。

1985 原文的交叉符号必须连同 Figure 2 阅读。课程没有把其 Theorem 12 的正负下标脱离图直接搬进当前约定；项目的 $A,t$ 字典固定在 1987 Theorem 2.8 及 1990 Proposition 3.2。原文 Conjecture 4 也没有被作为现行定理。

## 2. 原始和式版本的完整合同

对非空、未定向链环图定义原始值

$$
\Lambda_D(a,z)\in\mathbb Z[a^{\pm1},z^{\pm1}].
$$

单个平面圆值为 1。共享同一圆盘边界和全部窗外部分的四幅图满足

$$
\Lambda_+ + \Lambda_- = z(\Lambda_0+\Lambda_\infty).
$$

两个交叉仅交换上下穿。两种无交叉图是四个端点的两种相邻配对。原始和式四图无需方向，不能把不相容的有向边界硬接到两种平滑上。正、负卷曲分别乘 $a$、$a^{-1}$；给一张有向图计算 $w(D)$，再令

$$
F_D(a,z)=a^{-w(D)}\Lambda_D(a,z).
$$

原始 $\Lambda$ 的计算忘掉方向，$w$ 却必须来自同一张图的指定方向。有关分支重定向的问题不能只由“$\Lambda$ 未定向”推成“$F$ 与所有重定向无关”。以上合同见 [Monthly §V p.222](https://homepages.math.uic.edu/~kauffman/Bracket.pdf) 及 [1990 Definition 2.2、Theorem 2.3、Definition 2.4、Proposition 2.5，pp.421–422](https://homepages.math.uic.edu/~kauffman/IRH.pdf)。

### 固定四图的端点与窗外

本轮局部演示以数学坐标逆时针编号：0 东北、1 西北、2 西南、3 东南。它是原创程序图，不复制原论文插图。

| 局部对象 | 盘内配对 | 上穿 | 共用盘外 | 闭合分支数 |
|---|---|---|---|---:|
| $D_+$ | $(0,2),(1,3)$ | $(0,2)$ | $(0,3),(1,2)$ | 1 |
| $D_-$ | $(0,2),(1,3)$ | $(1,3)$ | 同上 | 1 |
| $D_0$ | $(0,1),(2,3)$ | 无交叉 | 同上 | 1 |
| $D_\infty$ | $(0,3),(1,2)$ | 无交叉 | 同上 | 2 |

若只为核对两个交叉的符号，取方向 $2\to0$、$3\to1$，则前一交叉的上、下方向分别为 $(2,2)$、$(-2,2)$，行列式为 8，故为正。四图正式显示仍不加方向；正负卷曲例另外使用一致方向。

### 额外圈因子及一个原文排印问题

将上表共用的窗外接回，两个交叉成为正、负卷曲圆，另两图成为单圆和双圆。设双圆原始值为 $\delta_F$，直接得到

$$
a+a^{-1}=z(1+\delta_F),\qquad
\delta_F=\frac{a+a^{-1}}z-1.
$$

非空 $k$ 分支平凡链环因此取 $\delta_F^{k-1}$。这与单圈值 1 相容。本推导需要 $z$ 是单位；后面的 RI 归一化代数不需要这个条件。

1990 年原文 p.422 末段把此因子印为加 1，但下一页 Figure 4(1) 写减 1。原始和式规则独立推出减 1；错误的加号会使右边额外出现 $2z$。本项目采用减号并明确保留这个来源问题，未为了“忠于原文”复制矛盾。[原文 pp.422–423](https://homepages.math.uic.edu/~kauffman/IRH.pdf)

## 3. 一般存在唯一性与新增 Lean 的不同量词

1990 年 **Theorem 2.3，p.421 / PDF 第 6 页** 陈述 Definition 2.2 的规则唯一确定良定义的正则同痕 Laurent 多项式。一般构造及其选择独立性在 **§VI pp.452–465 / PDF 第 37–50 页**。本轮 OCR 辅助阅读了这段证明，并目视核对关键规则页；这不是声称独立重新证明了全部几何细节。

该节的核心次序为：以带基点和分支顺序的下降图给初值，利用交叉改变与平滑递归；随后处理循环改变基点、下降平凡结、一般基点选择、skein 与卷曲，最后验证 RII/RIII。定位为 Definitions 6.4–6.5（pp.455–456）、Lemmas 6.6–6.8（pp.456–460）、Lemma 6.9（pp.460–463）、Lemmas 6.10–6.11（pp.463–465）。引用该文支持一般存在唯一性；课程没有将一张四图示例冒充选择独立性的证明。[原始证明](https://homepages.math.uic.edu/~kauffman/IRH.pdf)

本轮新增的 `kauffman-ri-normalization` 是有显式假设的代数命题。设 $R$ 为交换环、$a\in R^\times$、$w\in\mathbb Z$，并设正卷曲前后满足 $\lambda_+=a\lambda$。则

$$
a^{-(w+1)}\lambda_+
=a^{-w-1}a\lambda
=a^{-w}\lambda.
$$

负卷曲给定 $\lambda_-=a^{-1}\lambda$ 时，同理

$$
a^{-(w-1)}\lambda_-
=a^{-w+1}a^{-1}\lambda
=a^{-w}\lambda.
$$

`KnotLab.Kauffman.positive_curl_normalization` 与 `negative_curl_normalization` 对应这两个命题。它们不需要 $z$ 可逆，也没有证明任意图 $\Lambda$ 的存在、唯一、几何卷曲律或 RII/RIII。`circle_sum_skein` 则是额外假设 $z\in R^\times$ 的有限圈值相容例。当前绘图是否有实际 Lean 接受回执，仍须看当前输入的运行结果；导入编译成功的通用引理不能替代该回执。

单圆与两个卷曲圆的完整数值是：

| 图 | 原始值 | $w$ | 校正因子 | $F$ |
|---|---|---:|---|---|
| 单圆 | $1$ | 0 | $1$ | $1$ |
| 添正卷曲 | $a$ | 1 | $a^{-1}$ | $1$ |
| 添负卷曲 | $a^{-1}$ | −1 | $a$ | $1$ |

## 4. 确切可用的 Jones 特化

1990 年 **Proposition 3.2，p.432 / PDF 第 17 页** 给出

$$
a=-A^3,\qquad z=A+A^{-1},
\qquad\Lambda_D(-A^3,A+A^{-1})=\langle D\rangle(A).
$$

两种 bracket 交叉展开相加后，两个平滑的共同系数都变成 $A+A^{-1}$；正负卷曲系数是 $-A^3,-A^{-3}$，单圈仍为 1。结合一般唯一性识别两个原始值，再乘同一张有向图的 writhe 因子可得

$$
F_D(-A^3,A+A^{-1})=(-A^3)^{-w(D)}\langle D\rangle(A).
$$

因此本项目的 Jones 约定为

$$
V_D(t)=F_D\left(-t^{-3/4},\ t^{-1/4}+t^{1/4}\right).
$$

以上适用于非空有向链环，使用相同的单圈值和 writhe，无额外分支数系数。多分支链环可出现半整数 $t$ 幂。可引入形式变量 $q$，令 $t=q^4,A=q^{-1}$，避免把四次根误读为数值分支选择。[1990 Proposition 3.2](https://homepages.math.uic.edu/~kauffman/IRH.pdf)；[1987 Theorem 2.8](https://webhomes.maths.ed.ac.uk/~v1ranick/papers/kauffmanjones.pdf)

**环的范围必须写清楚。** 原始 Laurent 环中 $z$ 是单位，而 $A+A^{-1}$ 不是 $\mathbb Z[A^{\pm1}]$ 的单位。严格代换首先落在 $\mathbb Q(A)$ 或 $\mathbb Z[A^{\pm1},(A+A^{-1})^{-1}]$ 中，之后由特化识别化简回 Laurent 多项式。本轮 Lean 未将 $z=A+A^{-1}$ 声称为整数 Laurent 环的单位实例。

双圆给一个直接检查：

$$
\frac{-A^3-A^{-3}}{A+A^{-1}}-1=-A^2-A^{-2},
\qquad V_{U_2}=-t^{1/2}-t^{-1/2}.
$$

可以交叉相乘核对，不需要在错误的目标环中求逆。取 $t=1$ 为 $-2$，与 [Jones 1985 Theorem 15，p.107](https://metaphor.ethz.ch/x/2019/fs/401-3574-61L/files/Jones_original_1985.pdf) 的分支数检查相符。

### 固定正三叶的独立算术

原文 Figure 4(3) 和 pp.422–423 提供以下手性的固定三叶公式：

$$
F_T=(a^{-2}+a^{-4})z^2+(a^{-3}+a^{-5})z-2a^{-2}-a^{-4}.
$$

代入后逐组为

$$
(A^{-6}+A^{-12})(A^2+2+A^{-2})
-(A^{-9}+A^{-15})(A+A^{-1})-2A^{-6}-A^{-12}.
$$

合并得到 $A^{-4}+A^{-12}-A^{-16}$，即 $t+t^3-t^4$。对 $w=3$ 的图，原始值是 $a^3F_T$，其特化为 $-A^5-A^{-3}+A^{-7}$。原文符号与程序这一手性匹配；镜像则对应变量反演。[原文 Figure 4](https://homepages.math.uic.edu/~kauffman/IRH.pdf)

这一公式是**原文固定三叶参考值**，不是从任意当前 Diagram 计算出的通用二元结果。独立 Python 使用整数 Laurent 字典重算特化；还取 $A=2,a=-8,z=5/2$ 做有理数检查，得到 $4111/65536$。数值检查仅作为符号计算之外的额外有限核对。

## 5. 原始和式、Dubrovnik、Alexander 不混写

1990 年 §VII p.466 / PDF 第 51 页的 Dubrovnik 使用有固定平滑顺序的差式。该页约定仍为正卷曲 $a$、负卷曲 $a^{-1}$、单圈 1；不能把两个版本的区别简化为卷曲因子不同。

原文给出的转换为

$$
D_K(a,z)=-i^{-w(K)}(-1)^{c(K)}\Lambda_K(ia,-iz),\qquad i^2=-1.
$$

于是其环境同痕归一化满足

$$
a^{-w(K)}D_K(a,z)=(-1)^{c(K)+1}F_K(ia,-iz).
$$

这里 $c(K)$ 是分支数，$w$ 使用同一任取定向；交叉和两种平滑须按 §VII 的相应图及旋转约定对应。原文明确省略一般转换证明。本轮只独立核对双圆公式 $1+(a-a^{-1})/z$ 与卷曲因子的相容性，没有把这几例升级成一般转换证明或 Lean 结论。[原文 §VII](https://homepages.math.uic.edu/~kauffman/IRH.pdf)

Alexander 在本项目通过同一 Diagram 的 Wirtinger–Fox 路径计算。本轮原文研究没有建立从这里的原始和式 $F$ 到 Alexander 的一般特化，因此关系数据明确标记 `not-asserted`。这是当前研究和实现范围，没有宣称数学上不存在任何其他联系。Monthly §V 将 HOMFLY 的 Conway/Alexander 关系与 Kauffman 的构造分别介绍；不能把一支的特化箭头无条件移到另一支。[Monthly §V](https://homepages.math.uic.edu/~kauffman/Bracket.pdf)

## 6. 同一十二点 Diagram 的真实两条路径

新入口以 `makeDrawingExample("trefoil")` 的 **12 点**正三叶为默认输入。一次 `analyzeDrawing` 得到唯一 Diagram，两条原有内核均使用它。旧空间课程的 36 点三叶模型保留；本报告没有将全部旧算例改称这个新采样。

真实账本为 [invariant-reference.json](../../evidence/iteration-08/invariant-reference.json)。独立核对不调用生产 TypeScript 模块，而以 Python 图遍历和整数 Laurent 运算检查它的中间数据：

- 三个实际有向交叉均为正，$w=3$，完整闭合只有一个分支。
- 依次为 AAA、AAB、ABA、ABB、BAA、BAB、BBA、BBB 的圈数是 $2,1,1,2,1,2,2,3$；全部八态的贡献、部分和都逐项一致。
- bracket 为 $A^{-7}-A^{-3}-A^5$，校正因子为 $-A^{-9}$，Jones 的 $A$ 表达式为 $-A^{-16}+A^{-12}+A^{-4}$。
- 实际首关系为 $r_1=x_3x_2x_3^{-1}x_1^{-1}$；前缀高度 $0,1,2,1,0$ 给贡献 $1,t,-t,-1$，汇总首行为 $(-1,t,1-t)$。

完整矩阵为

$$
J=\begin{pmatrix}-1&t&1-t\\1-t&-1&t\\t&1-t&-1\end{pmatrix}.
$$

默认删末行末列得到 $1-t+t^2$，中心化为 $t^{-1}-1+t$。这与 Jones 共享原始输入，不把平滑圈与群生成元混成同一对象。

程序生成元是 $x_i=\mu_i^{-1}$，其中 $\mu_i$ 为几何链接数 $+1$ 经线；固定 $x_i\mapsto t$ 时，$\mu_i\mapsto t^{-1}$。旧内核中“所有经线送到 $t$”的简短字符串未标正向；为保持旧核逐字节，本轮 UI、导出顶层澄清和新教材都显式限定其为选定程序生成元，不单独把那句字符串解释成正向几何经线。这是范围说明，未修改算法或旧输入。

独立核对通过 11 项分组断言，见[脚本](../../evidence/iteration-08/research/independent-reference.py)及[真实结果](../../evidence/iteration-08/research/independent-reference.json)。它未重新证明图形交点算法的全部数值几何条件，也不声称当前输入已经有 Lean 接受回执。

### 与 Alexander 原始区域矩阵分别对照

1928 年原文 p.281 的三叶矩阵是

$$
M=\begin{pmatrix}-t&0&t&1&-1\\-t&1&0&t&-1\\-t&t&1&0&-1\end{pmatrix}.
$$

前三列的行列式为 $-t(1-t+t^2)$，后三列为 $-(1-t+t^2)$；它们相差单位 $t$。这与当前 Fox 矩阵的大小和基不同：原始构造使用区域并删两列，当前构造使用弧关系并删一行一列。两者给相同单位类不能当作矩阵逐项相等。[Alexander §3–4，pp.278–281](https://homepages.math.uic.edu/~kauffman/Alex.pdf)

## 7. 教材落地与实际验证

四门现有课得到 12 个增量小节和 8 道有提示、解答的题：

| 课程 ID | 新小节 | 新题 | 主要用途 |
|---|---:|---:|---|
| `invariant-test` | 3 | 2 | 历史问题、同图比较、换元与平行构造的不同关系 |
| `regular-isotopy` | 4 | 2 | 原始和式四图、一般存在性范围、正负 RI 条件证明、额外圈 |
| `jones-variable` | 3 | 2 | 精确特化、目标环、固定三叶展开、双圆与版本区分 |
| `fox-alexander-matrix` | 2 | 2 | 1928 区域矩阵与当前 12 点 Fox 账本分别手算 |

8 章、38 课、7 单元/问题路线、85 知识节点及既有关系保留。课程共 **398 小节、183 道附加题、38 个结构化手算例**。相对 Iteration07，386 个旧小节 ID 及顺序、175 道旧附加题的完整题干/提示/解答及顺序、全部 38 个旧结构化手算例和旧证明状态通过逐对象比较保留。旧小节中仅修正了遗留的来源编号称谓：1987 原文 2.4 是 Lemma，原来少数定位写成 Proposition。不能因此宣称全部旧小节 JSON 字节未变。

四课 `course-study.json` 的小节计数和正文字符数按实际内容重算；先修、目标、下一课与旧 ID 不变，新实验入口为 `#invariants`。`kauffman-two` 沿用既有知识 ID，补充了原始规则、证明边界和确切来源；其知识导航 `uses.entry` 仍指向有效既有节点 `jones`。没有新建不存在的 `invariant-relations` 知识节点。

已实际执行的本专题验证：

1. [原文有限代数脚本](../../evidence/iteration-08/research/independent-algebra.py)的 **12 项**断言通过；含圈因子、四图闭合数、三叶特化、镜像、Alexander 两个原始余子式及 Dubrovnik 双圆。
2. [同图账本独立脚本](../../evidence/iteration-08/research/independent-reference.py)的 **11 项**分组断言通过；范围见上节。
3. `textbook.test.ts`、`textbook-iteration07.test.ts`、新增 `textbook-iteration08.test.ts` 和 `reading-math.test.ts` 四个专题文件实际 **27/27** 通过；其中包含全部作者数学片段的严格 KaTeX 解析。旧版本测试按捕获的历史 ID/问题集合检查当前内容，未把新增内容误算成旧版分母。[实际执行记录](../../evidence/iteration-08/research/textbook-test-result.json)
4. 教材保留与来源 ID 的逐项检查记录在 [curriculum-audit.json](../../evidence/iteration-08/research/curriculum-audit.json)。当前 curriculum、sources 和 `kauffman-two` 教学对象的三项严格 schema 检查也已通过，见 [owned-schema-check.json](../../evidence/iteration-08/research/owned-schema-check.json)。这些专题结果没有替代完整集成构建、全浏览器与 Lean 门禁；后者由本轮总验证报告统一记录。

机器可读研究内容见 [history-research.json](../../data/knowledge/iteration-08/history-research.json)。作者脚本 [update-teaching.py](../../evidence/iteration-08/research/update-teaching.py)只记录本轮有限增量，不作为生产构建步骤，也不覆写其他代理的定理注册表。
