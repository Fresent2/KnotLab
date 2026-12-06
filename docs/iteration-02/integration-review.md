# Iteration 02 集成审查

审查日期：2026-12-03，America/Los_Angeles。基准为恢复的 `KnotLab-Iteration-01.zip` 与本次工作目录初始提交 `a4671f3e07a4f0a6b93d238745bbd66f24e737bb`。

本报告区分源码推理、已经读取的执行证据和仍待验证的场景。它不预先授予公开发布候选状态，不把 Iteration 01 的执行结果计入本轮，也不把代理审查计入真人试用。审查人参与了新阅读壳的实现；本次对 App、课程、知识条目、文献索引的集成改动进行只读交叉检查，没有修改这些应用文件。

## 1. 审查范围与文件完整性

主要检查 [App.tsx](../../apps/web/src/App.tsx)、[KnowledgeLab.tsx](../../apps/web/src/components/KnowledgeLab.tsx)、[KnowledgeTeaching.tsx](../../apps/web/src/components/KnowledgeTeaching.tsx)、[CourseLab.tsx](../../apps/web/src/components/CourseLab.tsx)、[SourceCatalog.tsx](../../apps/web/src/components/SourceCatalog.tsx)，并核对新阅读壳、滚动辅助函数和集成 CSS。

另外把下列 87 个保护文件分别与 Git 基准及恢复 ZIP 的成员进行逐字节比较。比较没有差异，也没有这些保护路径中的未跟踪新增文件。最终固定 npm 安装、数据导出和生产构建完成后再次读取这 87 个当前文件，SHA-256 仍全部与清单相同。

| 保护范围 | 文件数 | 本次比较结果 |
| --- | ---: | --- |
| `packages/`：数学对象、几何、图、精确多项式、证书、知识数据访问 | 19 | 全部一致 |
| `data/`：正式课程、节点、讲解、文献、图谱、审计与 Schema | 25 | 全部一致 |
| `formalization/`：Lean 源与固定工具链、清单 | 34 | 全部一致 |
| Worker、计算 hook、证书 hook、RII 播放 hook、本机 Lean 桥接 | 5 | 全部一致 |
| 根目录与 web 的 npm 清单及锁文件 | 3 | 全部一致 |
| `conventions.md` | 1 | 一致 |

完整逐文件原始 SHA-256、当前 SHA-256、Git 基准 SHA-256、字节数和比较结果见 [source-integrity.json](../../evidence/iteration-02/source-integrity.json)。实际读取的恢复 ZIP SHA-256 为 `0507e1d6b688d46c8c9d0c80da6de4b8151046e1961b4ea4077f3230c7beda2d`。

因此，本轮的阅读改造没有直接修改 BigInt 系数、状态枚举、Burau 路径、计算取消/过期回复判断、输入边界、Lean 证明、正式课程数据或审计数据。这个结论只证明文件相同；它不替代当前环境重新运行 Lean，也不扩大既有定理的适用范围。App 的计算组件参数与课程书签逻辑另按下面的集成路径检查。

## 2. 源码审查结论

### 2.1 同一个阅读区与组件生命周期

App 始终挂载 `KnowledgeReader` 和 `CourseLab`。阅读壳退出知识工作区时使用 `hidden`，而不是返回 `null`；CourseLab 自己的 `visible` 决定是否生成内容。课程的 `bookmarks`、`disclosures`、`chapterPlaces` 因而保留组件状态，仍以实际输入对象和 `visit` 判断能否继续演算。没有把旧输入的计算书签强行赋给新输入。[App.tsx](../../apps/web/src/App.tsx) · [CourseLab.tsx](../../apps/web/src/components/CourseLab.tsx)

知识条目、课程和文献都进入 `[data-reader-scroll]` 的正文。目录由 `ReaderNavigation` portal 到独立的 `[data-reader-navigation]`。目录自身可以滚动；正文中的 Lean 源和依赖列表解除高度上限，公式保留局部横向滚动。这一结构避免长代码块截住用户的竖向阅读滚轮。[KnowledgeReader.tsx](../../apps/web/src/components/KnowledgeReader.tsx) · [knowledge-reader.css](../../apps/web/src/components/knowledge-reader.css)

### 2.2 URL、前进后退与重复锚点

App 继续使用原有 `#knowledge/…`、`#lean/…`、`#course/…`、`#sources` 与工作区 hash。状态变化写入 `history.pushState`，`hashchange` 解析回对应视图。课程练习/讲解仍共用课程 URL，但阅读位置在组件内按 `/practice` 和 `/read` 分开保存；URL 不承诺保存当前数学对象或全部演算状态。[App.tsx](../../apps/web/src/App.tsx)

