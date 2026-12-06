# 第一、二章：本轮研究与内容验收

## 可合入的文件与实际增量

- `data/knowledge/iteration-01/chapters12.json`：保留原12个小节ID；更新12节正文、来源和证据范围；6个完整手算例；24道带提示与答案的新练习；每节一个易错边界；8个新知识节点，另补原RII局部定理的引用与范围。
- `data/knowledge/iteration-01/sources12.json`：16个互不重复作品，均核读了索引所列的实际段落或扫描页。这里的“核读”指所列部分，不声称逐页研读全部作品。
- `docs/iteration-01/verify-chapters12.py`：不依赖npm的独立图遍历与整数多项式复算器。
- `docs/iteration-01/chapters12-math-check.json`：本轮实际运行输出。

共享作品 `birman-brendle-braids-2005` 与 `spherogram-reference` 由第三、四章来源文件提供，前两章也可引用，但不在sources12中重复计数。两篇作者教学材料未给可确认年份，使用`year:null`明确显示“年份未标”，没有用抓取年份冒充出版年份。

## 读者多学会了什么

|章节|固定精讲例|可观察的学习结果|
|---|---|---|
|纽结基础|三叶闭辫→一条完整路线→标准PD三行→C₂的四个弧号|能区分原股追踪与平滑改接；能说明弧编号改变而连接不变|
|纽结基础|平凡结、三叶结、Hopf的置换循环|能解释股数与分支数不同，并记住无交叉独立圆|
|纽结基础|3→5→3的RII窗口|能核对短词、切口、逆对和完整窗外；不以多项式相等冒充操作合法|
|Bracket|AAA→ABA完整平滑与圈数|能得到两圈的−A⁵−A和一圈的A，并找回相关条目|
|Bracket|完整八态与同指数账本|能说明A¹为什么抵消以及A⁻³来自哪四个状态|
|Bracket|RII四态局部图|能指出BA=E·E形成额外圈，按δ消去三个回接项|

## 新增条目与证明范围

|ID|内容|范围|
|---|---|---|
|`knot-link-components`|纽结、链环与分支数|本条给出经典定义和分支数保持性的完整中文论证。未为此条新增Lean声明；它也没有分类所有相同分支数的链环。|
|`braid-permutation-count`|闭辫置换怎样数分支|本条完整证明闭包分支与端点置换循环的双射。它不声称置换能决定链环类型；正Hopf与两股空辫有同一置换但不是同一链环。本项目尚未形式化本条。|
|`pd-relabeling`|弧号重标不会改动结图|证明范围：本条给出上述有限定义域内的完整中文论证。本条证明的是保留全部结构的标签双射，不是任意排列四元组分量都合法。文献对PD的起始端和旋向可能另有约定，需显式转换。未新增Lean声明。|
|`projection-degeneracy`|退化投影为什么不能继续数交叉|证明范围：本条给出上述有限定义域内的完整中文论证。这是一个可直接算完的投影例。项目浮点阈值是保守的数值实现，不构成一般分段线性投影正确性的Lean证明。|
|`state-expansion-order`|态和为什么与展开顺序无关|本条在非空经典平面图范围给出完整中文证明。已有Lean环带态和定理使用自己的接线模型；浏览器枚举覆盖的普遍证明及总和实时回执仍另列待办。|
|`extra-loop-normalization`|额外圆环与非空归一化|证明范围：本条给出上述有限定义域内的完整中文论证。证明仅使用本项目明确采用的非空链环规则。它不为δ添加逆元，也不把空图并入当前输入域；本条未新增Lean声明。|
|`trefoil-eight-states`|正三叶结的八态账本|证明范围：本条给出上述有限定义域内的完整中文论证。本条是固定输入的手算与程序复算例。既有groupedBracket只证明给定圈权下的代数合并；若要说当前某态已Lean核验，仍需它自己的真实接受回执。|
|`smoothing-circle-change`|切换一处平滑，圈数恰差一|本条完整论证使用经典平面性与固定外部；不直接声称适用于任意正亏格旋转系统或虚结。尚无新增Lean声明。|

