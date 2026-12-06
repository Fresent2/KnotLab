# KnotLab 系统架构

## Iteration05：可执行 Fox 证明、局部 RI 与 Seifert 圈带

`certificate-engine/fox.ts` 将当前 Worker 结果序列化为版本1主张，`use-drawing-fox-certificate.ts` 按完整键、请求序号和 AbortController 管理真实回执。`/api/verify-fox` 做有界格式与几何绑定检查，随后把代数主张交给本机 Lean；不会把 JavaScript 预检查结果当作 Lean 接受。`FoxAlgebra`、`FoxDiagram`、`FoxCoverage`、`FoxCheck`、`FoxJson` 分离精确运算语义、可执行有向追踪、有限覆盖可靠性、最终检查器与JSON适配。`TrefoilPresentation` 是实际 PresentedGroup 互逆同构，几何π₁识别仍另列缺口。

`drawing-ri.ts` 在真实空圆盘内构造四个新控制点，保存完整前后见证。`ri.worker.ts` 先重建几何见证再运行两侧原精确算法；普通拖点不获得同痕标签。历史帧保存RI见证，JSON只保存几何。`seifert.ts` 从同一个Diagram提取有向平滑、圈带关联、生成森林和整数循环基；`DrawingSeifertPanel` 与已有 `SmoothingStateView` 显示实际圈和局部半扭带示意，不伪造通用矩阵。

知识与证明正文通过明确的LaTeX分隔符渲染；正文作者数据已逐字段转换，运行时不猜测公式。原知识/课程ID与hash路由、连续滚动、工作台保活和普通静态子路径继续沿用。发布仍要求真实 formal:verify、公理审计与数据导出先行，数据验证会拒绝陈旧审计。完整细节见 [Fox证书](docs/iteration-05/FOX-CERTIFICATES.md)、[RI](docs/iteration-05/RI-GEOMETRY.md)、[Seifert](docs/iteration-05/SEIFERT-EXPERIMENT.md)和[LaTeX排版](docs/iteration-05/LATEX-REVIEW.md)。

## Iteration 04：自由绘图、两个精确算法与统一证明

保留原八章课程、闭辫输入、三维投影、精确 Worker、手术实验和旧证书。新功能以同一 `Diagram` 为计算交汇点，没有把自由绘图转成闭辫，也没有创建第二套互不相容的数学对象。

### 数据与执行链

1. `packages/geometry-engine/drawing.ts` 管理版本1几何文件，检测数值横截交点、明确上下穿、方向和交叉出现次序，输出经过平面性检查的 `Projection/Diagram`。
2. `apps/web/src/components/DrawingWorkbench.tsx` 管理逐点绘制、点编辑、撤销、方向、镜像、缩放平移、导入导出和本地保存。绘图组件在离开该工作区时保持挂载，课程和证明往返保留状态。
3. `use-drawing-calculation.ts` 把完整几何、方向、交叉与弧的规范输入键发送给 `drawing.worker.ts`；Worker 再次解析、提取、验证当前输入。编辑和取消会终止 Worker；回调同时核对输入键、请求序号和 Worker 身份，防止旧结果回写。
4. `packages/polynomial-engine/drawing-calculation.ts` 直接调用既有四端口态和 Jones，及新增 `diagram-wirtinger.ts` → `fox-alexander.ts`。只有完全未经编辑的固定案例可以标注它与已核对闭辫的匹配/Burau对照。
5. `DrawingLedgers.tsx` 展示真实平滑圈、逐态权重、writhe、换元、每项来源、生成弧、关系字、Fox贡献、矩阵、余子式和单位归一化。较大态表按32行分页，全部结果仍保存在内存中，没有截断数学求和。

详见 [绘图架构](docs/iteration-04/DRAWING-ARCHITECTURE.md)、[Fox–Alexander](docs/iteration-04/FOX-ALEXANDER.md)、[实际绘图案例](docs/iteration-04/CASEBOOK.md)。公开格式的结构约束在 `data/schemas/knot-drawing.schema.json`，拓扑/几何语义检查仍由解析器执行。导入的旧结果和证书不会成为当前证据。