`navigation.version` 使再次点击相同证明/源码入口也能触发定位。显式打开节点、选课和改变筛选使用 `restore=false`；返回已访问页面及切换阅读视图使用恢复路径。App 记录实际被选中的知识 ID，使正文与阅读位置键相符。`KnowledgeTeaching` 和形式化依据区域依据 `restorePosition` 决定是否跳锚点，避免恢复位置后又被重复锚点推走。[KnowledgeLab.tsx](../../apps/web/src/components/KnowledgeLab.tsx) · [KnowledgeTeaching.tsx](../../apps/web/src/components/KnowledgeTeaching.tsx)

整个 `TeachingArticle` 包在 Suspense 中，详细讲解按需加载时不会先显示位于其下方的源码，再插入一大段正文而移动锚点。浏览器后退/前进的数值滚动恢复已有本轮测试；历史导航后的键盘焦点另行检查，发现并修复了第 2.7 节记录的问题，最终冻结生产构建通过相应断言。

### 2.3 短文、长文和延迟内容的滚动记忆

阅读壳按 `documentKey` 保存实际 `scrollTop`，目录按 `view` 保存位置。`updatePosition` 只更新进度和本页目录状态，不写书签。导航 effect 的 cleanup 使用 `stop(false)`，避免新文档已使滚动范围缩短时，把这个临时钳制值写回离开的长文。正常滚动或明确完成恢复/取消恢复时才更新位置。[KnowledgeReader.tsx](../../apps/web/src/components/KnowledgeReader.tsx)

恢复目标暂时超出内容高度时，`ResizeObserver` 观察正文及视口，随后用 rAF 再次尝试；wheel、touch、pointer 或键盘意图会停止自动恢复，没有阻止原生事件的默认滚动。这支持延迟内容到达，但慢网络、用户中途操作和动态字体变化的组合仍须实际覆盖。现有 back/forward 测试并不等同于刻意延迟懒加载的测试。

来源的查询与章节筛选仍在 App 受控保存，SourceCatalog 不再读写 `window.scrollY`。切换到课程后返回来源，会沿同一个 `#sources` 书签恢复，而不会把正文位置写入页面外层滚动。[SourceCatalog.tsx](../../apps/web/src/components/SourceCatalog.tsx)

### 2.4 课程演算往返

进入实践时，CourseLab 从课程标题所在的阅读容器取得位置；实践从顶端开始并聚焦课程标题。返回讲解时聚焦启动按钮，并通过 `scrollReadingTo` 恢复此前位置。辅助函数优先使用最近的阅读滚区，在壳外才使用 window。原有当前交叉、平滑状态、矩阵选择与来源对象的绑定没有在这次迁移中重写。[CourseLab.tsx](../../apps/web/src/components/CourseLab.tsx) · [reading-scroll.ts](../../apps/web/src/components/reading-scroll.ts)

### 2.5 工作区回程：本次审查发现并修正的问题

初次集成的工具条返回函数只按 `studyOrigin?.tab ?? courseOrigin ?? 'geometry'` 切换工作区，没有恢复保存的 window 位置。新的固定高度阅读布局会把外层 window 钳制到零；同时，旧 studyOrigin 还可能优先于后来进入课程的实际来源。这是新工具条的实际源码缺陷，已向主开发代理报告。

主开发代理随后加入单一的 `readingOrigin`，进入课程、条目、知识标签或从工作区跟随 hash 时记录当前 tab 和 window 位置。`activeTab` ref 避免只注册一次的 hash 处理器读取初次渲染的旧 tab；统一 `returnToWorkbench` 恢复目标位置、清理旧 study/course 来源，并以 `preventScroll:true` 聚焦主工作区。正文回程也调用统一函数。**源码修复已经复核，build-03 与最终冻结生产构建均通过新增回程用例。** 该用例验证多项式非零 window 位置的回程，再验证几何到课程的后续回程不会被旧来源支配。[App.tsx](../../apps/web/src/App.tsx) · [reader-scroll-03.log](../../evidence/iteration-02/integration/reader-scroll-03.log) · [最终 e2e.log](../../evidence/iteration-02/final/e2e.log)

证书的“返回操作历史”现在先切回几何区，再展开并滚到工作记录，避免阅读模式隐藏 journal 后仍尝试定位不可见内容。该函数与一般“返回工作台”的目的不同，仍应在实际证书往返中核对焦点和可见性。

### 2.6 手机目录与焦点

第一次自动化发现 portal 导航按钮的 React 合成事件不经过 DOM 侧栏的 capture 处理器，导致按 Enter 选中条目后抽屉未收起、正文仍 inert。修复把 click/keydown capture 放在共同的 React 祖先 `section`，先确认目标来自当前目录宿主，再识别真正的节点/章节/小节按钮。空结果区的“清除搜索与筛选”不属于导航按钮。[KnowledgeReader.tsx](../../apps/web/src/components/KnowledgeReader.tsx)

