# Iteration 06 · 七单元教材与问题路线

## 交付边界与实际统计

本轮保留原有八章、全部38节课程ID、85个知识节点ID及既有概念关系。首页的教学顺序改为七单元；传统目录与历史深链接继续可用。没有为达到标题数量而拆分或新建课程。

- 连续讲义正文：351个小节，基线289个，新增62个实质段落。
- 深写核心课程：12节，均有连贯动机、定义、图、推导、手算、真实实验、误解、四类详解习题和后续连接。
- 结构化完整手算例：38个，全部保留；正文中额外的坐标与代数推导未另充作38例统计。
- 习题：143题＝原94题＋1题空间编辑综合题＋12节各4类详解题48题。
- 原创数学插图：35幅，12幅由真实数学对象或精确构造生成，23幅构造示意。三叶八态作为一幅复合图计数。
- 六个连续空间研究案例，8个实际空间预设摘要，2份完整空间计算账本，同一固定三叶的10个真实投影。
- 52个相关知识节点获得独立实验导航；保留旧 experiment 字段及全部原图边。

精确统计来自 `data/knowledge/iteration-06/textbook-audit.json`、`textbook-figures.json` 与 `spatial-learning-cases.json`。正文字符数按每个 section.body 的实际字符串长度统计，含TeX，不代表字数、学时或教学效果。没有真人教师或学生试用：教师0人、学生0人、真人场次0。

## 路线 A：系统学习

| 单元 | 主题 | 驱动问题 | 课数 | 可观察的学习结果 |
| --- | --- | --- | ---: | --- |
| 1 | 从空间曲线到纽结 | 为什么闭合不等于无结？ | 2 | 能从空白空间画布画出不同深度的闭曲线，解释每项嵌入检查的含义。 |
| 2 | 将空间几何写成组合数据 | 连续的绳子怎样变成有限输入？ | 7 | 能读出有向交叉、端口、弧和PD，区分普通编辑与具有见证的局部变换。 |
| 3 | 组合不变量与 Jones 多项式 | 为什么有限状态可以测量结型？ | 9 | 能完整手算三叶八态，解释RI校正，区分图的bracket与结的Jones。 |
| 4 | 为什么纽结与基本群有关 | 固定绳子后，周围哪些路径无法缩掉？ | 7 | 能画基点经线、解释共轭、写三叶群并双向消元，证明单结经线交换化为整数群。 |
| 5 | 从覆盖空间到 Alexander 多项式 | 变量t为什么代表向下一层移动？ | 8 | 能逐字计算Fox行，解释绝对与相对模，求真实余子式并完成单结规范化。 |
| 6 | Seifert 曲面与进一步几何结构 | 纽结能围住怎样的定向曲面？ | 1 | 能从圈、带、边界求构造亏格，并解释为什么图循环基尚不足以给出Seifert矩阵。 |
| 7 | 从纽结构造三维与四维流形 | 沿哪个边界斜率粘回实心环面？ | 4 | 能检查本原斜率、写填充正规商、计算Smith余核，并明确这些不变量的分类限制。 |

### 1 · 从空间曲线到纽结

先把数学对象说清，区分闭路、嵌入、空间碰撞与投影交叉；暂不要求群论或同调。

课程顺序：`read-diagram` → `follow-components`。

综合任务：保存一个自己画的空间单圆和两个观察角度，指出曲线未变而影子已变。

真实实验：`#spatial?example=unknot`。

### 2 · 将空间几何写成组合数据

固定投影定向和深度约定，再按对径端口追踪原分支；合法局部圆盘解释允许的图变换。

课程顺序：`crossing-arrows` → `oriented-sign` → `writhe-sum` → `braid-ports` → `four-ports` → `local-moves` → `invariant-test`。

综合任务：从同一空间三叶生成正则投影，选一交叉核对深度、符号和四端口，再读出PD。

真实实验：`#spatial?example=trefoil`。

### 3 · 组合不变量与 Jones 多项式

先亲手数平滑圈，再由递推得到态和；writhe校正把卷曲因子抵消，经典几何定理连接拓扑不变性。

课程顺序：`ab-smoothing` → `whole-state` → `loop-weight` → `state-sum` → `regular-isotopy` → `curl-correction` → `jones-normalize` → `jones-variable` → `mirror-jones`。