所有新条目有原创图式（使用项目SVG组件）、假设/定义域、分步论证、可算完的用途例和定位引用。没有新增Lean源码或编造审计声明。`follow-components`与`crossing-arrows`改为纯文献依据，Lean列表为空；原来的`Braid.Diagram`及`layerPort_injective`仍完整保留在审计与知识索引中，只是不再被当成本课结论的证明。

## 来源—结论—页面清单

|稳定ID|作者与作品|实际核读定位|进入页面|
|---|---|---|
|`roberts-knotes-2015`|Justin Roberts，[Knots Knotes](https://mathweb.ucsd.edu/~justin/Papers/knotes.pdf)，2015|§2.1–2.3，印刷页14–21；§3.2，印刷页27–28；§4.1与§4.3，印刷页47–54；同行复查补§4.2 p.52、§4.4 pp.55–57|ab-smoothing、braid-ports、crossing-arrows、follow-components、invariant-test、local-moves、read-diagram、state-sum、whole-state；共享给第3章的writhe与归一化课程|
|`kauffman-state-models-1987`|Louis H. Kauffman，[State Models and the Jones Polynomial](https://webhomes.maths.ed.ac.uk/~v1ranick/papers/kauffmanjones.pdf)，1987|§2，Definition 2.1与Proposition 2.2，pp.396–397；§2，Lemma 2.3、Propositions 2.4–2.5，p.398|ab-smoothing、four-ports、loop-weight、regular-isotopy、state-sum|
|`calegari-knot-theory-2025`|Danny Calegari，[Introduction to Knot Theory](https://math.uchicago.edu/~dannyc/notes/knot_theory.pdf)，2025|§1.1–1.2，pp.1–8；§5，Exercise 5.1、Example 5.2、Exercise 5.4、Lemma 5.10，pp.39–42|four-ports、loop-weight、read-diagram、state-sum|
|`radko-knot-course-2005`|Olga Radko，[Math 191: Introduction to Knot Theory — Lecture Notes](https://www.math.ucla.edu/~radko/191.1.05w/index.html)，2005|Lecture 1，PDF pp.1、4：图式、上下穿、writhe；Lecture 5，PDF pp.1、4：bracket公理、卷曲归一化|crossing-arrows、read-diagram、regular-isotopy|
|`bar-natan-topics-2020`|Dror Bar-Natan，[MAT1350F: Topics in Knot Theory — Course Notes and Computations](https://www.math.utoronto.ca/~drorbn/classes/20-1350-KnotTheory/)，2020|Week 2 notes，2020-09-14，PDF pp.1–2：PD表示、bracket递归和计算|braid-ports、whole-state|
|`kauffman-knots-essay`|Louis H. Kauffman，[Knots](https://homepages.math.uic.edu/~kauffman/Tots/Knots.htm)，年份未标|§II：Knot Tying and the Reidemeister Moves；§V：The Bracket State Sum，Figure 28附近的四态引理|regular-isotopy|
|`kauffman-tl-notes`|Louis H. Kauffman，[Temperley–Lieb Algebra — Introductory Notes](https://homepages.math.uic.edu/~kauffman/TLCat.pdf)，年份未标|手写PDF pp.1–3：TL图式、圈因子、平方与相邻关系|four-ports、regular-isotopy|
|`kauffman-new-invariants-1988`|Louis H. Kauffman，[New Invariants in the Theory of Knots](https://webhomes.maths.ed.ac.uk/~v1ranick/papers/kauffmannew.pdf)，1988|§2，pp.203–205（扫描PDF pp.10–12），状态模型与Lemma 2.1|loop-weight|
|`kauffman-diagrammatics-2004`|Louis H. Kauffman，[Knot Diagrammatics](https://homepages.math.uic.edu/~kauffman/Diagram.pdf)，2004|§2，PDF pp.2–5：Reidemeister窗口及无额外弧要求|local-moves|
|`henrich-kauffman-unknotting-2014`|Allison Henrich, Louis H. Kauffman，[Unknotting Unknots](https://homepages.math.uic.edu/~kauffman/henrichkauffman.pdf)，2014|§1，pp.379–380：Culprit图与先增交叉再解结的说明|local-moves|
|`eliahou-kauffman-thistlethwaite-2003`|Shalom Eliahou, Louis H. Kauffman, Morwen B. Thistlethwaite，[Infinite Families of Links with Trivial Jones Polynomial](https://homepages.math.uic.edu/~kauffman/ekt.pdf)，2003|§1，pp.155–156：多分支反例范围与归一化约定|invariant-test|
|`polyak-reidemeister-2010`|Michael Polyak，[Minimal Generating Sets of Reidemeister Moves](https://polyak.net.technion.ac.il/files/2021/05/Minimal-generating-sets-of-Reidemeister-moves.pdf)，2010|§1，作者PDF pp.1–4：changing disk、定向版本、Theorem 1.1；§2，作者PDF pp.6–8：Lemma 2.1–2.6的局部合成思路|local-moves|
|`lackenby-elementary-2017`|Marc Lackenby，[Elementary Knot Theory](https://people.maths.ox.ac.uk/lackenby/ekt11214.pdf)，2017|§2.4，PDF pp.6–7：搜索变换与等价判定；§4.1，PDF p.16：交叉数差给出的步数下界|invariant-test、local-moves|
|`przytycki-elementary-1998`|Józef H. Przytycki，[3-Coloring and Other Elementary Invariants of Knots](https://matwbn.icm.edu.pl/ksiazki/bcp/bcp42/bcp42120.pdf)，1998|§0，pp.275–276：分支数、linking number和Reidemeister定理；§1，pp.277–278：三着色及三叶结例|crossing-arrows、follow-components、invariant-test|
|`kauffman-regular-isotopy-1990`|Louis H. Kauffman，[An Invariant of Regular Isotopy](https://homepages.math.uic.edu/~kauffman/IRH.pdf)，1990|Abstract与§I，印刷p.417（PDF p.2）：二元不变量的skein与卷曲约定|regular-isotopy|
|`bae-morton-extreme-2003`|Yongju Bae, Hugh R. Morton，[The Spread and Extreme Terms of Jones Polynomials](https://arxiv.org/pdf/math/0012089v2)，2003|§1，PDF pp.2–3：每态极端次数；§2，PDF pp.3–4：一次平滑改变圈数及极端系数|ab-smoothing、state-sum、whole-state|

同一作品的镜像已合并：Roberts只计2015年149页版；Kauffman `Bracket.pdf`和`kauffmannew.pdf`是同一1988 Monthly作品；Toronto和UCLA各自整套课程按一个作品计数。`Knot Diagrammatics`年份按arXiv v5记录为2004，并在readNote注明作者PDF另标2006排印日期；Bae–Morton采用2003期刊年而不误用镜像文件的2008排印日。

版权处理：本轮没有收录任何第三方全文或原图。中文正文、练习和图例组织均为原创；出处只保存书目信息、定位和原文链接。Przytycki出版社页面虽标CC-BY，本轮同样只链接和原创解释。

## 实际检查结果

1. 使用当前TypeScript `diagramFromBraid`、`pdCode`、`bracketAndJones`路径复算三叶、Hopf、一股空辫与三股[1]。三叶标准PD为`[[3,1,4,6],[1,5,2,4],[5,3,6,2]]`，八态圈数为`2,1,1,2,1,2,2,3`。
2. 独立Python实现以显式标准端口接线为输入，用深度优先遍历数连通分支、用整数指数字典乘法展开δ。实际确认原图一分支、八态全部贡献、24次单交叉切换的圈数差1、三叶总和和三圆δ²。它独立于TypeScript图遍历与Laurent代码，但不声称独立证明数值几何或全部输入域。
3. KaTeX以`throwOnError:true`实际解析本贡献的82个formula或数学面板，0个解析错误。
4. 在本轮新增Schema下，sources12、12个lesson和9个teaching共22条记录局部AJV校验通过。新节点的前置、关联与用途入口也检查无悬空ID；全量合并校验与浏览器视觉验收由主任务统一执行。

复现：

```sh
python docs/iteration-01/verify-chapters12.py
npm run data:export
npm run data:validate
```

## 仍需教师试用的任务

- 不看答案，在三叶C₂读出入射下穿与对侧端，并解释它与A/B平滑为什么不同。
- 先预测AAA→ABA的圈数，再用完整平滑图的圈号核对，最后手算贡献。
- 只给八态表，独立找出A⁻³的四个来源，说明A¹为何消失。
- 面对一对相反符号但窗外已改的“假RII”，指出哪一项证书前提失败。

本轮没有真人教学试用，人数为0；不声称已证明学习时间下降或教师课堂适用性。大型Reidemeister完备性只给范围与原文入口；这里完整证明的是所列有限图式命题和固定算例。

## 同行复查后的八节点完整性核对

第3–4章作者反向只读检查本稿，未发现上述固定PD、三叶八态、Hopf四态、RII四态与回接平方的算式错误；指出状态树图层数和分支图注两项教学呈现问题。已按反馈修正，原有24节ID不变。

| 新节点 | 明确的条件与结论 | 配套图与算完的用途 | 分步依据与范围 |
|---|---|---|---|
| `knot-link-components` | PL嵌入、m≥1，环境同痕保持分支数 | 单圈、双圈、三叶；三叶1与Hopf2的排除例 | 定义、沿股追踪、同胚给分支双射；不分类同分支数的结 |
| `braid-permutation-count` | n≥1合法辫、同列闭包；循环与分支双射 | (1 2)循环图；三叶1、Hopf2、三股空辫3 | 端点置换、逐周沿闭合边、一一对应；保留固定点 |
| `pd-relabeling` | 同一弧标签双射并保留全部端口结构 | C₂图与1↔6的完整三元组改名 | 图同构、逐态对应、writhe不变；不允许任意四元组重排 |
| `projection-degeneracy` | PL输入的一般位置与深度条件 | 深度/横截/退化图；平圆侧投影退化、XY下一圈 | 横截行列式、重叠反例、相机与数学投影区别；明确连续圆参数式只作示意，内核是PL采样 |
| `state-expansion-order` | 有限交叉、非空经典平面图、固定三条规则 | 新增真实三层八叶树；Hopf四态完整求和 | 有限终止、树叶双射、交换乘法、递归唯一性 |
| `extra-loop-normalization` | 非空图、k≥1、单圈1及额外圈乘δ | 单圈、双圈、三圈公式；三股空辫δ² | k归纳与状态权重；排除空图和δ任意求逆 |
| `trefoil-eight-states` | 固定两股正三叶、XY与项目A/B | AAA/ABA实图及真实八叶树；八态表和同次幂合并 | 给定输入、逐弧圈数、文献八态树、1/3/3/1重数；删除了步骤中无帮助的自指basis |
| `smoothing-circle-change` | 经典平面图、仅一处选择未定、盘外固定 | 同一C₂的AAA与ABA；2圈→1圈、−A⁵−A→A | 补圆盘上的非交错配对、m+2/m+1计数；不推广到任意亏格图 |

`state-expansion-order` 与 `trefoil-eight-states` 原先把两层四叶的 `state-tree` 图写成三层八叶；现均使用集成者新增的 `state-tree-three`，源码明确画14条边与8个叶标签AAA…BBB。纽结定义增加m≥1和空图边界，分支图注明确同为一分支不意味着同一种结。置换图题改为它实际显示的循环而非辫交叉。

两章新增节点的图、命题、步骤和用途现在互相配套。最终生产页面中的窄屏图例与教师是否能独立读出这些图，仍由集成验收及真人教研核查。
