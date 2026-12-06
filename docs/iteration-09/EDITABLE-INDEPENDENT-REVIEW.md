# 当前自由图同图推导：独立源码审查

审查日期：2026-12-05。审查者：本轮负责 Alexander 自然证明与教材的另一项目代理，未参与所审同图输入/Worker/UI实现。本次仅阅读源码和既有运行证据，未修改运行时或测试，也未把代理审阅计为真人试用；真人参与人数为 0。

## 结论与两处已修正的文案问题

在现有 640 点、4 分支、12 交叉预算内，**已确认输入的 Jones 和 Fox 两条路线使用同一次 Worker 调用中最终提取的同一个 Diagram 实参**。没有发现自由图被预设闭辫、旧三叶多项式或导入答案替换的代码路径。选中状态的闭环沿真实弧连接，Fox 高亮使用真实欠弧分组；余子式保留原行列，负字母显示下降后的层号，零交叉与单卷曲空方阵有明确分支。

这一结论不等于已形式证明整个数值几何到拓扑不变量的链，也不等于一般二元 Kauffman 求值器。最后一项仍只有独立固定例。

审查提出两处可具体修正的文案问题，已通知主代理与实现代理，由主代理修正；本审查者随后重新读取实际文本，确认以下修复。本审查者没有改动运行时或测试：

1. **固定文献三叶与当前自由图的指代。** 首次审阅时，InvariantHistory.tsx 的固定三叶段写“与本页当前12点正三叶图的实际 Jones 结果对照”。当当前来源为八字或五叶、用户进入历史路线时，这个“当前12点”不成立。该组件读取固定研究数据，没有偷偷给当前自由图求二元 F；问题在指代准确性。**修复后复核：**正文已写“独立保留的固定12点正三叶参考图”及“与当前编辑输入无关”，且不声称从该参考图自动提取二元 F。
2. **“提取一次”的字面含义。** parseDrawing 内部会调用 analyzeDrawing 做合法性检查，calculateDrawing 随后再次调用 analyzeDrawing 并将其最终 diagram 同时传给两引擎。因此“在同一次 Worker 调用里重新提取并共用同一 Diagram”准确，“整个 Worker 只提取一次”的字面解释不准确。这个重复校验不破坏同图绑定，也不是把某一路换成预设。**修复后复核：**可见文案已改为构造交叉/四端口/弧并共用同一 Diagram；下载 scope 明确写“同一次 Worker 调用中的同一个 Diagram”。

两处问题均已在实际源码中消除，没有改变有限计算算法。主代理还在既有12交叉浏览器用例末尾增加历史页的固定参考隔离断言；本次仅阅读该断言，不冒称已经执行修改后的测试。冻结候选的生产复验仍由最终验证记录给出。

## 1. 实际读取的实现路径

仓库没有 packages/worker-engine/drawing.ts。实际路径及职责如下：

| 文件 / 函数 | 实际作用与检查结论 |
|---|---|
| apps/web/src/drawing.worker.ts | 接收有界 requestId、requestKey 和绘图，调用 calculateDrawing，并将同一身份随结果返回。 |
| packages/polynomial-engine/drawing-calculation.ts / calculateDrawing | 解析当前几何、重新提取最终 Diagram、验证完整 inputKey，然后依次调用 bracketAndJones(diagram) 与 foxAlexanderOfDiagram(diagram)。 |
| apps/web/src/components/drawing-invariant-input.ts | 复制有界输入，拒绝缺少上下穿确认与退化输入；保存独立 intent、sourceRevision、完整 inputKey 和 diagramKey。显示缩放不修改这些对象。 |
| apps/web/src/components/invariant-route-model.ts | 固定参考单独创建；真实生成弧索引直接来自 Fox 呈示；余子式索引映回原行列；二元辅助计算仅实现明确固定规则。 |
| apps/web/src/components/InvariantRoutes.tsx | 按来源/意图挂载计算页，撤下失效输入，消费同一次 Worker 的结果与真实中间量。 |
| apps/web/src/use-drawing-calculation.ts | inputKey、请求 nonce、Worker 身份与递增 sequence 共同隔离取消、重试和迟到结果。 |
| apps/web/src/components/DiagramView.tsx | 从原投影路径、端口、弧索引画生成弧与实际平滑闭环；不能可靠绘制时显示错误。 |
| apps/web/src/components/DrawingWorkbench.tsx 与 App.tsx | 明确发送当前快照；开始编辑、导入、撤销/重做时撤销旧同图意图。 |
| apps/web/src/use-drawing-fox-certificate.ts | 接受回执绑定当前不可变 claim，取消/卸载中止旧请求；成功还须服务器返回正确 theorem 与 inputKey。 |

