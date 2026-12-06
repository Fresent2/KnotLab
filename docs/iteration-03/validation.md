# Iteration 03 验收记录

## 验收对象与结论口径

本记录针对同一份 KnotLab 源码的 Iteration 03：八章 32 节课程、75 个知识节点、203 条关系、37 项核读来源，以及 288 个真实审计声明／182 条定理。中文讲义、UI、计算内核、知识数据和 Lean 源码一起构建与交付。

生产构建、102 项单元测试、76 项生产浏览器测试、10 项静态测试与最终截图检查已经通过。独立解压后的 fresh ci、102 单元、10 静态与 38 代表性浏览器也全部通过，结果在 [unpacked-validation.md](unpacked-validation.md) 单独记录。发布候选范围只覆盖记录中的环境和功能，不能用代理测试替代真人学习效果、教师审稿或所有浏览器兼容性。

## 输入与保留项

输入为 `KnotLab-Iteration-02.zip`，37,655,303 字节，SHA-256：

```text
77c7afcae3fc1ea7ae8562f047e709d54b4a66ff1948a6257ff73ecfef36dbc5
```

原包清单 716 个文件全部核对通过后展开。本地比较基线为 `43c2e01`；不是重新创建另一个演示项目。

- 原 24 节课程 ID、56 个知识节点 ID、32 个来源 ID、145 条原图关系和 227 个 Lean 声明全部保留。
- 原多项式与闭辫计算的 16 个受保护引擎文件逐字节一致。
- 原形式化的 32 个受保护文件不变；原 checker 和依赖锁不变。只增加三个证明模块，并更新总入口与审计入口。
- 新总量为 26 个完整算例、66 道结构化练习和 72 段连续讲义。新增八节包含 51 段，原四章选定课节增加 21 段。

证据：[保留项与总量](../../evidence/iteration-03/release-inventory.json)、[原引擎字节比较](../../evidence/iteration-03/protected-engine-byte-comparison.json)、[形式化完整性](../../evidence/iteration-03/lean/integrity-final.json)。

## 实际环境

| 项目 | 本轮使用的环境 |
| --- | --- |
| 操作系统 | Linux 开发容器 |
| Node.js | 24.22.3 |
| npm | 固定 11.13.0，与 packageManager 一致 |
| 浏览器 | Chromium 158.0.8127.0，Playwright 1.65.2，无头模式 |
| 视口 | 桌面 1440×900；手机布局 390×844，CSS 视口模拟 |
| WebGL | SwiftShader；不是实体 GPU 性能测试 |
| Lean / Mathlib | 4.24.0 / 4.24.0；固定提交和依赖锁 |
| 真人测试 | 教师 0、学生 0、试用场次 0 |

JSON 原始记录采用 UTC。部分 CLI 人类可读时间由运行容器显示为 UTC+8；保留原始日志，不将其误记为用户的本地时间。用户日期按 America/Los_Angeles 为 2026-12-03。约 180 分钟是工程预算；没有声称实际运行满三小时。

## 最终构建与自动化

| 验证 | 实际结果 | 证据 |
| --- | --- | --- |
| 固定 npm 干净安装 | 退出 0 | [final-npm-ci.log](../../evidence/iteration-03/final-npm-ci.log) |
| 数据导出与交叉引用 | 通过 | [final-data-export.log](../../evidence/iteration-03/final-data-export.log) |
| 单元测试 | 8 个文件，102/102 通过 | [final-unit.log](../../evidence/iteration-03/final-unit.log) |
| Schema、数据检查、TypeScript、Vite 生产构建 | 退出 0 | [final-build.log](../../evidence/iteration-03/final-build.log) |
| 生产预览完整浏览器测试 | 76/76；跳过 0、失败 0、flaky 0；280.3 秒 | [原始 JSON](../../evidence/iteration-03/final-production-e2e.json)、[日志](../../evidence/iteration-03/final-production-e2e.log) |
| 独立静态根路径和 `/knotlab/` 子路径 | 10/10；跳过 0、失败 0、flaky 0；38.5 秒 | [汇总](../../evidence/iteration-03/final-static-summary.json)、[原始 JSON](../../evidence/iteration-03/final-static.json) |
| 最终场景截图 | 16 场景，浏览器错误 0、HTTP 错误 0、页面横向溢出 0 | [截图测量](../../evidence/iteration-03/release/ui-report.json) |
| 连续阅读器实测 | 6 个页面／视口组合、8 项专项探针、12 张截图，失败 0 | [原始记录](../../evidence/iteration-03/reader-final/reader-release.json) |

