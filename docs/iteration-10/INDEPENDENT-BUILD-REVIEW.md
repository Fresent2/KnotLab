# Iteration10 Candidate01 独立构建复核

本报告由独立代理 `/root/baseline10` 记录。它覆盖 ZIP 身份、全新解包、依赖重装、项目 Lean 重编、数据导出、单元、生产重建与字节比较；最终浏览器验收由根代理随后在本报告所列独立目录运行，另见最终 `INDEPENDENT-UNPACK.md` 和 `VALIDATION.md`。本报告不把构建通过提前写成浏览器全部通过。

## 候选的实际身份

- ZIP：`KnotLab-Iteration-10-candidate-01.zip`。
- 实测 ZIP 大小：**345,694,592 字节**。
- 实测 ZIP SHA-256：`401ce497de4fd890119e0c9aa8e248aff4edfae79d024c0d8644feffb4e02084`。
- 内部清单：**6311 个 payload 文件，461,544,200 个解包字节**。ZIP 校验与 untouched 目录校验均逐文件核对大小、SHA-256、缺失、额外与危险路径，退出码均为 0。
- 候选冻结清单 SHA-256：`f36519522d391b743c3220ece126b9c1da0f6d0636d7637a3adc1dfa6d9c1e6e`。
- 独立目录：`/workspace/scratch/5b2ca3ecb71a/iteration10-independent-candidate01/KnotLab-Iteration-10`。
- 开始：`2026-12-06T06:42:53.051184+00:00`；全部构建与最终比较结束：`2026-12-06T06:47:34.218675+00:00`。时间采用实际 UTC 记录，原始命令输出保留其自身时钟显示。

该候选 SHA 只标识本次独立验证的输入候选。后续加入非运行时的最终证据与交接文档会改变发布 ZIP 的外部 SHA；最终发布身份由外部清单单列，不能把本候选 hash 当作最终 ZIP hash。

## 从哪些空目录重建

解包父目录起初不存在。解包后先执行整个目录 payload 核验和冻结核验，再确认 `node_modules`、`formalization/.lake/build`、`formalization/.lake/packages` 均不存在。

随后只把固定第三方 `formalization/.lake/packages` 硬链到独立目录；9 个第三方仓库的实际 HEAD 均与 `lake-manifest.json` 相同。Mathlib 锁定为 4.24.0 对应的 `f897ebcf72cd16f89ab4577d0c826cd14afaafc7`。硬链来源是主工作树的第三方缓存，不包含任何项目 `.olean`、项目 `.lake/build` 或 `knotcheck`。固定 npm 11.13.0 执行 `npm ci --ignore-scripts`，重新生成项目 `node_modules`；只复用宿主 npm 下载缓存。

正式工具版本在原始 `node-version.log`、`npm-version.log`、`lean-version.log`、`lake-version.log` 中记录。实际 Node 为 24.22.3，满足不低于 22.12 的项目约束；Lean/Lake 均为 4.24.0。未升级任何依赖锁。

归档自带的 `apps/web/dist` 在生产构建前被实际删除；数据、空间案例、数学图和运动见证重新导出，生产站从源码重新生成。

## 实际结果

**25 条 build gate 命令全部退出 0；405 项单元测试、33 个测试文件全部通过。** 正式 Lean 重编与审计得到 497 个技术声明、299 个 theorem；公理仍限 `propext`、`Classical.choice`、`Quot.sound`。这不是新增教学定理的计数。

原生证书执行摘要直接摘自本次原始日志：

- Lean executable: 8 positive and negative certificate cases passed.
- Lean executable: 9 accepted smoothing states and 12 rejected changes.
- Actual Lean Fox CLI: 9 accepted, 33 rejected; executable SHA-256 f1007032d16a518c9da766d11a5db1a094fe7e405e47c0836e3ed672c94678be.
- Actual Lean RIII CLI: 13 accepted, 12 rejected; max 1965.5 ms; executable SHA-256 f1007032d16a518c9da766d11a5db1a094fe7e405e47c0836e3ed672c94678be.

重新构建的 `knotcheck` 为 **224,322,200 字节**，SHA-256 为 `f1007032d16a518c9da766d11a5db1a094fe7e405e47c0836e3ed672c94678be`。

所有新旧数据、TS、数学与图检查通过；新课程独立检查覆盖旧课程完整保留和明确有限手算，新图独立检查重新核对几何、状态与 Fox 数据。历史页 Schema、来源和实际路由亦通过。课程自然语言与历史语义仍依赖明确标注的代理审读，不把结构检查称为中文证明等价验证。

