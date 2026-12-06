# KnotLab Iteration 03 交接

本轮继续同一份 KnotLab 源码，完成面向代数拓扑学生的课程、知识图谱、精确手术实验和实际 Lean 证明扩展。统一阅读页保留原生滚轮与滚动条，图、条件、证明、实验、用途和来源在连续正文中阅读。发布构建、最终 76 项生产浏览器测试、10 项静态测试及 28 张 UI／阅读器证据已经完成。视觉终审发现的手机 Wirtinger 图注遮弧问题已修复，修复后的构建重新通过完整测试和截图检查。独立解压、重新安装与构建、静态和代表性浏览器复测均已通过；数学、课程数据和 Lean 未因末次 CSS 修复改变。

[本轮验收](docs/iteration-03/validation.md) · [UI 证据](docs/iteration-03/UI-EVIDENCE.md) · [独立解压记录](docs/iteration-03/unpacked-validation.md) · [课程地图](docs/iteration-03/course-map.md) · [Lean 课程指南](docs/iteration-03/LEAN_COURSE_GUIDE.md)

## 输入、恢复与预算

- 输入为完整 Iteration 02 项目 ZIP，**37,655,303 字节**，SHA-256 为 `77c7afcae3fc1ea7ae8562f047e709d54b4a66ff1948a6257ff73ecfef36dbc5`；恢复基线 Git 提交为 `43c2e01`。
- 上传 TXT 的任务书保存在 [taskbook.txt](docs/iteration-03/taskbook.txt)。所有增量在恢复后的同一源码中完成，没有另做一个脱离原计算与课程的演示项目。
- 用户日期按 2026-12-03、America/Los_Angeles 记录；执行日志保留各自实际时间格式。不要把不同日志的 UTC 或主机时间混作用户当地时间。
- 工作按约 180 分钟预算组织，最后 20 分钟用于生产构建、打包和独立解压复测。预算不等于实际累计工作时长，不据此宣称已经进行了三小时有效开发。

## 当前完整内容

| 项目 | 最终内容数量 |
| --- | ---: |
| 课程章节 / 课程 | 8 / 32 |
| 知识节点 / 图谱关系 | 75 / 203 |
| 有明确核读范围的来源 | 37 |
| 完整手算例 | 26 |
| 有提示与答案的练习 | 66 |
| 连续讲义小节 | 72 |
| 已审计 Lean 声明 / 定理 | 288 / 182 |

保留原四章全部 24 个课程 ID 与原 56 个知识节点。本轮新增 4 章 8 课、19 个知识节点和 5 项来源；新课含 51 个讲义小节、25 道练习，原四章各深化一课，另增 21 节。审计比恢复基线增加 **61 个声明、40 个定理**；声明、定理、知识节点和最终核心定理是不同统计口径。

新路线先讲闭路、van Kampen 与交换化，随后研究结、管状邻域、外部、首选经纬线和三叶群，再进入本原斜率、填充群、手术第一同调、整数链接矩阵、二柄交叉形式和 Kirby 入门。Hatcher、Calegari、Roberts、Martelli 等资料均以具体核读段落进入原创中文讲义；没有随包分发第三方讲义全文，也没有声称已经内置完整 Floer 或四维拓扑课程。[文献记录](docs/iteration-03/references.md)

## 阅读、实验与计算行为

### 连续阅读与返回上下文

课程、知识图谱和来源索引共享可折叠目录与一个主正文滚区。原生鼠标滚轮、右侧滚动条拖动、PageDown、本页目录和返回顶部操作正文；长公式、矩阵和源码仅在需要时横向滚动。Lean 可切换更宽阅读布局，完整源码纵向跟随正文，不恢复成另一个高度受限的代码滚动框。

课程与实验传递实际参数，返回时恢复对应课程和正文位置；浏览器历史、目录筛选和阅读回程各自保存必要上下文。已读、收藏和最近阅读状态保存在当前浏览器，但“已读”不代表数学掌握，也不能承诺恢复任何任意输入或旧 Lean 回执。手机选择目录项后收起目录并聚焦正文，输入和筛选不应被当成选择事件。

### 新增的四类实验

