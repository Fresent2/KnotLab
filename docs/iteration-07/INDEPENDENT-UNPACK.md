# Iteration07 · 最终候选02独立解包与重建

本页记录最终候选02的实际恢复。候选01独立构建成功、但浏览器172通过/1个旧测试保存等待失败的完整历史，保留在[候选01报告](INDEPENDENT-UNPACK-CANDIDATE01.md)。测试修复后重新冻结，并未在旧目录补依赖或只重试失败项当作最终独立验收。

## 候选身份与空目录起点

最终运行时于 **2026-12-05 04:55:15.027679 UTC**（用户时区12月4日20:55:15，America/Los_Angeles）冻结。候选 `KnotLab-Iteration-07-candidate-02.zip` 实测 **95,209,437 bytes**，SHA-256：

```text
189adb5f3b6fdbe135007d30d46f4e1e59349bce8ba72dae0cf8138110ea0d32
```

这是验证用候选指纹，**不是最终交付ZIP指纹**。候选包含2315个payload文件、138,967,364个未压缩payload字节；archive-manifest自身不递归散列。最终交付增加实际日志和发布说明，外部ZIP指纹另附。

独立空间代理先用强verify-archive核对外部SHA、每项payload大小/SHA、完整清单和安全路径，再在此前不存在的 `iteration07-independent-02/KnotLab-Iteration-07` 解包。实际解包为04:55:52.765186→04:55:53.707997 UTC，0.943s。安装前再次严格核验目录，全部通过；node_modules、项目.lake/build和依赖packages均不存在，随包dist存在。

冻结清单有 **464个runtime文件（15,975,400 bytes）**、**171个dist文件（7,282,491 bytes）**。新目录安装前全部与冻结记录相同。相关原始结果位于 `evidence/iteration-07/independent-02/`。

两候选归档freeze清单的唯一差异是旧测试 `tests/e2e/spatial.spec.ts`：末尾持久化断言改为expect.poll等待真实四点保存，文件增加177字节。没有增删runtime文件；应用、数学内核、Lean、数据、锁和全部dist均相同。实际对比见candidate-transition.json，不能替代本轮真正重建。

## 明确的缓存复用范围

实际查询固定npm11.13.0并执行 `npm ci --ignore-scripts` 创建新项目node_modules；仅复用宿主npm下载缓存，没有复制原项目node_modules。

Lean只复制 `formalization/.lake/packages` 下9个第三方锁定目录及它们已有的编译缓存，耗时15.132s；每个git HEAD逐项匹配lake-manifest。包括Mathlib等第三方的.olean/C缓存，**不声称从零重编整个Mathlib**。

没有复制项目 `.lake/build`、项目.olean/C对象或knotcheck。复制依赖后再次确认项目build不存在。正式构建使用Lean/Mathlib4.24.0、LEAN_NUM_THREADS=2。该实验是同一宿主的全新目录恢复，不是异机或零下载缓存复现。

## 实际重新编译了什么

`formal:verify`退出0，用时142.196s。日志中 **45个不同项目Lean模块实际Built**：43个`KnotLab.*`、顶层`KnotLab`、`Main`；含SixPort和SixPortLayers。Audit.lean另经 `lake env lean -DwarningAsError=true Audit.lean` 实际elaboration，不算第46个Built模块。3027个Lake jobs包括第三方/缓存/C对象，不能当项目模块数。

审计470声明/287theorem，允许公理仅propext、Classical.choice、Quot.sound。真实CLI：RII正反合计8项；平滑9接受/12拒绝；Fox9接受/33拒绝，全部符合预期。重编checker为222,123,296字节，SHA：

```text
b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f
```

该结果与原目录checker逐字节指纹相同，来自重新编译而非复制。完整模块清单和原始Built行在project-lean-rebuild-count.json。平台二进制不塞入发布ZIP，用户按启动说明重建。

## 数据、dist与CLI实际重建

正式数据、空间案例、45图、8份见证/实验重新导出。随后**删除候选原有apps/web/dist**，实际运行完整npm run build，含全部数据检查、TypeScript和Vite。对重新构建结果核对路径集合、每项大小和SHA：**464 runtime、171 dist逐字节相同，零新增、零缺失、零变化**。

全单元 **26文件、371项通过**；独立Python/Fraction教材9项通过。重新运行的五份空间证据CLI实际退出0/0/0/0/1，分别为安全、真实碰撞、近退化、正投影和故意遗漏交叉。另解析核对status/accepted/positive，碰撞t=1/2及原点、投影630边对及3交叉均相符。忠实blocked/uncertain报告的exit0不表示可应用。

CLI实跑为05:00:09.714302→05:00:25.842087 UTC；每条输入SHA、argv、cwd、退出和原始输出见spatial-evidence-cli.json及5份cli日志。

## 独立构建命令回执

runner实际04:55:59.600302→04:59:50.903134 UTC执行。每条stdout/stderr保留原路径和时间，以下为单次运行耗时，不是性能上界。

| 阶段 | 实际用时 | 退出码 |
|---|---:|---:|
| npm-version | 4.378 s | 0 |
| npm-ci | 6.640 s | 0 |
| formal-prepare | 6.210 s | 0 |
| formal-verify | 142.196 s | 0 |
| data-export | 0.784 s | 0 |
| spatial-export | 3.673 s | 0 |
| figures-export | 5.779 s | 0 |
| witness-export | 6.746 s | 0 |
| build | 33.423 s | 0 |
| unit | 5.909 s | 0 |
| freeze-rebuild | 0.135 s | 0 |
| textbook-independent | 0.033 s | 0 |

完整回执 `evidence/iteration-07/independent-02/build-gates.json`；执行器为随包run-release-gates.py。只记录所需环境覆盖，未导出整个进程环境。

## 最终冻结版独立浏览器

最终候选02在新目录的完整生产浏览器、普通静态根/子路径与Firefox **全部通过**。实际执行 2026-12-05T05:05:51.031428+00:00 → 2026-12-05T05:16:20.208043+00:00，使用新目录重新编译的knotcheck和重新构建的dist，未使用开发站或原目录产物代替。

| 独立门禁 | 实际结果 | 子进程用时 |
|---|---:|---:|
| 生产Chromium | 173通过、0失败、0跳过 | 562.838s |
| 静态根/子路径 | 24通过、0失败、0跳过 | 50.618s |
| 实际Firefox | 5通过、0失败、0跳过 | 15.516s |
| 浏览器后freeze | 464 runtime +171 dist逐字节相同 | 0.195s |

完整回执与原始stdout/stderr位于 `evidence/iteration-07/independent-browser-02/`。首个独立候选的172/1失败记录仍单独保留；最终通过来自第二候选的完整新一轮，并非只重试失败项。两轮及两个目录不叠加为额外测试数量。


## 候选到最终交付包

最终发布只更新说明文档及证据，包括根Markdown进度/需求/路线入口和docs/evidence；**不改变冻结runtime、依赖锁、Lean、数据、测试和dist**。根目录三份旧06入口先逐字保存于docs/iteration-06/release-root，避免新版入口仍误导为旧统计。候选到最终逐文件差异将明确列出，冻结集合再验。

最终ZIP的全部payload清单和包外ZIP SHA分别核验，最终身份在包外给出，避免自包含循环。候选ZIP不嵌套入最终ZIP。独立构建审查全文：[BUILD-REVIEW](../../evidence/iteration-07/independent-02/BUILD-REVIEW.md)。最终起止、浏览器和失败历史见[VALIDATION](VALIDATION.md)。
