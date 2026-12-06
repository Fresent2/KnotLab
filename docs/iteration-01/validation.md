# Iteration 01 · 发布验收

本轮在原项目上完成实际 UI、计算内核、教学数据和知识图谱修改。以下是**这一轮实际执行**的记录，不能将原包的 Edge 截图、代理互审或模拟网络测试计作本轮真人试用或真实 Lean 回执。

## 发布判定与适用条件

源码终验和压缩包独立解压复建均已通过：**静态教学版可作为公开发布候选；本机实时 Lean 核验在本次 Linux 环境通过。** 实际对外部署由项目所有者安排。

该判定覆盖 Chromium 158、桌面与 390 CSS px 视口、普通静态根路径与 `/knotlab/` 子路径。它不是跨浏览器认证、实机验收、教学效果评估或整个应用的形式化证明。真人教师 **0**、初学者 **0**、真人试用场次 **0**。

## 环境、冻结与命令

| 项目 | 实际版本／范围 |
| --- | --- |
| 执行系统 | Linux 6.18.64 x86_64，glibc 2.41 |
| Node.js / npm | `v24.22.3` / **`11.13.0`**；最终安装使用项目 `packageManager` 指定版本 |
| 应用工具 | TypeScript 5.9.3、Vite 8.4.1、Vitest 5.1.2、Playwright 1.65.2，均按锁文件恢复 |
| 浏览器 | Chromium **158.0.8127.0**，桌面、窄屏键盘与触控模拟 |
| 数学工具链 | Lean / Mathlib **4.24.0**，固定依赖提交，真实 `knotcheck` |
| 运行时冻结 | 2026-12-03 **08:31:49 PST**（16:31:49 UTC），124 份应用、数据、依赖清单与项目 Lean 文件记录 SHA-256 |
| 最终生产目录 | **`apps/web/dist/`**；页面、JS、Worker、CSS、字体及完整许可文件齐备 |

原始 JSON 使用 UTC；部分命令的短时间由容器时区显示，不代表不同测试场次。原始命令输出中的环境 `http-proxy` 配置警告、颜色环境警告保留，未被误记为项目错误。

| 最终源码命令 | 实际结果 | 证据 |
| --- | --- | --- |
| `npm ci` | 成功，恢复 67 个包 | `final/npm-ci.log` |
| `npm test` | **7 个文件、77 项通过，0 失败** | `final/unit.log` |
| `npm run data:export` | 成功；56 节点、145 边、227 声明 | `final/data-export.log` |
| `npm run data:validate` | 成功；4 章 24 节，32 份已读且正文引用来源，0 份仅题录 | `final/data-validate.log` |
| `npm run build` | 数据、TypeScript 与 Vite 生产构建成功 | `final/build.log` |
| `KNOTLAB_E2E_PREVIEW=1 npm run test:e2e` | **38 项通过，0 失败，0 跳过**；本次约 2.2 分钟 | `final/production-e2e.log`、`.json` |
| `npm run test:static` | **8 项通过，0 失败**；根路径 4 项、子路径 4 项 | `final/static-e2e.log`、`.json` |
| 两个实际截图脚本 | **24 张新图**；采集未观察到 `pageerror`；扩展场景无整页横向溢出 | `final/metrics.json`、`final/details/metrics.json` |

上述 `final/` 相对于 [evidence/iteration-01/](../../evidence/iteration-01/)。[build-gate.json](../../evidence/iteration-01/final/build-gate.json) 记录逐条命令的开始、完成、时长和退出码；[release-freeze.json](../../evidence/iteration-01/final/release-freeze.json) 保存冻结文件清单。

Vite 仍提示大于 500 kB 的块。最终主 JS **1,580.43 kB，gzip 310.24 kB**；Three 几何块 **543.20 kB，gzip 139.79 kB**，知识讲解块另行按需载入。原版主 JS gzip 约 401.32 kB；拆块只是打包结构变化，不能据此声称默认页面总下载量或真实手机加载时间下降了相同比例。

## 浏览器中真正检查的路径

生产测试逐一打开四章全部 24 节、56 个知识条目，检查图解、推导、用途、正确声明源码和新旧深链接。计算链覆盖：

