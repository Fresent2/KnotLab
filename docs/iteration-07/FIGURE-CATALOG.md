# Iteration 07 · 原创数学图录

## 数量与生成来源

本轮新增 **10幅**原创SVG：**8幅实际输入或精确参数图，2幅明确示意图**。全部以程序化精确几何、有限群字或真实计算对象绘制，没有用生成式图片猜交叉和方向。旧35幅保留，因此当前图录总数45，计算/参数20、示意25。

完整记录为[本轮图录JSON](../../data/knowledge/iteration-07/figure-catalogue.json)，输入和中间结果为[figure-fixtures.json](../../data/knowledge/iteration-07/figure-fixtures.json)。全局入口仍为[教材图录](../../data/knowledge/textbook-figures.json)及TextbookFigure组件。重复引用和同图的三个时间面板不另计幅数。

| 图号 | 稳定 ID / 原 SVG | 教学问题 | 类型 | 实际插图课程 |
|---:|---|---|---|---|
| 36 | [motion-swept-safe](../../apps/web/public/figures/iteration-07/motion-swept-safe.svg) | 实际五边形的两片扫掠三角；允许邻接端点与整路径 | 实际输入 / 精确参数 | `local-moves` |
| 37 | [motion-intermediate-collision](../../apps/web/public/figures/iteration-07/motion-intermediate-collision.svg) | 两个合法空间端点之间，精确半时刻碰撞 | 实际输入 / 精确参数 | `read-diagram` |
| 38 | [motion-boundary-uncertain](../../apps/web/public/figures/iteration-07/motion-boundary-uncertain.svg) | 近退化有理阈值；不确定不是已发现碰撞 | 实际输入 / 精确参数 | `local-moves` |
| 39 | [projection-evidence-ports](../../apps/web/public/figures/iteration-07/projection-evidence-ports.svg) | 同一局部有理输入的参数、深度、端口和正号 | 实际输入 / 精确参数 | `crossing-arrows` |
| 40 | [projection-pair-completeness](../../apps/web/public/figures/iteration-07/projection-pair-completeness.svg) | 两条记录中的一条可正确但清单仍遗漏交叉 | 实际输入 / 精确参数 | `crossing-arrows` |
| 41 | [meridian-handle-change](../../apps/web/public/figures/iteration-07/meridian-handle-change.svg) | 几何正经线、程序逆向生成元与接柄共轭 | 明确示意 | `diagram-wirtinger` |
| 42 | [lifted-cell-boundary](../../apps/web/public/figures/iteration-07/lifted-cell-boundary.svg) | 实际三叶关系提升及其整体deck平移 | 实际输入 / 精确参数 | `alexander-module` |
| 43 | [fox-prefix-lift](../../apps/web/public/figures/iteration-07/fox-prefix-lift.svg) | 真实镜像负关系的负层号与逐项贡献 | 实际输入 / 精确参数 | `fox-calculus` |
| 44 | [alexander-kernel-basis](../../apps/web/public/figures/iteration-07/alexander-kernel-basis.svg) | 核基与被删坐标的显式双向恢复 | 实际输入 / 精确参数 | `fox-alexander-matrix` |
| 45 | [seifert-normal-push-off](../../apps/web/public/figures/iteration-07/seifert-normal-push-off.svg) | 局部正法向和未构造的全局推离配对 | 明确示意 | `alex-unit` |

## 八幅计算/参数图的可核对对象

三幅运动图直接调用 `makeVertexMotionFixture` 和 `certifyVertexMotion`，保存完整原模型、目标、实际三角形、检查结果及终点；期望状态只用于检查生成失配，不能替代实际执行。阻挡例精确时间为 $1/2$，公共点为原点。临界例没有碰撞字段，正的三角面积极小，严格有理角度阈值未过。

两幅投影图使用单独保存的局部有理线段，不冒称整条三叶。第一图解得 $s=r=1/2$、深度差2、行列式16；第二图对三条边枚举三对，得到两交叉与一对平行不交。它们解释完整检查应保存什么，通用实际投影证据另由空间模块和对应文档提供。

提升胞腔图、负Fox前缀图和核基图分别从当前真实空间三叶、镜像三叶的同一关系/矩阵读取。图录保存源几何哈希和准确生成元顺序。镜像关系的高度是 $0,-1,0,1,0$，行是 $(-1,t^{-1},1-t^{-1})$；没有从期望最终多项式倒填中间贡献。

## 两幅示意图的边界

经线图展示共同基点与接柄、几何正经线逆时针及程序生成元反向；目标弧沿 $+z$ 穿出剖面。它解释路径变换的共轭，没有把二维剖面当作整个结外部。