### 课程和证明是两种不同的依赖

`data/knowledge/learning-paths.json` 提供六阶段路线，`course-study.json` 连接每课三种深度、先修课程、实验与下一课；原有 `curriculum.json` 的八章及历史ID继续有效。`LearningRoadmap.tsx` 的 `#academy` 与传统连续课程阅读共存。固定教材案例来自 `case-studies.json`；真实几何重提取账本独立保存在 `data/drawings/calculation-casebook.json`。

`data/knowledge/theorems.json` 是教学定理注册表，记录完整陈述、假设、自然证明、证明范围、文献、精确Lean声明、逐步映射与义务。`TheoremRegistryView.tsx` 提供 `#proofs` 和 `#theorem/<id>`。A/B/C/D/E各状态分别统计；技术声明、实例检查与教学定理不是同一分母。

人工课程先修、人工数学证明依赖、文献支持和从Lean elaborated proof term导出的常量依赖分别存储。`build-theorem-registry.mjs` 根据真实审计位置生成；`validate-theorems.mjs` 检查源指纹、输入指纹、唯一ID、无悬空依赖、状态一致性和课程引用。不会把人工边当作Lean推导的依赖。

### 发布与复现

`npm run data:export` 更新原图谱/代码索引并重建证明注册表；`npm run drawings:export` 从当前算法重建八份图及实际几何账本。`npm run data:validate` 同时检查原数据、证明注册表和绘图文件/计算账本。正式Lean由固定4.24.0工具链单独构建、公理审计和实际checker接受/拒绝测试。静态网页可以运行两个TypeScript精确算法并下载Lean源码，不能把读取审计解释成运行了实时Lean。

## Iteration 03：课程学院与手术实验（保留的架构记录）

四个顶层入口分别服务系统学习、几何计算、知识追踪与文献查证。`CourseLecture` 将学习目标、前置条目、定义、命题、证明和来源组织为连续正文；`CourseReading` 继续提供固定完整算例、提示、答案与边界。原 24 个课程 ID 保留，新增八节接入同一个 `KnowledgeReader`，没有第二套互不相通的站点。

`LessonRecord` 将明确点击的已读、收藏和最近课程写入带版本的 localStorage，解析时过滤未知 ID。记录只代表阅读选择；浏览器拒绝存储时提示当前会话范围。正文位置与实践书签仍由已有会话状态保存，不把位置百分比解释为学习完成率。

`packages/surgery-engine` 提供精确整数斜率、1–4 阶方阵 Smith 分解和已核对预设的 Wirtinger 数据。新 `surgery.worker.ts` 接收 BigInt 结构化克隆请求，重复检查输入边界并运行斜率/Smith 算法；`use-surgery-calculation` 复用空闲线程，终止过期忙碌线程，按完整值键、请求号和线程身份隔离旧结果。输入草稿非法时不发送运算，立即撤下旧结果；等待和错误有独立状态。界面只开放一或两分支矩阵，系数限 ±1,000,000，图形绘制另有较小上限。

`SurgeryLab` 把外围结构示意、Wirtinger 实图、环面基本多边形和带标架预设同时接入课程与独立实验室。`#surgery/<kind>?p=...&q=...&preset=...&f=...` 保存合法范围内的输入；每次编辑使用 replaceState，避免把逐字输入堆成历史。课程自身按小节记住参数，实验室回程恢复来源小节与正文位置。无效草稿不覆盖最后有效深链接。图形进度、Smith 步骤和展开状态属于当前组件会话，不在 URL 中序列化。

`LocalKnowledgeGraph` 将当前条目的局部关系按前置、证明和应用呈现，支持章节筛选、少量邻居预览与键盘可操作的 SVG。新增类型的边按主语→宾语解释，例如“结果 computed-by 方法”“特例 example-of 一般对象”。教学关系保持人工来源，真正的 Lean 直接依赖来自审计结果；两类依据不能互换。

