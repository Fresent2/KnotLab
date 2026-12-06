# Iteration06 Lean 验证记录

## 固定环境与源码

- Lean：`leanprover/lean4:v4.24.0`，来自 `formalization/lean-toolchain`。
- Mathlib：固定 `v4.24.0`，来自 `formalization/lakefile.toml` 与锁定manifest；未升级版本。
- 当前正式源码SHA-256：`e658d3ce00e7cff1b1343ef4b2f293c66413b67019279b5525e9bc46965ba0d6`。
- 原始基线审计：`evidence/iteration-06/lean/baseline-audit.json`，410声明/246 theorem。
- 当前审计：`data/knowledge/lean-audit.json`，416声明/251 theorem；公理白名单仅 `propext`、`Classical.choice`、`Quot.sound`。

开发恢复复用了已在环境中存在、与固定版本匹配的Mathlib构建缓存，未替换或改写输入包的原正式源码。新模块依赖的 `Mathlib.Tactic.Module` 实际构建后，LocalSkein以警告视为错误选项通过Lean检查。可复用缓存不是新的数学证明证据，项目源码仍由Lean实际核验。

## 已完成的真实开发验证

执行 `LEAN_NUM_THREADS=2 npm run formal:verify`，原始日志保存在 `evidence/iteration-06/lean/formal-verify-development.log`。它完成Lake目标构建、实际类型/依赖导出、公理审计及三个执行检查器的回归：

| 检查 | 实际结果 |
| --- | --- |
| Lake build | 3023个构建任务完成，LocalSkein和顶层KnotLab真实编译 |
| 正式声明导出 | 416声明，其中251 theorem |
| RII检查器 | 8个正反证书案例通过 |
| 单平滑态检查器 | 9个接受案例、12个篡改拒绝 |
| Fox实际CLI | 9个接受案例、33个拒绝案例 |
| Fox可执行文件SHA-256 | b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f |

LocalSkein的五条定理均来自实际elaborated声明。反向交叉定理复用已有BraidState证明，三层展开用非交换分配律及中央标量整理，RIII系数消去使用ab=1；没有sorry、admit或项目自定义逃避证明公理。完整代码、实际类型、imports和全部公理在定理页默认折叠展示，并可下载真实完整模块。

## 自然证明数据与浏览器核对

`tests/unit/reading-math.test.ts`、`theorem-registry.test.ts`、`proof-audit-iteration06.test.ts` 的开发组合实际16/16通过：包括显式KaTeX严格解析、全部旧陈述/假设保护（唯一端口映射术语修正除外）、真实类型与源码位置、15条自然补全/9条已有Lean补全/5条技术theorem的分离计数及未完成依赖。

开发浏览器使用真实Chromium 158.0.8127.0，Vite独立4266端口。8个定理相关流程首轮7个通过；唯一失败来自新增测试错误要求pretty-printer保留参数名 `sandwichE`。修正为核对实际蕴含前提 `e * f * e = e` 和 `f * e * f = f` 后，该项真实重跑1/1通过。保留首轮及补跑日志：

- `evidence/iteration-06/proof-reading-development.log`
- `evidence/iteration-06/proof-reading-development-r3-recheck.log`

这些流程实际核对默认Lean折叠、完整模块下载的逐字节一致、van Kampen图解/页内导航、Jones的D依赖跳转、长证明原生滚动、手机无页面横向溢出、阅读位置返回及原暗色主题。开发回归不伪称最终生产发布验证。

## 最终发布与独立解压的边界

最终发布Lean日志文件现已生成：`evidence/iteration-06/lean/formal-verify-release.log`。发布门禁是否全部成功须与根验证报告及该原始日志一起核对；本生成器不通过“文件存在”推断命令成功。

独立解压重建、正式生产E2E及发布摘要以 `docs/iteration-06/VALIDATION.md` 和它引用的原始日志为准。浏览器的静态模块审计与当前用户输入得到实时Lean接受回执分别标记；新LocalSkein不增加RIII实时检查器支持。

教师和学生真人试用均为0，尚未获得真实教学效果反馈。
