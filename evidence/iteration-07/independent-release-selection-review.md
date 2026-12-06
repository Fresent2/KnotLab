# Iteration 07：发布冻结与清单选择独立审查

审查时会话 UTC 为 2026-12-05 04:19。空间内核代理只读审查了 `freeze-release.py`、`check-release-freeze.py`、`package-release.py`、`verify-archive.py`、旧 `check-package.py` 与 `release-inventory.py`；没有修改发布脚本、创建正式冻结或打包候选。真人参与数为 0。实际选择结果与脚本 SHA 在同名 JSON 中；这是一份发布前检查，不是最终 ZIP 或独立解包验收。

## 当前文件选择没有发现运行时遗漏

实际调用选择函数得到 464 个 runtime 文件、171 个 dist 文件。runtime 包含 apps、packages、data、scripts、tests、CI、Lean 源和固定工具链文件，以及根目录的包/锁和构建测试配置；dist 单独冻结。尤其新空间 exact 核、两类 Worker、见证 fixtures、课程图/数据、Lean 六端口源和导出器均落在选择范围。

比较当前预计入包文件集合：

- **已被 freeze 选择、却不会入包：0。**
- **apps/packages/data/scripts/tests/CI 内入包但未冻结：0。**
- docs/evidence 之外入包但未冻结的只有 10 份根目录说明文件：AGENTS、ARCHITECTURE、FORMALIZATION_STATUS、HANDOFF、PROGRESS、README、REQUIREMENTS、ROADMAP、START-HERE、conventions。这与允许冻结后补齐说明的规则一致；最终 archive manifest 仍应覆盖其实际字节。

JSON 的预计入包数为当时快照，不用于最终发布总数；审查过程中其他代理仍会写证据。

## 发现的具体参数缺口

打包器对 `--name` 使用 `[A-Za-z0-9._-]+`。实际比较它与正式验证器的 `safe_parts`：默认 `KnotLab-Iteration-07` 两者均接受；`.`、`..`、`CON`、`release.` 被打包器正则接受，但被验证器拒绝。尤其 `..` 会构造不安全的归档根前缀。已告知根代理，可用相同的单根安全条件收紧。当前固定的默认名称不受此问题影响，未对真实发布源执行危险打包。

## 发布门槛应使用现有较强路径

`freeze-release.py` 记录当前字节，并不会自己证明此前测试成功；`package-release.py` 也不会自动调用 freeze 验证。因此“完成实际测试/构建→冻结→打包前核对→独立解包核对/重建”的顺序仍需发布过程执行，不能以成功生成 JSON 或 ZIP 代替测试。冻结比较会检查原记录字节以及新增运行时文件，默认不会默默覆盖旧冻结；这些实现与职责一致。

旧 `check-package.py` 只核对清单中列出的文件，不拒绝额外文件、重复清单记录等。正式 `verify-archive.py` 则要求清单与实际集合完全一致，并检查路径、重复/大小写冲突、符号链接、文件类型、字节数与 SHA。因此独立包验收应继续使用后者；旧脚本通过不能替代完整验证。

`verify-archive.py --root` 明确面向 `npm ci` 之前的原样解包目录。装依赖后新增的缓存会使其额外文件检查失败；这是使用时序，不应通过放宽文件集合去“修复”。重建后的运行时代码与 dist 比较由 `check-release-freeze.py` 负责。

嵌入 ZIP 的清单能验证内部一致性；单独提供的 ZIP SHA 才能对照用户收到的具体档案，验证器也明确此区别。报告未把自带清单称作来源认证。

## 保留性检查

`release-inventory.py` 检查原课程/节点/来源/定理/图/学习路径等稳定 ID、原计算 target、原图边、既有数学内核字节、旧 Lean 模块字节和固定锁文件。它允许两项精确列出的教学文字修正，而不是任意豁免旧陈述。当前代码没有把整个定理字段变更都无条件列为可接受。

稳定 ID 的集合检查不单独证明条目无重复、引用有效或所有生成数据都对应当前源码；这些由已有数据验证器与导出器 `--check` 门槛负责。此次只读检查不把该脚本当作完整数据验证器。

## 根代理后续处理

候选冻结前已修复打包根名称检查，`.`、`..`、`CON`、`release.` 四个实际CLI调用均以退出码2拒绝，且未创建输出ZIP；原始记录为 `package-name-regression.log`。该修复属于发布脚本，不改数学内核。当前正式字节以 `release-freeze.json` 为准，本报告原04:19快照保留。
