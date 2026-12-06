# KnotLab 架构 · Iteration10

`#history[/ID]`作为独立文档工作区接入App，按需加载并在离开时保留阅读状态；课程和知识页通过CourseHistoryContext显示有明确来源的人工历史关联。新历史JSON有严格Schema，实际引用仍接同一sources/theorems/curriculum注册表。页面展示当前定理状态，不复制易过期的静态证明等级。错误深链接显示明确缺失状态，不悄悄替换为另一个条目。

课程新增内容以显式overlay管理，导出从不可变09课程、来源、图册、course-study快照开始。数学内核、Lean模块、Worker协议、模型格式及旧路由不修改。新图独立检查器重新算有限对象，不共享生产提取/多项式逻辑。下文列出当前总体架构；09完成的可编辑同图与受限RIII接口是本轮继承基线。

## 计算与证明架构

## 1. 共同对象与模块边界

数学约定统一见 `conventions.md`。几何表示、有限组合对象、精确多项式、自然证明与当前Lean接受分别有明确接口，不能互相替代。

| 层 | 目录／主要职责 |
| --- | --- |
| 模型 | `packages/knot-model`：有向闭辫、四端口Diagram、弧、绘图及空间文件结构 |
| 几何 | `packages/geometry-engine`：二维／xyz折线、一般位置检查、投影、连续单点运动和完整投影证据 |
| 组合 | `packages/diagram-engine`：端口旋转、闭包、平滑、实际弧连通 |
| 精确代数 | `packages/math-core`：BigInt稀疏Laurent；`packages/polynomial-engine`：Jones、Fox、Burau及账本 |
| 有限证书 | `packages/certificate-engine`：版本化提交结构、当前输入身份、有限预算与组合预检 |
| Lean | `formalization`：固定4.24.0工具链、正式模块、真实`knotcheck`、审计 |
| 知识／教材 | `packages/knowledge-engine`、`data/knowledge`：ID、中文证明、课程、来源、声明索引和依赖 |
| 页面／Worker | `apps/web`：中文工作台、状态管理、交互、异步计算和本机桥接 |

09新增可编辑入口和有限RIII检查器；10新增历史阅读工作区、课程衔接和可核算图，没有为新UI重写已验证的Laurent、Jones、Fox或空间数学内核。旧数学模块的字节比较与必要适配见本轮证据和[交接](HANDOFF.md)。

## 2. 当前自由图到两条路线

`DrawingWorkbench`维持原模型、交叉选择与历史。明确点击「送入同图推导」后，`drawing-invariant-input.ts`复制原格式字段并调用旧有界分析器，保存投影、Diagram、完整`drawingInputKey`／`diagramSignature`、源版本和独立递增`intent`。

`App`持有发送信封。`InvariantRoutes`区分固定参考与当前输入，当前计算子树以`drawing:<intent>`标识。`useDrawingCalculation`把原始绘图送入旧Worker；`calculateDrawing`从原始模型得到Diagram，并把同一个局部变量交给`bracketAndJones`和`foxAlexanderOfDiagram`。当前分支不传`referenceExample`，不能用固定例替代其中一条路径。

来源改变在事件处理器中立即标记信封失效并卸载计算子树。模型修改、拖动开始、导入开始、镜像／反向、撤销／重做均触发；同几何新发送仍是新意图。文件读取有独立单调序号，取消／后来的读取／离开页面使旧结果失去提交资格。Worker用独立`requestNonce`，避免取消清空请求状态后重用旧序号。核验HTTP还有自身当前证书与请求身份。

固定12点参考组件与阅读选择保留；返回绘图不重新载入旧URL样例或改写历史。页面隐藏／切路线与图面缩放不改数学对象。显示用正比例平移缩放只作用于画面坐标，原始边索引、参数和Diagram保持原值。

## 3. 数据驱动的中间量与边界

Jones状态由实际全部交叉产生，沿全部真实弧闭合；32项分页只限制DOM。完整4096态和系数来源留在结果／下载。Fox生成元由实际下穿弧分组，矩阵格携原关系／生成元，余子式保持删除前标签，负字母携此前／下降后的前缀与贡献。

有效多分支仅关闭不支持的Fox分支；不因此关闭可计算Jones。零交叉用单独对象：一个生成元、零关系、0×1矩阵、`deletedRow=null`、0×0余子式及`det=1`。数学解释从覆盖边界单射得到绝对模0，不虚构关系或矩阵格。未知上下穿、退化或超预算不能发送。

模型格式保持`knotlab-drawing/v1`。账本保持`KnotLab-invariant-route-ledger/v1`并增加可忽略的`identity`；所有导入仍作为不可信数据重算。当前可编辑输入没有二元F分支结果，二元规则与来源参考单独注明。

## 4. 当前证书与原生桥接

Vite的`leanBridge`在本机dev／preview提供真实二进制调用；普通静态HTTP服务不提供此能力。UI可以显示随包正式声明及审计，但只有对应当前提交的真实原生接受才能标为「Lean已验证当前证书」。