单元测试包含 625 个穷举 2×2 整数矩阵，以及 46 个较大矩阵的独立行列式子式判据比较；这不是 625 条额外测试用例的数量口径。新 Smith 内核核对 `U A V = D`、U/V 的幺模性、对角整除顺序和步骤回放。该测试覆盖不等于一般 Smith 算法的 Lean 正确性证明。

生产浏览器测试覆盖原有图与多项式、全部课程和知识条目遍历、新手术输入与异常状态、Worker 竞争和失败恢复、课程—实验往返、代码下载、来源过滤与展开状态、键盘和原生滚轮。静态测试另外验证无 Lean 服务时的诚实状态、相对资源、hash 深链接和子路径刷新。

### 任务书 A–F 路径

| 路径 | 已执行的对应流程 |
| --- | --- |
| A：课程到定理 | academy 的新课正文、知识／声明／来源跳转、展开状态和返回位置；解压后再次执行 |
| B：几何到代数 | Wirtinger 真弧／交叉与群关系双向选择、键盘导航、平凡结和三叶预设；解压后再次执行 |
| C：边界到 Dehn 手术 | (1,0)、(0,1)、(1,1)、(5,2)、(2,4)、同时反号、非法草稿和绘图范围；解压后再次执行 |
| D：标架到矩阵 | Hopf、无链接环、单分支、奇异／非奇异矩阵、自由与挠部分、实际 U/V 和步骤；解压后再次执行 |
| E：完整讲义阅读 | 原生滚轮、拖动滚动条、长代码、宽公式、PageDown、目录／历史／实验回程；代表性流程解压后再次执行 |
| F：原有功能回归 | 完整 76 项中的原四章、平滑态、Jones、Alexander、Worker、深链接、静态状态与真实 RII／平滑 Lean 接受和拒绝 |

机器可读汇总：[final-verification-summary.json](../../evidence/iteration-03/final-verification-summary.json)。

## 真正执行的 Lean 核验

`npm run formal:verify` 在固定工具链上完成 2,937 个 Lake 构建任务；三个新增模块另以 `-DwarningAsError=true` 编译通过。正式审计为 **288 个声明、182 条定理**，较输入增加 **61 个声明、40 条定理**。定理传递依赖仅使用约定白名单 `propext`、`Classical.choice`、`Quot.sound`。

```text
源哈希：4b1288d42c0b833c4d4387a7bf117beabf3e9acf6a15a6c51ca4c8c1630590b1
checker SHA-256：9f323bc12373b02a29e0b5f02353a1c0a3fc86a2a24b1feed9ddcefd20903f53
```

CLI 实际运行 29 个 checker 案例：8 个 RII 正反例、9 个平滑接受案例、12 个篡改拒绝案例。生产 HTTP 桥接另外实际核对 20 个输入：11 个接受、9 个拒绝；没有模拟后端。页面上的 RII、三叶 AAA／ABA 状态也有实际回执和截图。

证据：[正式验证说明](lean-verification.md)、[正式结果](../../evidence/iteration-03/lean/result.json)、[HTTP 回执](../../evidence/iteration-03/real-lean/http-receipts.json)、[界面回执](../../evidence/iteration-03/real-lean/ui-smoothing-receipts.json)。

**范围限制：** 新增 Dehn 和 Smith 实验没有新增实时证书协议。课内 Lean 代码证明明确列出的群论、整数商、矩阵和固定案例。van Kampen、Hurewicz、Mayer–Vietoris、任意结图 Wirtinger 识别、一般 Kirby 几何及完整 Jones/Alexander 不变性并未全部形式化。S₃ 三叶见证证明了固定置换满足辫关系并且不交换；没有把它声称为整个结群拓扑识别的形式化。[逐课对照](LEAN_COURSE_GUIDE.md) 给出准确边界。