### 生产文件与最终冻结比较

重新生成的生产目录恰有 **194 个文件、7,978,023 字节**。相对候选冻结清单的结果：

- 缺失文件：0。
- 额外文件：0。
- 字节或 SHA-256 不同的文件：0。

全部独立检查结束且历史证据恢复后，再次执行冻结核验：**614 个运行时文件与 194 个生产文件全部匹配**。原生工具链、浏览器、第三方依赖及项目构建缓存均不属于发布包。

历史守卫实际保护 4913 份 01–09 轮原始 evidence 文件。旧检查脚本重写的一份 08 轮有限检查输出已另存到当前独立运行目录，其继承字节恢复成功；`restorationFailures` 为空。旧文档与全部历史 payload 的最终保留核对由发布 inventory 继续执行。

## 命令、退出码与时间

下列 label 对应 `evidence/iteration-10/independent/logs/<label>.log`；完整 argv、cwd、实际起止 UTC、环境覆盖及第三方 pin 在 `build-gates.json`。本次没有失败后修改候选源码的操作。

| 命令 label | 退出码 | 实际秒数 |
| --- | ---: | ---: |
| `node-version` | 0 | 0.006 |
| `npm-version` | 0 | 5.459 |
| `lean-version` | 0 | 0.155 |
| `lake-version` | 0 | 0.049 |
| `npm-ci` | 0 | 7.254 |
| `formal-prepare` | 0 | 9.946 |
| `formal-verify` | 0 | 136.795 |
| `data-export` | 0 | 17.057 |
| `spatial-export` | 0 | 6.881 |
| `figures-export` | 0 | 15.33 |
| `witness-export` | 0 | 7.239 |
| `build` | 0 | 52.007 |
| `unit` | 0 | 9.595 |
| `freeze-rebuild` | 0 | 0.187 |
| `textbook-independent` | 0 | 0.029 |
| `route-independent` | 0 | 0.03 |
| `reference-independent` | 0 | 0.027 |
| `source-algebra-independent` | 0 | 0.024 |
| `cofactor-independent` | 0 | 0.039 |
| `cofactor-figures-independent` | 0 | 0.041 |
| `learning-export-consistency` | 0 | 0.068 |
| `course-enrichment-independent` | 0 | 0.053 |
| `course-figures-independent` | 0 | 0.057 |
| `history-schema-and-links` | 0 | 0.157 |
| `history-figures-independent` | 0 | 0.034 |

独立执行入口为：

```sh
python3 scripts/run-release-gates.py \
  --root /workspace/scratch/5b2ca3ecb71a/iteration10-independent-candidate01/KnotLab-Iteration-10 \
  --logs /workspace/scratch/5b2ca3ecb71a/KnotLab-Iteration-10/evidence/iteration-10/independent/logs \
  --mode build \
  --dependency-cache /workspace/scratch/5b2ca3ecb71a/KnotLab-Iteration-10/formalization/.lake/packages \
  --cache-copy hardlink \
  --chromium /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-headless-shell-linux64/chrome-headless-shell
```

`--chromium` 为统一 runner 的必需参数；`build` 模式没有启动浏览器。本次开始前已把实际 Lean 4.24.0 的 `bin` 目录加入 PATH。重建在单独 `.lake` 串行完成，没有在同一项目缓存中并发运行 Lake。

## 原始证据入口

- `evidence/iteration-10/independent/logs/independent-preflight.json`：候选实测身份、解包、preflight 和总入口退出码。
- `evidence/iteration-10/independent/logs/verify-candidate-zip.log` 与 `verify-untouched-extract.log`：完整 payload 核验。
- `evidence/iteration-10/independent/logs/build-gates.json`：全部 25 条命令、缓存边界与原生二进制身份。
- `evidence/iteration-10/independent/logs/formal-verify.log`：实际编译、公理输出与旧原生协议回归。
- `evidence/iteration-10/independent/logs/dist-byte-comparison.json`：194 文件逐字节比较。
- `evidence/iteration-10/independent/logs/freeze-after-all-build-checks.log`：所有独立构建检查后冻结仍一致。

本次没有真人教学活动，参与人数为 0。构建验证也没有增加一般 Alexander、Reidemeister 或二元 Kauffman 的形式证明覆盖。
