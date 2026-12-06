# Iteration 07 candidate-01：独立解包与真实重编

**结论：本次独立目录的构建门槛全部通过。** 使用候选包中的源码、脚本、数据与锁文件，在全新目录安装依赖、重新编译项目 Lean 检查器、重新导出数学/教材数据，删除归档 dist 后重新构建站点。26 个单元测试文件中的 371 项全部通过；重建后 464 个 runtime 文件与 171 个 dist 文件均与冻结记录逐字节一致。

本次由空间数学内核代理执行，真人参与数为 0；它与前述只读数学审查分开记录。没有修改候选源码或数据来绕过冻结，没有从原项目复制 `node_modules`、项目 `.lake/build` 或 `knotcheck`。所有原始日志写回原项目的本目录；随包内容的原样检查在任何安装之前完成。

## 输入、解包时间与原样验证

- 候选：`KnotLab-Iteration-07-candidate-01.zip`。
- ZIP 字节数：89,158,413。
- 外部给定并实际匹配的 SHA-256：`893cffe9a6b38df941412ae386594a064a76f04e2eedfc12c9279ff43b7b1963`。
- 全新目录：`/workspace/scratch/5b2ca3ecb71a/iteration07-independent-01/KnotLab-Iteration-07`。
- 解包开始：2026-12-05 04:32:51.639466 UTC；结束：04:32:52.552118 UTC，0.913 秒。
- ZIP 安全路径/文件类型/清单检查与外部 SHA 核对先于解包。2191 个 payload 文件、132,147,158 个未压缩字节全部符合清单。
- 原样解包后、安装前再次严格检查同一 2191 个文件；安装前 freeze 的 464 runtime / 171 dist 同样通过。
- 安装前实际确认三个目录均不存在：`node_modules`、`formalization/.lake/build`、`formalization/.lake/packages`。

原始回执为 `archive-before-extract.json`、`extraction.json`、`directory-before-install.json`、`freeze-before-install.json`。

## 实际执行与退出状态

执行的是候选自带的 `evidence/iteration-07/run-release-gates.py --mode build`，cwd 为新解包目录。完整 argv、cwd、UTC 起止时刻、时长、日志路径与环境覆盖逐项保存在 `build-gates.json`。本次 runner 从 04:33:13.916295 UTC 到 04:37:07.832999 UTC，约 233.917 秒。

| 门槛 | 实际结果 | 时长 |
|---|---|---:|
| npm 固定版本核对 | 11.13.0，exit 0 | 5.569 秒 |
| 独立 `npm ci --ignore-scripts` | 新建 node_modules，exit 0 | 6.675 秒 |
| `formal:prepare` | exit 0 | 12.401 秒 |
| `formal:verify` | 真实项目构建、审计与 CLI 回归，exit 0 | 137.595 秒 |
| `data:export` | exit 0 | 0.950 秒 |
| `spatial:export` | 空间案例及学习摘要重导，exit 0 | 2.781 秒 |
| `figures:export` | 35 幅既有图与 10 幅新增图重导，exit 0 | 6.330 秒 |
| 运动/投影 witness 导出 | 真实 fixture 和两组有限扰动重算，exit 0 | 7.039 秒 |
| 删除旧 dist 后 `npm run build` | 包括数据/fixture `--check`、typecheck 与 Vite，exit 0 | 32.883 秒 |
| `npm test` | 26 文件、371 测试通过 | 6.513 秒 |
| 重建 freeze 比较 | 464 runtime / 171 dist 全部相同，exit 0 | 0.155 秒 |
| 独立教材 Python/Fraction | 9 项通过，exit 0 | 0.028 秒 |

见证数据重导实际得到 safe=certified、blocked=blocked、uncertain=uncertain，三叶投影 630 个完整边对、3 个交叉，缺失交叉反例被拒绝。9 个方向扰动及固定方向下 6 个 xyz 小扰动的结果再次由当前源码重算；未称作整个邻域证明。

## Lean 重编和实际 CLI