`source-map.json` 记录文献→课程→定义/命题/证明→实验→习题→Lean 声明的结构化映射，并显示在文献图书馆。合并脚本从实际渲染的逐段引用重建作品回链，移除已修正方向的旧边；数据验证拒绝未知课程、段落、实验、习题或未审计声明。`LeanSource` 使用审计源码区间，并可下载含 imports 的完整模块。

新增形式模块是 `Surgery.lean`、`PeripheralAlgebra.lean` 和 `ClassicalCourse.lean`。它们证明明确的群、整数商与矩阵代数；原有 `Main.lean` 和实时证书类型未修改。一般拓扑定理、图形真实性与当前浏览器计算不因相邻代码已审计而自动获得 Lean 证明。[数学范围](docs/iteration-03/mathematical-review.md) · [计算范围](docs/iteration-03/math-kernel.md)

## 共同对象与映射

```mermaid
flowchart TD
  B[有向闭辫] --> G[三维分段线性嵌入]
  B --> D[严格闭辫组合图]
  G --> P[数值一般位置投影]
  P --> M{XY 端口一致性检查}
  D --> M
  M --> Q[平面图与 PD code]
  P -->|其他有效投影| Q
  Q --> J[Worker 内 bracket 与 Jones]
  B --> A[Worker 内 Alexander 余子式]
  B --> C[RII 组合重写和证书]
  C --> L[本机编译的 Lean 检查器]
  J --> S[当前平滑态与端口图]
  S --> L
  L --> K[知识条目中的回执与声明依赖]
  J --> K
```

闭辫足以提供可验证的经典平面图子类。绕环带排序的扇区支持有向相邻交叉、闭包与独立圆环。相机操作仅改变观察矩阵。数学投影重新查找投影线段交点，计算深度和循环端口，再建立弧。XY 模式还按交叉位置核对精确闭辫旋转系统。三维高亮来自扫描记录中的两个空间线段及插值参数。

逐步推导复用同一份投影与 Worker 的状态列表。Worker 一次求出每态贡献与其前缀和。画布仅追踪当前状态的端口环，用投影线段和局部平滑弧画成闭环，并检查闭环条数是否与 Worker 的计数相等。界面根据两幅图的共同选区显示平滑步骤和交叉符号。切换投影后，步骤索引按新投影重置。[端口环追踪](packages/diagram-engine/diagram.ts) · [态求和](packages/polynomial-engine/bracket.ts)

单态核验提交当前图的循环端口、定向弧、独立圈、闭辫和完整 A/B 选择。Lean 对每层按上穿和入射标记还原标准端口，用完整骨架重算端口连通与独立分支，再接上平滑配对并展开这一项的 Laurent 系数。实际图通过 XY 逐端口核对时，演算步骤可以向本机桥接提交版本 1 的单态证书。回执随该态的图、辫词与系数绑定。[单态输入 Schema](data/schemas/smoothing-state.schema.json) · [Lean 检查器](formalization/KnotLab/SmoothingCheck.lean)

RII 预览以有序的环带分段轨迹为输入，对同一窗口保持端点、旁路和窗外采样坐标。前后端口图分别核对证书，只有完成的变换写入历史。历史保留两端布局和局部轨迹，播放和拖动使用同一个进度值。中间投影允许相切或数值退化，重绘使用中心线，本机 Lean 核验仍接收独立的组合证书。[RII 分段形变](packages/geometry-engine/rii.ts)

Alexander 的 Worker 结果按辫词保存单位矩阵、相邻生成元块、逐层乘积和更新列的精确乘加记录。余子式同时保存删行列前后的矩阵、第一行的带符号贡献，以及最后的单位归一化。[Burau 实现](packages/polynomial-engine/alexander.ts)

## 精确计算与 Worker 生命周期