| 实验 | 可学习、可计算的内容 | 精确限制 |
| --- | --- | --- |
| `peripheral` | 结、管状邻域、紧外部、共同边界及经纬方向 | 使用抽象局部示意；不从任意三维管道自动求首选零标架 |
| `wirtinger` | 平凡结与指定正三叶预设；弧、交叉和共轭关系定位；消元、交换化与非交换像 | 尚无任意手绘图的通用群提取器或一般外围 longitude 字算法 |
| `dehn` | pμ+qλ、互素检查、零与无穷、负分子与循环同调商 | 单结 S³、首选经纬基的范围；H₁ 不分类流形，不自动求一般非交换手术群 |
| `surgery-matrix` | 整数标架、正 Hopf 与无链接环、Smith 变换、自由与挠部分、U A V=D 凭据 | UI 目前为一或两个分支；不接收一般有理标架，也不判定 Kirby 等价 |

手术计算由独立 `surgery.worker.ts` 执行，BigInt 用 structured clone 传递，不经浮点转换。请求同时核对 Worker 身份、序号和完整整数值键；过时的忙碌请求被终止，非法草稿、启动失败和运行失败撤下旧结果。界面整数范围为 ±1,000,000；斜率绘图与精确整数计算的范围分开，绘图过大不会伪装成已经画出正确曲线。

原有 bracket、Jones、Alexander 与 RII/单态证书工作流保留。原闭辫范围仍为 1–6 股、最多 12 个交叉；新增实验没有放宽原计算或几何保证。[内核说明与实际检查](docs/iteration-03/math-kernel.md)

## Lean 证据与没有覆盖的结论

固定 Lean 4.24.0 / Mathlib 4.24.0 的全库 Lake 构建实际完成 **2937 个任务**，正式公理审计得到 **288 个声明 / 182 个定理**，**29 个 CLI 正反例全部通过**；新增三个模块按 warningAsError 要求编译。最终源指纹为：

`4b1288d42c0b833c4d4387a7bf117beabf3e9acf6a15a6c51ca4c8c1630590b1`

新增 `Surgery.lean`、`PeripheralAlgebra.lean` 和 `ClassicalCourse.lean`，覆盖三叶关系消元与具体 S₃ 换位例、外围整数核和商、Bézout、循环商、固定 Hopf 余核同构、受限矩阵合同，以及卷曲、条件性 Jones 补偿、局部 Burau 辫关系与 Seifert 型行列式。课程展示实际源码、imports 和声明，代码范围紧邻对应论证。

这些成果没有整体形式化 van Kampen、第一维 Hurewicz、Mayer–Vietoris、一般 Wirtinger 的几何识别、完整填充构造或 Kirby 理论。具体换位证明不自动构造呈示群满同态；固定余核同构不自动识别几何流形；PᵀAP 不验证滑动带。新增 Dehn/Smith 实验没有新的实时 Lean 证书类型。当前动态接受证据仍来自原有 RII 和单态检查器，只有当前输入实际被接受后才显示当前回执。[正式验证](docs/iteration-03/lean-verification.md) · [独立数学审查](docs/iteration-03/mathematical-review.md)

## 已完成候选验证与最终复验状态

| 门槛 | 已观察结果 | 证据 / 待完成事项 |
| --- | --- | --- |
| 源工作区生产构建 | 最终修复后构建通过 | [final-build.log](evidence/iteration-03/final-build.log)；Vite 仍有大块提示，未把它隐藏为不存在 |
| 最近完成的单元测试 | 8 文件，102/102 通过 | [final-unit.log](evidence/iteration-03/final-unit.log) |
| 最近完整生产浏览器测试 | 最终 76/76 通过，0 跳过、0 unexpected、0 flaky；约 280,266 ms | [生产 JSON](evidence/iteration-03/final-production-e2e.json) · [完整日志](evidence/iteration-03/final-production-e2e.log) |
| 普通静态根路径与子路径 | 最终 10/10 通过，0 跳过、0 unexpected、0 flaky；38.5 秒 | [静态 JSON](evidence/iteration-03/final-static.json) · [完整日志](evidence/iteration-03/final-static.log) |
| 正式 Lean 与 CLI | 288/182 审计通过；29 正反例通过 | [Lean 验证记录](docs/iteration-03/lean-verification.md) |
| 最终视觉证据 | 修复后 16 张场景图、12 张阅读器图；6 组阅读场景和 8 项专项探针全部通过 | [UI-EVIDENCE.md](docs/iteration-03/UI-EVIDENCE.md)，不以截图数量代替人工或专项断言 |
| 新目录独立解压复测 | fresh ci、102 单元、10 静态、38 浏览器全部通过；163 runtime + 99 dist 逐字节一致 | [unpacked-validation.md](docs/iteration-03/unpacked-validation.md) · [原始结果](evidence/iteration-03/unpacked/result.json) |
| ZIP 清单与交付 | 中间候选 979 个 payload 初始核对通过；最终包随附重新生成的全文件清单 | 最终 ZIP 的大小与 SHA-256 随实际下载入口给出；`python3 scripts/check-package.py` 可在解压后核对 |

