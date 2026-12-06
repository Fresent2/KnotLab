# Iteration 07 · 最终教材交付只读复核

审阅时间：2026-12-05T05:00:33.682440+00:00。审阅对象为候选02冻结目录；[冻结清单](release-freeze.json)记录时间为 2026-12-05T04:55:15.027679+00:00。参与者为教材代理，真人参与数 **0**。本次仅读取源数据、生成器、图录、已有日志和截图，并新增本报告与[截图索引](SCREENSHOT-INDEX.md)；没有修改运行时、教材数据、SVG、文档或已有图片，没有运行服务器或新增浏览器回归。

## 结论

当前教材的指定数量、旧ID与旧题目保留要求、增量图录和实际SVG文件一致。核对的8份核心教材/图录/生成源文件SHA-256均与候选02冻结清单一致，因此本报告的静态数据结论属于当前候选02。候选02最终生产及独立浏览器结果由根代理另外汇总，本报告不将候选01或开发阶段通过的检查改称候选02通过。

## 数量与保留规则

| 核对项 | 当前实读结果 | 核对方法 / 准确范围 |
|---|---:|---|
| 传统章节 | 8 | 当前与Iteration06的章节ID和顺序逐项比较，相同。 |
| 课程 | 38 | 课程ID和顺序逐项比较，相同。 |
| 教学单元 / 问题路线 | 7 / 7 | `learning-paths.json`的stages与goals各7；文件与Iteration06逐字节相同。 |
| 旧课程小节ID | 351 | 对每课剔除`iteration07-`新增节后，旧ID及相对顺序与原06逐项相同。 |
| 当前课程小节 | 386 | 351旧ID加35新增节；ID保留不等于旧措辞绝不勘误。 |
| 习题 | 175 | 143旧题加32新题；按课程逐项比对旧题的question文本与顺序，均保留。 |
| 新习题类型 | 8课×4型 | 各课均依次包含概念、手算、证明、实验，并各有非空hint和answer。 |
| 结构化手算例 | 38 | 每课当前有一个结构化workedExample；这是当前总数，不宣称38份旧例文字完全未变。 |
| 知识图 | 85节点 / 229关系 | 节点ID与顺序、全部关系记录和Iteration06一致。 |
| 教材图 | 45 | 全局manifest共45个不同图；其中20计算/参数、25示意。 |
| 本轮新增图 | 10 | 图36—45；8实际输入/精确参数、2教学示意。 |

特别区分：**保留143道旧问题的文本与顺序，不等于143份旧解答逐字节不变**。方向勘误允许修正答案/正文中的程序生成元解释。旧Fox手算例已明确列顺序，故**38是当前结构化例的数量，不是38份旧文本逐字节保留的声明**。

数据来源：[课程数据](../../data/knowledge/curriculum.json)、[课程学习元数据](../../data/knowledge/course-study.json)、[学习路径](../../data/knowledge/learning-paths.json)、[增量教材审计](../../data/knowledge/iteration-07/textbook-audit.json)。原06实际文件作为比较基准；本报告没有仅信任增量审计自报计数。

## 八课增量

| 既有课程ID | 新小节 | 新习题 |
|---|---:|---|
| `read-diagram` | 4 | 4：概念、手算、证明、实验 |
| `local-moves` | 5 | 4：概念、手算、证明、实验 |
| `crossing-arrows` | 5 | 4：概念、手算、证明、实验 |
| `diagram-wirtinger` | 4 | 4：概念、手算、证明、实验 |
| `fox-calculus` | 4 | 4：概念、手算、证明、实验 |
| `alexander-module` | 5 | 4：概念、手算、证明、实验 |
| `fox-alexander-matrix` | 4 | 4：概念、手算、证明、实验 |
| `alex-unit` | 4 | 4：概念、手算、证明、实验 |

逐课新任务的对象不同：直线运动采样反例、扫掠重心坐标、投影完整枚举、接柄共轭、镜像负Fox前缀、提升胞腔与左右矩阵尺寸、核基/余子式反例、给定Seifert矩阵换基。提示和答案均有实际对应内容；类型标签本身不作为教学效果证明。课程中的短证明或概览仍须按其标注理解，完整定理和Lean范围应查统一定理页。

## 十幅新图与实际使用位置

| 图号 | ID | 图种 | 实际嵌入课程 |
|---:|---|---|---|
| 36 | `motion-swept-safe` | 实际输入 / 精确参数 | `local-moves` |
| 37 | `motion-intermediate-collision` | 实际输入 / 精确参数 | `read-diagram` |
| 38 | `motion-boundary-uncertain` | 实际输入 / 精确参数 | `local-moves` |
| 39 | `projection-evidence-ports` | 实际输入 / 精确参数 | `crossing-arrows` |
| 40 | `projection-pair-completeness` | 实际输入 / 精确参数 | `crossing-arrows` |
| 41 | `meridian-handle-change` | 教学示意 | `diagram-wirtinger` |
| 42 | `lifted-cell-boundary` | 实际输入 / 精确参数 | `alexander-module` |
| 43 | `fox-prefix-lift` | 实际输入 / 精确参数 | `fox-calculus` |
| 44 | `alexander-kernel-basis` | 实际输入 / 精确参数 | `fox-alexander-matrix` |
| 45 | `seifert-normal-push-off` | 教学示意 | `alex-unit` |

