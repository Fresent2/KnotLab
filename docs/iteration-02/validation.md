# Iteration 02 · 验收与证据

本轮从完整 Iteration 01 ZIP 恢复同一份源码，依据用户上传的 HANDOFF 改进连续阅读体验。**当前静态教学版达到本次已测试范围内的公开发布候选标准。** 实际部署由项目所有者安排；真人教学效果、真实手机、多浏览器和本轮实时 Lean 仍需独立验证。

## 环境与输入

- 用户日期与时区：2026-12-03，America/Los_Angeles。原始机器日志保留各自的 UTC/环境时间，不把不同格式的时间当作不同轮次。
- Linux；Node.js **v24.22.3**；固定 npm **11.13.0**；Chromium **158.0.8127.0**；Playwright **1.65.2**。
- 浏览器主视口：**1440×900**、**390×844**。包含键盘、鼠标滚轮、真实滚动条拖动和既有模拟触控检查。
- 输入 ZIP：30,929,365 字节，SHA-256 `0507e1d6b688d46c8c9d0c80da6de4b8151046e1961b4ea4077f3230c7beda2d`。恢复时核对了 586 份有效载荷。
- 输入任务与实际附件哈希见 [输入清单](../../evidence/iteration-02/input-manifest.json)；上传 HANDOFF 原文保存在 [input-handoff.md](input-handoff.md)。

## 最终生产检查

下表全部对应本轮最终应用。生产浏览器与静态检查使用实际 `apps/web/dist`，不是开发服务器热更新结果。

| 检查 | 本轮实际结果 | 原始证据 |
| --- | --- | --- |
| 固定 npm 重新安装 | `npm ci` 退出 0 | [install.log](../../evidence/iteration-02/final/install.log) |
| 单元测试 | **77 / 77**，7 个测试文件通过 | [unit.log](../../evidence/iteration-02/final/unit.log) |
| 数据导出 | `data:export` 退出 0；56 节点、145 边、227 声明、24 节、32 份已读且入文来源 | [data-export.log](../../evidence/iteration-02/final/data-export.log) |
| 数据验证、TypeScript、生产构建 | 全部退出 0 | [build.log](../../evidence/iteration-02/final/build.log) |
| 生产浏览器全套 | **49 项：46 通过、3 跳过、0 失败** | [e2e.log](../../evidence/iteration-02/final/e2e.log) |
| 新阅读专项 | 上述全套中的 **11 / 11** 通过，已包含在 46 中 | [reader-scroll.spec.ts](../../tests/e2e/reader-scroll.spec.ts) |
| 普通静态根路径与 `/knotlab/` | 每种 4 项，共 **8 / 8**，无跳过 | [static.log](../../evidence/iteration-02/final/static.log) |
| 最终 UI 采集 | **6 个页面/尺寸组合、8 个专项探针、12 张原始图**；0 失败、0 JS 未捕获异常、0 HTTP 4xx/5xx | [UI 报告](../../evidence/iteration-02/final/ui/README.md) |
| 数学与执行边界完整性 | **87 个保护文件**与原 ZIP 逐字节一致 | [source-integrity.json](../../evidence/iteration-02/source-integrity.json) |
| 应用/发行冻结 | **128 个运行时文件、95 个生产文件**记录逐文件 SHA-256 | [release-freeze.json](../../evidence/iteration-02/final/release-freeze.json) |

三项跳过全部属于 `tests/e2e/real-lean.spec.ts`：实际 HTTP 接受/拒绝、RII 真实回执、AAA/ABA 真实回执。当前环境没有构建本机 checker，**它们没有计为 Lean 验证通过**。普通静态与前端检查验证了“本机 Lean 核验不可用”提示及浏览器计算继续可用。Iteration 01 的真实构建、公理审计和接受回执单独保留为历史证据。

最终生产全套还遍历四章 24 节、56 个知识条目，并验证几何、RII 生命周期、镜像、逐态和、Jones、Burau、当前输入切换、取消、旧回执失效、课程书签与来源往返。既有桌面/手机的原结图可见性断言保持通过；改动旧测试仅迁移真实移动到知识目录的控件作用域与手机展开步骤。

## 本轮捕获并修复的实际问题