上述结果来自手机图注修复后重新冻结的构建；修复前的记录保存在 pre-caption-*，早期集成证据另行保留。独立解压的结果按新目录实际执行单独记录。最终发布判断以 [validation.md](docs/iteration-03/validation.md) 和解压记录为准。

## 从干净解压目录启动

先读 [START-HERE.md](START-HERE.md)、[README.md](README.md) 与 [AGENTS.md](AGENTS.md)。以下命令与当前 README 保持一致。

### 查看随包生产网页

安装 Node.js 22.12 或更新版本，在项目目录运行：

```sh
node scripts/serve-static.mjs
```

访问 `http://127.0.0.1:4173/`。无需先安装 npm 依赖，但必须通过 HTTP 提供完整 `apps/web/dist/`；不要双击 `index.html`。Worker、动态加载的 Lean 源码和字体都需要随包资源。普通静态入口可以读代码和审计，不执行本机 Lean。

子路径检查入口：

```sh
node scripts/serve-static.mjs --base /knotlab/ --port 4174
```

### 开发或重新构建

首次安装需要联网，使用固定 npm 11.13.0：

```sh
npx --yes npm@11.13.0 ci
npm run dev
```

开发地址默认为 `http://127.0.0.1:5173/`。重新构建可运行：

```sh
npm test
npm run data:export
npm run data:validate
npm run build
```

生产输出为 `apps/web/dist/`。`npm run preview` 提供生产预览，并可连接已恢复的本机 Lean 检查器；普通静态服务不包含该桥接。浏览器复验命令见 README，本轮实际运行结果见验证记录。

### 恢复真实 Lean 检查器

先安装 Elan，并完成上述固定 npm 依赖安装。随后运行：

```sh
npm run formal:prepare
npm run formal:verify
npm run data:export
npm run dev
```

首次准备需要下载固定工具链及 Mathlib 依赖。不能把静态源代码可见、历史公理审计或旧回执当作新输入已通过；没有 checker 的静态部署应保持明确的服务状态。Windows 启动与快捷方式脚本继续保留，但本轮没有 Windows 实机验收。

## 维护入口与冻结要求

阅读与课程主要入口为 `KnowledgeReader.tsx`、`CourseLecture.tsx`、`ReadingText.tsx` 和 `reading-scroll.ts`；实验入口为 `SurgeryLab.tsx`、`WirtingerExperiment.tsx`，精确算法在 `packages/surgery-engine/`，执行隔离在 `surgery.worker.ts`。恢复和扩展时保留单主正文滚动，不把长 Lean 源改回嵌套纵向滚动区；目录事件需正确区分输入、筛选与选择。

正式数据位于 `data/knowledge/`；作者片段位于 `data/knowledge/iteration-03/`。`scripts/merge-iteration03.mjs` 能幂等合并、移除被替换的早期关系键，并从实际引用重建来源回链。后续若直接修改正式数据，不要无意重放旧片段覆盖新修改。改变 Lean 后必须真实构建、公理审计，再导出索引和图谱。

图注末次修复已经重新构建、冻结并通过完整验证；此后只补齐交接文档和证据。最终 `archive-manifest.json` 应覆盖包内全部有效载荷；在干净解压目录可用 `python3 scripts/check-package.py` 核对交付快照。重新安装、构建或开发会产生预期的清单差异，应先核对原始包再工作。完整源码包不携带 node_modules、.lake、工具链、Git 历史、系统浏览器或机器凭据；开发依赖按固定配置重新取得。

## 发布判断与后续优先事项

源工作区已经具备连续阅读、32 课、来源索引、已有精确多项式、新手术实验及真实静态 Lean 源码的一轮完整候选测试证据。末次 CSS 修复后的完整验证、独立解压与重新构建、资源一致性和主要学习路径均已通过，可按本文列明的环境与功能范围作为公开发布候选。候选标准不表示完整数学理论、所有浏览器或教学效果已经验证。

