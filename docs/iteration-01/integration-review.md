# Iteration 01：独立集成代码审查

## 最新结论

以下第 1–6 项问题均已经由主实现修复：第 1–5 项经独立浏览器复核，第 6 项经共享 Schema 的正反输入复核；原始失败记录保留以供比较。本审查范围内没有遗留的实质发布阻塞。此结论不代替最终生产构建、普通静态服务和解压验收。

## 范围与方法

本次审查覆盖来源 Schema 和导出验证器、`SourceCatalog`、`SourceReferences`、`CourseReading`、课程及知识页面的 hash 路由、`serve-static.mjs` 与窄屏侧栏焦点。审查过程中没有修改共享实现、数据、Lean 文件或生产 `dist`，也没有重复已有内核测试。

对下列实际操作使用独立开发服务器和 Chromium 158 做短流程复现：390×844 的侧栏打开/关闭和键盘选预设；来源筛选后进入课程；课程练习答案后翻页；浏览器后退到首页。它们是集成缺陷的诊断记录，不计为新增生产验收通过数。普通静态根路径、子路径与最终解压复测由总验收另行记录。

截至本次初审，没有发现数学结果被伪装成 Lean 回执、悬空的已发布来源 ID 或现有来源链接把读者带到错误课程 ID 的问题。发现下列阅读、导航和焦点缺陷；按优先级列出，修复状态应以本文件后续复核和总验收为准。

## P2：修复前发现及最小复现（现已复核修复）

### 1. 手机侧栏焦点目标匹配错误，检查器在视口外打开

**入口：** `apps/web/src/App.tsx` 的 `show` 与 `selectPreset`；`apps/web/src/components/WorkbenchSearch.tsx`。

**最小复现：** 在 390×844 页面打开“换一个结”。`show('library')` 用 `[aria-label="搜索纽结库"]` 查找目标，但 `WorkbenchSearch` 的外层 `div[role=search]` 和内部 `input` 都使用该 label，`querySelector` 先取到不可聚焦的外层。经过两个动画帧后焦点仍为 `BODY`。明确折叠库时，焦点能够返回“展开纽结库”；但键盘选择“载入八字结”触发自动收起时，焦点再次落到 `BODY`。

同一尺寸键盘激活“展开数学检查器”后，触发按钮被卸载，焦点为 `BODY`，滚动位置仍为 0；实际检查器顶部在 **1295 px**，超出 **844 px** 视口。页面没有将用户带到刚打开的内容。折叠检查器也没有恢复触发按钮焦点。

**最小改动方向：** 库打开时使用明确的 `input` 选择器或 ref；自动关闭库时恢复触发按钮；打开检查器时聚焦并滚入其标题或关闭按钮；检查器关闭后恢复触发按钮。移动布局是文档内面板，无需把它改成模态对话框。

**证据：** `evidence/iteration-01/integration-review/mobile-focus-probe.json`。该文件使用两个动画帧等待实际 DOM 提交，优先于首轮浏览器探测中的即时焦点采样。

### 2. 打开另一节课后沿用旧页面底部滚动位置

**入口：** `App.tsx` 的 `readLesson`，以及 `apps/web/src/components/CourseLab.tsx` 的 `go`。

**最小复现 A：** 在 1440×900 打开 `#sources`，点击最后一张 Cimasoni 文献卡上的课程按钮。目的地正确为 `#course/alex-unit`，但 `scrollY=2475`，课程标题顶部为 **−2128.2 px**，焦点为 `BODY`。读者到达新课程底部，看不到标题和开头。

**最小复现 B：** 在 `#course/read-diagram` 底部点击“下一节”。目的地正确为 `#course/follow-components`，标题获得焦点但 `go` 指定 `preventScroll:true`，因此标题仍位于 **−1684.2 px**，读者停留在新课后半部。

**最小改动方向：** 新课入口和翻页将课程标题滚入视口并给予焦点；继续保留“返回本节讲解”已有的原位置恢复行为，两种操作的滚动语义不同。

**证据：** `evidence/iteration-01/integration-review/reading-scroll-probe.json`。

### 3. 展开过的练习答案泄漏到下一节

