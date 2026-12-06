# Iteration 04 · 真实 Lean 构建、公理审计与源码保留

## 固定环境与结果

本轮实际恢复 Elan 和 Lean 4.24.0，按原 `lake-manifest.json` 获取 Mathlib 4.24.0（revision `f897ebcf72cd16f89ab4577d0c826cd14afaafc7`）。没有改变 `lean-toolchain`、`lakefile.toml` 或依赖锁文件，也没有利用历史审计充当本轮执行。

正式命令：

```sh
npm run formal:prepare
LEAN_NUM_THREADS=2 npm run formal:verify
```

最终成功日志：[formal-verify-release.log](../../evidence/iteration-04/lean/formal-verify-release.log)。该次 Lake 报告 **2943 jobs 构建成功**；重新从正式环境导出 **327 个声明，其中211条 theorem**；全部传递公理位于原白名单 `propext`、`Classical.choice`、`Quot.sound`。`sorryAx`、不受支持的自定义公理和未审计占位符均不能通过当前导出检查。

同一次流程实际运行本机 `knotcheck`：**8份 RII 正反输入、9份完整平滑态接受输入、12份篡改拒绝输入**全部通过。这些是正式可执行程序的 CLI 结果，不能替代另行进行的浏览器 HTTP 端到端测试，也不覆盖本轮没有新增证书类型的 Fox 算法。

本轮生产预览随后实际通过 `tests/e2e/real-lean.spec.ts` 的3项真实HTTP/界面核验：**11份接受、9份拒绝**，没有路由或回复模拟；界面真实提交RII、AAA及ABA，撤销/恢复和倾斜投影后撤销旧接受状态。当前回执及截图保存于 [real-lean](../../evidence/iteration-04/real-lean/http-receipts.json)。首次执行继承了旧测试默认输出目录，本轮已将新产物转存Iteration-04并从输入ZIP逐字节恢复原Iteration-03四份证据；迁移哈希见 [provenance.json](../../evidence/iteration-04/real-lean/provenance.json)，测试默认路径已纠正。这里报告3项Lean专项，不把它们当作整个前端发布套件已经通过。

机器可读记录：[result.json](../../evidence/iteration-04/lean/result.json)。其中保存当前正式源哈希、checker 二进制 SHA-256、模块独立编译退出码和上述检查用例类别。公开源码包不包含平台相关 `.lake` 缓存和 checker 二进制，其他机器需要恢复固定环境后再执行。

## 新增模块及实际范围

| 模块 | 审计声明 / theorem | 本轮正式结论 |
| --- | ---: | --- |
| `KnotLab/FoxDerivative.lean` | 29 / 21 | 交换化有向字导数；相邻逆对与任意上下文消去；真正下降到 Mathlib.FreeGroup；群级乘积、逆元、基本公式；正负 Wirtinger 行及重复标签；有限行和；一般2ⁿ状态计数。 |
| `KnotLab/GroupCourse.lean` | 4 / 4 | 自由群及呈示群泛性质；任意自由消去过程终止；唯一约化代表。 |
| `KnotLab/FoxAlexanderExamples.lean` | 6 / 4 | 当前实际三叶/八字矩阵余子式的符号行列式与单位归一化；均标作固定实例 E。 |
| 合计 | 39 / 29 | 旧288/182增至327/211；这不是教学定理新增数。 |

三份模块还各自从其文件头 imports 独立执行：

```sh
cd formalization
lake env lean -DwarningAsError=true KnotLab/FoxDerivative.lean
lake env lean -DwarningAsError=true KnotLab/GroupCourse.lean
lake env lean -DwarningAsError=true KnotLab/FoxAlexanderExamples.lean
```

三个命令均退出0。对应日志为 `evidence/iteration-04/lean/<Module>-standalone.log`；空日志表示成功且没有输出，不表示未执行。

## 导出类型、实际依赖与源码位置

`formalization/Audit.lean` 在已有审计目录上加入39个新声明；从 `ConstantInfo.type` 经 `Meta.ppExpr` 导出真实 elaborated type。页面不再通过源码的第一个 `:=` 猜测类型，因而包含 `let` 的 `AnnularBraid.invariants_of_check` 和 `LessonExamples.groupedBracket` 不会被截断。Lean pretty printer 可以用 `⋯` 隐去内部证明项，外层量化、假设、局部绑定和结论仍完整；完整源模块同时提供下载。

直接 proof-term 常量引用仍由正式环境提取，与课程作者添加的数学依赖和前置学习关系分开。源码位置由声明索引按实际模块定位；注册表记录对应的 module、file、起止行、imports、公理、sourceHash，校验器拒绝陈旧哈希或不存在的声明。网页下载完整模块的浏览器测试逐字节比较下载内容与正式源码。

## 原证明保留核对

从上传的 Iteration-03 ZIP 逐字节比较全部37份正式源码和固定清单：**35份完全不变**；仅扩展根 `KnotLab.lean` 导入及 `Audit.lean` 的声明目录/导出；新增上述3份模块。所有原证明模块、`Main.lean`、固定工具链与锁文件保持原字节。