| 问题 | 发现依据 | 最终处理与验证 |
| --- | --- | --- |
| 整个 window 滚动使顶栏移出视口 | 旧版三类阅读页的滚轮 +950，window=950、header top=−950 | 新版 reader=950、window/header top=0，六个组合均可滚到底 |
| 长 Lean 源码单独截住纵向滚轮 | 原版 72 行声明的 pre 在 350 px 高框内滚动 | pre 完整展开；正文 +450，pre.scrollTop=0 |
| 同一证明入口第二次点击不定位 | 修改前桌面/手机第二次按钮无滚动 | 递增导航版本；两次都定位到正文顶缘约 +22 px |
| 手机正文被隐式网格列撑宽 | 第一轮 reader 内容 476 px / 可见 375 px | 网格列允许收缩；最终 375/375，公式独立横滚 |
| 手机工作区标签覆盖阅读工具条 | 标签下缘 145.875，高于 header 98.297 后继续伸出 | 约束手机标签行高；最终标签下缘 97.297，全部控件边界和中心命中通过 |
| Portal 目录选中后抽屉不关闭 | 新阅读首跑 8/9，正文仍 inert | 在共同 React 祖先捕获真实目录选择；按钮与搜索 Enter 均通过，普通输入不关闭 |
| 工具条返回工作台丢位置或采用旧来源 | 独立源码审查，补充真实非零窗口回程用例 | 统一来源记录；algebra 与后续 geometry 返回都恢复正确目标和位置 |
| 浏览器后退/前进后焦点落到 BODY | 两项历史探针失败；source-back、knowledge-back、course-forward 均为 BODY | `preventScroll` 聚焦知识正文；最终三处均为 reader region，原位置恢复断言继续通过 |

初次失败没有从记录中抹去：[reader-scroll-01.log](../../evidence/iteration-02/integration/reader-scroll-01.log)、[reader-focus-build03.log](../../evidence/iteration-02/integration/reader-focus-build03.log) 及第一轮布局诊断保留在 integration/release 证据目录。最终结论采用修复后的冻结构建。

## 独立解压复测

验收 ZIP 从独立目录解压，使用包内 `archive-manifest.json` 逐文件核验，再重新安装、单测、导出、构建和访问。具体候选包哈希、通过数、产物一致性及命令见 [独立解压验收](unpacked-validation.md)。最终 ZIP 在验收包基础上补齐文档与证据，交付前再次核对 128 个运行时文件和 95 个生产文件与冻结清单一致，并重新核对最终包的全部有效载荷。

实际复测结果：候选包 **699/699** 份有效载荷匹配；固定 npm 重新安装、**77/77** 单测、数据导出和构建通过；重建 **95/95** 个生产文件与随包字节相同，**128/128** 个运行时文件在构建及浏览器测试后仍一致；普通静态 **8/8** 与新阅读 **11/11** 再次通过。699 是验收候选的文件数；最终交付包补入文档/证据后的文件总数以自己的 `archive-manifest.json` 为准。

## 发布候选的实际范围

可作为公开发布候选的功能包括统一阅读、知识检索与概念关系、四章课程的讲解/实践往返、文献筛选及来源定位、浏览器内精确计算、静态审计阅读，以及已有静态根/子路径部署资源。包内保留全部源码、固定依赖清单、正式教学数据、Lean 源、真实 dist、测试与证据。

仍需验证或继续研发：

- **真实使用者**：教师 0 人、初学者 0 人、真人场次 0。需要按既有试用任务真实招募，记录卡点和复测，不能把自动化计入人数。
- **设备与浏览器**：Firefox、WebKit/Safari、真实 iOS/Android、辅助技术、系统缩放和 Windows 本轮启动尚未实测。
- **本轮实时 Lean**：先恢复固定 Lean/Mathlib 4.24.0 与 checker，再执行 `formal:verify` 和三个真实接口专项。本轮没有新证明。
- **数学范围**：一般 RI/RIII、浏览器遍历与完整枚举对应、完整 Jones、Alexander 普遍理论和通用 Seifert 构造继续按 FORMALIZATION_STATUS/ROADMAP 推进。
- **端到端性能**：Vite 大块警告仍存在。当前主入口 gzip **314.18 kB**、三维块 gzip **139.79 kB**；没有把容器内核基准当成页面首屏或真实设备性能保证。

## 复现命令

```sh
npx --yes npm@11.13.0 ci
npm test
npm run data:export
npm run build
npx playwright install chromium
KNOTLAB_E2E_PREVIEW=1 npm run test:e2e
npm run test:static
```

可用 `PLAYWRIGHT_EXECUTABLE_PATH` 指定已有 Chromium。源码压缩包不包含系统浏览器、依赖缓存或 `.lake`。只查看已经构建的版本，无需安装 npm 依赖，运行 `node scripts/serve-static.mjs` 即可。