bracket 在枚举前检查端口图的合法性、平面性、交叉上限和非空归一化条件，再把每条固定盘外弧压缩为一个计数顶点。所有状态共用这份端口到弧的映射和预先算好的两种局部配对；每态只合并它所选的平滑边，并计入独立无端口圆。相同圈数的 `δ^(k−1)` 在本次计算中复用。枚举仍覆盖全部 `2^c` 个状态，保留每态贡献和前缀和，输入上限仍为十二个交叉。原来的端口图圈数算法和逐圈追踪继续用于独立核对及绘图。[固定弧预压缩](packages/polynomial-engine/bracket.ts) · [端口图参考算法](packages/diagram-engine/diagram.ts)

`createCalculationEngine` 只保留最近一条完整闭辫的精确结果，键包含股数及整个有符号辫词。相同闭辫切换投影时可复用 Alexander 的 Burau 路径；按需计算的配对 bracket 也使用同一闭辫键。当前端口图的 bracket/Jones 每次从当前请求重算，RII 窗外闭包也按当前证书求值。若投影不可用或图计算失败，独立有效的闭辫 Alexander 仍可返回。[计算引擎](packages/polynomial-engine/calculation.ts)

前端复用空闲 Worker，使上述单项缓存能够保留；新输入到来时若旧请求仍在运行，则终止旧 Worker，避免排队计算过期状态。回复同时核对请求序号和当前 Worker，显示层还核对当前辫、图、比较开关及证书对象。取消、换图和切换输入后，旧计算不能冒充新结果。缓存随 Worker 生命周期结束，不跨刷新持久化；这些执行优化没有扩大 Lean 已证明的范围。[Worker](apps/web/src/math.worker.ts) · [请求与取消](apps/web/src/use-calculation.ts)

## 工作区边界

| 路径 | 职责 |
| --- | --- |
| `packages/knot-model` | 序列化输入、端口、方向、辫置换循环及定向弧 |
| `packages/geometry-engine` | 环带曲线采样、投影退化判定、线段与交叉映射 |
| `packages/diagram-engine` | 拓扑闭包、平面旋转系统、简化的 PD 表达、平滑与圆环计数 |
| `packages/math-core`、`packages/polynomial-engine` | 精确 Laurent 环、状态贡献、writhe 归一化、Burau 余子式 |
| `packages/certificate-engine` | 组合 RII 窗口检查及证书构造 |
| `formalization/KnotLab` | Lean 的闭辫关系、平面配对代数、环带求值与证书可靠性 |
| `formalization/Main.lean`、`apps/web/server` | 从有限 JSON 运行本机 `knotcheck` |
| `data`、`packages/knowledge-engine` | 小型纽结库、课程与固定例题、作品索引、逐步引用、Schema、形式化证据与导航关系 |
| `apps/web` | React 工作台、Three.js 与 SVG、KaTeX、历史记录、浏览器 Worker |
| `scripts` | 数据校验与导出、Lean 工具链和审计流程、生产静态服务与证据采集 |

## 课程与计算的往返

`data/knowledge/curriculum.json` 保留四章二十四节的稳定 ID，并关联知识节点与具体计算目标。每节可以声明 `references`、`evidence`、`workedExample`、带提示和答案的 `exercises` 及 `pitfall`。`evidence.kind` 区分文献依据、文献与局部形式化、已审计声明依据，`scope` 说明适用范围。纯文献课允许 `lean: []`；混合或形式化依据必须指向真实的已审计声明。导出脚本检查目标、节点、源码和审计哈希，课程随 `graph.json` 一起导出。查定理页按同一节点 ID 反查小节；严格的定理依赖仍从 Lean 的 elaborated 声明生成。[课程类型](packages/knowledge-engine/curriculum.ts) · [课程 Schema](data/schemas/curriculum.schema.json)

固定手算例通过 `input` 描述输入，可用 `presetId` 关联真实预设；“在工作台载入本例”才会把该预设送入实时计算。每步分别保存文字、独立公式、知识/Lean 依据和文献定位。页面原结图与演算区继续跟随工作台当前对象，纸笔例的文字和固定图不会被假装改写成任意当前结的计算。Seifert 内容在本轮是给定曲面、基与正推离约定的三叶纸笔对照，实际 Alexander 内核仍为 Burau 余子式。[固定例题与练习](apps/web/src/components/CourseReading.tsx)