1. **真实教师与学生试教。** 当前教师 0 人、学生 0 人、场次 0。沿用 [任务与空白记录](docs/iteration-01/teacher-trial.md)，加入三叶群消元、首选纬线、5/2 手术、奇异 Hopf 和柄滑动；至少五位实际参与者，并保留反馈修订与复测。自动化和代理复核不计入人数。
2. **多浏览器、真机与辅助技术。** Firefox、Safari/WebKit、真实 iOS/Android、读屏器、系统缩放、低端设备及慢网络仍需实际证据。桌面 Chromium 与模拟窄屏通过不能代替这些环境。
3. **完整拓扑与通用构造。** 接通拓扑 Lean 模型与已证明的整数核、商群，继续遍历/枚举、完整 Jones 与 Alexander 证明链；再推进一般 Seifert 曲面、任意图 Wirtinger、外围 longitude 字和具备几何见证的 Kirby 操作。保持 H₁、π₁、同胚类型和形式证明范围的区别。[路线图](ROADMAP.md) · [需求跟踪](REQUIREMENTS.md)

---

## Iteration 02 历史交接（保留原文）

以下仅是上一轮交接存档。其“本轮”、77 项单元测试、46+3 项生产测试、8 项静态测试、未恢复 Lean 等表述均指 Iteration 02，不覆盖上方 Iteration 03 的状态。历史正文和证据定位继续保留，便于追踪恢复来源及旧问题。


本轮按用户上传的 HANDOFF 继续同一份源码，重点完成“知识通过一个页面呈现，用滚轮和滚动条阅读，像 GPT 网页一样”的交互改进。完整项目保留 UI、精确计算、知识数据、四章课程、Lean 源、固定依赖和历史证据；实际部署由项目所有者安排。

### 输入与恢复

- 来源：`KnotLab-Iteration-01.zip`，30,929,365 字节，SHA-256 `0507e1d6b688d46c8c9d0c80da6de4b8151046e1961b4ea4077f3230c7beda2d`。
- 恢复后按原清单验证586份有效载荷；旧95个dist文件冻结在独立基线目录后才开始重建。
- 用户上传的交接原文保存在 `docs/iteration-02/input-handoff.md`，原项目交接另存 `docs/iteration-01/HANDOFF.md`。输入哈希见 `evidence/iteration-02/input-manifest.json`。
- 用户日期为2026-12-03，America/Los_Angeles。原始执行日志保留实际时间格式。

### 已完成的阅读改进

`KnowledgeReader` 将课程、查定理和文献索引组织到同一个阅读工作区：一个可收起的左侧知识目录、一个右侧连续正文、固定的顶部工作区与阅读工具条。每篇正文保留图示、条件、公式、证明、用途、关系与来源；课程保留完整手算例、练习和数学依据。

正文支持原生鼠标滚轮、右侧滚动条拖动和键盘PageDown。长Lean源码完整展开后随正文纵向滚动；公式、矩阵和源码独立保留横向滚动。“本页目录”定位段落，底部提供返回顶部和当前位置百分比。该百分比不表示学习完成率。

手机目录默认收起。输入或筛选时保持展开，选择条目/小节、或按Enter采用有效搜索结果后收起并聚焦正文；手动关闭/Escape返回开关焦点。已修复手机正文隐式网格最小宽度导致的裁切，以及顶部标签height:100%导致的工具条遮挡。

浏览器前进/后退保留对应正文位置并聚焦阅读区域；文献条件保持在当前会话。重复点击同一个证明入口会再次定位。课程组件隐藏时仍保持挂载，保留演算书签、交叉和已展开的本节依据。工具条“返回工作台”统一恢复实际来源页面与window位置，避免旧来源冲突。

### 最终证据

- 固定Node v24.22.3 / npm11.13.0重新安装成功；77/77单元、数据导出/验证、TypeScript与生产build通过。
- 最终生产浏览器49项：46通过、3跳过、0失败。新增11项阅读专项全部通过；四章24节与56知识条目的遍历、原图对照、计算和回执生命周期保持通过。
- 三个跳过都是真实Lean接口专项，原因是本轮没有构建checker。本轮没有运行`formal:verify`，没有把Iteration01的接受回执算作本轮接受。
- 普通静态根路径与`/knotlab/`共8/8通过，无跳过。
- 最终UI有6个页面/尺寸组合、8专项、12张原始截图；0项测量失败、0 JS未捕获异常、0 HTTP错误。正文滚轮0→950时window/header保持0；原生thumb真实拖动成功；手机reader375/375；长Lean自身不竖滚；重复证明两次定位成功。
- 最终history焦点探针三处均为“知识正文”region，位置恢复断言继续通过。之前的Portal、窄屏布局和BODY焦点失败原始记录保留。
- 87份数学/正式数据/Lean/执行生命周期/依赖/约定文件与原ZIP逐字节一致。2026-12-03 17:57:28 PST记录128个运行时文件与95个生产文件冻结清单。
- 独立解压验收包699/699清单通过；重新ci、77单测、数据导出/build、8静态和11阅读测试再次通过，95个dist逐字节相同、128运行时未变，见 `docs/iteration-02/unpacked-validation.md`。最终压缩包在验收包基础上补入交接和证据，运行时仍与冻结清单一致；包内`archive-manifest.json`覆盖最终所有有效载荷，699仅指验收候选。

