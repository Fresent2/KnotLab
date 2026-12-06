# Iteration06 独立解包 Lean 重建

## 结论

在独立解包目录重新构建并核验成功。开始时该目录没有 `.lake`、项目 `.lake/build` 或项目 `.olean`。只复用固定依赖目录 `.lake/packages`，未复制主目录任何项目构建产物。

实际执行：

```sh
cd <WORKSPACE>/independent-iteration-06-v2/KnotLab-Iteration-06
LEAN_NUM_THREADS=2 npm run formal:verify
```

- 开始：2026-12-04T17:27:20.480045+00:00。
- 完成：2026-12-04T17:29:19.377461+00:00。
- 实测耗时：118.898 秒；退出码 0。
- 全部 43 个项目模块均有本次实际 `Built` 日志及本次新生成的 `.olean`。`Audit.lean` 另外以 `-DwarningAsError=true` 实际 elaboration。
- Lake 总计 3023 个任务包含复用的依赖缓存任务；不将该总数称为 3023 个从零编译模块。
- 本次审计导出 416 条声明，其中 251 条 theorem；全部公理仅为 `propext`、`Classical.choice`、`Quot.sound`。
- 审计 JSON 与主目录逐字节相同。正式源码及源码哈希均未改变。

## 依赖来源与锁定版本

Lean 实际输出：`Lean (version 4.24.0, x86_64-unknown-linux-gnu, commit 797c613eb9b6d4ec95db23e3e00af9ac6657f24b, Release)`。Lake 实际输出：`Lake version 5.0.0-src+797c613 (Lean version 4.24.0)`。项目与 Mathlib 的工具链声明均为 `leanprover/lean4:v4.24.0`，三个控制文件 `lean-toolchain`、`lake-manifest.json`、`lakefile.toml` 均与主目录逐字节相同。

复制命令仅针对依赖：

```sh
cp -a --reflink=auto <PROJECT_ROOT>/formalization/.lake/packages <WORKSPACE>/independent-iteration-06-v2/KnotLab-Iteration-06/formalization/.lake/packages
```

复制后、执行构建前再次确认项目 `.lake/build` 不存在。依赖缓存包含依赖自己的预编译产物，明确复用这些产物。对 manifest 内全部 9 项依赖逐一执行 `git rev-parse HEAD` 和跟踪源码状态检查：

| 依赖 | manifest 锁定 revision | 实际 HEAD | 跟踪源码修改 |
| --- | --- | --- | --- |
| mathlib | `f897ebcf72cd16f89ab4577d0c826cd14afaafc7` | 一致 | 无 |
| plausible | `dfd06ebfe8d0e8fa7faba9cb5e5a2e74e7bd2805` | 一致 | 无 |
| LeanSearchClient | `99657ad92e23804e279f77ea6dbdeebaa1317b98` | 一致 | 无 |
| importGraph | `d768126816be17600904726ca7976b185786e6b9` | 一致 | 无 |
| proofwidgets | `556caed0eadb7901e068131d1be208dd907d07a2` | 一致 | 无 |
| aesop | `725ac8cd67acd70a7beaf47c3725e23484c1ef50` | 一致 | 无 |
| Qq | `dea6a3361fa36d5a13f87333dc506ada582e025c` | 一致 | 无 |
| batteries | `8da40b72fece29b7d3fe3d768bac4c8910ce9bee` | 一致 | 无 |
| Cli | `91c18fa62838ad0ab7384c03c9684d99d306e1da` | 一致 | 无 |

## 实际检查器回归

| 检查器 | 实际结果 |
| --- | --- |
| RII | 8 个正反例全部通过；2 接受、6 拒绝 |
| 单平滑态 | 9 个接受、12 个篡改拒绝，全部符合预期 |
| Fox | 9 个接受、33 个拒绝，全部符合预期；逐例真实回执见 `lean-fox-cli-receipts.json` |

这些结果由新编译的 `formalization/.lake/build/bin/knotcheck` 实际 stdin/stdout 运行得到，未使用模拟后端。Fox 原始程序写出的逐例报告已原样复制到本证据目录，没有重新生成或改写其中决策。

| 对照项目 | 独立目录结果 |
| --- | --- |
| 正式源码 SHA-256 | `e658d3ce00e7cff1b1343ef4b2f293c66413b67019279b5525e9bc46965ba0d6` |
| 新编译 checker SHA-256 | `b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f` |
| 主目录 checker SHA-256 | `b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f` |
| 新 checker 与主目录 | 逐字节相同 |
| 审计 JSON SHA-256 | `0fe032437b99504a218258c37ac4684b3a5b70c808a2d01ca86a6666cd84751c` |
| 原始构建日志 SHA-256 | `d67f2e9ee94fc866388d59dda87eb5f07d30375d10fa28782f26df6af29b51ca` |

## 时间记录

初始记录 UTC 为 `2026-12-04T17:26:12.657224+00:00`，同一宿主本地时刻为 `2026-12-05T01:26:12.657236+08:00`。宿主使用 GMT+8，跨到次日属于正常 8 小时时区差；不是时钟漂移。以上执行起止时间统一使用显式 UTC。

## 可复核证据

- `lean-initial-state.json`：复制依赖前的项目目录、构建产物不存在记录。
- `lean-dependency-cache.json`：仅依赖复制命令、工具链实测版本、锁定 revision 与实际 HEAD、源码状态。
- `lean-formal-verify.log`：完整原始命令输出、起止时间与退出码。
- `lean-rebuild-result.json`：全部 43 个项目模块的路径、生成时间判定、大小与 SHA-256，整体计数及主目录对照。
- `lean-fox-cli-receipts.json`：42 个真实 Fox 接受/拒绝回执。

本记录仅声称固定依赖缓存复用条件下的独立项目源码重建成功；前端安装、生产浏览器及最终发布验收由根验证报告分别记录。

## 本次实际重建的 43 个项目模块

- `KnotLab`
- `KnotLab.AnnularBraid`
- `KnotLab.AnnularStateSum`
- `KnotLab.Braid`
- `KnotLab.BraidGluing`
- `KnotLab.BraidMatching`
- `KnotLab.BraidState`
- `KnotLab.Certificates`
- `KnotLab.ClassicalCourse`
- `KnotLab.FiniteConnectivity`
- `KnotLab.FoxAlexanderExamples`
- `KnotLab.FoxAlgebra`
- `KnotLab.FoxCheck`
- `KnotLab.FoxCoverage`
- `KnotLab.FoxDerivative`
- `KnotLab.FoxDiagram`
- `KnotLab.FoxJson`
- `KnotLab.Gluing`
- `KnotLab.GluingAssociativity`
- `KnotLab.GluingClosure`
- `KnotLab.GluingIdentity`
- `KnotLab.GluingPaths`
- `KnotLab.GluingPlanarity`
- `KnotLab.GroupCourse`
- `KnotLab.LessonExamples`
- `KnotLab.LocalSkein`
- `KnotLab.MatchingAlgebra`
- `KnotLab.MatchingConnectivity`
- `KnotLab.MatchingStates`
- `KnotLab.MatchingSurgery`
- `KnotLab.PeripheralAlgebra`
- `KnotLab.PortDiagram`
- `KnotLab.SmoothingCheck`
- `KnotLab.SmoothingWeight`
- `KnotLab.StateWiring`
- `KnotLab.Surgery`
- `KnotLab.Tangle`
- `KnotLab.TemperleyLieb`
- `KnotLab.TrefoilPresentation`
- `KnotLab.TwoStrand`
- `KnotLab.VerticalStack`
- `KnotLab.VerticalUnit`
- `Main`
