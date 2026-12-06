# Iteration 03 UI 与连续阅读验收

## 最终截图对象

最终证据采集自冻结的生产构建，Chromium 158.0.8127.0，桌面 1440×900 和手机布局 390×844。浏览器显示原生滚动条，字体载入和异步计算结束后再截图。没有浏览器错误或 HTTP 失败，16 个场景均无页面级横向溢出。

最终构建 `index.html` SHA-256：`a1d9b47e11603940767ff2635495b0631fe447e9bbc19fc89dfecdc755fda033`。采集报告中的审计声明数为 **288**，避免误用早期集成版本。

| 场景 | 桌面 | 手机布局 |
| --- | --- | --- |
| 基础课程 | [截图](../../evidence/iteration-03/release/desktop-course.png) | [截图](../../evidence/iteration-03/release/mobile-course.png) |
| 知识正文 | [截图](../../evidence/iteration-03/release/desktop-knowledge.png) | [截图](../../evidence/iteration-03/release/mobile-knowledge.png) |
| 图与几何 | [截图](../../evidence/iteration-03/release/desktop-geometry.png) | [截图](../../evidence/iteration-03/release/mobile-geometry.png) |
| Dehn 课程 | [截图](../../evidence/iteration-03/release/desktop-dehn-course.png) | [截图](../../evidence/iteration-03/release/mobile-dehn-course.png) |
| Dehn 实验 | [截图](../../evidence/iteration-03/release/desktop-dehn-lab.png) | [截图](../../evidence/iteration-03/release/mobile-dehn-lab.png) |
| Wirtinger 实验 | [截图](../../evidence/iteration-03/release/desktop-wirtinger.png) | [截图](../../evidence/iteration-03/release/mobile-wirtinger.png) |
| 带标架链环 | [截图](../../evidence/iteration-03/release/desktop-framed-link.png) | [截图](../../evidence/iteration-03/release/mobile-framed-link.png) |
| 新增手术同调证明 | [截图](../../evidence/iteration-03/release/desktop-new-proof.png) | [截图](../../evidence/iteration-03/release/mobile-new-proof.png) |

原始测量：[release/ui-report.json](../../evidence/iteration-03/release/ui-report.json)。

同一视口、同一深链接的课程／知识／几何三个场景，均与恢复项目的真实生产截图作了逐图对照：[UI-COMPARISON.md](UI-COMPARISON.md)。对照分别记录阅读跟踪与导航的改动、知识正文结构的保留，以及收起数学检查器后几何画面增加的空间，并说明相应取舍。

## 像长文章一样阅读

课程、知识条目和文献共用一个主正文区。目录是辅助导航，正文保持连续；公式与源码仅在内容较宽时横向滚动，不形成额外的竖向小窗口。顶栏和正文工具条保持可达，目录可以收起。

`capture-reader-release.mjs` 对课程、知识、文献分别在两个视口实际发送滚轮输入，一直滚到页面底部。全部六组都观察到正文移动、窗口不动、顶栏不动和 15px 原生滚动条轨道；没有嵌套竖向滚动区和页面横向溢出。

专项探针还实际检查了：

- 长 Lean 源码上滚轮使主正文移动：桌面 395→845px，手机 396→846px，源码本身竖向滚动仍为 0。
- 鼠标拖动原生滚动条，桌面正文 0→1428px，手机 0→1709px。
- 同一证明锚点可以在回到上方后再次跳入，不因 hash 相同失效。
- 手机目录开关与选中条目后的焦点恢复。
- 手机宽公式横移 115px 时，页面不横向扩张；随后竖向滚轮仍移动主正文。

共六组页面场景、八项专项探针、十二张补充截图，失败数为 0，测试前后 99 个生产资源字节一致。[全部测量](../../evidence/iteration-03/reader-final/reader-release.json)。PageDown、来源／课程／工作台之间返回位置、异步内容恢复等另由最终 76 项浏览器测试覆盖。

## 视觉修复与复核范围

集成阶段的 16 张截图保留于 `integration-screens/`；对应 [visual-review.md](visual-review.md) 是该阶段的检查记录，不能作为最终截图。检查提出的问题包括手机手术页标题区占用过多首屏、少量正文数学定界符缺失；最终第一轮截图另发现 Wirtinger 说明条盖住下方弧；该说明现已放到 SVG 下方，不会伪造非交叉断口，手机测试增加相应边界断言。上述问题修复后重新构建并采集最终图。

最终手机 Dehn 页首屏能直接看到完整边界曲线图与参数输入，实验内容在标题之后立即出现；详细证明页显示条件、公式、分步论证和逐段来源。新增内容沿用统一的紫色强调、浅色分区、清楚的标题层级和字体体系。界面上的 Lean 限定范围与当前计算状态没有用视觉装饰掩盖。

最终独立代理复核实际查看的图片及图注修复前后记录见 [final-visual-review.md](final-visual-review.md)。

本次是自动化输入和代理视觉检查。教师、学生、真人试用场次均为 0；手机截图不能替代真实触屏、Safari、读屏器或户外光线下的可读性测试。颜色和焦点的实际无障碍体验仍需要用户验证。

## 复现采集

在完成生产构建、安装 Chromium 后运行：

```sh
node scripts/capture-iteration03.mjs release
KNOTLAB_READER_OUTPUT=evidence/iteration-03/reader-final KNOTLAB_READER_PORT=4186 node scripts/capture-reader-release.mjs
```

如已有浏览器，可通过 `PLAYWRIGHT_EXECUTABLE_PATH` 指定；脚本会记录真实浏览器版本和构建哈希。重新运行会替换同名截图，应为自己的新验收保留独立目录。
