# 最终冻结构建 — 阅读 UI 浏览器证据

**最终 UI 采集完整通过：6 个页面/尺寸组合、8 个专项探针、12 张原始截图，0 项测量检查失败，脚本退出码 0。** 本次采集没有修改应用、发行文件、CSS 或截图像素。

- 采集开始：2026-12-04T01:55:51.531Z（洛杉矶时间 2026-12-03 17:55:51）。
- 浏览器：Chromium 158.0.8127.0；Playwright 驱动真实无头浏览器。
- 视口：1440×900、390×844；deviceScaleFactor 1；减少动效。
- 发行文件：完整 **95 文件**，采集前后 SHA-256 清单完全一致。
- 浏览器错误：未捕获 JavaScript 异常 0；HTTP 4xx/5xx 0。
- **真人试用人数仍为 0。** 这是自动化浏览器验收，不等同于实际手机触摸、其他浏览器或真人使用结果。

## 1. 一个主阅读区域

知识、课程与文献内容均由 `[data-testid="knowledge-reader"]` 的原生滚动容器承载。六个组合都用真实鼠标滚轮 +950，reader 从 0 → 950 px；`window.scrollY`、应用顶栏 top 均保持 0。继续滚轮后，六个组合都到达正文末尾。

| 视口 / 页面 | reader 可见宽度 / 内容宽度 | reader 可见高度 / 内容高度 | 滚轮到底 |
| --- | --- | --- | --- |
| 1440×900 · 八态知识条目 | 1161 / 1161 px | 730 / 3206 px | 通过 |
| 1440×900 · 状态和课程 | 1161 / 1161 px | 730 / 3074 px | 通过 |
| 1440×900 · 文献索引 | 1161 / 1161 px | 730 / 12189 px | 通过 |
| 390×844 · 八态知识条目 | 375 / 375 px | 639 / 4058 px | 通过 |
| 390×844 · 状态和课程 | 375 / 375 px | 639 / 4123 px | 通过 |
| 390×844 · 文献索引 | 375 / 375 px | 639 / 17272 px | 通过 |

直接检查 `reader.scrollWidth <= reader.clientWidth`，并同步检查 document 宽度；两个层级都没有横向超出。主阅读区内部没有另一个可纵向滚动的正文子容器。知识目录位于阅读正文之外，可以单独浏览导航列表。

## 2. 原生滚动条可见、可拖动

Playwright 默认会向 headless 浏览器传入 `--hide-scrollbars`；本次明确用 `ignoreDefaultArgs: ['--hide-scrollbars']` 移除该参数，保留应用本身的样式。

六个主页面/尺寸组合都测得 **15 px 原生滚动条空间**。深色知识页的实际鼠标 thumb 拖动结果为：

| 视口 | reader 拖动前 | reader 拖动后 | window.scrollY |
| --- | ---: | ---: | ---: |
| 1440×900 | 0 | 1178 | 0 |
| 390×844 | 0 | 1499 | 0 |

拖动由 `mouse.down / move / up` 完成，没有用 JavaScript 滚动替代。截图可见原生滚动条。阅读 footer 显示正文位置，并在末尾达到 100%。

## 3. 长 Lean、重复定位与手机焦点

**长 Lean 源码。** 与修改前基线使用同一 72 行声明 `KnotLab.PortDiagram.openSkeleton_restore`。在源码上滚轮 +450，桌面 reader 396 → 846 px，手机 reader 397 → 847 px；源码自身 `scrollTop` 均保持 0，没有高度受限的纵向内部滚动。

**重复“跳到证明”。** 从 `#knowledge/r2-bracket` 点击按钮，滚离该段并返回按钮，再点击同一个按钮。两次都成功定位：桌面证明相对 reader 顶缘每次为 +22.22 px；手机每次为 +22.77 px。修改前同一操作的第二次点击没有重新定位。

**手机目录焦点。** 键盘 Enter 展开目录后，焦点在“收起知识目录”，正文处于 inert 状态；Enter 关闭后，焦点回到“展开知识目录”。重新展开并选择八态知识条目后，目录隐藏，焦点落在正文 `.node-detail`。

**手机长公式。** 公式可见宽 346 px、内容宽 462 px；横向鼠标滚轮使公式 `scrollLeft` 0 → 115 px。紧接着在公式上进行纵向滚轮，reader 前进 319 px，公式自身 `scrollTop=0`，外层页面和 reader 均未横向超出。

## 4. 固定顶栏与手机控件

桌面顶部工作区标签底缘 63 px，位于应用顶栏底缘 64 px 内。手机标签底缘 97.297 px，位于顶栏底缘 98.297 px 内。

采集逐个检查了所有可见应用顶栏按钮的四边，均位于顶栏边界内；另对阅读工具栏的目录、当前结和本页目录控件做中心点命中检查，均命中自身，没有被工作区标签遮挡。手机正文和顶栏的第一轮集成问题已消除。

## 5. 原始截图索引

| 文件 | 内容 |
| --- | --- |
| `desktop-knowledge-light-first.png` | 桌面浅色知识条目首屏与原生滚动条 |
| `desktop-knowledge-light-bottom.png` | 桌面浅色知识条目末尾 |
| `desktop-course-light-first.png` | 桌面浅色状态和课程 |
| `desktop-sources-light-first.png` | 桌面浅色文献索引 |
| `desktop-knowledge-dark-first.png` | 桌面深色知识条目 |
| `desktop-lean-dark-after-wheel.png` | 桌面深色长 Lean 源码滚动后 |
| `mobile-knowledge-light-first.png` | 手机浅色知识首屏、长公式横向滚动条 |
| `mobile-course-light-first.png` | 手机浅色状态和课程 |
| `mobile-sources-light-first.png` | 手机浅色文献索引 |
| `mobile-sources-light-bottom.png` | 手机文献索引末尾，正文位置 100% |
| `mobile-knowledge-dark-first.png` | 手机深色知识首屏 |
| `mobile-directory-dark-open.png` | 手机深色展开目录，关闭按钮获得焦点 |

已目视检查桌面浅色知识首屏、手机浅色知识首屏、手机深色展开目录、桌面深色长 Lean 源码与手机文献末尾，未观察到正文裁切、顶部控件覆盖或缺失的原生滚动条。截图是浏览器直接输出，没有像素加工。

## 6. 可追溯证据与复现

- `reader-release.json`：完整路由、输入坐标、命中元素、元素矩形、滚动与 focus 状态、检查结果、错误列表、采集前后发行文件哈希。
- `dist-before-sha256.json` / `dist-after-sha256.json`：两个独立的完整 95 文件清单，内容一致。
- `capture.log` / `static-server.log`：采集脚本及静态服务器输出。

从项目根目录运行，浏览器路径需指向可用的 Chromium：

```sh
PLAYWRIGHT_EXECUTABLE_PATH=/path/to/chromium \
KNOTLAB_READER_PORT=4184 \
KNOTLAB_READER_OUTPUT=evidence/iteration-02/final/ui-recheck \
node scripts/capture-reader-release.mjs
```

复测应使用新的输出目录，保留这份冻结构建证据。脚本只服务已有生产构建并进行浏览器交互，不执行构建。

## 验证边界

本报告覆盖最终冻结生产构建在一个 Chromium 版本、两个视口和深浅主题中的阅读交互。它不替代项目的数学内核、课程内容、数据导出、Lean、站点部署、打包或解压复测记录。真实 iOS/Android 触摸、Safari/Firefox、屏幕阅读器、系统缩放以及真人课程使用反馈仍需单独验证。
