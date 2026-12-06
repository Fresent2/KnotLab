# Iteration07 · Lean验证

## 固定工具链与实际开发构建

Lean与Mathlib均固定4.24.0。工具链来自官方Lean4.24.0 Linux发行包；依赖按lake-manifest固定版本恢复。下载哈希/恢复日志在本轮evidence。项目源码由实际Lake核验，依赖缓存不算新项目证明。

首次07正式开发命令 `LEAN_NUM_THREADS=2 npm run formal:verify` 已退出0，日志 `evidence/iteration-07/lean/formal-verify-development.log`。SixPort在此构建中实际编译，随后导出声明、类型、直接依赖、公理并执行CLI回归。3024个Lake任务包含已恢复依赖及C对象，不能写成3024个新Lean项目模块。项目正式源码文件数为46（含顶层/Main/Audit）；实际重新编译范围以日志逐项为准。

| 验证 | 首次开发结果 |
| --- | --- |
| Lean固定版本 | 4.24.0 |
| Mathlib固定版本 | v4.24.0 |
| 项目审计 | 444声明，271 theorem；比06新增28声明、20 theorem |
| RII CLI | 8个正反案例通过 |
| 单平滑态 CLI | 9接受、12拒绝 |
| Fox CLI | 9接受、33拒绝 |
| checker SHA-256 | b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f |
| 初次开发sourceHash | e4ab87d681bd83875c6bdc19e5fe3bfcfab121094d920e2bfc6e3bf20208c044 |

当前导出审计：470声明/287 theorem，源码SHA-256 `91e10a0a958b825aa3d8986e899080f1ff7667850b51f3a3f6eca35ff043536d`。实际接口增强后的第二次完整命令也已退出0，日志为 `evidence/iteration-07/lean/formal-verify-layers-development.log`：470声明/287 theorem，SixPortLayers及顶层实际编译，3027个Lake任务完成；全部公理及原三类CLI回归再次通过。源码哈希为91e10a0a958b825aa3d8986e899080f1ff7667850b51f3a3f6eca35ff043536d，checker字节保持不变。第一轮444/271快照另存development-six-port-audit.json，未用后来的数量改写首轮记录。

公理白名单仅propext、Classical.choice、Quot.sound。Audit遍历全部项目声明拒绝自定义axiom/opaque及含sorry的类型/证明项；正式目录另扫描sorry/admit及自定义axiom/opaque声明；noncomputable定义本身不是禁项，也不被当作逃避证明。有限计算使用Lean内核decide及已证明的连通商桥接，没有调用外部布尔答案代替证明。

## 注册表与自然证明验证边界

新自然补全4项、教学分母100不变；完整匹配Lean仍48。结构校验保护所有原数学陈述、除明确Fox术语勘误外的假设、实际类型/位置/哈希以及依赖无环。本轮严格KaTeX、注册表、保留06历史契约和新07边界专项实际20/20通过，日志为 `evidence/iteration-07/proof-unit-development.log`。测试可以捕获字符串和结构不一致，不能替代数学语义审查。

## 最终发布与独立解压

本生成器不以日志存在推断成功。最终正式源码/二进制、真实生产浏览器与独立解压重建以 `docs/iteration-07/VALIDATION.md` 和所列原始日志为准；开发构建不冒充尚未执行的发布门禁。新RIII模块未改变现有CLI支持范围，静态模块审计与当前输入实际接受回执分别标记。

真人教师/学生试用均为0。