课程、几何推导和多项式页共用平滑图、态和与 Burau 矩阵组件。图或辫发生变化时，相应计算只读取新输入的 Worker 结果。XY 逐端口核对通过后，才按交叉序号双向联动辫层。退化投影仍允许 Worker 独立计算闭辫的 Alexander 矩阵。[课程视图](apps/web/src/components/CourseLab.tsx) · [多项式工作区](apps/web/src/components/AlgebraLab.tsx) · [Worker](apps/web/src/math.worker.ts)

知识条目的图、分步证明和用途由稳定节点 ID 关联。数据导出检查覆盖及引用，同时生成本地搜索所需的别名和应用索引，并为已审计声明生成准确的源码区间。源码按所选模块读取。浏览器用当前页的路径片段定位知识条目或 Lean 声明。[条目讲解数据](data/knowledge/teaching.json) · [定位索引](data/knowledge/declaration-index.json)

## 文献索引、逐步引用与导航历史

`data/knowledge/sources.json` 按作品保存稳定 ID、作者、标题、年份、URL/DOI、实际核读定位、支持结论、课程/节点关联、获取记录与许可说明。镜像和同一课程中的不同页不另算作品。`readStatus` 区分已核读指定段落与仅有题录；正文引用只接受已核读记录。`SourceReference` 以 `sourceId + locator + supports` 说明某份文献的哪一段支持哪一步，既可放在课文或条目，也可放在关键推导步骤中。来源组件展开这些信息并跳转原站，项目不随包保存第三方全文或原图。[作品索引](data/knowledge/sources.json) · [引用类型](packages/knowledge-engine/sources.ts) · [逐段来源](apps/web/src/components/SourceReferences.tsx)

构建前的校验检查作品 ID、规范化标题和 DOI 的重复，检查引用及课程/节点 ID 是否存在，并验证实际引用的阅读状态、例题预设和知识/Lean 步骤依据。条目的 `proofScope` 进一步区分本页完整论证、证明思路、固定算例和引用的一般定理。这些检查能阻止悬空引用和结构不一致，阅读范围与结论是否匹配仍需要原文核读和数学审阅。[数据校验](scripts/validate-data.mjs) · [来源 Schema](data/schemas/sources.schema.json)

`SourceCatalog` 的检索词和章节筛选由 `App` 受控保存，进入课程或条目再返回索引时保留同一会话的条件。正文位置统一由 `KnowledgeReader` 按文档键保存，目录位置按课程、条目、文献三个模式保存。来源组件不再监听或设置 `window.scrollY`。索引显示作者、定位、支持结论、采用页面与许可/核读记录，空结果可清除条件。筛选并未编码进 URL，也不跨页面刷新保存。[文献目录](apps/web/src/components/SourceCatalog.tsx)

应用用 `#sources`、`#course/<lessonID>`、`#knowledge/<nodeID>`、`#lean/<declaration>` 及几何/多项式入口表达导航位置；导航变化写入浏览器历史，`hashchange` 恢复对应视图。知识入口可附证明、用途、源码或证书小节。URL 表示阅读位置，不序列化任意当前闭辫、A/B 状态、运行中计算或 Lean 回执；数学对象需要通过文件导出交换。[导航状态](apps/web/src/App.tsx)

## 阅读布局与局部焦点

`KnowledgeReader` 让八章课程、知识条目和来源索引共享一个占满剩余视口的阅读布局：应用顶栏与阅读工具条保持可见，左侧目录可以独立收起，右侧 `[data-reader-scroll]` 负责全文的原生纵向滚动。正文宽度受控，长公式、矩阵和源码允许局部横向滚动；源码与依赖列表不再有竖向高度上限。手机的顶部标签使用明确行高，知识布局的网格列显式允许收缩，防止顶部遮挡和隐藏正文裁切。[阅读壳](apps/web/src/components/KnowledgeReader.tsx) · [样式](apps/web/src/components/knowledge-reader.css) · [组件衔接样式](apps/web/src/components/reader-integration.css)

