# 同图不变量路线

## 输入与计算身份

新入口 `#invariants` 的固定输入是 `makeDrawingExample('trefoil')`：同一份 12 点、有向、三个正交叉的绘图。`canonicalInvariantTrefoil()` 调用既有 `analyzeDrawing` 提取唯一的 `Projection` 和 `Diagram`，并以 `drawingInputKey` 绑定输入。页面通过既有 `useDrawingCalculation` 启动 Worker；`calculateDrawing` 在 Worker 内重新解析与提取，检查请求身份，然后把同一 `Diagram` 交给 `bracketAndJones` 与 `foxAlexanderOfDiagram`。界面未把已知答案反填进计算，也未用闭辫 Burau 结果替换同图 Fox 路线。

实际固定参考账本位于 `evidence/iteration-08/invariant-reference.json`。可运行 `node scripts/export-invariant-reference.mjs` 重导，再以 `--check` 比较。账本保存实际输入、Diagram、完整八态、累加和、所有关系字与前缀贡献、矩阵、余子式、行列式账本和规范单位。输出中没有可信的“Lean 已接受”标记。

当前实际结果为：writhe 3，bracket `A^-7−A^-3−A^5`，归一化 A 式 `−A^-16+A^-12+A^-4`，Jones `t+t^3−t^4`，规范 Alexander `t^-1−1+t`。这些是一次重新计算的结果；生产组件中没有硬编码这几项多项式。

## 联动与证明链接

Jones 路线的局部接法来自原图的四端口与上穿约定，八态闭圈视图调用既有 `SmoothingStateView`，沿实际 Diagram 弧追踪闭合圈。选一项 Jones 单项式可追溯到 bracket 原项及贡献该系数的各态。writhe 的每个符号定位原图对应交叉。

Alexander 的每个生成弧由真实 `presentation.generators[].arcIndices` 取得，不是另画的示意弧。选矩阵格同时定位关系交叉和生成弧；选前缀字母显示精确的正字母 `t^p` 或负字母 `−t^(p−1)` 贡献。所选余子式固定删最后关系行、最后生成元列，保留原行列标签；`originalMinorCell` 把每个余子式格映回完整矩阵。

组件复用 `DrawingFoxCertificate`，启用 `allowTamper` 以运行根代理实现的“接受后只改一系数”反例检查。普通 TypeScript 结果、静态证明审计、当前输入的 Lean 接受回执分别显示。当前 Fox 回执验证给定字列表的代数计算，不覆盖一般 Wirtinger 余子式拓扑定理，也不把数值绘图提取变成 Lean 几何证明。

步骤链接使用项目现有 `knowledgeHref`、`theoremHref`、`courseHref`。态和累加链接展开顺序定理；另列闭辫态和形式证明，明确本自由绘图与闭辫形式模型之间的逐端口接口未自动建立。课程/定义/定理跳转前的步骤与选中交叉、生成弧会保留；App 进一步保持组件挂载。

## 经线与变量勘误

页面和新下载账本明确采用既有 07 约定：程序生成元 `x_i=μ_i⁻¹`，其中 `μ_i` 是上方基点约定的几何正经线。程序令 `x_i→t`，因而 `μ_i→t⁻¹`。旧内核的 `presentation.convention` 泛称“经线”，没有限定正向；本轮不修改旧内核，实际结果字段原样保留。新账本顶层 `conventionClarification` 同时提供精确解释。

## 二元 Kauffman 展示范围

四图固定端口 0=NE、1=NW、2=SW、3=SE，共同盘外配对 `(0,3),(1,2)`。两交叉图的对径股相同，只互换上下穿；平滑分别是 `(0,1),(2,3)` 和 `(0,3),(1,2)`。闭合后的分支数由有限配对连通性重算，依次为 1、1、2。局部四图不画方向；在卷曲例子中统一使用内部 2→0、3→1 与外部 0→3、1→2，正负与行列式一致。

展示的原始和式为 `Λ_++Λ_-=z(Λ_0+Λ_∞)`，单圆为 1，卷曲因子为 `a` 与 `a^-1`，归一化为 `F=a^-wΛ`。小型二元整数环展示模块仅对已给单圆、卷曲规则做有限乘法，并由同一四图的圆方程得 `δ_F=(a+a^-1)/z−1`。它不是任意输入的二元 Kauffman 引擎。

Jones 特化使用 `a=−A³,z=A+A^-1`。先在有理函数域或相应局部化解释 z 的逆；所引经典定理保证结果落回 Laurent 环。页面不声称 Alexander 是此 F 的一般特化。原文依据为 Kauffman, *An Invariant of Regular Isotopy* (1990)，pp.421–423 的定义与卷曲归一化、p.432 Proposition 3.2 的特化；来源核读由教材代理独立记录。

新 Lean `KnotLab.Kauffman` 证明的是显式卷曲系数律前提下的归一化代数恒等式。不存在一般 Λ 的存在唯一性、几何卷曲识别或任意图 Kauffman 当前证书的隐藏主张。独立源码数学审阅见 `evidence/iteration-08/independent-kauffman-review.md`。

## 验证与接口

`tests/unit/invariant-routes.test.ts` 的 5 项专用检查已通过：同 Diagram 的两条真实计算、八态实际弧覆盖、Fox 生成弧及余子式映射、共同四图闭合、有限卷曲规则与正负实际 RI 图的 Jones 特化。Kauffman 页面服务器渲染中 KaTeX 错误数为 0；检测到并修复 SVG title 子节点的 React 警告。

`tests/e2e/invariant-routes.spec.ts` 的四项真实 Chromium 开发环境测试已全部通过（端口 4190，10.5 秒），包含八态点击与项来源、负 Fox 前缀与实际弧/交叉定位、四图盘外一致、390px 宽度及证明返回状态。截图复查发现生成弧按钮的颜色圆点 CSS 也压缩了数学标签，修正后仅重测相关 Fox 与手机两项，2/2 通过（5.1 秒）。第一轮失败日志保留，未掩盖。最终开发环境日志与截图在 `evidence/iteration-08/invariant-dev-browser/`；这不替代根代理随后进行的生产构建验收。

组件导出 `InvariantRoutes`；可选属性为 `history: ReactNode`、`initialRoute`、`onLearn`、`onLesson`、`onTheorem`。所有回调缺省时使用真实深链接。历史关系区由根代理提供。专用 CSS 使用已有主题变量，桌面双列与手机单列，表格和长公式在自身容器内滚动。真人教师、学生与参与者均为 **0**。