还阅读了现有 drawing、diagram、bracket、diagram-wirtinger、fox-alexander 核心及对应新单元/浏览器测试，以核对调用语义。本次没有把测试中的期望值当作源码正确性的替代证明。

## 2. “同一 Diagram”的准确含义

createInvariantDrawingInput 经 parseDrawing 构造新的绘图对象。parseDrawing 仅复制绘图格式允许的字段，不把导入文件中的 polynomial、result 或 accepted 等附加数据作为计算输入。它还对所附保存 Diagram 重新核对，因此带旧答案的文件不会直接进入展示分支。

calculateDrawing 的顺序可直接从函数正文确认：

1. parseDrawing(input)，重新检查并复制当前绘图。
2. analyzeDrawing(drawing)，要求存在有效 projection。
3. 取该 projection 的唯一局部变量 diagram。
4. 要求 drawingInputKey(drawing, diagram) 严格等于本次 requestKey。
5. bracketAndJones(diagram)。
6. foxAlexanderOfDiagram(diagram)；若 Fox 不适用，保存具体 alexanderError，保留可用 Jones。

两个引擎的实参是相同局部对象。UI 的 reference.diagram 是主线程此前重建的绑定副本，不能称为跨 Worker 的同一个内存对象；完整 inputKey 对原点 ID/坐标、闭合/方向顺序、上下穿确认、交叉方向及全部弧逐项绑定。Fox 结果中的 diagramKey 又用于页面一致性提示。

只有固定参考路径会传 referenceExample='trefoil'。当前自由图明确传 undefined。即使传入参考名称，额外 Burau/接线对照也必须满足原固定绘图完整 inputKey 一致，而且结果的 scope 明确写固定例；它从未替换前面已经算出的 Jones 或 Fox。

## 3. Jones 状态与真实闭合路径

bracketAndJones 对当前交叉数枚举全部 $2^n$ 个 A/B 状态，保留每态选择、圈数、贡献和部分和。分页只对DOM展示做 slice，不裁减计算或下载账本。

准备圈数计数时先收缩每条固定 Diagram 弧，再按所选平滑连接其两端；收缩图边保持连通分支数。12 交叉下弧数为 24，当前 Uint8Array 索引范围足够。这一结论依赖保留交叉预算，不能据此取消上限。

页面绘制并不只画合成小圆。SmoothingStateView 的另一条路径调用 traceSmoothingCircles，按“真实外部弧—选中局部配对”交替遍历。实际 SVG 对每步使用该弧沿原折线的点列，必要时反向，再在局部盘中接到下一段，最后闭合。没有交叉端口的独立圆直接使用原完整路径。绘制所得圈数还与状态账本的 expectedCircles 比较。

局部盘会逐步缩小并检查四个不同端点、相关分支和端口顺序。若无法可靠形成局部区域，组件显示明确错误，不把假圈图作为成功结果。这里仍是浮点显示构造，不能据此升级一般平面几何的 Lean 证明。

Jones 换元使用内部 A 指数，页面清楚显示 $m\mapsto-m/4$。点击最终项时先减去 writhe 校正的指数，再查全部真实状态在该原指数的贡献；因此没有用一张预设态表解释编辑后的答案。

## 4. Fox 生成元、矩阵和负字母

wirtingerOfDiagram 从每个下穿出端沿有向弧行进，上穿时继续直通，到下一下穿入端终止。它记录实际 arcIndices 与 ports，检查没有重复归属或遗漏端口/弧。invariantArcGroups 直接把这些 arcIndices 交给 DiagramView，而不是按三叶外形手绘三条颜色曲线。