综合任务：独立算出$V=t+t^3-t^4$，比较同一空间结的两个投影与真正镜像。

真实实验：`#spatial?example=mirror-trefoil`。

### 4 · 为什么纽结与基本群有关

自由字保留路径次序，正规闭包处理关系，van Kampen把局部经线粘成全局群；明确经典证明与软件追踪的接口。

课程顺序：`free-groups` → `group-presentations` → `loops-and-gluing` → `abelianization-homology` → `exterior-peripheral` → `diagram-wirtinger` → `wirtinger-trefoil`。

综合任务：从实际三叶生成元图写三条关系，再把三元呈示化为二元辫关系，核对两个方向的映射。

真实实验：`#spatial?example=trefoil`。

### 5 · 从覆盖空间到 Alexander 多项式

先由经线指数构造循环覆盖，Fox前缀记录提升边界，差基解释删列，关系冗余解释删行；最后比较单位类。

课程顺序：`fox-calculus` → `alexander-module` → `fox-alexander-matrix` → `cut-braid` → `generator-block` → `row-column` → `burau-product` → `alex-minor`。

综合任务：在八字例上比较Fox与Burau，指出它们的矩阵来源、单位差及一般拓扑识别的依赖。

真实实验：`#spatial?example=figure-eight`。

### 6 · Seifert 曲面与进一步几何结构

这一单元是一节较长的连续讲义：由有向圈带构造曲面，继而讨论循环基、推离配对、固定矩阵与单位归一化。

课程顺序：`alex-unit`。

综合任务：比较三叶、Hopf与分裂双环的圈带，复算有来源的固定矩阵；不把构造亏格当成最小亏格。

真实实验：`#spatial?example=trefoil`。

### 7 · 从纽结构造三维与四维流形

保留经线与首选纬线，先从van Kampen推群关系，再用交换化和整数链接矩阵算第一同调，最后看二柄迹。

课程顺序：`primitive-slopes` → `dehn-filling-group` → `dehn-homology-examples` → `framed-link-homology`。

综合任务：比较平凡结零/经线填充与Hopf(2,2)整数手术，解释同调相同为何不能判同胚。

真实实验：`#spatial?example=hopf`。

第六单元复用原 `alex-unit`，扩写为一节较长的 Seifert 连续讲义，原有单位归一化内容、定理映射和链接均保留。它不是新增一个仅含标题的单元。

## 路线 B：从具体问题出发

问题路线不是手写一串看起来合理的名称。`packages/knowledge-engine/learning-routes.ts` 对 `lessonPrerequisites` 求真实传递闭包，再按课程拓扑顺序显示；未知目标和循环依赖直接拒绝。每一项都可跳进完整课程，目标课程有清楚标记。

| 学习问题 | 目标课程 | 实际依赖闭包课数 |
| --- | --- | ---: |
| 我想自己绘制三维纽结 | `read-diagram`, `crossing-arrows` | 2 |
| 我想手算 Jones 多项式 | `jones-variable` | 16 |
| 我想理解纽结基本群 | `wirtinger-trefoil` | 12 |
| 我想计算 Alexander 多项式 | `fox-alexander-matrix` | 14 |
| 我想理解 Seifert 曲面 | `alex-unit` | 20 |
| 我想学习 Dehn 手术 | `dehn-filling-group` | 8 |
| 我想阅读完整数学证明 | `invariant-test` | 3 |

例如 Alexander 路线包含基本群、外部、Wirtinger、群环/Fox、循环覆盖及矩阵，未混入 Jones 变量或整数手术。Seifert 路线较长，是因为历史 `alex-unit` 同时承担固定矩阵、Burau比较与单位归一化；页面明确说明其背景，不将数学依赖误写成用户必须线性完成的考试条件。

这里有三类不同关系：人工策划的学习先修、统一定理记录中的数学证明依赖、Lean实际类型/证明值依赖。实验导航只是第四种活动入口，不插入原概念图充作证明边。

## 十二节深写范围