- 正三叶 C₂：AAA 两圈、`−A⁵−A`；改 B 后 ABA 一圈、`A`；逐态累加和最终 Jones `t+t³−t⁴`，末项追溯 `A⁻⁷ → −A⁻¹⁶ → −t⁴`。
- 八字闭辫 `[1,-2,1,-2]`：XY 交叉与辫层联动，逐层右乘、矩阵格乘加、`I−B` 的首主余子式与单位归一化；Hopf 链环明确保留单位类语义。
- 真实 Three.js 拖动、RII 拖动与回放、撤销／重做、合法和非法导入、证书篡改、快速换输入、取消计算、迟到 Worker 消息和迟到 HTTP 请求。
- 来源搜索／章节筛选、筛选与滚动恢复、浏览器前进后退、纯文献小节、练习答案跨课重置、固定例载入、实践与讲解往返。
- 390 px 手机侧栏默认折叠、焦点随面板移动和返回、C₂ 键盘方向键与触控点选、局部矩阵滚动。触控为 Playwright 模拟，不是假称真机。
- 静态根目录与 `/knotlab/` 的 Worker、KaTeX 字体、第三方许可文件、旧知识/Lean 与新课程/来源链接刷新；服务不含 Lean 时实际返回不可用，计算仍可继续；禁用 WebGL 时二维与代数可用。

传输延迟的生命周期测试明确使用模拟 HTTP。真实接受／拒绝由下面独立的真实桥接用例提供，二者不混计。

## 真正运行的 Lean 与明确未覆盖的部分

`npm run formal:verify` 真正完成 **2874 个构建任务**，重新审计 **227 个声明，其中 142 条定理**；全部公理属于 `propext`、`Classical.choice`、`Quot.sound` 白名单。CLI 正反例共 **29**：8 个 RII 用例、9 个应接受单态、12 个应拒绝单态。详见 [真实 Lean 记录](lean-verification.md) 与 [原始结果](../../evidence/iteration-01/lean-verification-result.json)。

最终生产预览另外通过 3 个真实 Lean 浏览器用例，其中 HTTP 实际提交 **20 份输入：11 接受、9 拒绝**，没有模拟返回。UI 核对当前 RII、AAA、ABA 的接受回执；改变状态、输入或投影会清除旧回执或撤下不适用入口。[实际 HTTP 返回](../../evidence/iteration-01/real-lean/http-receipts.json) 和同目录截图保留。

本轮 **34 份项目 Lean 源及固定清单与输入包逐字节一致**，`lean-audit.json` 也逐字节一致。源哈希：

```text
caa9e9a2921dfbdfac594f4ab7e26ba99c8644eb2c8c90812b2275adc7d0fe3a
```

没有新增 Lean 定理。静态页面保存的审计材料只说明既有声明；当前证书接受必须来自本次输入的真实检查器。不能把 TypeScript 数值吻合、单态证书、或给定前提下的定理扩大成一般曲线遍历、全部态和、完整 Jones 不变性或 Alexander 的执行证明。缺口见 [FORMALIZATION_STATUS](../../FORMALIZATION_STATUS.md) 与 [适用范围](../limitations.md)。

## 数学、文献与内核的独立证据

- 四章实际新增 **18 个完整固定例、41 道结构化练习**；全部 24 小节 ID 和原 40 节点保留，增加 16 个实质条目。32 份作品核读指定原文位置且全部进入正文；四章覆盖 **12 / 10 / 10 / 12**，同一作品跨章不重复算入总数。见 [内容清单](content-inventory.md)。
- 互审独立复算 PD、三叶八态、正负 RI 因子、Jones 镜像、八字的四层右乘与余子式、给定 Seifert 矩阵。Python/SymPy 复算、原文检查、Vitest 与 Lean 各有明确范围，未将它们相加成一个虚高“测试总数”。
- 同一 6 股 12 交叉、4096 态输入，5 轮预热、21 轮交替测量：完整 `bracketAndJones` 纯内核中位数 **31.524 → 18.175 ms，下降 42.3%**。同闭辫五次请求中 Burau 计算 **5 → 1**。这不是页面端到端耗时。原样本、冻结旧实现和边界见 [kernel.md](kernel.md)。
- 固定弧预压缩保留 BigInt、A 的整数指数、独立圆环、六股十二交叉上限与两条 bracket 算法核对；4096 态逐行与旧实现和独立端口追踪比较。
- 论文仅随包保留题录、定位、链接及原创中文／SVG。第三方代码与 60 份 KaTeX 字体原字节及 MIT／ISC／OFL 许可已核对；完整声明同时进入生产目录。见 [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md)。

## 发现的问题与修复记录

保留中途失败输出，最终成功数只来自最终整轮：