知识搜索 Enter 仅在存在结果且 `nativeEvent.isComposing` 为 false 时收起目录，普通输入和筛选不会因此关闭。选择后优先聚焦文章或课程标题；手动关闭或 Escape 回到开关。build-02 的节点 Enter、逐字搜索、搜索 Enter、正文焦点及 390px 宽度测试已经通过。IME composing、无结果 Enter 与屏幕阅读器完整流程尚未因此获得实测证明。

### 2.7 历史导航焦点：位置通过后的追加检查

源码审查指出 `followHash` 最初只恢复页面和滚动位置，没有把键盘焦点交给新正文。追加的 build-03 两项探针确认：来源后退、知识后退、课程前进三个状态中，`document.activeElement` 都是 BODY，且不在阅读区。因此，先前 11 项通过不能扩写为历史键盘焦点也已经通过。[reader-focus-build03.log](../../evidence/iteration-02/integration/reader-focus-build03.log)

主开发代理已补充 `focusReadingHistory()`，在下一帧以 `preventScroll:true` 聚焦 `[data-reader-scroll]`；hash 切回 geometry/algebra 时也清理旧 study/course 来源并聚焦工作区。**最终冻结生产验收已通过新增焦点断言**：source-back、knowledge-back、course-forward 三处的 `activeElement` 均为 DIV，`role=region`、`aria-label=知识正文`、`class=reader-scroll`、`inReader=true`，同时原来的数值位置恢复断言继续通过。此次修复没有用聚焦文首替代恢复原位置。[App.tsx](../../apps/web/src/App.tsx) · [最终 e2e.log](../../evidence/iteration-02/final/e2e.log)

## 3. 已核读的本轮自动化证据

以下均为已经完成并读取日志/结构化输出的结果。最终生产套件运行 49 项，**46 通过、3 项真实 Lean 专项跳过、0 失败**；本次新增的 11 项阅读用例全部通过，包含追加的历史焦点断言。不同构建和不同断言范围分别保留，不用最终通过覆盖早先真实发现的问题。

### 3.1 迭代过程记录

| 证据 | 实际结果 | 能支持的范围 |
| --- | --- | --- |
| [unit-01.log](../../evidence/iteration-02/integration/unit-01.log) | 77 项通过，7 个测试文件 | 既有数学与运行逻辑单元回归；不证明界面体验 |
| [build-02.log](../../evidence/iteration-02/integration/build-02.log) | 数据校验、TypeScript、生产构建完成 | 56 节点、145 边、227 Lean 声明引用、四章 24 节与 32 份正文引用来源通过当前校验；构建仍有大块提示 |
| [reader-scroll-01.log](../../evidence/iteration-02/integration/reader-scroll-01.log) | 首轮 8 通过、1 失败 | 记录真实发现的手机 Portal 目录缺陷，不计为全通过 |
| [reader-scroll-02.log](../../evidence/iteration-02/integration/reader-scroll-02.log) | 10 通过、0 失败、0 跳过，19.7 秒 | 三类正文真实滚轮、长 Lean 滚轮贯通、重复证明锚点、来源筛选/位置、独立文章与课程前进后退、PageDown、手机目录与逐字搜索 |
| [reader-scroll-03.log](../../evidence/iteration-02/integration/reader-scroll-03.log) | 11 通过、0 失败、0 跳过，21.7 秒 | 追加工具条工作区 tab、非零 window 位置与连续两次不同来源的回程验证；尚未包含历史焦点断言 |
| [reader-focus-build03.log](../../evidence/iteration-02/integration/reader-focus-build03.log) | 当时的 2 项追加探针失败 | 位置恢复通过，但来源后退、知识后退、课程前进后焦点落到 BODY；该问题随后修复，最终结果见下表 |
| [previous-regression-02.log](../../evidence/iteration-02/integration/previous-regression-02.log) | 35 通过、3 跳过 | 原课程、知识、工作台与阅读回归；3 项真实本机 Lean 专项未执行，不能写成 Lean 通过 |
| [integration-02/reader-release.json](../../evidence/iteration-02/release/integration-02/reader-release.json) | 6 个页面/尺寸组合与额外探针完成，`failures=[]` | Chromium 158.0.8127.0；1440×900 和 390×844；真实滚轮、原生滚动条拖动、深浅主题、目录焦点、长公式；采集前后 95 份 dist 文件相同 |

第二轮采集的六个页面/尺寸组合中，正文 `scrollTop` 均由 0 变为 950，外层 window 保持零；手机正文的 `scrollWidth` 与 `clientWidth` 都为 375，没有用外层裁切隐藏溢出来冒充通过。原生滚动条真实指针拖动把桌面正文从 0 移到 1178、手机正文从 0 移到 1499。采集器明确移除了 headless 默认隐藏滚动条的参数。这些数值及采集参数可在上述 JSON 核对。