`ReaderNavigation` 用 React Portal 将各模式已有的检索与目录放入同一侧栏，不复制数学数据或另建页面。Portal 事件沿 React 组件树传播，因此手机目录选择事件在共同阅读祖先捕获，并确认事件来自当前目录宿主。普通输入、筛选和输入法组合不会收起抽屉；真实条目/小节选择或有效知识检索 Enter 后收起，并把焦点交给正文。手动关闭或 Escape 回到目录开关。当前结通过阅读工具条的原生 dialog 选择，打开后焦点进入检索、选择后返回触发按钮。[当前结与入口状态](apps/web/src/App.tsx)

正文位置存在组件内的 Map，按稳定的课程/知识/来源文档键分开保存。显式选课、选条目、重复段落入口使用递增导航版本，每次都执行定位；浏览器后退/前进恢复已有位置并聚焦正文，使用 `preventScroll` 避免焦点把页面带回顶部。懒加载内容不足以容纳记忆位置时，以 ResizeObserver 等待内容高度；用户滚轮、触控、指针或滚动键操作会停止恢复。布局卸载清理不记录新 DOM 钳制后的旧页位置。[滚动辅助函数](apps/web/src/components/reading-scroll.ts)

`CourseLab` 在阅读壳隐藏时仍保持挂载，原有演算书签、章节位置和依据展开状态继续保存。课程进入实践/返回讲解使用实际阅读容器的滚动位置；原结图只在对应讲解或演算区域内保持可见。进入知识页前，应用单独记录来源工作区与 window 滚动位置，工具条及正文回程统一使用该记录，避免读区滚动与几何工作区滚动混用。[课程状态](apps/web/src/components/CourseLab.tsx)

几何与多项式工作台保留既有窗口滚动、手机面板、局部 SVG 焦点和输入控制。Iteration 02 只改变阅读层的布局与导航，原精确 Worker、证书生命周期和本机桥接字节保持原样。阅读进度百分比只表示页面位置，不作为学习完成率。刷新不恢复会话 Map，课程 hash 不序列化当前数学对象。[源完整性核对](evidence/iteration-02/source-integrity.json) · [本轮交互验证](docs/iteration-02/validation.md)

## 可信边界

浏览器、文件导入和 HTTP 请求提交的 JSON 都是不可信数据。RII 证书的数学语义由完整辫词及指定窗口决定。TypeScript 和 Lean 各自解析并重建长侧。Lean 接受后，`Certificate.check_sound` 给出受限定向闭辫 RII 的见证。`SmoothingCheck.check_sound` 把单态回执关联到完整接线的圈数和 Laurent 项。HTTP 本机服务在环回端口接受同源 JSON 请求，限制输入为 16 KiB，固定执行文件路径和调用参数，并限制并发和执行时间。JSON 进入可执行程序的标准输入。TypeScript 多项式运算在 Worker 中独立运行。

Lean 知识证据由 `Audit.lean` 从环境读取 `ConstantInfo` 的类型与证明或定义值，提取其中显式常量及所在模块。`collectAxioms` 检查传递公理依赖，核心定理另有 `#print axioms`。导出的源哈希覆盖项目 Lean 文件、工具链和 Lake 清单。面板中的**声明已审计**表示构建产物完成上述过程。**Lean 已验证当前证书**要求当前请求收到实际 Lean 决定。

## 构建与依赖

前端以 npm 工作区组织应用，内部数学包以源码模块复用。`package-lock.json` 固定 npm 依赖。Lean/Mathlib 选同一 4.24.0 发行版并记录提交。知识数据以 JSON 文件保存，AJV 校验图谱和证书 Schema，运行时代码另查依赖引用和代数边界。图谱导出保留人工概念关系及由 Lean 推导的定理边。详细的内部与外部直接引用保存在 `data/knowledge/lean-audit.json`。