完整逐文件旧/新 SHA-256、修改清单及新增清单见 [source-preservation.json](../../evidence/iteration-04/lean/source-preservation.json)。这项保留检查和本轮重新构建是两种不同证据，均已执行。

## 准备阶段的失败与恢复

为尽早恢复基线，初次缓存/编译与后续完整验证曾发生同目录并行 Lake 写入，留下受损生成对象：一次 C 编译错误以及随后 `Main` 链接缺失。失败日志仍保留在 `baseline-build.log`、`formal-verify-first.log`、`formal-verify-second.log`，没有删除或当作通过记录。

恢复措施是停止重叠构建，仅清除 `.lake/build/ir` 中受影响的项目生成对象，再以 `LEAN_NUM_THREADS=2` 顺序运行完整流程；未修改任何证明以规避错误，也未降低公理白名单。`formal-verify-third.log` 首次恢复完整成功；在新增自由群/矩阵模块和实际类型导出后，`formal-verify-release.log` 再次完成最终成功构建与全部checker用例。后续维护须在同一 `.lake` 目录避免重叠 Lake 构建。

## 独立解压后的项目源码重编译

候选 ZIP 在另一个目录 `<WORKSPACE>/verify-iteration-04/KnotLab-Iteration-04` 完成全部 1225 个 payload 文件清单及初始冻结核验后，再开始本节复测。最初没有 `formalization/.lake`，因此没有原项目的 `.olean`、C 对象、链接产物或 checker 可复用。

为复用已经核实的固定外部依赖，先用 `cp -a --reflink=auto` 将原 `formalization/.lake/packages` 独立复制到验证目录的 `lean-dependency-cache`，随后再实际复制到新项目的 `.lake/packages`。9 个依赖的 git HEAD 全部与固定 `lake-manifest.json` 相符；Mathlib 仍为 `f897ebcf72cd16f89ab4577d0c826cd14afaafc7`。复制范围为 23,864 个普通文件、2,327,964,834 字节；不含任何 KnotLab 项目构建目录。逐文件 inode 核验没有发现回指原项目或独立缓存的硬链接，唯一相对 README 符号链接始终位于新依赖目录内部。

这里复用了 **Mathlib 等外部依赖的缓存**，独立重建的是全部 KnotLab 项目模块和可执行 checker；不能将其描述成没有缓存的 Mathlib 全量重编译。缓存本体不进入交付 ZIP，范围与 pins 记录见 [lean-dependency-cache-record.json](../../evidence/iteration-04/independent/lean-dependency-cache-record.json)，新目录无回链核验见 [fresh-lean-cache-independence.json](../../evidence/iteration-04/independent/fresh-lean-cache-independence.json)。

在新项目根目录实际运行 `LEAN_NUM_THREADS=2 npm run formal:verify`，**退出码 0**。Lake 构建图共 2943 jobs，全部项目模块从源码编译完成；随后正式公理审计重新导出 327 个声明、211 条 theorem，白名单通过，8 份 RII 正反输入、9 份平滑态接受及 12 份篡改拒绝检查全部通过。包含复制缓存、构建、审计和冻结核验的整个独立流程用时 170.72 秒。完整新日志见 [fresh-lean-verify.log](../../evidence/iteration-04/independent/fresh-lean-verify.log)，实际退出码与哈希见 [fresh-lean-result.json](../../evidence/iteration-04/independent/fresh-lean-result.json)。

对重新生成的 audit 先与打包原件执行完整字节比较，再比较其 JSON 字段；两者均相同，未恢复或覆盖回旧结果来通过检查。新 checker 的二进制也与原正式构建逐字节哈希一致：

| 对象 | 独立重建结果 |
| --- | --- |
| 正式源码哈希 | `f3debf856c1605e3ee589b16f38521be0b335e960e80580200ec66893fe43975` |
| 打包及重建 audit SHA-256 | `6a34399ea41ce93d492c76493c1ccf24f60f8feb7eb97a0214d7b34d14292ebe` |
| 重建 checker SHA-256 | `9f323bc12373b02a29e0b5f02353a1c0a3fc86a2a24b1feed9ddcefd20903f53` |
| audit 完整字节比较 | 相同；JSON 顶层差异列表为空 |
| 正式构建与 checker 测试 | 退出码 0 |
| 重建后的发布冻结检查 | 退出码 0；285 个 runtime 文件及 108 个 dist 文件均保持冻结字节 |

冻结结果原件见 [fresh-lean-freeze-after.json](../../evidence/iteration-04/independent/fresh-lean-freeze-after.json)。前端随后使用这份实际重建的 checker 继续独立生产浏览器复测；完整网页及静态部署结果由总体验收报告另行记录，不由本节 Lean 构建结果推定。

## 当前限制

这些结果证明正式 Lean 陈述及既有 checker 在所列测试范围内实际可编译和执行。它们不提供一般几何 Wirtinger 定理、Alexander 覆盖模/余子式拓扑识别、完整 Jones 拓扑不变性，也不自动验证 TypeScript 程序或当前手绘输入。完整边界与后续精确任务见 [LEAN-PROOF-GAPS.md](LEAN-PROOF-GAPS.md)，教学覆盖而非声明计数见 [THEOREM-COVERAGE.md](THEOREM-COVERAGE.md)。
