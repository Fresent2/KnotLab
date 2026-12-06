# Iteration 07 candidate-02：第二次全新目录恢复与真实重编

**结论：candidate-02 的独立恢复、全部构建门槛与五份随包空间证据 CLI 均通过。** 本报告来自这一候选的新目录实际运行，没有把 candidate-01 的成功回执复制为本轮结果。所有原始输出保存在本目录；未修改 runtime 或根说明文档，未启动浏览器。

审查执行者为独立空间数学内核代理，真人参与数为 0。

## 1. 输入和安装前严格验证

| 项目 | 实际记录 |
|---|---|
| 候选 ZIP | `KnotLab-Iteration-07-candidate-02.zip` |
| ZIP 字节数 | 95,209,437 |
| 外部 SHA-256 | `189adb5f3b6fdbe135007d30d46f4e1e59349bce8ba72dae0cf8138110ea0d32`，实际匹配 |
| 全部 payload | 2315 文件，138,967,364 未压缩字节，全部匹配清单 |
| 全新目录 | `/workspace/scratch/5b2ca3ecb71a/iteration07-independent-02/KnotLab-Iteration-07` |
| 解包开始/结束 | 2026-12-05 04:55:52.765186 / 04:55:53.707997 UTC |
| 解包耗时 | 0.943 秒 |
| 本轮冻结时刻 | 2026-12-05 04:55:15.027679 UTC |
| 冻结 runtime | 464 文件，15,975,400 字节 |
| 冻结 dist | 171 文件，7,282,491 字节 |

先用原项目的强 `verify-archive.py` 核对 ZIP 安全路径、类型、清单和外部 SHA，成功后才解包；提取目录创建时要求完全不存在。任何安装前再次严格检查解包文件集合及其字节，并通过冻结检查。新目录最初没有 `node_modules`、项目 `formalization/.lake/build` 或 `formalization/.lake/packages`。

原始记录：`archive-before-extract.json`、`extraction.json`、`directory-before-install.json`、`freeze-before-install.json`、`preflight-receipts.json`。安装前两条目录校验命令的实际退出码均为 0。

另只读比较两候选各自归档的 freeze 清单：唯一 runtime 变化是 `tests/e2e/spatial.spec.ts`，从 27,314 字节变为 27,491 字节；没有增删 runtime 文件。所有 dist 条目无变化。应用、数学内核、Lean、数据与其余冻结文件的 SHA 相同。原始比较在 `candidate-transition.json`；这项比较没有替代本轮重编。

## 2. 本轮实际构建门槛

使用新候选自带的 `evidence/iteration-07/run-release-gates.py --mode build`。完整 argv、cwd、起止 UTC、环境覆盖、日志路径和逐命令退出码见 `build-gates.json`。runner 开始于 04:55:59.600302 UTC，结束于 04:59:50.903134 UTC，约 231.303 秒。

| 命令 | 实际结果 | 耗时 |
|---|---|---:|
| 固定 npm 版本核对 | 11.13.0，exit 0 | 4.378 秒 |
| 新目录 `npm ci --ignore-scripts` | exit 0 | 6.640 秒 |
| `formal:prepare` | exit 0 | 6.210 秒 |
| `formal:verify` | 编译、审计、真实证书 CLI，exit 0 | 142.196 秒 |
| `data:export` | exit 0 | 0.784 秒 |
| `spatial:export` | 案例册与学习摘要重导，exit 0 | 3.673 秒 |
| `figures:export` | 35+10 幅图重导，exit 0 | 5.779 秒 |
| witness 导出 | 运动/投影/有限扰动实际重算，exit 0 | 6.746 秒 |
| 删除归档 dist 后 `npm run build` | 数据与 fixture 核对、typecheck、Vite 全过，exit 0 | 33.423 秒 |
| `npm test` | **26 文件、371 测试通过**，exit 0 | 5.909 秒 |
| 重建冻结字节比较 | **464 runtime / 171 dist 完全一致**，exit 0 | 0.135 秒 |
| 独立教材 Python/Fraction | **9 项通过**，exit 0 | 0.033 秒 |

runner 明确删除了随包的 `apps/web/dist`，因此 dist 的一致性来自本轮实际重新构建，而不是只验证归档旧产物。冻结比较没有出现新增、缺失或不同字节的 runtime/dist 文件。

