# Iteration 06 · 原创数学图录

## 真实数量与来源

本轮35幅SVG：12幅实际数学对象或精确构造图，23幅数学构造示意。每幅900px宽，固定viewBox；移动端可在图内放大和水平查看。三叶八态作为一幅复合图，未按八幅充数。正文里的图引用可以重复出现，重复引用也不计新图。

所有图由项目原创程序构造，许可证MIT；数学背景引用继承已核读的作者原文记录。没有打包第三方原图、教材扫描图或生成式图像。完整caption、convention、referenceIds、lessonIds、theoremIds、SHA-256和尺寸见 `data/knowledge/textbook-figures.json`。12个实际对象的输入与中间结果见 `data/knowledge/iteration-06/figure-fixtures.json`。

| 图号 | 稳定 ID / 原始 SVG | 教学问题 | 类别 | 数学背景 |
| ---: | --- | --- | --- | --- |
| 1 | [`geometry-projection`](../../apps/web/public/figures/iteration-06/geometry-projection.svg) | 一条空间三叶结与它的正交投影 | 实际对象 / 精确构造 | Justin Roberts |
| 2 | [`crossing-versus-collision`](../../apps/web/public/figures/iteration-06/crossing-versus-collision.svg) | 影子交叉不等于空间碰撞 | 数学构造示意 | Justin Roberts |
| 3 | [`spatial-workplanes`](../../apps/web/public/figures/iteration-06/spatial-workplanes.svg) | 工作平面只决定新点的位置 | 数学构造示意 | 原创坐标/交互构造 |
| 4 | [`regular-projection-degeneracies`](../../apps/web/public/figures/iteration-06/regular-projection-degeneracies.svg) | 合法空间曲线也可能产生不可计算的投影 | 数学构造示意 | Justin Roberts |
| 5 | [`mirror-trefoil`](../../apps/web/public/figures/iteration-06/mirror-trefoil.svg) | 真正镜像与观察角度变化不同 | 实际对象 / 精确构造 | Justin Roberts |
| 6 | [`link-comparison`](../../apps/web/public/figures/iteration-06/link-comparison.svg) | 同样两个分支，空间套接不同 | 实际对象 / 精确构造 | Józef H. Przytycki |
| 7 | [`crossing-signs`](../../apps/web/public/figures/iteration-06/crossing-signs.svg) | 由有向切向量决定交叉符号 | 数学构造示意 | Olga Radko |
| 8 | [`oriented-ports`](../../apps/web/public/figures/iteration-06/oriented-ports.svg) | 逆时针端口与原绳、平滑的两种走法 | 数学构造示意 | Louis H. Kauffman |
| 9 | [`pd-encoding`](../../apps/web/public/figures/iteration-06/pd-encoding.svg) | PD来自当前Diagram的盘外弧 | 实际对象 / 精确构造 | Justin Roberts |
| 10 | [`reidemeister-moves`](../../apps/web/public/figures/iteration-06/reidemeister-moves.svg) | 三种局部变换：端点与盘外保持一致 | 数学构造示意 | Justin Roberts；Michael Polyak |
| 11 | [`empty-local-disk`](../../apps/web/public/figures/iteration-06/empty-local-disk.svg) | 局部变换需要真正空的操作圆盘 | 数学构造示意 | Louis H. Kauffman |
| 12 | [`smoothing-ab`](../../apps/web/public/figures/iteration-06/smoothing-ab.svg) | 同一交叉的A/B平滑 | 实际对象 / 精确构造 | Louis H. Kauffman |
| 13 | [`extra-loop-factor`](../../apps/web/public/figures/iteration-06/extra-loop-factor.svg) | 单圈归一化与额外圆环 | 数学构造示意 | Louis H. Kauffman |
| 14 | [`smoothing-states-trefoil`](../../apps/web/public/figures/iteration-06/smoothing-states-trefoil.svg) | 真实三叶Diagram的全部八个状态 | 实际对象 / 精确构造 | Louis H. Kauffman；Justin Roberts |
| 15 | [`writhe-compensation`](../../apps/web/public/figures/iteration-06/writhe-compensation.svg) | RI的两个因子精确抵消 | 数学构造示意 | Louis H. Kauffman |
| 16 | [`temperley-lieb-composition`](../../apps/web/public/figures/iteration-06/temperley-lieb-composition.svg) | 回接平方为何产生一个闭圈 | 数学构造示意 | Louis H. Kauffman |
| 17 | [`basepoint-loops`](../../apps/web/public/figures/iteration-06/basepoint-loops.svg) | 从同一个基点出发，闭路才能直接相乘 | 数学构造示意 | Allen Hatcher |
| 18 | [`path-homotopy`](../../apps/web/public/figures/iteration-06/path-homotopy.svg) | 端点固定的路径同伦 | 数学构造示意 | Allen Hatcher |
| 19 | [`meridian-loop`](../../apps/web/public/figures/iteration-06/meridian-loop.svg) | 经线和接柄共同构成群生成元 | 数学构造示意 | Justin Roberts |
| 20 | [`wirtinger-conjugation`](../../apps/web/public/figures/iteration-06/wirtinger-conjugation.svg) | 下穿经线的接柄绕过上股 | 数学构造示意 | Justin Roberts |
| 21 | [`van-kampen-cover`](../../apps/web/public/figures/iteration-06/van-kampen-cover.svg) | 用交集中的路径把局部闭路接回基点 | 数学构造示意 | Allen Hatcher |
| 22 | [`trefoil-generators`](../../apps/web/public/figures/iteration-06/trefoil-generators.svg) | 真实三叶图的三个最大Wirtinger弧 | 实际对象 / 精确构造 | Justin Roberts |
| 23 | [`cyclic-cover`](../../apps/web/public/figures/iteration-06/cyclic-cover.svg) | 圆周的无限循环覆盖是层平移的原型 | 数学构造示意 | Allen Hatcher |
| 24 | [`deck-action`](../../apps/web/public/figures/iteration-06/deck-action.svg) | t是整体平移一层，而不是一个待代入的实数 | 数学构造示意 | Peter S. Ozsváth |
| 25 | [`fox-prefix`](../../apps/web/public/figures/iteration-06/fox-prefix.svg) | 一个真实关系字的前缀层号 | 数学构造示意 | 苏黎世大学 MAT723 课程讲义 |
| 26 | [`alexander-boundary`](../../apps/web/public/figures/iteration-06/alexander-boundary.svg) | 关系行、链边界与差基的角色 | 数学构造示意 | Peter S. Ozsváth |
| 27 | [`seifert-smoothing`](../../apps/web/public/figures/iteration-06/seifert-smoothing.svg) | 当前三叶图的唯一有向平滑 | 实际对象 / 精确构造 | Julia Collins |
| 28 | [`seifert-bands`](../../apps/web/public/figures/iteration-06/seifert-bands.svg) | 把原交叉记回Seifert圈之间的半扭带 | 实际对象 / 精确构造 | Julia Collins |
| 29 | [`seifert-cycle-basis`](../../apps/web/public/figures/iteration-06/seifert-cycle-basis.svg) | 从真实圈带图选生成树与循环基 | 实际对象 / 精确构造 | Julia Collins |
| 30 | [`push-off-pairing`](../../apps/web/public/figures/iteration-06/push-off-pairing.svg) | 正推离需要曲面的法向和空间基环 | 数学构造示意 | Robert (Bob) Gardner |
| 31 | [`torus-cell`](../../apps/web/public/figures/iteration-06/torus-cell.svg) | 环面的二维胞腔加入一个交换子关系 | 数学构造示意 | Allen Hatcher |
| 32 | [`peripheral-torus`](../../apps/web/public/figures/iteration-06/peripheral-torus.svg) | 边界环面上的经线和首选纬线 | 数学构造示意 | Bruno Martelli |
| 33 | [`primitive-slope`](../../apps/web/public/figures/iteration-06/primitive-slope.svg) | 本原斜率在环面基本多边形中的轨迹 | 实际对象 / 精确构造 | Danny Calegari |
| 34 | [`dehn-filling`](../../apps/web/public/figures/iteration-06/dehn-filling.svg) | 把新实心环面的经线粘到选定斜率 | 数学构造示意 | Bruno Martelli |
| 35 | [`framed-link`](../../apps/web/public/figures/iteration-06/framed-link.svg) | 带标架Hopf链环和整数手术矩阵 | 实际对象 / 精确构造 | Bruno Martelli |

