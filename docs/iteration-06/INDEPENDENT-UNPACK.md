# Iteration06 独立解包、固定依赖重装与真实重建

## 被验证的候选归档

独立复测使用 `KnotLab-Iteration-06-candidate-v2.zip`：

- 字节数：**76,312,076**。
- SHA-256：`f830c9af2c9a72aef45ad6525dbf75382e698e596169204a161bb1991ae8e2a1`。
- 内部payload：**1843个文件**，共108,315,702字节；实际精确payload字节以 `candidate-v2-zip-verify.json` 为准。
- 全新解包目录名为 `independent-iteration-06-v2/KnotLab-Iteration-06`。
- 解包前ZIP安全路径与逐文件哈希验证、解包后完整清单验证均通过。

最初候选包也通过了清单和冻结校验，但其截图生成器把本地GMT+8日志显示误注成系统时钟偏移。直接对比Node ISO、Python UTC与会话UTC证实是时区差；修正这条元数据注释并重跑23张截图后，重新冻结并生成本v2。应用、数学内核、Lean及dist没有因此变化。完整独立重装、重建与浏览器复测以v2为准。

最终交付ZIP在这一已测候选的基础上补齐独立复测日志、审查与交接文档，并有新的外部SHA-256；下述运行时冻结保持一致。候选摘要不是最终ZIP摘要，不应混用。

## 冻结对象和一致性

最终运行时冻结时间：2026-12-04 **09:25:14 PST**（17:25:14 UTC）。`release-freeze.json`覆盖：

| 文件组 | 数量 | 字节数 |
|---|---:|---:|
| 运行时源码、数学数据、生成器、测试、Lean源与工具链/锁 | 411 | 12,824,481 |
| 实际生产网页资源 | 158 | 6,830,169 |

具体字节数以该冻结清单为准。文档与证据允许在冻结后补齐，不影响已测程序。解包后首次校验和重新构建后校验都检查每个文件的字节数与SHA-256。重新导出数据也没有改变411份运行时文件中的任何一份。

## 固定 npm 重新安装

新目录开始没有`node_modules`。实际执行：

```bash
npm exec --yes --package=npm@11.13.0 -- npm ci --ignore-scripts
```

安装67个包，命令成功。使用既有npm下载缓存可加快安装；没有复制主项目的`node_modules`。Node24.22.3、锁文件及全部依赖版本与主目录相同。

先对归档自带dist执行普通HTTP根路径与`/knotlab/`子路径测试，**22/22通过**，证明解压后直接使用包内网页可工作。源码单元同时**336/336通过**。日志分别是 `unpacked/npm-ci.log`、`unit.log`、`static-shipped-dist.log`。

## Lean项目从无编译产物开始

独立开始时，`.lake`、项目`.lake/build`和所有项目`.olean`均不存在，见 `lean-initial-state.json`。只复制固定依赖的`.lake/packages`；没有复制主项目构建目录。9个依赖的git HEAD逐一等于`lake-manifest.json`锁定revision，跟踪源码没有修改，见 `lean-dependency-cache.json`。

实际执行：

```bash
LEAN_NUM_THREADS=2 npm run formal:verify
```

2026-12-04 17:27:20–17:29:19 UTC，实际118.898秒，退出码0。**43/43个项目模块**都有本次真实Built日志和新生成`.olean`；`Audit.lean`另以warningAsError运行。Lake报告3023个调度任务，其中大量为已经存在的依赖缓存，未把它们冒称3023个从零编译的项目模块。

| 形式化验收 | 结果 |
|---|---:|
| Lean / Mathlib | 4.24.0 / 4.24.0 |
| 审计声明 / theorem | 416 / 251 |
| RII CLI | 2接受、6拒绝 |
| 单态 CLI | 9接受、12拒绝 |
| Fox CLI | 9接受、33拒绝 |
| 允许的基础公理 | propext、Classical.choice、Quot.sound |
| 审计JSON与主目录比较 | 逐字节相同 |
| 新编译checker与主目录比较 | 逐字节相同 |