DiagramView 根据原弧端口查实际投影命中，沿该分支的真实折线区间画出所有组成段；下穿处仅裁切显示间隙，上穿保持继续。超过三个生成元时颜色会循环复用，但各 x 标签、点击分组和选择身份仍独立。颜色不能单独作为唯一生成元编码，应同时读标签与当前选择文字。

每个关系保存 crossing、over、underIn、underOut 及原四字母顺序，重复角色不会丢弃。逐字算法记录“此前前缀”与“之后前缀”：正字母贡献 $t^p$，负字母贡献 $-t^{p-1}$，下一层号为 $p-1$。UI使用记录值，不把负字母仍画在旧层 $p$；同列贡献由Laurent加法累积。

完整矩阵选择把关系索引映回其实际 crossing，把列索引映回实际生成弧。余子式的 columns 排除原 deletedColumn，originalMinorCell 同时排除原 deletedRow 再映射回完整矩阵。页面头标保留原 C/x 标签，行列式首行展开也用同一映射；没有把删行列后的索引当作新图编号。

本次UI沿旧检查器约定固定删最后行列；一般任意合法余子式的自然证明见既有 alexander-cofactor-theorem。UI只消费有限计算，没有把 FoxCheck.check_sound 冒称该一般定理。

## 5. 零交叉、单卷曲和多分支

零交叉有效单圆的 Fox 呈示保留一个生成元且没有关系。ZeroCrossingFoxRoute 六个步骤明确写出：

- 完整矩阵是 $0\times1$；
- $C_2=0$，一边界乘 $t-1$，故绝对 $H_1=0$；
- deletedRow=null，没有虚构 C1；
- 删唯一生成元列得到空方阵，零模阶理想为整个环；
- 空行列式按独立零阶约定为1；
- 没有非零矩阵格可用于改系数实验，因而不显示该反例按钮。

生成弧高亮在这一单分支特例使用真实孤立分支0。一个 RI 卷曲的圆另走一行一列矩阵路径，删后空方阵不会调用不存在的格子或第一行展开。

Fox 的单分支限制由实际 Diagram 连通性检查，不仅依靠界面中的分支文字。对Hopf或无链接双圆，Jones仍可用，Fox返回单分支限制原因，界面不显示Alexander值或Fox证书。这与数学一般单结余子式的对象范围相符。

## 6. 输入失效与迟到结果

App 每次明确发送都会增加 intent；相同几何的新发送也得到新组件 key，不复用旧选中项或回执。参考输入与当前输入使用不同 key，固定参考仍独立保留。

DrawingWorkbench 在开始拖点、提交模型、切换上下穿、导入、撤销和重做时调用 beginInputIntent。撤销当前意图后，InvariantRoutes 不挂载旧计算子树，而显示重新发送提示。开始导入就先撤下旧结果；读取完成还要同时匹配 importSequence 和 activeRef。取消导入或另一次输入增加序号，旧文件回调不能覆盖新模型。

Worker 回包须匹配 sequence、Worker 实例、activeKey、requestId、requestKey；展示结果另外匹配 requested nonce。取消之后同一个 inputKey 的重试不会复用旧nonce。组件卸载又终止Worker，因此相同几何的新意图不能接收前一个意图的迟到结果。

Fox接受状态仅属于当前 claim 对象。核验取消或组件卸载会中止请求；迟到结果还须通过 activeClaim 与当前controller检查。实际接受须返回约定 theorem、同一 inputKey 和成功HTTP状态。这是请求生命周期绑定，不能替代真实服务器/原生Lean检查器的可信边界。

## 7. 二元 Kauffman 固定例隔离

KauffmanRoute 不接收当前 Diagram 或Fox/Jones结果，只演算单圆值、显式正负卷曲因子、writhe校正与额外圆系数。其 scope 明确说没有任意输入的二元求值器。自由图来源的二元标签页还显示“没有为这次自由绘图求二元 F”。

四个局部图使用完全相同的盘外路径与端口坐标，只有盘内交叉/平滑不同。无向四图与额外有向卷曲示例分别说明；原始和式、正负卷曲和Jones代换的环条件保留。没有新增 F→Alexander 特化箭头。

InvariantHistory 另从08固定研究记录读取文献三叶式。它确实不是当前自由图求值；首次审阅发现的“当前12点”指代问题现已按本文件开头记录明确修正。