**入口：** `apps/web/src/components/CourseReading.tsx` 的练习列表，以及 `CourseLab.tsx` 对 `CourseReading` 的调用。

**最小复现：** 在 `#course/read-diagram` 展开第一道练习的“核对答案与理由”，然后点“下一节”。到达 `#course/follow-components` 后，下一道题的答案直接展开，显示 `(1 2)^4` 的两分支解释，用户尚未对该题选择查看答案。

**原因：** 练习按索引复用，`details` 是非受控 DOM，切换 `lesson` 没有让这段子树重新初始化。现有旧课程问答用小节 ID 存储展开状态；新练习尚未采用同样的隔离规则。

**最小改动方向：** 为 `CourseReading` 增加 `lesson.id` 的 key，或将练习的展开状态按小节和练习 ID 管理，避免跨小节继承答案及图示状态。

**证据：** `evidence/iteration-01/integration-review/exercise-state-probe.json`，保留前后两节实际出现的答案文本。

### 4. 浏览器后退到无 hash 的首页时，内容仍是课程

**入口：** `App.tsx` 的 `followHash` 与同步 URL 的 effect。

**最小复现：** 从 `/` 打开的几何首页，同文档导航到 `#course/alex-minor`；再执行浏览器后退。地址恢复 `/`，但顶部激活页仍为“知识图谱”，课程区域仍可见。刷新后才回几何首页。

**原因：** `followHash` 识别课程、`#sources` 和知识节点，遇到空 hash 直接返回；URL 与当前页面状态从此不一致。此外内部页面切换使用 `history.replaceState`，因此不会为来源→课程这类导航建立独立历史项。

**最小改动方向：** 为无 hash 的首页定义明确行为，并让 hash 变化的处理覆盖该行为；若支持内部浏览器后退，则以显式导航事件维护历史，避免渲染 effect 对所有导航一律 replace。

**证据：** `evidence/iteration-01/integration-review/browser-probe.json` 中 `browser back from a same-document course hash to home`。

## P3：阅读上下文与扩充时的校验改进

### 5. 文献索引返回后丢失筛选（现已复核修复）

**最小复现：** `#sources` 搜索 `Roberts`，得到 1 份作品；点击其课程按钮，再点“文献索引”。搜索输入为空，列表恢复 32 份，刚才的位置和筛选均丢失。

`SourceCatalog` 的查询和章节筛选在组件内部；进入课程后该组件卸载。建议像已有知识检索一样把筛选和滚动上下文保留在父状态，或为“返回文献索引”提供恢复路径。此项不影响课程 ID 和正文正确性，但多次追查出处时重复操作明显。

**证据：** `browser-probe.json` 中 `source filtered result then lesson and catalog`。

### 6. 例题插图类型的生产校验弱于知识图插图（现已复核修复）

修复前，`sources.schema.json` 的 `example.figure.panels` 只检查三个非空字符串；`knowledge-graph.schema.json` 的对应字段检查第二个字符串是否属于实际绘图类型。将课程副本的第一个例题绘图类型改为 `nonexistent-art`，旧课程 AJV Schema 仍接受；绘图组件不会绘制这个未知类型。

当时发布数据没有未知类型，单位测试也另有绘图类型断言，所以这属于扩充校验缺口。现已新增 `figure-panel.schema.json`：课程例题和知识图插图都引用同一份 **41 种**绘图类型清单，生产数据验证器注册该 Schema。

UTC 16:23 的独立复核确认原课程与完整知识图均通过；仅在内存副本中分别把课程例题、知识图插图的类型改为 `nonexistent-art`，两者均被 `enum` 校验拒绝。随后只读执行 `node scripts/validate-data.mjs` 成功：56 个节点、145 条边、227 个声明、24 小节和 32 份来源全部通过，未依赖运行单位测试来阻止坏类型。原始失败证据 `schema-probe.json` 保留；修复后证据为 `evidence/iteration-01/integration-review/schema-recheck.json`，包含正反输入结果、生产验证器输出和 Schema 摘要。

## 已核对的集成保证