正式源码SHA-256：

```text
e658d3ce00e7cff1b1343ef4b2f293c66413b67019279b5525e9bc46965ba0d6
```

新checker SHA-256：

```text
b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f
```

43个产物的逐项哈希和本次生成判定、42条Fox真实CLI回执、完整运行日志另见 `unpacked/lean-rebuild-result.json`、`lean-fox-cli-receipts.json`、`lean-formal-verify.log`。范围说明见同目录 `lean-rebuild-report.md`。

## 独立前端重建和复测

随后从新目录实际执行：

```bash
npm run data:export
npm run build
npm test
python3 scripts/check-release-freeze.py
KNOTLAB_E2E_PREVIEW=1 npm run test:e2e
npm run test:static
```

浏览器可执行文件使用与源目录相同、已存在的Chromium158；不假称在离线环境中重新安装了浏览器。所有前端依赖来自新目录刚刚执行的固定npm安装。

| 项目 | 新目录实际结果 |
|---|---|
| 数据重导出 | 通过；当前来源反向链接与注册表可重现 |
| 全数据/图/案例检查 | 通过 |
| TypeScript与生产构建 | 通过 |
| 重建后全单元 | **336/336，0失败** |
| 重建后源码冻结 | **411/411逐字节一致** |
| 重建后dist | **158/158逐字节一致** |
| 重建后完整生产浏览器 | **156/156，0失败、0跳过；8.1分钟** |
| 重建后普通静态根/子路径 | **22/22，0失败** |

原始日志为 `unpacked/data-export.log`、`build.log`、`unit-rebuilt.log`、`rebuilt-freeze.json`、`browser.log`、`static-rebuilt.log`。生产浏览器使用新编译的真实knotcheck，156项实际通过。新生成的Fox与RII/平滑HTTP回执和截图另外保存于`unpacked/fox-http/`、`real-lean-http/`，新空间回执保存于`spatial-fox/`；`fresh-http-evidence.json`逐个记录本次生成时间与哈希，没有把解包带来的旧证据当作本次核验。Fox批量HTTP为9接受、19由Lean拒绝、14由输入边界拒绝；RII/平滑HTTP为11接受、9拒绝；新空间两项真实流程另生成3条接受回执。

## 独立数学专项

另一复核代理只从新解包目录加载源码和新安装的Vite，真实执行五项检查，全部退出码0：

1. 8个空间案例与同一三叶10个投影重新计算，精确参考值和Burau一致。
2. 空间学习摘要、三叶/八字完整账本重新核对。
3. 35幅原创SVG与12个计算/参数夹具、23个示意标记一致。
4. 不调用生产TypeScript的Python有限图/整数/有理检查，重算8态、3条Wirtinger关系、2条整数循环及(3,2)四段斜率。
5. 实际API重做反向三叶与Hopf到旧格式的往返，以及5分支、700点零交叉的预算反例。

三叶八态独立括号为`A^-7−A^-3−A^5`。日志保存核验脚本全文、实际cwd、加载的Vite路径、数学输入与输出；没有复制旧“通过”结论。材料为 `unpacked/independent-math-review.md/.log/.json`。

## 最终包与本报告的关系

完成全部独立门禁后，主目录只补充docs/evidence与当前交接说明，再验证相同冻结，生成最终 `KnotLab-Iteration-06.zip`。最终ZIP另在干净目录验证内部manifest、完整解包清单及冻结文件；该最终容器的实际结果、字节数和外部SHA-256写入包外随附的`KnotLab-Iteration-06-RELEASE.md`与校验文件，避免归档内自包含摘要形成循环。由于文档/证据增加，最终payload计数和ZIP SHA与本候选不同；已经重建和测试的411运行时文件、158网页资源不变。

这份报告以真实记录和具体目录为依据。依赖缓存复用、候选/最终归档区别、普通静态缺少实时Lean以及数值几何未形式化都保留说明。真人教师和学生参与数均为0。