完整验收入口：`docs/iteration-02/validation.md`；视觉前后对照：`docs/iteration-02/UI-EVIDENCE.md`；源码审查：`docs/iteration-02/integration-review.md`。

### 当前恢复点

先读 `START-HERE.md`、`README.md`、`AGENTS.md`。不安装npm依赖也可用 `node scripts/serve-static.mjs` 查看随包生产版；开发时用固定npm执行ci。`apps/web/dist/`必须整体通过HTTP提供，不能直接双击index.html。完整项目不携带node_modules、.lake、.git、系统浏览器或凭据。

本轮主要代码入口是 `apps/web/src/components/KnowledgeReader.tsx`、`knowledge-reader.css`、`reading-scroll.ts`、`reader-integration.css` 及 `App.tsx`。`ReaderNavigation` 使用Portal，导航事件应在共同React祖先处理，并区分真实选择与输入/筛选。不要恢复成在目录DOM宿主捕获合成事件，也不要把正文位置重新改回window.scrollY。

正式课程数据仍为 `data/knowledge/curriculum.json`、`nodes.json`、`teaching.json`、`sources.json`。`scripts/merge-iteration01.mjs`仅用于重放上一轮作者分片，后续编辑发布数据时不要无意重放覆盖。数学约定与实际Lean范围继续由`conventions.md`和`FORMALIZATION_STATUS.md`控制。

### 发布判断与剩余验证

静态教学版可作为本轮已测试范围内的公开发布候选：统一阅读、知识检索、四章课程往返、来源索引、浏览器精确计算、静态声明阅读和完整静态资源都已有生产证据。运行环境为Linux Chromium158，桌面与390px模拟视口。发布候选不表示所有数学长期目标或真人教学效果已经完成。

仍需验证：Safari/WebKit、Firefox、真实iOS/Android、读屏器和系统缩放、Windows本轮启动、低端设备/慢网络的端到端性能。本轮主入口gzip314.18kB、三维块gzip139.79kB，Vite大块提醒仍存在。正文位置只保存在当前会话，刷新不恢复任意数学输入或回执。

真人教师0人、初学者0人、真人场次0。本轮没有新增Lean声明，完整Jones/一般RI与RIII、遍历/枚举的执行对应、一般Alexander与通用Seifert仍依既有路线推进。

### 下一轮优先的三项工作

#### 1. 真实教师与初学者试用

使用 `docs/iteration-01/teacher-trial.md` 的任务与记录表，至少邀请五位真实参与者，含教师与初学者。加入新阅读目录、文献往返、段落定位与返回演算的观察项；记录首次独立尝试、实际耗时、帮助级别、卡点、修改及复测。代理与自动化不计入人数。

#### 2. 多浏览器、真机与无障碍

在Safari/WebKit、Firefox及真实手机上重走单页滚轮/触控、原生滚动条、长公式横滚、目录焦点、输入法、浏览器历史和工作台返回。复用 `tests/e2e/reader-scroll.spec.ts`、`tests/static/site.spec.ts` 和 `scripts/capture-reader-release.mjs`，分别记录设备、版本、缩放与辅助技术。性能另测首个可计算时刻和输入切换响应。

#### 3. 恢复真实Lean并继续形式化对应

先按固定Lean/Mathlib4.24.0恢复工具链，重跑 `formal:verify`、29个CLI正反例及三个真实HTTP浏览器专项。进一步证明遍历输出、圈数和全态枚举的覆盖/不重复，随后连接总和与Jones当前输入回执。新证明必须实际构建与白名单审计通过，更新源哈希及数据导出；不能把数值相等、静态审计或UI状态当作新接受。