见证数据本轮重算保留 safe=certified、blocked=blocked、uncertain=uncertain；三叶固定投影为 630 边对、3 交叉，遗漏交叉的反例被拒绝。9 个方向扰动和固定方向下 6 个 xyz 小扰动均重新计算，未把有限例宣称为整个邻域证书。

## 3. 正式项目 Lean 重编的准确计数

从本轮 `formal-verify.log` 原始 `Built` 行解析：**45 个不同项目 Lean 模块实际重新 Built**，包括 43 个 `KnotLab.*` 模块、总入口 `KnotLab` 和检查器入口 `Main`。其中确有 `SixPort`、`SixPortLayers`。排除了 `:c.o`、`:exe`、第三方依赖与缓存任务；完整名称、原始行与日志 SHA 保存于 `project-lean-rebuild-count.json`。

`Audit.lean` 另由 `lake env lean -DwarningAsError=true Audit.lean` 实际 elaboration，单独计为审计执行，不算第46个 Built 模块。日志中的 3027 Lake jobs 不是项目模块数。审计实际导出 470 个声明，其中 287 个 theorem；也不是本轮新增完整定理数。

实际 CLI 回归结果：组合正反证书合计 8 项通过；平滑证书 9 接受、12 拒绝；Fox 证书 9 接受、33 拒绝。新编译的检查器：

- 大小：222,123,296 bytes。
- SHA-256：`b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f`。

该检查器是在新项目 `.lake/build` 起初不存在的条件下实际编译/链接所得，没有复制旧文件。具体 Lean 数学范围仍按声明类型和独立概念审查，编译成功不扩大一般几何 RIII 或空间运动证据的形式化范围。

## 4. 五份随包空间证据 CLI 实跑

04:59:50 构建结束后，05:00:09.714302—05:00:25.842087 UTC，分别从新根运行 `node scripts/check-spatial-evidence.mjs <随包文件>`。每条 argv、cwd、输入 SHA、实际退出码与时长保存在 `spatial-evidence-cli.json`；5 份 `cli-*.log` 为未改写的原始输出。除退出码外，还逐一解析并核对了实际 status、accepted、positive，以及 blocked 的精确碰撞时刻和正投影的枚举数。

| 文件 | 实际状态 | accepted / positive | 预期 / 实际 exit |
|---|---|---|---|
| motion-safe | certified | true / true | 0 / 0 |
| motion-blocked | blocked，t=1/2、碰撞点原点 | true / false | 0 / 0 |
| motion-uncertain | uncertain | true / false | 0 / 0 |
| projection-trefoil | verified，630 边对、3 交叉 | true / true | 0 / 0 |
| projection-omission.invalid | invalid，记录与完整重算不一致 | false / false | 1 / 1 |

报告被 accepted 不等于运动可应用；blocked/uncertain 的退出 0 只表示忠实报告得到确认。遗漏反例的实际退出 1 是预期拒绝。

## 5. 缓存复用和执行环境

仅从原项目复制 `formalization/.lake/packages` 到新目录此前不存在的位置，耗时 15.132 秒。9 个第三方包 mathlib、plausible、LeanSearchClient、importGraph、proofwidgets、aesop、Qq、batteries、Cli 的实际 Git HEAD 都逐项匹配候选 `lake-manifest.json` 的锁定 commit；完整值在本轮 `build-gates.json`。第三方包的自身编译缓存可复用，故没有声称从零重新编译 Mathlib。

Node 只复用宿主 npm 下载缓存，项目 `node_modules` 由本轮固定 npm 的 ci 新建。没有复制项目 `.lake/build` 或 `knotcheck`。复制第三方缓存后，runner 再次记录项目 build 仍不存在。

官方 Lean 4.24.0 工具链 commit 为 `797c613eb9b6d4ec95db23e3e00af9ac6657f24b`，PATH 使用 `toolchains/lean-4.24.0-linux/bin`，正式命令设 `LEAN_NUM_THREADS=2`。实际环境 Node v24.22.3、Python 3.12.16、Linux x86_64；版本原始输出、runner SHA 和宿主信息见 `environment.json`。

这仍是同一宿主的全新目录恢复，不是异机或完全零缓存实验。日志如实保留 npm 宿主 `http-proxy` 警告与 Vite 大 chunk 提示，未为消除它们改动候选。

## 6. 浏览器验收分工

本代理本轮没有启动浏览器或占用 4173 端口。重编完成后已通知根代理新目录可用于完整生产、静态和 Firefox 验收；本报告不预先宣称这些后续浏览器结果通过。相关结果由根代理另记。
