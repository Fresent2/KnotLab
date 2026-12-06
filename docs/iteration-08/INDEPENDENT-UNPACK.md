# Iteration08 独立解包、重建与逐字节比较

## 输入身份和冻结边界

实际输入为 `KnotLab-Iteration-07.zip`，**120282915 bytes**，SHA-256：

```text
427932084411aa34418621e185de0f24e990ed65530bf5dd7ecb8624b6d8b9af
```

以上字段由实际文件核对；原始身份记录在 `evidence/iteration-08/input-identity.json`。

运行时冻结时间为 **2026-12-05T07:41:46Z**。`evidence/iteration-08/release-freeze.json` 记录 **518个运行时/验证输入文件**和 **185个生产资源文件**，其 SHA-256 为：

```text
03c55f0877df28d52a280f8718961b8ab44f2e694d2892a931d855da8ff637a5
```

518项包括源码、锁、Lean、数据、生成器、测试，以及16个会被验证脚本读取的历史基准或本轮证据输入；不是只冻结应用代码。通常可补写的发布日志也不能覆盖这16个选定输入。生产资源合计 **7541724 bytes**。

## 候选归档与全新目录

冻结后生成候选归档：

| 字段 | 实际值 |
|---|---|
| 文件 | `KnotLab-Iteration-08-candidate.zip` |
| 字节数 | 134638662 |
| SHA-256 | `83eaf0386d43f7f2129db6dd1dfff0dd99a3a71ef5d70d180d23c8855942f487` |
| 清单记录 | 2854个有效载荷文件 |
| 有效载荷总字节数 | 186045366 |
| 新目录 | `iteration08-independent-01/KnotLab-Iteration-08` |

先在ZIP上核对外部SHA和每条内部清单，再解到此前不存在的目录；安装或运行任何项目命令前，再核对未修改目录的2854条清单。两次检查都通过。它们分别记录在 `candidate-archive-verification.json` 和 `independent-untouched-verification.json`。

归档检查器同时拒绝重复成员、不安全路径、符号链接、漏项、清单外文件、大小或哈希不符。内部 `archive-manifest.json` 不把自己列入哈希；外部ZIP的SHA只在包外保存，避免自引用。

## 缓存复用的准确范围

独立目录起始没有 `node_modules`、项目 `.lake/build` 或 `.lake/packages`。随后：

1. 使用 **npm 11.13.0** 执行新的 `npm ci --ignore-scripts`；只复用宿主的包下载缓存，新建项目 `node_modules`。
2. 从固定输入的 `.lake/packages` 复用九项第三方 Lean 依赖。为控制磁盘用量，这些缓存文件通过**硬链接**复用，不是假称从网络重新下载。逐项验证 git HEAD 等于 `lake-manifest.json` 固定提交。
3. **不复制任何项目 `.lake/build`、项目模块或 `knotcheck`**。正式验证实际构建全部项目模块、C目标及可执行文件；原始日志中保留了真实构建行。
4. 删除归档自带的 `apps/web/dist` 后执行生产构建，再比较新产物。未以“随包已有dist”冒充重建成功。

Mathlib固定提交为 `f897ebcf72cd16f89ab4577d0c826cd14afaafc7`；其余八项精确提交列在 `evidence/iteration-08/independent/logs/build-gates.json`。Lean/Lake与Mathlib版本均为 **4.24.0**。

## 已完成的独立构建

构建门禁开始于 **07:43:40.032705 UTC**，结束于 **07:47:14.467200 UTC**，全部命令退出码0：

| 顺序 | 命令或检查 | 实测秒数 |
|---|---|---:|
| 1 | 固定npm版本检查 | 12.894 |
| 2 | 新 `npm ci --ignore-scripts` | 8.216 |
| 3 | `formal:prepare` | 7.432 |
| 4 | `formal:verify`、公理导出、旧真实CLI | 121.430 |
| 5 | `data:export` | 4.929 |
| 6 | `spatial:export` | 2.808 |
| 7 | `figures:export` | 7.354 |
| 8 | 空间见证重导出 | 6.727 |
| 9 | Schema、TypeScript、生产构建 | 36.483 |
| 10 | 384项单元测试 / 29文件 | 4.824 |
| 11 | 冻结清单逐字节比较 | 0.141 |
| 12 | 四组独立有限数学检查 | 均退出0 |

**518个冻结输入和185个重新生成的dist文件全部逐字节一致，差异数0。** 新编译的 `knotcheck` 为 **222123296 bytes**，SHA-256：

```text
b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f
```

旧RII CLI共8个正反例，单态CLI接受9/拒绝12，Fox CLI接受9/拒绝33。当前编译导出479个声明、其中293个theorem。新二元Kauffman模块与全部旧模块一起构建和审计。

独立生产浏览器、静态根/子路径与Firefox在上述新项目和新编译检查器上执行；完整结束结果、耗时和截图索引见 [VALIDATION](VALIDATION.md)，机器回执为 `evidence/iteration-08/independent/logs/browser-gates.json`。构建日志和浏览器日志均在被测项目目录之外写入，随后作为本轮发布证据收集。

## 候选到最终包

独立重建使用上述候选；最终包补入真实独立验证日志、截图、发布说明、交接和归档核对记录。运行时、锁、Lean、数据、测试和生产资源仍必须通过同一冻结清单；最终差异检查只允许这些记录与文档变化。

最终包再做全新解包、完整内部清单与冻结输入比较。外部最终ZIP的大小、SHA和复核回执在包外的发布记录中给出；没有将最终ZIP的哈希写回ZIP造成循环。封包前复核时间和截至该时的实际冻结持续时长记录在 `evidence/iteration-08/release-summary.json`：08:02:01.617480 UTC，冻结已持续1215.617秒；之后继续归档和交付，不把这个时间写成最终ZIP生成时间。

评审复现从 [START-HERE](../../START-HERE.md) 的固定版本命令开始。若没有依赖缓存，`formal:prepare` 需要获取固定依赖；本次日志明确不宣称完成一次完全无缓存、离线构建。
