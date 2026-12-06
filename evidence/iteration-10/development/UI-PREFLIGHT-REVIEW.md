# 新历史与课程 UI：开发阶段预检

执行者为课程代理，真人参与数为 0。本记录不是冻结候选验收。

## 第一轮顺序门禁

| 命令 | 实际结果 | 原始日志 |
| --- | --- | --- |
| `npm run data:export` | 退出 0 | `ui-preflight-data-export.log` |
| `npm run build` | 退出 0，包含全数据校验、TypeScript 和生产构建 | `ui-preflight-build.log` |
| `npm test` | 退出 0；33 个文件、405 项通过 | `ui-preflight-unit.log` |

生产预览的新 6 项测试使用真实 Chromium 二进制 `/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-headless-shell-linux64/chrome-headless-shell` 与独立 4173 端口。命令设置 `KNOTLAB_E2E_PREVIEW=1` 和 `PLAYWRIGHT_EXECUTABLE_PATH`，执行 `npx playwright test tests/e2e/knot-history-iteration10.spec.ts --reporter=line`，每次输出到不同的本轮开发目录。

## 首次加载失败与修复

`ui-preflight-history-e2e-first.log` 保留了真实退出 1：Node 24 原生 ESM 读取新测试的 JSON 导入时要求 `with { type: 'json' }`，当时没有收集到业务测试，因此不能记为产品流程已测。为新 e2e 的历史、课程 JSON 和新 static 测试的历史 JSON 补充标准导入属性；没有修改生产代码或降低断言。

顺便修正了原验收的一个薄弱处：镜像只改上下穿，曲线 `d` 本来不变，仅比较 `d` 无法检验镜像撤销。经根代理同意，新增三个真实交叉标签从 `+,+,+` 到 `−,−,−`、历史往返后仍为负、撤销后回正的断言，并保留原路线选择与曲线检查。

## 第二次生产浏览器结果

`ui-preflight-history-e2e-second.log`：**6 项通过，33.7 秒，退出 0**。实际覆盖：

- 历史搜索、键盘目录、原始页码、Fox 命题及 Lean 证明正文。
- 全部 13 节历史的来源位置、范围、提示、答案、实际实验入口与数学渲染。
- 390px 下全部 8 个旧课的 24 新段、16 新题及提示答案；深浅主题。
- 真实鼠标新绘制、全部镜像、当前矩阵选择、历史往返与撤销/重做可用性。
- 四幅新 SVG 加载、局部放大滚动、精确下载字节和 SHA-256。
- 无效历史深链接、重载、移动目录与筛选保持。

该次截图保存在 `history-ui-second/`；每一张均实际打开检查。桌面历史比较页的标题层级、来源文字和目录可读；移动端正文、答案、公式和图注均可读，完整图中较小标签可通过已实际测试的局部放大查看。四图下载字节与实际原始 SVG 完全相同。

## 独立目视发现的真实产品问题

尽管业务测试全部通过且无整页横向溢出，390px 的课程截图仍显示全局“文献图书馆”导航落到第二行，覆盖课程工具条。浅色 `read-diagram-answered-390.png` 与深色 `alexander-module-answered-390.png` 均可见。

源代码定位：移动 `.top-tabs` 在 `style.css` 固定为五列、42px 高度；本轮新增第六项导航后会产生第二行。`reader-integration.css` 也固定阅读模式导航高度为 42px。第二行没有取得布局高度，导致覆盖后续工具条。此发现已交根代理修复产品，课程代理没有修改产品 CSS。

该问题说明“无横向溢出”不能代替遮挡检查。建议后续回归实测所有导航按钮下边缘不超出 header 下边缘，并且 header 下边缘不超过 reader toolbar 上边缘。修复后的构建和截图应另存，保留这次真实问题证据。

## 修复后的复验

根代理修复了移动导航的真实布局：窄屏三列两行并占用完整 header 高度，移除阅读模式旧的固定 42px 高度；使用 14px 标签，没有靠缩小文字挤满一行。课程代理在八课测试中增加了逐按钮上下左右边界检查，并验证 header 下边缘不超过阅读工具条上边缘。保留了原全部断言。

此时同时修正一处新增课程的历史版本说明：`iteration10-diagram-physical-question` 将笼统“1867论文”改为“1866–67会议时期”，明确本轮所读会议卷标 1869；定位继续说明只核读官方开篇 excerpt。只同步这一新增段落及其来源定位，旧 410 段与 191 道题的完整对象/顺序仍通过保留检查。

顺序复验实际结果：

| 命令／范围 | 结果 | 原始日志 |
| --- | --- | --- |
| 新测试导入属性后的 TypeScript | 退出 0 | `ui-preflight-typecheck-after-test-fix.log` |
| 修改后数据导出 | 退出 0 | `ui-preflight-data-export-after-mobile-fix.log` |
| 修改后完整数据校验、TypeScript、生产构建 | 退出 0 | `ui-preflight-build-after-mobile-fix.log` |
| 修改后全单元 | 33 文件、405 项通过，退出 0 | `ui-preflight-unit-after-mobile-fix.log` |
| 新 6 项 + 原 `reader-scroll` 11 项生产浏览器 | **17 项通过，56.8 秒，退出 0** | `ui-preflight-history-and-reader-e2e.log` |

第二批截图在 `history-ui-after-mobile-fix/`。实际重新打开其中 390px 深浅课程截图：六个导航入口全部清楚可见，位于 header 内，文献图书馆不再覆盖工具条。正文、公式、提示和答案仍可读；整页无横溢出。桌面历史比较页继续可读。

旧阅读回归未改动，真实鼠标滚轮、PageDown、来源过滤、独立阅读位置、回退/前进焦点、长 Lean 正文滚动和窄屏长公式局部滚动的原强断言全部通过。测试进程结束后，独立 4173 预览服务器随 Playwright 关闭，供根项目的完整候选回归继续使用。

这些开发结果仍不代替最终冻结产物的全生产、普通静态根/子路径、Firefox 和独立重建验收。
