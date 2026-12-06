# Iteration 07：空间证据 UI 与 Worker 独立审查

审查者为数学内核代理；未编写或直接修改本轮 UI 文件。真人参与数为 0。本报告是对实际源码的独立只读审查；生产浏览器交互回归由根代理另行执行，不能把本报告当成重复运行整个 E2E 的证据。

审查文件：`spatial-evidence.worker.ts`、`use-spatial-evidence.ts`、`SpatialWorkbench.tsx`、`SpatialEvidencePanels.tsx`、`SpatialCanvas.tsx`，并查看针对发现问题新增的实际测试代码。

**结论：发现两项实际 UI 状态问题，均已由根代理修正，本代理复读最终源码确认修正。当前抽查范围内未发现剩余的数学授权/身份绑定阻断问题。**

## 发现 UI-01：文件读取在 Worker 之前也会迟到

初稿 `importEvidence` 在 `await File.text()` 前后只比较数学 key。safe 与 uncertain 示例的起点 xyz 相同；若文件读取在该期间延迟，切换这两个示例或开始同几何的新目标后，旧 key 仍匹配。既有 Worker reset 只能取消已经开始的 Worker，无法取消尚未完成的旧文件读取。因此旧 Promise 可以在新意图之后重新启动旧复核。

根代理已为 motion/projection 分别增加 read intent ref：每次读取捕获递增 token；切换示例、清理、开始新目标、取消、重新生成/复核及相关数学身份改变都会使旧 token 失效。读取成功或失败后均先检查 token，再核对当前数学 key。异步完成也不强行重新打开已被用户关闭的面板。

已复读上述代码以及新增 `spatial-evidence-worker.spec.ts` 回归：测试先执行原始 `File.text()`，只延迟它的真实结果；切换到同 xyz 的另一个示例后释放结果，断言没有启动旧 Worker，之后新请求仍取得真实 uncertain。测试没有伪造证据计算结果。实际运行状态以根代理的 E2E 日志为准。

## 发现 UI-02：匹配终点不等于已认证应用

初稿 MotionWitnessPanel 的 applied 只检查当前 key 等于见证的 after key，未要求结果为 certified。正确的 blocked 报告也可以被复核接受，并且两端可以都是有效模型；在它的终点导入该报告时，不应显示绿色“已应用经过检查的移动”。

最终 applied 明确要求 `result.status==='certified'`，并将文案改为“当前模型与这份已认证路径的终点一致”，另外说明导入文件不证明本会话实际执行过该路径。本代理已核对实际最终源码。

新增浏览器回归先用普通编辑到达 blocked 示例的合法终点，再导入真实 blocked 证据；断言 current=true、status=blocked，并且不存在 motion-applied。随后篡改状态/删除碰撞的导入必须被拒绝。运行证据另见根代理日志。

## 已核对的关键边界

| 项目 | 源码行为与审查结论 |
|---|---|
| accepted 与 certified | recheck 的 accepted 表示报告忠实。面板应用按钮另需 certified；真正 applyMotion 再查 certified、before key 以及按请求重建后的 after key。blocked/uncertain 均不能应用 |
| 完整 Worker 核验 | Worker 重新解析原模型、核对 bindingKey，生成后再次完整 recheck；不采用保存的 accepted 字段 |
| 同几何不同目标 | hook 的 request nonce、每次 effect 的 sequence、Worker 实例身份与请求 ID 共同隔离；旧目标不能因几何 key 相同而挂到新请求 |
| 同 xyz 示例切换 | clearEvidenceRequests 同步 reset 两个 Worker 和结果，并使文件 read intent 失效 |
| 取消/超时/错误 | cancel/reset 同步增加 sequence 并 terminate；30 秒超时、构造错误、onerror、onmessageerror 分别有失败反馈，未修改模型 |
| 数学身份 | motion 绑定只含 xyz/连接/方向的 geometry key；projection 绑定 xyz/方向和有效数学投影。颜色、显隐及锁定模式相机不使运动见证换对象 |
| 跟随投影 | 解锁相机变化同步投影角；projection key 改变，旧投影证据被标为过期，不能高亮到新图 |
| 撤销/重做 | 见证保存独立于历史帧；只在当前帧恰为 before/after 时标为相关。应用后撤销/重做可以查看同一真实路径，不把不相关模型标成当前 |
| 文件预算 | 导入先检查真实 File.size≤2,000,000，再在 Worker 内做有界规范 JSON 与原模型复核。运动和投影导出均采用紧凑 JSON，符合 160 点最大示例的文件体积 |
| 实际边高亮 | 证据边表来自定向真实空间边并保留 ID。投影选中使用 evidence.edges 中实际 over/under。碰撞用 time 对运动端点插值到碰撞时刻，静止端点保持原值；不把起点边误画成碰撞时刻边 |
| 退化位置 | 零长边可不画零长度圆柱，但保留碰撞点球标记。相邻重叠的内核见证已将标记放到非法重叠的固定 anchor，避免只标允许共享的 V(t) |
| 显示与数学 | 隐藏仍参与核验；证据可显示其真实阻挡边。显示管径和颜色没有进入精确几何 key |

完整扫掠发生在 Worker 的放手后请求，不在 pointermove 上同步执行。移动中的临时 draft 不被当成已经应用的模型；真正应用仍有独立确认和起点身份门槛。此处认证的路径是声明的直线段，不是鼠标实际绕行轨迹。

## 未由本报告声称的内容

本代理未重跑全浏览器套件、真实 Lean 或发布独立解包，也未声称真人教学验证。另一个实际 Chromium 性能实验直接运行了当前 Worker 源文件，证明该有限固定输入路径可执行，时间与输入保存在 `browser-spatial-budget.json`；这不是 UI 操作覆盖率或帧率保证。
