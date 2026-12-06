# Iteration 01：计算内核与回执生命周期验收

## 改动解决的问题

原版 `useCalculation` 每次有效输入变化都新建 Worker，收到结果后销毁。投影或采样变化时，即使闭辫的股数和有符号词没有变化，Worker 仍重新计算全部 Burau 逐层矩阵、余子式及归一化。原版态求和也在每个 A/B 状态中重新合并同一批固定图弧。

本轮保留同一闭辫、同一投影图的数学语义，并修改实际运行路径：

1. `packages/polynomial-engine/bracket.ts` 在枚举状态前，将每条固定弧压缩成一个顶点，预先记录每处 A/B 平滑连接的是哪两对弧。每态只处理可变的平滑边。
2. 新增 `packages/polynomial-engine/calculation.ts`，由真实 Worker 调用。它最多保留上一次闭辫的 Alexander 结果与可选的独立配对算法结果；缓存键包含股数和完整有符号词。当前投影图的 bracket、所有状态、前缀和仍重新计算。
3. `apps/web/src/use-calculation.ts` 保留已完成任务的空闲 Worker。若旧任务还在计算，改变输入或取消计算仍终止该 Worker，避免旧任务排队。每次请求有独立 `requestId`，收到回复时同时核对 Worker 身份、请求号与当前输入对象。
4. `apps/web/src/use-certificate-verification.ts` 在切换证书或卸载时中止旧 HTTP 请求并清除回执。撤销再恢复到同一历史对象后，不恢复上次访问的待定或接受回执。实际检查仍由本机 Lean 服务执行；缓存与数值相等都不生成 Lean 接受状态。接口地址跟随 Vite 的 `BASE_URL`。

## 固定弧压缩为何保持圈数

`assertPlanarDiagram` 已要求每个端口恰好接在一条固定弧上。对加入某一平滑的端口图，逐条收缩固定弧只识别该弧的两个端点，既不会连接原先不同的连通分支，也不会分裂原有分支。因而收缩前后的连通分支一一对应。

收缩后以弧为顶点，以局部平滑配对为边。并查集从弧的数量开始，每合并两个不同连通分支就将计数减一；最后加上原图另行记录的独立圆环数。无交叉的空辫仍保留每一条独立闭合股。平滑图绘制继续调用独立的端口追踪算法，原有 `countCircles` 也保留为测试参照。

这段说明是算法正确性的数学解释；本轮没有新增或改写 Lean 定理，也没有将这段 TypeScript 优化标记为新形式化结果。

## 可复现的性能实验

完整原始测量见 [kernel-benchmark.json](kernel-benchmark.json)。冻结的输入版本保存在 `tests/benchmarks/legacy-bracket.ts`，除导入路径与导出函数名外，其态求和实现保持原样。实验对新旧函数逐项比较整个结果对象，再交替执行两种实现，进行 5 轮预热和 21 轮计时。

| 条件或量 | 原版 | 本轮 |
| --- | ---: | ---: |
| 闭辫 | `6; [1,-2,3,-4,5,-1,2,-3,4,-5,3,-2]` | 相同 |
| 枚举态数 | 4096 | 4096 |
| 完整态求和中位耗时 | 31.524 ms | 18.175 ms |
| 每次求和中重复合并固定弧的调用数 | 98,304 | 0 |
| 连续 5 次同闭辫请求的 Burau 计算次数 | 5 | 1 |

该次测量的态求和中位耗时降低约 42.3%。这是此容器中的实测，包含垃圾回收波动，不是浏览器延迟保证或性能门槛。Worker 启动、消息复制和 UI 绘制不包含在这组纯内核耗时内。计数实验使用真实 Worker 调用的同一 `createCalculationEngine`；浏览器 Worker 复用另由端到端用例验证。

计时范围是一整次 `bracketAndJones` 调用，包含图校验、全部状态和结果对象构造；闭辫到端口图的构造在计时外，Alexander 也不包含在这一组计时内。98,304 → 0 是根据原状态循环和弧数复核的精确操作次数，不是采样 profiler 的结果：仅统计每态重复合并固定弧，不包括两版共同进行的一次性平面图校验，也不包括每态可变的平滑边合并。五次闭辫请求使用相同闭辫和图的独立结构副本，比较的是计算服务中的 Burau 调用次数，不能解释成五次浏览器切换的耗时。

