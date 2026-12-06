# Iteration08 · Lean 开发与范围验证

本文件保留证明代理实际执行的开发阶段Lean检查，并追加根代理正式主目录复验的只读核对。浏览器回归与独立解包验证使用各自的回执。全部记录均来自本轮实际命令，没有把总Lake任务数当成新编译的项目模块数。

## 环境及输入基线

Lean 与 Mathlib 固定为 **4.24.0**。工具链路径是 `/workspace/scratch/5b2ca3ecb71a/toolchains/lean-4.24.0-linux/bin`。第三方 `.lake/packages` 缓存复用固定版本依赖；第一次项目构建前，本轮 `.lake/build` 不存在。

保留 Iteration07 的 43 个 `KnotLab/*.lean` 数学模块原始字节，新增 `KnotLab/Kauffman.lean`。接线修改限于顶层 `KnotLab.lean`、`Audit.lean` 与 `scripts/formalize.mjs`。因此当前是 44 个 KnotLab 数学模块，连同顶层入口、Main、Audit 共 47 个 `.lean` 文件；这些文件数不是教学定理数。

## 实际命令

| 顺序 | 命令及退出码 | 实际含义 | 日志 |
| --- | --- | --- | --- |
| 1 | `LEAN_NUM_THREADS=2 lake build`，0 | 新 Kauffman 文件尚未导入。43 个旧 KnotLab 模块以及 Main、顶层入口共 45 个项目 Lean 目标实际建立；共 3027 个 Lake 任务包含依赖、缓存及其他构建任务。 | `evidence/iteration-08/lean/baseline-lake-build.log` |
| 2 | `LEAN_NUM_THREADS=2 lake env lean -DwarningAsError=true KnotLab/Kauffman.lean`，0 | 新模块第一次严格检查成功，输出 0 字节。 | `evidence/iteration-08/lean/kauffman-first-strict-check.log` |
| 3 | `LEAN_NUM_THREADS=2 npm run formal:verify`，0 | 导入新模块后正式构建、Audit 与三个既有 CLI 测试组通过。3028 是 Lake 总任务数，不能称为 3028 个新编译模块。 | `evidence/iteration-08/lean/formal-verify-kauffman-development.log` |

正式验证的 CLI 结果为 RII **8** 个案例，平滑证书 **9 接受 / 12 拒绝**，Fox 证书 **9 接受 / 33 拒绝**。它们验证各自既有协议；没有新增一个二元 Kauffman 当前输入检查器。

### 根代理的正式发布构建复验

根代理随后实际执行 `npm run formal:verify` 并报告退出0，正式日志保存在 `evidence/iteration-08/lean/formal-verify.log`。证明代理只读核对该日志末尾，确认导出 **479声明 / 293 theorem**、RII **8**、平滑 **9/12**、Fox **9/33**，新模块6项theorem的公理仍为下述标准集合，checker哈希仍相同。

上表三个开发阶段日志原样保留，不用正式日志覆盖或冒充它们。这个复验发生在主工作目录；它不是独立解包重建。后续独立解包形式构建应使用自己的新日志及对应报告，不能因这里通过就预先记为成功。本次最终数学审读未启动另一份Lake任务。

### 冻结后的独立解包构建

随后根代理在全新 `iteration08-independent-01/KnotLab-Iteration-08` 中执行正式构建。项目 `.lake/build` 起始不存在，仅复用逐项检查固定提交的第三方 `.lake/packages` 硬链接缓存。`formal:verify` 从 **07:44:09.205055 UTC** 到 **07:46:10.635306 UTC**，耗时 **121.430秒**、退出0；全部项目模块和检查器真实重建。仍导出479/293，CLI仍为8、9/12、9/33，检查器SHA保持一致。

这次独立原始日志是 `evidence/iteration-08/independent/logs/formal-verify.log`，完整命令回执为同目录 `build-gates.json`；不改写前述开发日志。之后全部生成数据和生产dist也逐字节通过冻结检查，详见 [INDEPENDENT-UNPACK](INDEPENDENT-UNPACK.md) 与 [VALIDATION](VALIDATION.md)。

## 实际导出

| 项目 | 输入07 | 当前08 |
| --- | ---: | ---: |
| 公开审计技术声明 | 470 | 479 |
| 其中 theorem | 287 | 293 |
| 本轮增量 | — | 9 声明 / 6 theorem |
| 旧 KnotLab 数学模块原字节保持 | 43 | 43 |
| 旧审计记录逐项保持 | 470 | 470 |

新 theorem 的实际公理只涉及 `propext`、`Quot.sound`；项目白名单仍为标准三项。`Audit.lean` 检查全部项目声明的种类、类型/证明中的占位项，以及公开目录各声明的公理依赖；`formalize.mjs` 还进行源文本与核心声明检查。没有放宽门禁，也没有新增自定义公理或 opaque。

本次源码 SHA-256：

`ba23453e372f6e7672ebb05f0731537232801afaee1800d210f9aff6f7f77bc1`

新 `Kauffman.lean` 文件 SHA-256：

`107f463ab05897afd840bd1f8fb373997ba14277b8ec011b0b1d2c1b2a7a75ee`

实际 checker SHA-256：

`b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f`

checker 与输入07相同，因为新增系数定理不改变既有 CLI 行为。形式源码哈希变化并不要求执行文件变化。

## 基线快照的竞态与修复

第一次增量提取发现保存的 `baseline-audit.json` 已是 479 项，因而“预期新增 9 项”的断言失败。原因是另一初始化步骤与正式审计导出并行，把可变的08审计文件复制到基线位置。此失败保留在 `evidence/iteration-08/lean/baseline-correction.json`。

修复只将该快照恢复为独立输入07的原始 `lean-audit.json` 字节，没有修改07或当前形式源码，也没有放宽新增计数断言。随后重新比较得到旧470项完全相等、新增9项/6 theorem；`kauffman-declarations.json` 保存提取结果。这一过程说明最终基线来自输入07，不来自08可变工作文件。

## 数学语义与测试边界

本轮核心命题是任意交换环中的条件系数定理。卷曲律显式作为假设，writhe 变化显式写在结论参数中。自然中文与实际 Lean 类型的对应由项目代理逐项核读；自动结构检查不负责判断自然语言语义等价。`evidence/iteration-08/independent-kauffman-review.md` 是另一项目代理的只读源码数学审查，并非第二次 Lean 构建或真人审稿。

新教学命题将当前教学库计数由100增为101；旧100命题中完整Lean仍48项。当前49/101的计数不能表述为关闭了旧100命题中的任何几何缺口。完整定义和边界见 `KAUFFMAN-LEAN-SCOPE.md` 与 `THEOREM-COVERAGE.md`。

真人教师参与、真人学生试用及真人数学审稿均为 **0**。