## 实际对象如何产生

- 空间投影图使用 `embedBraid` 的同一PL坐标，左侧斜视只帮助观察，右侧真实正交投影重新决定深度。它不是将空间建模预设冒名换成另一套坐标。
- 三叶、镜像、Hopf、分裂双环、PD与经线图通过真实 `makeDrawingExample → analyzeDrawing → Diagram` 生成。教材中独立六案例的空间坐标账本由新 `data/spatial` 流程生成，二者身份明确分别记录。
- 三叶八态调用真实平滑渲染；闭环追踪逐条访问实际盘外弧一次。圈数依次为2、1、1、2、1、2、2、3，展开贡献在单元测试中重算。
- Seifert三图共用实际有向平滑、圈带、生成森林和整数循环基；明确交叉符号与带的链方向不同。每个循环边界被独立累加核对为零。
- (3,2)斜率在所有整数格缝隙处精确切段再折回，边识别后是一条本原闭曲线；(6,4)是同像的重复参数化。
- 标架Hopf图采用实际Hopf Diagram及固定标架(2,2)；链接矩阵和Smith因子由已有精确手术例核对。矩阵不是一般流形分类器。

## 本轮数学与视觉审阅实际发现

1. 修复空辫片段的 g=0 分支，否则RII右图会误把第一股连到不存在的负列；现在是两条平行股。
2. RI改用明确的一交叉PL模板；RII同一条股两次在上；RIII用同一三股辫关系保持一致的高、中、低序。
3. 切触示意改为确实在共同中点相切的二次曲线，顶点退化的交叉落在真实折点。
4. 经线示意按后半圈→核心→前半圈分层，修正原先不一致的遮挡；基点接柄真实接到经线。
5. 无限循环覆盖从实际整数标记0、1发出两条箭头，汇到共同点1；圆周正向明确为逆时针。
6. Seifert循环图补上 b1,b2：圈2→圈1，b3：圈1→圈2，因此 z1=b2−b1、z2=b3+b1均闭合。三个C标签交错并加白底笔画，避免误读为加法式。
7. 正推离图下方基环由误标αj改为αi；图注明确还须与另一个αj配对，不伪造未计算的链接数。
8. 填充图原开放笔迹换为精确的(3,2)基本多边形轨迹；相对边配对解释它为何是闭曲线。
9. 当前三叶图、Wirtinger关系及Fox第一行统一为 x1=x3 x2 x3⁻¹ 与 (−1,t,1−t)。旧手算例的不一致标签已修正，不能靠最后多项式一致掩盖。
10. 图注和约定中的指数、下标改成显式KaTeX；SVG内部的视觉标号保留。手机增加按需放大，正文页面没有横向溢出。

上述为代理数学审阅与独立代理复核，不是未经进行的真人专家审稿。教师、学生试用均为0。独立复核记录和截图保存在 `evidence/iteration-06/curriculum/`。

## 复现与一致性检查

```bash
node scripts/export-textbook-figures.mjs
node scripts/export-textbook-figures.mjs --check
npx vitest run tests/unit/textbook.test.ts
```

`--check` 重新从程序与数学对象生成所有SVG、图录JSON与fixture，只比较内容，不写文件；任一字节不一致会失败。SVG中由React生成的标识符带稳定前缀，避免随机ID造成伪差异。单元测试进一步重算圈、状态、PD、群字、Fox行及Seifert链边界，并验证所有课程、定理、来源ID存在。哈希相等只能证明生成一致性，不能代替上面的数学审阅。

最终可视核对文件：`figure-review-1.png` 至 `figure-review-4.png`；它们来自真实Chromium开发页中的原始SVG。`independent-corrected-figures.png` 是第二代理单独渲染的覆盖/Seifert复核。生产静态页与独立解压验证由总体验收另记，不能把开发截图称为生产结果。