生产输出在 `apps/web/dist`。Vite 的 `base: './'` 使生成的页面资源使用相对基址，便于通过 HTTP 服务部署在根路径或子路径。Worker 由 `new URL(..., import.meta.url)` 指向构建产物；应连同整个 `dist` 的脚本、样式、字体和按需块一起提供。三维组件通过 `React.lazy` 单独导入，Three.js 随 `GeometryView` 首次挂载载入；直接进入课程、知识或文献索引不必先挂载三维视图。进入默认几何工作区则会触发相应块。条目的详细图解也有独立的按需组件。[Vite 配置](apps/web/vite.config.ts) · [三维组件](apps/web/src/components/GeometryView.tsx) · [条目图解](apps/web/src/components/KnowledgeTeaching.tsx)

运行服务分为两类。`npm run dev` 与 `npm run preview` 使用 Vite 的本机 Lean 桥接插件，在存在已构建 `knotcheck` 且请求满足本机边界时能够做实时核验。`npm run serve:static` 是独立的静态 HTTP 服务，可用 `--base /knotlab/` 检查子路径；它只提供构建文件，对 API 请求明确返回不可用，不执行 Lean。普通静态托管同样仅具备浏览器计算与静态审计阅读能力，当前证书的真实回执依赖前一种本机服务。[本机桥接](apps/web/server/lean-bridge.ts) · [静态服务](scripts/serve-static.mjs)

应用不需要账户或独立数据库。撤销、课程演算书签和筛选在当前页面会话内保存；主题、课程已读/收藏和最近课程保存在浏览器本地，文件导出用于交换数学对象。生产构建、解压复测、浏览器及形式化执行结果另在交付记录中报告，架构说明不把尚未完成的检查计为通过。

## 闭辫证书与算法核对

`packages/diagram-engine/tangle.ts` 以圆盘边界无交错配对表示平滑态。`packages/polynomial-engine/tangle-bracket.ts` 从辫词逐层复合并合并相同边界配对。「本次证书」在 Worker 中分别对变换两侧执行这条独立于整图状态枚举的 bracket 算法。两条算法共享精确 Laurent 运算与圆环因子。

`KnotLab.TwoStrand` 保留两股闭包的直接证明。`KnotLab.AnnularBraid` 则使用具体 Laurent 配对代数和环带闭包，证明检查器接受的各股数证书都保持其 bracket 和归一化 Jones。实时验证器接受后回传已经检查的股数。工作台结合该信息和已审计定理提示当前证书满足前提，同时标明页面中的具体系数由 TypeScript 独立计算。

## 任意股数的粘合与态展开

`KnotLab.Gluing` 用有限图的连通等价关系记录上下配对与接缝。`GluingPaths.lean` 用有限连通图边数下界和握手引理导出唯一的外露配对。`MatchingSurgery.lean` 证明接缝相邻端点的删除保持无交错。`GluingPlanarity.lean` 用这个局部操作构造外露配对，并证明它精确记录接缝图的外露连通关系。归一化闭包权由该配对和已经形成的内部圆环共同决定。

`GluingAssociativity.lean` 在三层图上核对两条接缝、最终外露关系和圆环累计。`VerticalStack.lean` 将结果封装为含外露配对和圆环数的结合运算。`BraidGluing.lean` 证明同位回接层平方产生一个圆环，任意相容的外部闭包评价因此多出一个 δ 因子。`GluingIdentity.lean` 已证明上层贯通配对的单位性质。

`KnotLab.MatchingAlgebra` 以平面配对为基底，对基底粘合所产生的每个圆环乘一个 δ，并将乘法延拓至有限 Laurent 和。`KnotLab.BraidState` 的非交换二次商代数通过实际回接层映射到该代数。`KnotLab.AnnularBraid` 使用贯通层作为环带外部配对，按闭合圆环数线性求值。`StateWiring.lean` 保留各层的原始端点和接缝边，`AnnularStateSum.lean` 证明对这一完整接线图逐态加权等于线性求值。

TypeScript 沿证书切口旋转短辫词，从未封口的逐层展开中仅闭合旁路股，得到外部四端配对和既有圆环。「本次证书」展示这个外部对贯通、回接及逆交叉对三种局部展开的闭包值，并与整图态求和交叉核对。