| 实际发现 | 处理与复核 |
| --- | --- |
| 系统 Chromium 入口不可执行；Playwright 下载 HTTP 403 | 使用独立 Chromium 158 可执行文件，完成真实浏览器检查；不将临时浏览器放入发布包 |
| Lean 工具链／固定依赖未准备，ProofWidgets 缺少固定标签 | 恢复官方固定版本与依赖提交后真正构建／审计；原始失败和恢复过程保留 |
| SVG 通用焦点框遮图、手机图位于首屏下方 | 改局部焦点和手机布局；955 → 440 px 的同视口测量与截图保留 |
| 集成 TypeScript 推断与导入约束、旧测试硬编码 40 个节点／固定步骤 | 显式教学数据类型与实际数据驱动断言；最终类型检查和完整测试通过 |
| 并行浏览器测试共用输出目录 | `test-results/e2e` 与 `test-results/static` 分离，重新执行成功 |
| 手机侧栏失焦、检查器屏外、长课翻页旧滚动、跨课答案展开、来源返回丢上下文、空 hash 回退错误 | 实现焦点／滚动／状态恢复；独立复核与最终阅读测试通过 |
| 课程插图 Schema 接受未知图型 | 课程与知识条目共享 41 种图型枚举；两种内存坏样本均被数据验证拒绝 |
| 课程“八叶树”仍用旧四叶图；两节点留有旧 PDF 裸链接 | 作者分片、正式数据及导出图均同步修正；最终 SVG 读到八个叶标签，源码终验重新构建 |

详细独立审查见 [integration-review.md](integration-review.md) 和 [taskbook-audit.md](taskbook-audit.md)。旧失败日志位于 `evidence/iteration-01/`，不冒充最后一轮结果。

## 压缩包解压复测

2026-12-03 **08:41–08:42 PST**，从构建验收 ZIP 解压到新的独立目录，未复制作者目录的 `node_modules`、`.lake` 或构建缓存。实际结果：

| 解压后命令／检查 | 实际结果 |
| --- | --- |
| ZIP CRC 与目录检查 | 全部通过，无依赖缓存、Git 仓库或测试临时目录；579 个归档条目，含清单自身 |
| `python scripts/check-package.py` | 验收包的 578 个有效载荷文件逐一 SHA-256 匹配 |
| `npm ci`（npm 11.13.0） | 成功，新恢复依赖 |
| `npm test` | 77 项通过，0 失败 |
| `npm run data:export` / `data:validate` | 全部通过，正式导出与冻结文件一致 |
| `npm run build` | 成功；重建的 **95 个生产文件与 ZIP 自带产物逐字节一致** |
| `npm run test:static` | 根目录和子路径共 **8/8 通过**，包括打开页面、AAA→ABA→Jones末项、字体／Worker／许可、深链接与降级 |
| 运行时冻结复查 | 124 个运行时文件未改变 |

[机器可读记录与逐条日志](../../evidence/iteration-01/final/extracted/validation.json) 保留验收包大小、哈希、命令退出码、时长及产物比较。这里的579/578是用于独立构建的验收包计数；补入本节和解压报告后生成交付ZIP，其实际文件数以最终 `archive-manifest.json` 为准。应用与生产产物没有再改动。

解压目录没有重建 Lean，也没有携带本机可执行文件；这项未执行的工作不计作第二次 Lean 通过。真实数学构建和HTTP核验来自上文已记录的作者环境。静态解压验收实际检查没有服务时诚实显示“本机 Lean 核验不可用”。

最终交付包附完整源码、锁文件、项目Lean及固定清单、教学／来源数据、测试、生产dist、历史与新截图、许可证和交接记录。日志中只规范化临时宿主路径，结果数值和截图像素未修改；被规范化的文件在包内清单逐一列出。完整ZIP的实际字节数与SHA-256在交付消息给出，包内清单则可独立检查每个文件。

## 剩余验证与下一轮

目前没有在已测试范围内遗留的 P1/P2 功能阻塞。以下工作仍未完成：Firefox／WebKit／Safari、真实手机、读屏器和完整无障碍审计、低端设备端到端性能、Windows 的本轮固定工具链恢复与外部 CI、真实教师和初学者试用。Vite 大块警告保留，需以真实设备测量决定下一步拆分。

数学方面，一般 RI/RIII、图遍历与枚举总和的完整执行对应、完整 Jones 和 Alexander 普遍理论、通用 Seifert 曲面／矩阵实验仍属后续工作。固定手算例、文献定理与当前实验的证据范围已写在页面内。

下一轮的三个具体入口、复现步骤和验收条件见 [HANDOFF](../../HANDOFF.md)；可直接使用 [教师试用任务与空白记录](teacher-trial.md)，不得把空白表或代理互审改写为已完成真人试用。