本轮图录与全局manifest对应记录逐项相同；45份SVG实文件SHA-256均匹配manifest。新图声明的lessonIds逐项具有实际课程section引用，8幅计算/参数图各有保存的输入夹具。生成器源包含相同10个增量ID，图录Markdown的编号、类别和课程位置相符。

旧35图均仍存在。当前与原06文件比较只有`cyclic-cover.svg`的可访问desc文字不同；去除desc元素后全部35份图形内容一致，其余34份SVG逐字节相同。两条旧manifest说明中的方向勘误已在图录中披露，不把已知错误文字当作兼容性要求。

来源：[全局图录](../../data/knowledge/textbook-figures.json)、[本轮图录](../../data/knowledge/iteration-07/figure-catalogue.json)、[实际输入夹具](../../data/knowledge/iteration-07/figure-fixtures.json)、[新图生成源](../../scripts/export-textbook-figures-07.mjs)、[旧分区生成源](../../scripts/export-textbook-figures.mjs)、[人读图录](../../docs/iteration-07/FIGURE-CATALOG.md)。本次没有重新生成图或执行生成器；既有实际生成器核对及独立Fraction算术见[独立图审查](independent-figure-review.md)、[生成器核对原始日志](independent-figure-generator-check.log)、[独立算术原始日志](independent-figure-arithmetic.log)。这些日志属于其实际执行时间，不能据本报告时间重命名为新一次执行。

## 数学与教学边界

程序的Diagram生成元按本轮约定为正几何经线的逆，程序x映到t，正几何经线映到t的逆；接柄改变同时共轭几何基点环与程序生成元。方向勘误作用于对应Diagram约定，没有将手术模块的独立外围约定全局反向。覆盖采用左Laurent模，关系作行的J给出边界矩阵J的转置；负字母贡献来自退一层后的正向边取负。相关方向在课程、图注与示意箭头中均有明确区分。

三幅运动图来自实际运动夹具；两幅局部投影图是独立有理线段教材例，未冒充整条三叶；提升/Fox/核基图使用实际三叶或镜像的关系。经线接柄与正推离两图明确为示意。正推离图没有编造一般空间曲线的全局闭环、法向场或整数Seifert配对。

本报告核对内容、可复现对象和交付边界，不把结构齐全、代理审查、数值例通过或截图当作真人教学有效性证明。课堂与正文引用的自然/Lean完成统计以最终统一注册表及发布报告为准。

## 界面截图交付

已逐张读取并选出6张真实截图，见[SCREENSHOT-INDEX.md](SCREENSHOT-INDEX.md)：安全认证确认前、中途精确碰撞、近退化未能认证、完整投影证据、390px深色有理数滚动、390px空间双边高亮。前4张采用候选01保全路径，后2张明确标为预冻结开发审查。所有图片的实际场景、输入区别、UTC时间、尺寸与SHA-256均已列出；没有用旧图冒充候选02新跑。

**本次只读交付审查未发现阻断教材交付的数量、旧ID、图录或截图来源错误。** 最终候选02浏览器与独立解包状态继续由根代理按真实结果填写，不能从本报告推定已完成。

## 候选02原目录截图与浏览器结果尾注

追加时间：2026-12-05T05:08:31.290736+00:00。已读取候选02原目录[执行记录](release-02/browser-gates.json)、[生产日志](release-02/production-e2e.log)、[静态日志](release-02/static.log)、[Firefox日志](release-02/firefox.log)及[冻结核对](release-02/freeze-after-browser.log)：本轮04:55:31.603135—05:06:27.037106 UTC实际完成，173项生产、24项静态、5项Firefox均通过；运行时464份和dist171份仍与冻结清单一致。此为对根代理实际运行证据的只读核验，不是本代理又运行了一轮测试。

[截图索引](SCREENSHOT-INDEX.md)已追加`release-02/screenshots`的6张候选02实际图片，并按[收集回执](release-02/artifact-collection.json)核对原mtime、尺寸与SHA-256。重新实看了安全认证、精确碰撞、近退化未能认证以及390px深色运动/投影页面5张；桌面投影图字节与前次已审读图相同。本轮安全确认与拒绝碰撞的区别、手机计数和端口显示可读，未见新增的截图内容或归属问题。原候选01/预冻结记录未改称候选02。

**截至本尾注记录时，独立解包候选02的完整浏览器回归仍运行中，不在本尾注中宣称通过。** 本次仅更新截图索引与此尾注，没有改运行时、数据、根文档或已有图片，也没有启动浏览器。

## 最终独立验收收尾（根代理追加）

本页作者此前记录的“独立02仍运行”是当时真实状态。独立目录最终于 2026-12-05T05:16:20.208043+00:00 完成173生产/24静态/5Firefox，全部通过，冻结635文件不变。完整结果见[独立回执](independent-browser-02/browser-gates.json)和[更新截图索引](SCREENSHOT-INDEX.md)；不将此次自动化计为真人教学试用。
