# Iteration09 · 最终候选独立解包与重建

## 实际输入

本次使用候选02 `KnotLab-Iteration-09-candidate-02.zip`，实测 **305,160,383字节**，外部SHA-256 **`5c1fb3e662c4f049046767f18d5849b4f3dfe029198d3c5fe1ed476c3a5c435c`**，5813项payload。独立ZIP验证核查危险路径、重复/大小写碰撞、符号链接、缺失/额外文件及全部payload大小和SHA；然后解入此前不存在的 `/workspace/scratch/5b2ca3ecb71a/iteration09-independent-02/KnotLab-Iteration-09`，在任何安装前再次验证完整解包字节。两次均退出0。

原始命令与结果在 [candidate-preparation](../../evidence/iteration-09/release/candidate-02/candidate-preparation.json)、[ZIP校验](../../evidence/iteration-09/release/candidate-02/verify-candidate.log)、[未安装目录校验](../../evidence/iteration-09/release/candidate-02/verify-untouched-extract.log)。首候选的独立构建是另一份已标为被替换的历史记录，不与这里混用。

## 真正重建的部分与缓存边界

新目录初始没有node_modules、项目 `formalization/.lake/build` 或依赖packages目录。固定npm11.13.0实际运行ci，建立新的node_modules。只从旧工作树的第三方 `formalization/.lake/packages` 建立硬链接，复用固定依赖编译缓存；没有复制任何项目olean、项目C对象或knotcheck。主机Node、Lean工具链和浏览器可执行程序作为同一受记录的构建工具使用，未声称重新编译这些第三方工具。

正式prepare/verify实际重编项目模块与原生程序，执行公理、类型/依赖导出和所有新旧CLI。Lake日志的3039个任务包含第三方依赖与C对象，不是3039个新数学模块。项目实际有45个数学模块、48个Lean源文件。重新生成数据、空间案例、全部数学图与见证后，脚本删除候选内的dist，再执行生产构建。

| 第三方包 | 实际Git提交＝锁定提交 |
| --- | --- |
| mathlib | `f897ebcf72cd16f89ab4577d0c826cd14afaafc7` |
| plausible | `dfd06ebfe8d0e8fa7faba9cb5e5a2e74e7bd2805` |
| LeanSearchClient | `99657ad92e23804e279f77ea6dbdeebaa1317b98` |
| importGraph | `d768126816be17600904726ca7976b185786e6b9` |
| proofwidgets | `556caed0eadb7901e068131d1be208dd907d07a2` |
| aesop | `725ac8cd67acd70a7beaf47c3725e23484c1ef50` |
| Qq | `dea6a3361fa36d5a13f87333dc506ada582e025c` |
| batteries | `8da40b72fece29b7d3fe3d768bac4c8910ce9bee` |
| Cli | `91c18fa62838ad0ab7384c03c9684d99d306e1da` |

完整预检、缓存路径、复制方式和版本命令在 [build-gates](../../evidence/iteration-09/independent/logs/build-gates.json)。首次正式独立构建开始 2026-12-05T16:26:23.470121+00:00，结束 2026-12-05T16:31:28.681506+00:00；没有在同一.lake目录并行运行Lake。

## 两次逐字节检查

冻结清单SHA-256为 `3ae3fbdf9a323b16ce8fbc9393245b0d40dc2fbc428ef91c270302a552804f83`。重建后、全部浏览器结束后分别执行 `python3 scripts/check-release-freeze.py`，都检查精确文件集合、缺失/额外文件、大小和SHA。

- 冻结运行时/数据/Lean/测试/配置/关键审查输入：**567文件**。
- dist：**189文件，7,735,074字节**。
- 两次差异：**0**。
- 重编knotcheck：**224,322,200字节**，SHA-256 **`f1007032d16a518c9da766d11a5db1a094fe7e405e47c0836e3ed672c94678be`**，与开发构建一致；结果来自真实重编，不是复制旧二进制。

见 [重建后比较](../../evidence/iteration-09/independent/logs/freeze-rebuild.log) 和 [浏览器后比较](../../evidence/iteration-09/independent/logs/freeze-after-browser.log)。

## 完整复验

独立新目录结果：单元401、生产浏览器196、普通静态根/子路径34、真实Firefox7全部通过，正式Lean审计497声明/299theorem，旧RII/平滑/Fox与新RIII实际CLI全部通过。各命令退出0；原始argv、日志及环境在 [VALIDATION](VALIDATION.md) 的完整表中列出。

浏览器复验阶段（生产、静态、Firefox及末次冻结检查）开始 2026-12-05T16:31:29.562429+00:00，结束 2026-12-05T16:47:21.453413+00:00。最终冻结后的实作阶段至少21.69分钟，满足20分钟发布复验预留。历史测试若写入旧目录，当前运行的不同输出另存09，随后还原旧字节；成功回执中的originalBytesRestored为true。当前执行截图按候选身份及自身哈希索引，保留原始失败和被替换候选，不用它们代替最终验收。

## 交付归档为什么与候选ZIP不同

最终完整ZIP在冻结运行时保持一致的前提下加入独立复验日志、截图、审查/交接和本文；它的外部哈希自然不同。最终归档再逐项验证完整payload，独立再解包并核对manifest及冻结清单。最终ZIP外部SHA与内嵌manifest SHA分别放在包外发布回执，避免自包含循环。依赖、工具链、浏览器与.lake缓存均不放入交付ZIP；实际失败trace及被中断运行的原始材料按证据保留。

复现可使用随包 `scripts/run-release-gates.py --mode build` 与 `--mode browser`，其完整参数取上述回执；已有固定第三方依赖缓存时按记录提供dependency-cache。首次无缓存安装按根README的正式prepare流程获取固定依赖。普通读者只需 `node scripts/serve-static.mjs`，无需先安装npm依赖，即可通过HTTP查看随包dist。真实本机Lean核验按START-HERE完成安装和preview服务。
