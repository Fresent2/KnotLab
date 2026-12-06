# Iteration07 · 冻结候选独立解包与重建

## 候选身份与空目录起点

运行时于 **2026-12-05 04:31:29 UTC**（用户时区12月4日20:31:29，America/Los_Angeles）冻结。候选 `KnotLab-Iteration-07-candidate-01.zip` 实测 **89,158,413 bytes**，SHA-256：

```text
893cffe9a6b38df941412ae386594a064a76f04e2eedfc12c9279ff43b7b1963
```

这是验证用候选指纹，**不是最终交付ZIP指纹**。候选包含2191个payload文件、132,147,158个未压缩payload字节；archive-manifest自身不递归散列。最终交付会增加本次独立运行产生的日志和报告，外部ZIP指纹另附。

独立空间代理用完整verify-archive校验外部SHA、每项payload大小/SHA、无遗漏/额外/重复/危险路径后，在新目录 `iteration07-independent-01/KnotLab-Iteration-07` 解包。实际解包为04:32:51.639→04:32:52.552 UTC。安装前对原样目录再次严格核验，全部通过；此时node_modules、项目.lake/build、依赖packages目录均不存在，随包dist存在。

冻结清单有 **464个runtime文件（15,975,223 bytes）**、**171个dist文件（7,282,491 bytes）**。新目录安装前两个集合与冻结记录全部相同。相关原始结果在 `evidence/iteration-07/independent/archive-before-extract.json`、`directory-before-install.json`、`freeze-before-install.json`、`extraction.json`。

## 明确的缓存复用范围

真实执行固定npm11.13.0的版本查询和`npm ci --ignore-scripts`，创建新项目node_modules；只复用宿主已下载的npm包缓存，没有复制原项目node_modules。

Lean只复制 `formalization/.lake/packages` 下锁定的9个第三方依赖目录及它们已有的编译缓存，复制用时14.716s；逐项以git rev-parse HEAD对照lake-manifest，全部相同。该复用包括Mathlib等第三方的.olean/C缓存，所以**不声称从零重编整个Mathlib**。

没有复制原项目 `.lake/build`、项目.olean/C对象或knotcheck。依赖复制后再次断言项目build仍不存在。完整准备/编译命令在新的项目根执行，Lean/Mathlib均4.24.0。正式依赖锁、工具链和所有旧数学模块保持原字节。

## 实际重新编译了什么

`formal:verify`退出0，用时137.595s。原始Built行统计为 **45个不同项目Lean模块**：43个`KnotLab.*`、顶层`KnotLab`、`Main`。`Audit.lean`另通过`lake env lean -DwarningAsError=true Audit.lean`实际elaboration；不混计成一个Built模块。

完整日志的3027个Lake任务包括第三方/缓存/C对象等，不作为新增项目模块数量。正式目录46个Lean源码文件在相应构建/审计路径处理。新SixPort/SixPortLayers的实际Built行保留在原始日志中。

审计仍为470声明/287theorem，公理白名单仅propext、Classical.choice、Quot.sound；原三类CLI8个RII、9接受/12拒绝平滑、9接受/33拒绝Fox全部符合预期。重新生成的checker为222,123,296字节，SHA：

```text
b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f
```

它与原目录真实构建的checker逐字节指纹相同；这来自重新编译，未复制二进制。平台编译产物未塞进最终ZIP，用户可按启动说明重建。

## 数据和dist实际重建

正式数据、空间案例、全部45图及8份空间见证/实验生成物全部重新导出。随后**删除候选原有apps/web/dist**，实际运行完整`npm run build`，包括数据检查与TypeScript；不是对随包dist只作一次运行。

重新构建后，check-release-freeze完整核对路径集合、每项大小和SHA：**464个runtime与171个dist全部逐字节一致，零新增、零缺失、零变化**。该比较包含生成的下载资源、数学数据、源码索引、Worker、字体和生产JS/CSS。日志为`freeze-rebuild.log`。

全单元 **26文件、371项通过**。独立Python整数/Fraction教材核算9项通过。随包Node CLI在新目录实际重扫safe、blocked、uncertain、投影正例分别退出0，故意遗漏反例退出1；正确blocked报告的0只表示报告忠实。原输入SHA、命令和时间见`spatial-evidence-cli.json`及5份cli日志。

## 独立构建命令回执

全部命令均在新目录执行，原始stdout/stderr不改写路径或时间。下表用时来自subprocess实际运行计时，单次样本不被解释为性能上界。

| 阶段 | 实际用时 | 退出码 |
|---|---:|---:|
| npm-version | 5.569 s | 0 |
| npm-ci | 6.675 s | 0 |
| formal-prepare | 12.401 s | 0 |
| formal-verify | 137.595 s | 0 |
| data-export | 0.95 s | 0 |
| spatial-export | 2.781 s | 0 |
| figures-export | 6.33 s | 0 |
| witness-export | 7.039 s | 0 |
| build | 32.883 s | 0 |
| unit | 6.513 s | 0 |
| freeze-rebuild | 0.155 s | 0 |
| textbook-independent | 0.028 s | 0 |

完整argv、工作目录、UTC起止及有限环境覆盖在`evidence/iteration-07/independent/build-gates.json`；未导出整个进程环境或凭据。执行器为随包`evidence/iteration-07/run-release-gates.py`，逐步持久化退出回执，失败会停止。

## 冻结版独立浏览器

独立完整生产于04:42:43.743→04:52:20.719 UTC实际执行，结果 **172通过、1失败**。失败是旧空间测试立即读取localStorage，遇到180ms自动保存尚未完成；截图和先前界面断言显示当前四点模型、碰撞拒绝及有效投影均正确。原始日志与回执在 `evidence/iteration-07/independent-browser/`，截图/上下文另保留在 `evidence/iteration-07/failures/independent-candidate01-autosave/`。

runner按失败即停，**此独立候选未继续静态/Firefox门禁**。root把该测试改为等待真实四点保存，不修改应用、数学、Lean或dist；重新冻结候选02并重新开始完整独立验收。候选01不能作为最终全部通过的依据。


## 候选到最终包

候选01在独立浏览器失败后已结束，其后只修复一处测试等待条件并重新冻结候选02；最终发布以候选02完整门禁为准。最终ZIP的全payload清单和外部ZIP SHA分别核验，最终身份在包外给出，避免自包含循环。候选ZIP不嵌套放入最终ZIP；其真实身份保留在本报告及candidate-package.json中。

独立构建审查原文：[BUILD-REVIEW](../../evidence/iteration-07/independent/BUILD-REVIEW.md)。整个发布阶段实际起止与最终浏览器状态见[VALIDATION](VALIDATION.md)。