原RII、单态、Fox协议继续可用。Fox的`check_sound`只把接受当前有限证书接到字、导数矩阵、指定余子式、行列式与单位计算；一般Alexander的自然证明不等于数值几何提取接口已经形式化。

新RIII在`RiiiCertificatePanel`与`packages/certificate-engine/r3.ts`中构造完整提交，HTTP为`/api/verify-r3`，CLI仍运行真实`knotcheck`。`R3Check.Claim`检查三股完整前后词、连续窗口、六种严格高度、前缀追踪的入窗股身份、相同窗外和两份已有SmoothingCheck账本。`check_sound`给出具体有限见证；`bracket_of_check`把旧SixPortLayers结论接到提交整词的`AnnularBraid.bracket`。

RIII当前接受与完整证书、意图、请求序号及历史帧绑定；改动／取消／重新绑定立即失效。App只在当前帧接受后沿原history应用，加载示例不视为已验证重写。JSON身份、HTTP和React不属于该Lean数学定理本身；反例须交给原生拒绝，不能由TS预判伪装为Lean结果。

## 5. 自然证明、契约与审计数据

`theorems.json`以旧ID维护教学命题；`alexander-cofactor-theorem`在09完成D→C，10保持C，完整匹配Lean为空。自然证明从既有覆盖链接绝对模、核基、关系冗余和Fitting不变性，另证非零与单位歧义；不假定Laurent环为PID。精确原文核读、独立代理意见和有限算例分别留档。

五命题十三契约当前在`data/knowledge/iteration-09/proof-traces.json`，08原审查保留。实际Lean类型、公理与直接类型／证明项依赖由`Audit.lean`导出到`lean-audit.json`；`declaration-index.json`定位源码正文。`validate-data.mjs`把人工编排关系标为`curated`，正式边标为`lean-elaborated`，图谱不把先修建议伪装成正式依赖。

结构Schema检查能验证链接、声明存在、源位置与数据一致，不能自动证明中文等价。正式模块禁止sorry/admit、自定义逃逸公理和掩盖未证结论的opaque；公理白名单保持`propext`、`Classical.choice`、`Quot.sound`。

## 6. 教材、图与生成器

当前8章38课、7单元／7问题路线，434小节、207附加题、38手算例；85节点229原关系、48来源。旧题与顺序、旧深链和阅读位置保留。教材图51幅（26计算／精确参数、25示意），原Kauffman局部图6份另列。历史13节点、14人工关系、13任务与4比较题单独计数。

`export-alexander-cofactor-cases.mjs`从实际模型导出矩阵；`check-alexander-cofactor-cases.py`独立复算，核对过程不调用生产Fox实现。`export-cofactor-figures.py`生成欠弧循环与Fitting定义生成元两幅精确SVG。图的对象区别、方向、参数、文件哈希和来源写入图录。`data:export`含当前证书与账本，`figures:export`含SVG，`data:validate`以check模式核对导出。

新历史数据在 `data/knowledge/iteration-10/knot-history.json`，由 `packages/knowledge-engine/knot-history.ts` 提供严格深链接和检索；`KnotHistory.tsx`显示来源、当前证明等级和学习任务，`CourseHistoryContext.tsx`把旧课与节点接回历史。页面离开时保持挂载，目录筛选、活动展开与会话内阅读位置独立保存。

`apply-course-enrichment.mjs`从不可变09快照追加显式24段／16题；`export-iteration10-learning.mjs`合并来源、图册并仅更新course-study的两个派生完成度字段。课程图生成器 `export-course-figures-10.py` 与历史图生成器 `export-knot-history-figures.mjs` 都保存完整输入；两套独立Python检查器另算交叉、端口、状态或前缀链。`data:export`、`figures:export`和`data:validate`均已接入新对象，不依赖手工补拷贝。

注册107＝101教学＋6实例，A49/B13/C34/D5/E6，自然完整96、完整匹配49。技术审计497声明／299theorem单独计数；09受限RIII引入的辅助声明不增加教学分母，10没有新增Lean声明或升级教学状态。真人参与为0。

## 7. 工程预算与发布边界

普通空间1200点／8分支／256投影交叉；完整精确计算640点／4分支／12交叉，Jones≤4096态；Fox–Alexander单结，实时Fox≤6交叉／5阶余子式／256KiB。单点连续运动160点／4分支，投影证据另限128交叉／2,000,000字节。RIII三股／12交叉／16KiB。分页和Worker不能解释为提高这些数学／资源预算。

Node≥22.12，npm11.13.0，Lean/Lake与Mathlib4.24.0。10的实际数据、类型、单元、生产浏览器、静态根／子路径、Firefox、完整模块下载和迟到隔离结果见[VALIDATION](docs/iteration-10/VALIDATION.md)与[INDEPENDENT-UNPACK](docs/iteration-10/INDEPENDENT-UNPACK.md)。冻结清单严格列出运行时、数据、Lean、测试、关键审查输入与全部dist文件，独立新目录重新安装和构建后逐字节检查。各阶段截图按候选归属保存；部署成功与登录后托管UI验证分别记录，静态站仍不能执行本机Lean。09原始验收保存在其历史目录，不计成本轮实跑结果。