| 稳定课程 ID | 当前标题 | 正文小节 | 正文字符 | 含原题的习题数 |
| --- | --- | ---: | ---: | ---: |
| `read-diagram` | 怎样读一张结图 | 13 | 2585 | 9 |
| `crossing-arrows` | 上穿、下穿与方向 | 11 | 2007 | 6 |
| `local-moves` | 同痕与三种局部变换 | 13 | 2722 | 8 |
| `state-sum` | 逐态相加与系数抵消 | 15 | 2932 | 6 |
| `jones-normalize` | 把 bracket 乘上归一化因子 | 14 | 3276 | 6 |
| `loops-and-gluing` | 闭路、同伦与粘合：环面从哪里来 | 11 | 2551 | 7 |
| `diagram-wirtinger` | 从任意有效单结图读 Wirtinger 表示 | 15 | 3394 | 7 |
| `fox-calculus` | Fox 微分：从自由字读出一整行多项式 | 21 | 5169 | 8 |
| `alexander-module` | 无限循环覆盖与 Alexander 模：为什么会出现 t | 17 | 4137 | 7 |
| `fox-alexander-matrix` | Fox–Alexander 矩阵：从每一行到精确余子式 | 19 | 4653 | 9 |
| `alex-unit` | Seifert 曲面：从有向平滑到 Alexander 规范代表 | 24 | 5215 | 9 |
| `dehn-filling-group` | Dehn 填充：粘进一个实心环面会杀死什么 | 11 | 2939 | 7 |

48道新增详解题由 `textbook_exercises.py` 明确编写，不是把相同答案换名。例题分别要求解空间线段投影参数、手合三叶八态、检查两次RI因子、比较自由群与环面、推导接柄共轭、核对Fox负字母层号、证明边界核差基、区分特化与取核、证明单位规范唯一、算圈带曲面与Smith余核。每题都有有用提示和展开答案。

## 每节十项结构如何落实

| 教材要求 | 实际位置与行为 |
| --- | --- |
| 问题与动机 | lesson.body 与新增开篇，解释前一个方法的困难 |
| 几何直觉 | 正文中的 TextbookFigure、当前实验与图注 |
| 前置知识 | 课程学习路径和可点击知识先修；问题路线按真实闭包展开 |
| 严格定义 | 保留旧定义段，补充定义域、方向、嵌入、单位类等前提 |
| 定理与证明 | 保留稳定 theoremId；完整小论证留在正文，大定理链接统一证明页 |
| 完整计算 | 38个结构化手算例及本轮新增坐标、矩阵与局部推导 |
| 数学实验 | 每课实践段；#spatial、#draw、#surgery 的真实输入 |
| 常见误解 | 原 pitfall、专门误解段与答案中的错误推理解释 |
| 练习及解答 | 12节各有四类新增详解题，原题原问题均保留 |
| 总结及下一节 | 新增结尾明确本结论怎样成为下一课的输入 |

十项结构齐备不等于所有经典定理已在项目中证明完毕。课堂引入大定理时明确指出调用范围，未用小型线性代数引理覆盖完整拓扑结论。

## 仍然诚实保留的证明缺口

统一定理页是状态来源。一般 Reidemeister 定理、Wirtinger 呈示的完整几何识别、Alexander 覆盖胞腔模型、一般单结余子式定理、Seifert 矩阵与Alexander的完整几何识别，仍各有明确缺口。课程不因手算完成而将它们标成完整自然证明或完整Lean证明。

van Kampen 的课堂短段仍是提纲，读者可跳入本轮补全的统一自然证明页；这不把旧提纲误计为完整证明。Jones 的自然论证明确调用 Reidemeister 定理，该依赖在项目内尚未闭合。通用空间同痕证书、一般Seifert空间推离矩阵和任意链环Alexander流程仍不支持。

## 复现与验证

```bash
python data/knowledge/iteration-06/author-textbook.py
node scripts/export-textbook-figures.mjs
node scripts/export-textbook-figures.mjs --check
node scripts/export-spatial-learning-cases.mjs --check
npx vitest run tests/unit/textbook.test.ts tests/unit/learning-paths.test.ts tests/unit/reading-math.test.ts
```

空间摘要必须在 `scripts/export-spatial-casebook.mjs` 的真实计算账本更新后再导出。教材生成器不写统一定理审查源，完整 `data:export` 和发布回归由全项目统一执行。

本轮教材专项：9项新单元测试通过；既有学习路径8项、数学阅读6项通过。4项真实浏览器测试通过，覆盖7个问题目标、两份完整状态/群/Fox账本、10投影、390px暗色图内放大、页面无横向溢出和知识节点进入真实3D。全量生产、静态子路径和独立解压结果以本目录 `VALIDATION.md` 为准。