## 8. 运行证据如何使用

本次是只读代码审查，没有重新执行或制造任何接受回执。已阅读以下此前真实开发运行日志，并对照其测试正文检查它们覆盖什么：

- evidence/iteration-09/editable-route-dev/current-input-v6.log：7 passed，54.3秒；包含真实鼠标同图输入、当前Fox实际接受/改系数拒绝、真实回执的延迟释放、空矩阵/链环边界、12交叉分页、迟到文件与真实Worker结果。
- 同目录 firefox-v2.log：1 passed，15.2秒；实际Firefox中的当前五交叉图、原行列映射、390px深色和输入撤销。
- 同目录 collected-exit-codes.json：保存对应实际退出码，也保留早先启动/中间类型失败及后续成功记录。

这些日志属于开发验收。最终冻结后的生产、静态根/子路径及独立解包复测仍以总 VALIDATION 为准。本审查没有将浏览器自动化或代理审读计为教师/学生反馈。

## 9. 通过范围与继续保留的限制

本审查通过的是：有界、已确认、非退化自由绘图快照的同Diagram计算绑定；真实态/弧/行列/前缀来源；0/1交叉与多分支分流；输入/请求生命周期隔离；明确限定的二元固定示例。未发现阻止这些有限能力使用的计算或数据替换缺陷。

仍不覆盖一般数值投影的形式完备性、一般空间结的拓扑不变性证明、任意二元Kauffman求值、超预算输入或所有可能设备。旧浮点几何阈值、单结Fox范围、实时6交叉/5阶/256KiB证书范围必须保留。

## 修复后复核的文件身份

以下SHA-256由实际文件字节计算，已包括主代理修正后的两个页面文本，并在本次复核重新确认。若后续修改，应保存补记与新哈希，不能把此次阅读冒称为未经检查的新源码审计。

| 文件 | SHA-256 |
|---|---|
| apps/web/src/drawing.worker.ts | a5fd696300ce6e4b89f80a98bd8b1d485167a2ceff4540d3d1cda025337d0beb |
| packages/polynomial-engine/drawing-calculation.ts | 38d3e31a18286e4b368f3c9c7688710df3208194c567de0a916331800ac414d8 |
| apps/web/src/components/drawing-invariant-input.ts | 03556ee4b64f4ca25625150e58a1c8a1f300867139001f1ecfb756cdee9311a5 |
| apps/web/src/components/invariant-route-model.ts | 36e4e4a0f8ac677759152c7a7f7ed836a06e845007498fb87d5e7af9a9624df5 |
| apps/web/src/components/InvariantRoutes.tsx | 884416e796cfd51aa82c93164f0c5902fae4c4bf47cac43c77f900b823f84b5d |
| apps/web/src/components/InvariantHistory.tsx | 161f163227ca68a30e411d9dfc6a6dc290f18d4a3f8d79a316e4a580d2e89016 |
| apps/web/src/use-drawing-calculation.ts | b0b72ba63bccca7f69debe486a07511ad016f8c7f9ff2dc4f9e381fd8df9f05d |
| apps/web/src/components/DiagramView.tsx | 5f52ba1def78afbd82b62480aeb7e61c8f6e5c76764f9fcded9f4539aec3d058 |
| apps/web/src/components/DrawingWorkbench.tsx | 201074b2d6f1e13963eab1ebd0f13f87e215d9b6b37e4d498bddefdffc3d6069 |
| apps/web/src/App.tsx | d62dea7a95d076f5551b6972de6b38d1615dd3228c4188b615a01b8619088a17 |
| apps/web/src/use-drawing-fox-certificate.ts | 8f985a1eb38b8fdb1043e18d975cc0226bb86510e0baef73a33caa2ff74b68a6 |
| packages/polynomial-engine/bracket.ts | 48e3bce575d17a0deeb8e93dbd4cdb49b24226a8e0e52218360b238831b2203d |
| packages/surgery-engine/diagram-wirtinger.ts | 96255dd5603edfc2060e0686eb747c0f9829b0d98be13f972ccb2dc78fa434dc |
| packages/polynomial-engine/fox-alexander.ts | 24659835a372831c1327c81fac067004cc71b8584e3c5d881fddd49d6ac9834f |