- 来源存在性、核读状态、课程 ID、条目 ID、精确 Lean 声明、例题预设 ID 与审计源哈希均进入现有验证路径。引用使用实际作品 ID 和原文定位，未发现未知 ID 静默渲染成错误作品。
- 当前 32 份来源均标注为核读指定段落，166 条正文/步骤引用中没有同一引用组重复的“作品 ID + 定位”组合。来源索引的逆向课程/条目映射另有单位测试核对。
- `SourceReferences` 通过 React 文本节点显示出处；普通原文 URL 在独立标签打开，未引入原始 HTML 注入。`ReadingText` 只解释明确的行内数学分隔。
- `SourceCatalog` 的搜索仅过滤作品列表，课程和条目按钮的目标来自已验证数据。原 24 个课程 ID 及知识/Lean 深链接解析逻辑保留；空 hash 的返回问题单列于上文。
- `serve-static.mjs` 按显式根路径或斜杠结尾子路径服务，路径解析后检查目录边界，拒绝非 GET/HEAD 文件请求；API 路径明确返回 unavailable。由于应用采用 hash 路由，课程和知识深链接不依赖服务器的 SPA 路径回退。
- 当前实例回执与静态审计标签分离。来源、纯文献课程和已有 Lean 声明的显示路径没有新增伪造接受结果的逻辑。本报告不把静态审计标签算作本次实例实时接受。

## 复核注意

上列诊断在本轮集成源码上完成，主要观测时间为 UTC 16:02–16:05。主实现随后修复相关导航、焦点和状态隔离逻辑。UTC 16:07 的独立源码复核记录在 `evidence/iteration-01/integration-review/recheck.json`：

| 原发现 | 修复后实际观测 |
| --- | --- |
| 手机库打开、自动收起时丢焦点 | 打开后聚焦 `INPUT`“搜索纽结库”；键盘选八字结后聚焦“展开纽结库”。 |
| 手机检查器在屏外打开、关闭后失焦 | 打开后聚焦“折叠数学检查器”，顶部为 405.6 px，处于 844 px 视口内；关闭后聚焦“展开数学检查器”，回到可见位置。 |
| 来源页底部进入课程仍在底部 | 当前课程标题 `H2` 获得焦点，顶部为 346.8 px，处于 900 px 视口内。 |
| 下一节继承答案展开和旧滚动 | 下一节展开的练习答案为 0；标题获得焦点并可见。 |
| 浏览器后退到无 hash 首页仍显示课程 | hash 为空，当前页为“图与几何”，课程区域不再显示。 |
| 来源筛选和位置丢失 | 后退到来源页时滚动从 6519 px 精确恢复为 6519 px；`Roberts` 和第三章筛选保留，仍只有 1 份作品。 |
| 新增代数页 hash 初始化 | 直接打开 `#algebra` 显示“多项式”。 |

复核中没有观察到 `pageerror`。这些结果来自独立开发服务器，不写入 `dist`，也不加入生产端到端通过数；生产回归由新增 `tests/e2e/reading-release.spec.ts` 和总验收记录承担。

## 最终一致性审计

共享 Schema 修复后，另对保留的形式化基线与性能证据做只读核对。当前 **34 份**项目 Lean 源文件和固定清单仍与原上传 ZIP 逐字节相同，无新增或删除；审计 JSON 本身也与原 ZIP 逐字节相同。源哈希仍为 `caa9e9a2921dfbdfac594f4ab7e26ba99c8644eb2c8c90812b2275adc7d0fe3a`。此轮是完整性检查，没有重建或扩张 Lean 证明。文件级记录保存在 `evidence/iteration-01/lean-source-final-recheck.json`。

性能基线副本在去除说明注释、还原导入路径与函数名后，与原 ZIP 的 bracket 实现完全一致；相关精确运算、图模型和原 Alexander 实现也未改变。原始 21 轮样本的中位数、最小值、最大值可从 JSON 重新算出，31.524 ms 到 18.175 ms 的中位差异为约 42.3%。这仍是原来一次纯内核实验，没有以新计时替换原证据；测量边界与计数来源见 `kernel.md` 及 `evidence/iteration-01/kernel-benchmark-final-audit.json`。

在本报告覆盖的来源、课程、路由、焦点、形式化完整性与内核证据范围内，没有发现仍需阻止发布候选的实质问题。最终产物可发布性仍以主验收的生产构建、静态运行、解压复验与明确列出的浏览器/教学适用边界为准。