Seifert图只画局部曲面片和开弧。正推离沿曲面法向；没有真正的全局闭环、法向场和链接账本，就不填写整数配对。本文第一指标推离与Collins第二指标推离的约定互为转置。该图不声明已完成任意空间输入的Seifert矩阵。

## 原创、许可与实际核读范围

图形与代码为项目原创，MIT许可；不包含第三方教材图、扫描页或复制的长段原文。

- [Roberts, Knotes](https://mathweb.ucsd.edu/~justin/Papers/knotes.pdf)：沿用已有嵌入、结图与Wirtinger章节记录；具体程序生成元方向以本项目本轮独立核对为准，不盲抄原图的镜像约定。
- [UZH Fox讲义](https://user.math.uzh.ch/vorlesungen/mat723/fs19/web/1.Lecture%20notes/9.Fox%20calculus.pdf)：本轮复核Definition4.4、Proposition4.6及Observation4.17，规则来自左导数，当前负关系逐字独立计算。
- [Grid Homology for Knots and Links](https://web.math.princeton.edu/~petero/GridHomologyBook.pdf)：本轮复核§11.5–11.5.1印刷pp.199–202，特别是绝对/相对模和Theorem11.5.5的陈述；原文此处引用而未给出的证明不冒称已在原文读完。
- [Collins, Seifert Matrix](https://webhomes.maths.ed.ac.uk/~v1ranick/julia/SeifertMatrix.pdf)：2013-07-30修订版§2.1，尤其PDF p.5的正推离定义。本轮明确发现并记录其推离第二指标的约定，未将原矩阵数字移植为新输入配对。
- Hatcher相关覆盖与基本群背景沿用统一来源记录；完整补读范围由证明审查记录维护。

## 已发现并修正的问题

1. 旧图20的“正经线”措辞与原程序共轭方向不符，改正其metadata约定为程序生成元是正经线的逆。
2. 旧圆周覆盖图23的caption及SVG可访问描述改为程序 $x$ 向前、几何 $\mu$ 向后。图形路径、箭头及所有其他绘图元素未改。
3. 其余34个旧SVG逐字节不变；全部35个旧SVG删除desc后仍与原包绘图哈希一致。测试锁定这项边界，没有把错误文字保留当作兼容性要求。
4. 新经线图补出目标弧的 $+z$ 方向，并真正绘制相反的两条圆周箭头，不只在文字里加“取逆”。
5. 线框碰撞图缩小显示比例，避免左侧闭合边越出画布。图明确是观察线框，不把显示遮挡当结图数据。
6. 经线标签移离圆周，Seifert推离线移离曲面边界，避免视觉重合造成错误理解；数值输入未改变。
7. 四个新图用途记录最初包含“相关但未实际插图”的课程，已改为真实section引用；专门测试验证每个lessonIds对应实际使用位置。
8. 独立复核建议将图39的“PD局部顺序”改为“PD读取端口顺序”；图和课程均已明确这些数字是局部端口号，不是全局PD弧号。

## 生成、独立算术与视觉证据

```sh
node scripts/export-textbook-figures-07.mjs
node scripts/export-textbook-figures-07.mjs --check
node scripts/export-textbook-figures.mjs --check
python3 scripts/check-textbook-math-07.py
```

旧生成器只更新/核对Iteration06分区，新生成器只更新/核对Iteration07分区；全局图号、旧ID和当前文件字节均可复现。检查模式不写文件。

独立Python使用整数与Fraction，不加载生产TypeScript，核对实际碰撞参数、近退化比例、重心坐标恢复时间、局部投影参数/完整枚举、两个真实关系的前缀、核坐标/余子式及已给矩阵的换基，九项通过。它验证这些有限例，不证明所有运动或一般拓扑识别。

实际Chromium159图录接触表在[图表一](../../evidence/iteration-07/curriculum/figures-1.png)、[图表二](../../evidence/iteration-07/curriculum/figures-2.png)、[图表三](../../evidence/iteration-07/curriculum/figures-3.png)。SVG文字边界检查均未越出viewBox；这些是开发阶段真实渲染，不冒充生产发布截图或真人专家审稿。详见[视觉记录](../../evidence/iteration-07/curriculum/visual-review.json)和[独立算术](../../evidence/iteration-07/curriculum/independent-arithmetic.json)。

空间内核代理另完成了[独立十图数学审查](../../evidence/iteration-07/independent-figure-review.md)，对照当前SVG、生成源、运动夹具与课程符号，实际重跑生成器及Python核算。其发现的PD端口号措辞已修正；报告没有将作者此前自行修过的布局问题登记为独立发现，也没有把代理审查称为真人专家评审。