环境：Linux、Node.js `v24.22.3`、AMD EPYC 9V74。源结果中的 `measuredAt` 是 UTC 时间。复现命令：

```sh
KNOTLAB_BENCHMARK_WRITE=1 npx vitest run tests/benchmarks/kernel.benchmark.test.ts --reporter=verbose
```

Windows PowerShell 可先执行 `$env:KNOTLAB_BENCHMARK_WRITE='1'`，再执行同一 `npx` 命令。省略环境变量只打印测量，不覆盖报告。

最终只读审计已重新从保存的样本核算统计量，并将冻结的旧实现与原 ZIP 比较：除说明注释、导入路径及函数名外完全一致，共用的精确运算、图模型与原 Alexander 实现未变化。该审计没有重跑计时或覆盖原测量。记录为 `evidence/iteration-01/kernel-benchmark-final-audit.json`；只打印复现结果时运行 `npx vitest run tests/benchmarks/kernel.benchmark.test.ts --reporter=verbose`。

## 数学回归与独立来源

原版先运行 `npm test`，得到 63/63 通过。本轮加入 8 项内核用例后运行 `npm test`，得到 71/71 通过；`npm run typecheck` 通过。后续整包总数以总验收记录为准。

新增用例在 6 股 12 交叉上逐项核对所有 4096 个状态、每个状态的圈数、贡献与前缀和，并与保留的端口并查集及逐层配对 bracket 算法交叉核对。另覆盖非标准循环端口编号、6 股空辫及闲置圆环、XY/倾斜/重建 XY 的同闭辫矩阵复用、股数或符号词变化、无效输入与退化图、有效及篡改的证书窗口。

以下开放原文在本轮核读；只收录链接与原创说明，不复制第三方图或全文：