第一轮采集的问题与诊断保留在 [integration-01/README.md](../../evidence/iteration-02/release/integration-01/README.md)：包括手机正文内部超宽、顶栏标签覆盖工具条，以及隐藏原生滚动条造成的采集环境假失败。后续修复与第二轮无失败结果应一起阅读，不能删除失败记录后只展示新截图。

### 3.2 最终冻结生产构建

| 证据 | 最终实际结果 | 范围与限制 |
| --- | --- | --- |
| [command-results.json](../../evidence/iteration-02/final/command-results.json)、[build.log](../../evidence/iteration-02/final/build.log) | 固定 npm 安装、数据导出、数据校验、TypeScript 与生产构建退出码均为 0 | Vite 大块提示仍存在；不由此推断低端设备首屏性能 |
| [unit.log](../../evidence/iteration-02/final/unit.log) | 77 项通过，7 个文件 | 冻结前最终单元回归 |
| [e2e.log](../../evidence/iteration-02/final/e2e.log) | 49 项中 46 通过、3 跳过、0 失败，2.5 分钟 | 新增 11 项全通过；三处历史导航焦点与位置均通过。3 项 `real-lean.spec.ts` 因本机 checker 缺失跳过，不能记为本轮真实 Lean 接受证据 |
| [static.log](../../evidence/iteration-02/final/static.log) | 8 项通过，26.0 秒 | 普通静态根路径及 `/knotlab/` 子路径；本地 Worker、字体、计算、旧新深链接、无 WebGL 与离线 Lean 诚实提示 |
| [最终 UI README](../../evidence/iteration-02/final/ui/README.md)、[reader-release.json](../../evidence/iteration-02/final/ui/reader-release.json) | 6 个页面/尺寸组合、8 个专项探针、12 张原始截图，0 项检查失败 | Chromium 158.0.8127.0；真实滚轮、原生滚动条拖动、深浅主题、手机目录与长公式；未捕获 JavaScript 异常及 HTTP 4xx/5xx 均为 0 |
| [release-freeze.json](../../evidence/iteration-02/final/release-freeze.json) | 128 份运行时文件及 95 份生产文件形成冻结清单 | 最终 UI 采集前后 95 份生产文件哈希一致；文档和证据可以在冻结后补齐 |

最终 UI 采集重复确认六个正文组合均可由真实滚轮滚至末尾、外层 window 与顶栏保持原位置、主正文内部没有另一个竖向滚框，390px 下 reader 自身也没有横向超出。它为当前受测 Chromium 构建提供直接的阅读交互证据；真实设备与其他浏览器仍在下节的验证边界中。

## 4. 仍待验证与不能从本审查推出的结论

1. **更极端的阅读恢复。** 明确延迟讲解块、长文底部 → 极短文 → 返回、恢复期间主动 wheel/touch/keyboard、切到工作区再回来、目录自己的长列表位置。当前源码处理这些边界，现有回归没有逐一穷尽。
2. **历史导航组合路径。** 本轮已实测三处历史焦点、独立页面位置和两次不同来源的工作区回程；更多历史深度、真实键盘连续 Tab、动态字体与软键盘布局变化仍值得用户试用覆盖。
3. **真实移动环境。** 390px Chromium 视口不等于 iOS/Android 设备。软键盘使视口改变、惯性触控、旋转屏幕、Safari/WebKit、Firefox、读屏和高倍率缩放仍需实际验证。
4. **交付包。** 最终生产构建、冻结清单及普通静态根/子路径检查已有上表证据。ZIP 全量打包、独立解压重建与完整文件保存由交付记录单独证明，本集成审查不替代这些检查。
5. **本轮 Lean 执行。** Lean 源一致不等于当前新环境已执行 checker。3 项真实接口专项被明确跳过，本报告没有本轮 Lean 重建或接受回执的新证据，不能用上一轮通过数填补。
6. **教学效果。** 真人教师、初学者与实际试用场次仍为零。数学内容在本轮未修改，但中文讲解是否易读、目录是否易找和学习效果仍应由真实参与者验证。

最终集成审查结论：阅读布局迁移保留了既有数学与正式数据文件；本次发现的手机 Portal 目录、工作区回程和历史导航焦点问题均已修复，并由最终冻结生产构建的对应断言验证。原生连续阅读、目录与搜索、相同锚点再次跳转、课程/来源往返、工具条回程及历史焦点在本轮 Linux/Chromium 范围内具备发布候选所需的集成证据。最终交付包仍应结合其独立解压记录评价；本结论不扩大为真实 Lean 重验、跨浏览器兼容或真人教学效果已经完成。