PATH 指向官方 `toolchains/lean-4.24.0-linux/bin`。实际版本为 Lean 4.24.0、commit `797c613eb9b6d4ec95db23e3e00af9ac6657f24b`。正式命令使用 `LEAN_NUM_THREADS=2`。`formal-verify.log` 保留了包括 `SixPort`、`SixPortLayers` 在内的项目源码编译，以及检查器链接、审计输出和真实 CLI 结果。

- 重建的检查器为 222,123,296 bytes；SHA-256：`b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f`。
- 组合证书正反案例合计 8 项通过。
- 平滑证书实际接受 9 项、拒绝 12 项篡改。
- Fox CLI 实际接受 9 项、拒绝 33 项。
- 当前导出审计为 470 个声明，其中 287 个 theorem；这些不是本轮新增定理数。

逐行解析实际 `formal-verify.log` 中的 `Built` 行：**45 个不同的项目 Lean 模块确实重新 Built**，其中 43 个为 `KnotLab.*` 库模块，另有总入口 `KnotLab` 与可执行入口 `Main`。排除了所有 `:c.o` 对象、`:exe` 链接、第三方与缓存任务。`Audit.lean` 另由 `lake env lean -DwarningAsError=true Audit.lean` 直接 elaboration，单独计作审计执行，不冒充第46个 Built 模块。完整模块名、原始行、日志 SHA 与计数口径保存在 `project-lean-rebuild-count.json`。

日志中的 3027 Lake jobs 包含依赖任务及 C 对象，不能解释为 3027 个项目新模块。新六端口的实质范围与未形式化几何边界仍按独立概念审查报告，不由“编译通过”扩大。

## 随包空间证据 CLI 的独立实跑

构建门槛完成后，另从新目录实际运行随包 `scripts/check-spatial-evidence.mjs`，逐份使用刚重导的真实 JSON。5 次运行均有输入 SHA、argv、cwd、实际退出码、UTC 起止时刻和原始 stdout/stderr，保存在 `spatial-evidence-cli.json` 与 5 份 `cli-*.log`。

| 输入 | 实际状态 | accepted / positive | 预期与实际 exit |
|---|---|---|---|
| motion-safe | certified | true / true | 0 / 0 |
| motion-blocked | blocked，碰撞时刻 1/2、原点 | true / false | 0 / 0 |
| motion-uncertain | uncertain | true / false | 0 / 0 |
| projection-trefoil | verified，630 边对、3 交叉 | true / true | 0 / 0 |
| projection-omission.invalid | invalid，缺失交叉记录与重算不一致 | false / false | 1 / 1 |

blocked/uncertain 报告的退出码 0 只说明报告本身忠实，未把它解释为允许应用运动。第五项实际退出 1 是预期拒绝，不是被隐藏的验收失败。此次没有启动浏览器端口。

## 缓存复用的精确范围

允许复用的 Lean 数据仅来自原项目 `formalization/.lake/packages`，复制到新项目起初不存在的同名目录；复制用时 14.716 秒。它包含第三方包源码、Git 元数据及包自身缓存/已编译依赖，**不声称重新编译整个 Mathlib**。复制后对 mathlib、plausible、LeanSearchClient、importGraph、proofwidgets、aesop、Qq、batteries、Cli 的实际 Git HEAD 逐项核对 `lake-manifest.json` 中的 9 个锁定 commit，全部一致。完整 commit 值在 `build-gates.json` 的 `dependencyCache.verifiedPins`，并再次记录项目 `.lake/build` 仍不存在。

Node 只复用了宿主 npm 下载缓存；项目 `node_modules` 由新目录中的 npm 11.13.0 `ci` 实际安装。没有复用旧项目安装目录。官方 Lean 工具链和宿主 Node/Python 是同一执行环境的工具；环境命令原始输出及 runner SHA 保存在 `environment.json`。

## 非阻断输出与范围

保留了宿主 npm `http-proxy` 配置警告和 Vite 大 chunk 提示，均未改写成无警告构建，也未为消除提示改变候选。上述命令均以原退出码成功结束。

本次是同一执行宿主上的独立目录恢复，不是另一台机器或零缓存依赖构建。本代理按发布分工没有启动任何浏览器，也未在此报告中声称生产 E2E、静态服务或 Firefox 已通过；编译完成后已通知根代理可使用此目录继续独立浏览器验收。