| 来源与实际定位 | 核对内容 | 与项目约定的对应 |
| --- | --- | --- |
| [Bar-Natan–van der Veen, *A polynomial time knot polynomial*, arXiv:1708.04853v3](https://arxiv.org/pdf/1708.04853)，§4.2，印刷第 8 页 | 未约化 Burau 生成元及 `I−B` 首主余子式 | 正块为 `[[1−t,t],[1,0]]`；余子式按 `±t^k` 解释。本轮未更改该数学公式。 |
| [SageMath 官方 Link 文档](https://doc.sagemath.org/html/en/reference/knots/sage/knots/link.html#sage.knots.link.Link.alexander_polynomial)，`alexander_polynomial` 示例与构造器 Notes | 三股词 `[1,−2,1,−2]` 的八字结、正单交叉平凡结、三股三叶结表示 `[1,2,1,2]` | 对称归一化分别为 `−t⁻¹+3−t`、`1`、`t⁻¹−1+t`。Sage 的该构造器会删除无交叉闲置股，因此不能把其空辫例直接用于本项目的多圆环约定。 |
| [Spherogram / SnapPy 官方文档](https://snappy.computop.org/spherogram.html#spherogram.Link.alexander_polynomial)，`alexander_polynomial` 示例与算法说明 | `Link('4_1')` 的 Alexander 多项式与独立算法来源 | 文档给 `t²−3t+1`，乘单位 `−t⁻¹` 后是本项目的 `−t⁻¹+3−t`。该独立值是文档核对；本环境没有执行 Sage/Spherogram。 |

现有测试还保持七个标准预设的 bracket/Jones/Alexander 参考值、镜像变量反演、RII 窗口和 341 条短三股辫的两算法核对。内部系数仍为 BigInt，Jones 换元只发生在展示层，输入上限仍为六股十二交叉。

## 浏览器验收入口

`tests/e2e/kernel.spec.ts` 包含三个专门流程：

- XY → 倾斜 → XY 时复用空闲 Worker，随后换八字结和平凡结；退化投影清除旧 Jones，但仍可查看当前闭辫的 Alexander。
- 只延迟真实 Worker 消息的交付，验证取消后迟到消息不能恢复旧结果；重新计算和快速换结得到当前对象的精确多项式。
- 模拟 HTTP 延迟，在 RII 请求中途撤销，再恢复。旧请求必须被取消，旧回执不能再次出现。此项仅证明前端回执生命周期，不是一次真实 Lean 接受验收。

本轮已在 Chromium 158、Linux 上执行该文件，**3/3 通过，20.5 秒**。原始输出见 `evidence/iteration-01/kernel-e2e.log`。执行使用 Playwright 配置自带的开发服务器；生产构建复验以整包验收记录为准。

```sh
npm run test:e2e -- tests/e2e/kernel.spec.ts --reporter=line
```

本次通过 `PLAYWRIGHT_EXECUTABLE_PATH` 指定独立 Chromium 158 二进制，容器临时路径不随包发布；通常安装 Playwright Chromium 后直接执行同一 `npm run test:e2e` 命令即可。

## 生命周期复审

专项测试之后，另检查了 `useCalculation` 的 effect 与清理分支。当前实际调用中的输入引用不变时，普通 React 重绘不会启动新任务。开发环境若启用 StrictMode，第一次挂载的 Worker 会在清理时终止，再由第二次 effect 启动；这是 StrictMode 的预期检查，清理递增的序列号会使第一次回复失效。当前应用入口本身没有启用 StrictMode，不能把这项代码复审表述为一次 StrictMode 浏览器实测。

取消或快速换输入时，清理先使旧请求号失效，新 effect 再终止忙碌的 Worker；晚到消息不能回写当前状态。`diagram` 缺失时，主工作台的 `allowBraidOnly=true` 只请求当前闭辫的 Alexander，普通要求图的调用不启动计算。空闲 Worker 留存的缓存有明确上限，所属组件卸载时会终止；没有发现跨输入泄漏结果或持续占用 CPU 的悬空任务。

## 发布边界的覆盖复审

生产验收前再次对照代码路径和现有测试，没有为已有同等断言的边界重复添加测试。

| 边界 | 可复用的测试与证据 |
| --- | --- |
| 超过 JavaScript 安全整数范围的精确系数 | `tests/unit/mathematics.test.ts` 使用 `9007199254740993n`，核对平方、零项消去及 JSON 字符串往返；内核没有转为浮点系数。 |
| 空字保留每条闭合股，空图有别于一圈 | `mathematics.test.ts` 核对 0 圈拒绝、1/2/3 圈；`calculation.test.ts` 核对 6 股空字与带 4 条闲置股的逆交叉对均为 `δ⁵`。真实 HTTP 例另接受 1 圈、3 圈及带闲置股的单态。 |
| 6 股、12 交叉和 4096 态 | `calculation.test.ts` 对全部状态及前缀和核对原实现、独立端口圈数和逐层配对 bracket；`mathematics.test.ts` 保留 13 交叉与非法生成元拒绝测试；真实 HTTP 例也包含上限输入。 |
| 非 XY 图不假称原闭辫层一一对应 | `tests/e2e/course.spec.ts` 的倾斜及退化投影流程、`knowledge-workbench.spec.ts` 的矩阵联动流程核对没有虚构的层选择；新真实 Lean 浏览器流程确认切换倾斜投影后撤下单态核验入口。 |
| 同一对象的几何与精确代数 | `mathematics.test.ts` 对全部标准结和所有采样档逐端口核对 XY 图；倾斜图按真实端口求和，退化投影不沿用旧 Jones。 |
| 回执必须来自当前对象的实际检查 | `kernel.spec.ts` 以模拟传输测取消竞态；`real-lean.spec.ts` 使用生产预览和实际 checker 测 20 份 HTTP 输入及 RII、AAA/ABA 界面回执，两类证据明确分开。 |

真实生产 HTTP 专项 **3/3 通过**，详细条件、命令及原始证据见 [lean-verification.md](lean-verification.md)。整轮生产前端与解压后验收的最终计数以总验收记录为准。

## 本轮保留的边界

缓存只覆盖同一个 Worker 中最近一次闭辫，不跨标签页、不持久化、不绕过输入校验。终止正在计算的 Worker 会同时丢弃其缓存，这是保持取消及时性的有意选择。

数值投影仍必须通过既有退化检查；非 XY 的有效图可按其真实端口平滑，但不能据此宣称与闭辫层或 Lean 单态证书已建立对应。本轮没有扩张 RII 窗口、RI/RIII、任意 PD 导入、Alexander 形式化或完整 Jones 的实时证书范围。
