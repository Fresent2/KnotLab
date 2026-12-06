# Iteration 02 — 修改前阅读与滚动基线

这份证据来自 **Iteration 01 原生产包**，采集前已把 `apps/web/dist` 的 95 个文件原样冻结到项目外。冻结文件的 SHA-256 清单见 `source-dist-sha256.json`。采集期间未重新构建这个发行目录，也未修改应用、数据或既有测试。

## 环境与范围

- 运行时：Node 24.22.3、固定 npm 11.13.0；`npm ci` 按已有锁文件完成，输出见 `npm-ci.log`。
- 浏览器：Chromium 158.0.8127.0，Playwright 1.65.2，无头模式，`deviceScaleFactor: 1`，`prefers-reduced-motion: reduce`。
- 视口：桌面 1440 × 900、窄屏 390 × 844。
- 路由：`#knowledge/trefoil-eight-states`、`#course/state-sum`、`#sources`。
- 额外探针：知识目录、72 行 Lean 源码、同条目的重复“跳到证明”。
- 采集结果：6 个页面/尺寸组合、6 个额外探针、18 张截图；本次采集没有 JavaScript 未捕获异常和 HTTP 4xx/5xx。
- 这是真实浏览器中的自动化交互测量，**真人试用人数仍为 0**。窄屏视口不等同于已覆盖实际 iOS/Android 触摸浏览器。

## 测量结果

| 页面 | 1440 × 900 文档高度 | 390 × 844 文档高度 | 主内容上滚轮 +950 | 主内容可滚到底 |
| --- | ---: | ---: | --- | --- |
| 三叶结八态知识条目 | 3424 px | 4675 px | `window.scrollY` 0 → 950 | 两尺寸均可 |
| 状态和课程 | 3402 px | 4679 px | `window.scrollY` 0 → 950 | 两尺寸均可 |
| 文献索引 | 7375 px | 16201 px | `window.scrollY` 0 → 950 | 两尺寸均可 |

所有页面最外层水平宽度均等于视口宽度，没有测得整页水平溢出。三个页面的顶栏均为 `position: relative`，滚轮滚动后顶栏的 `top` 从 0 变为 −950 px，随整页离开视口。主页面并未形成保持顶栏的独立阅读滚动区。

### 目录会单独接收滚轮

| 视口 | 目录可见高度 / 内容高度 | 滚轮 | 目录 scrollTop | window.scrollY |
| --- | --- | ---: | --- | --- |
| 桌面 | 648 / 2234 px | +500 | 0 → 500 | 101 → 101 |
| 窄屏 | 180 / 2195 px | +500 | 0 → 500 | 0 → 0 |

桌面测量前用 `scrollIntoViewIfNeeded` 把整个目录显示到可测区域，因此起始整页偏移是 101 px；这一准备动作与实际滚轮动作分别记录在 JSON 中。目录上的鼠标滚轮被目录消费，不推动知识正文。

### Lean 源码会单独接收滚轮

使用已有声明 `KnotLab.PortDiagram.openSkeleton_restore`（72 行），因为 `r2_laurent` 的短片段不足以触发高度上限。

| 视口 | pre 可见高度 / 内容高度 | 滚轮 | pre.scrollTop | window.scrollY |
| --- | --- | ---: | --- | --- |
| 桌面 | 350 / 1099 px | +450 | 0 → 450 | 252 → 252 |
| 窄屏 | 350 / 1099 px | +450 | 0 → 450 | 571 → 571 |

该片段的内部滚动与页面滚动相互独立。准备动作仅把源码移入视口并把片段滚动位置归零；数据中的前后差值来自真实鼠标滚轮。

### 重复“跳到证明”未再次定位

路由初始为 `#knowledge/r2-bracket`。第一次点击后，证明段落正确对齐到视口顶部附近；随后滚离该段并重新把按钮移到可点击位置，第二次点击未再次定位。

| 视口 | 首次点击后的证明 top | 第二次点击前的证明 top | 第二次点击后的证明 top |
| --- | ---: | ---: | ---: |
| 桌面 | 10.81 px | 836.81 px | 836.81 px |
| 窄屏 | 10.97 px | 1032.97 px | 1032.97 px |

第二次点击前后 hash 都保持同一个 `/proof`，整页滚动位置也没有变化（桌面 185 px、窄屏 592 px）。这说明同一条目中再次使用同一个段落跳转按钮未触发定位，不能只测试首次跳转。

## 证据文件

- `reader-baseline.json`：完整采集时间、浏览器版本、路由、元素矩形、命中元素、滚轮量、滚动位置、滚动容器及错误列表。
- `desktop-*-first.png` / `mobile-*-first.png`：三个路由首屏。
- `desktop-*-bottom.png` / `mobile-*-bottom.png`：鼠标滚轮到页面底部后的视口。
- `*-node-index-after-wheel.png`：目录滚轮后的状态。
- `*-lean-source-after-wheel.png`：Lean 源码滚轮后的状态。
- `*-repeated-proof-jump.png`：重复证明跳转后的状态。
- `capture.log` / `static-server.log`：采集脚本与静态服务器输出。

## 复现命令

先准备已有的生产发行目录与 Playwright 可执行浏览器，再从项目根目录执行：

```sh
PLAYWRIGHT_EXECUTABLE_PATH=/path/to/chromium \
KNOTLAB_READER_DIST=/absolute/path/to/frozen/dist \
KNOTLAB_READER_OUTPUT=evidence/iteration-02/baseline \
node scripts/capture-reader-baseline.mjs
```

脚本只启动静态服务器并做浏览器采集，不执行生产构建。若对新版本使用此脚本，必须显式设置不同输出目录，防止覆盖本次修改前证据。截图和矩形可随系统字体与浏览器版本略有差异。