## 内容与独立复核

新增及加深的正文经公式渲染检查：234 个 KaTeX 表达式无解析错误；课程引用的 66 个不同 Lean 名称都在真实审计中。来源映射按当前正文直接引用建立，避免把一部作品的所有证明统一归到邻近代码。文献的实际核读页码、版本、限定范围和使用位置见 [references.md](references.md)。

独立代理复核纠正了外围映射的表述、手术来源定位、关系方向、Hopf 图的方向／链接数、非零行列式的有限群条件、S₃ 见证形式化范围等具体问题。它属于工程中的交叉审查，未替代教师审稿。[数学复核](mathematical-review.md)、[正文审查](math-content-review.md)、[结构化结果](content-review-results.json)。

## 失败记录及修复

前一次 75 项生产测试出现 9 个失败，原始 JSON 与截图保留在 `production-e2e-1.*` 和 `production-1-failures/`。其中包括测试对新增页面结构／默认折叠检查器的旧假设，以及两个实际 UI 问题：访问声明后课程展开状态丢失、Worker 异步内容造成返回滚动偏移。

现已按文档保存讲义、答案和来源映射的展开状态；滚动恢复等待当前异步结果，并在用户主动滚动时让出控制。修复后先有 75/75 通过，再补入来源映射往返测试，在最终冻结构建上得到 76/76 通过。静态验收的早期记录同样保留，最终以 `final-static*` 为准。

集成阶段视觉检查提出手机手术页首屏过高、少量正文 LaTeX 定界符遗漏等问题。最终移动端缩短标题区，修复数学排版，再重新构建、跑完整测试和截图。最终第一轮截图还发现手机 Wirtinger 说明条遮住下方弧，形成错误的非交叉断口。已将该说明放到 SVG 下方，并给手机测试加入图与说明边界不重叠的断言；修复前的截图与记录另存 `pre-caption-*`。集成截图位于 `integration-screens/`，最终截图位于 `release/`，各阶段没有混用。

## 冻结与交付一致性

发布阶段于 2026-12-04 06:18:32 UTC 开始，随后最终截图发现手机 Wirtinger 说明条遮住曲线，故在 06:29 UTC 仅将该说明移到图下方，重新构建并冻结，再跑发布门槛；数学数据和 Lean 源码未变。冻结清单覆盖 163 个运行时源文件和 99 个生产资源。生产 `index.html` 的 SHA-256 为：

```text
a1d9b47e11603940767ff2635495b0631fe447e9bbc19fc89dfecdc755fda033
```

最终静态测试、16 场景截图与阅读器探针均使用这一构建；阅读器探针前后全部生产资源一致。独立解压后已重新安装、构建并核对所有冻结字节，163 runtime 与 99 dist 全部一致，详情见 [解压复测](unpacked-validation.md)。

```sh
python3 scripts/check-package.py
python3 scripts/check-release-freeze.py
```

第一个命令用于刚解压的发布包；第二个用于核对运行时和生产资源是否仍是已经测试的版本。开发后清单出现差异是正常的，应重新生成自己的发布包。

## 尚未取得的发布证据

- 教师／学生真人试用均未开展，课程难度、证明可读性和学习效果需要实际反馈。
- 本轮没有 Firefox、Safari/WebKit、真实 iOS/Android、Windows 启动器、读屏器或低端机实测。390px 截图是布局模拟。
- 主入口包约 2,096.71 kB、gzip 397.03 kB；几何模块约 543.20 kB、gzip 139.79 kB。生产构建存在大 chunk 提示，慢网络首屏和内存表现需要下一轮测量，不能把构建成功当作性能达标。
- 没有完成任意多分支 Kirby 图编辑、流形同胚识别、全课程拓扑形式化或新的 Dehn 实时 Lean checker。
- 没有在公开互联网部署；交付的是可静态托管的完整项目与生产资源。
