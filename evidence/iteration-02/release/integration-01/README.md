# 第一轮集成测量：问题记录，不是最终发布验收

第一轮集成的完整结果在 `reader-release.json`。该轮包含 6 个页面/尺寸组合以及部分额外探针，脚本在手机目录关闭操作遇到同名按钮定位歧义后停止。不能把这份记录解释为完整通过。

## 已观察到的改善

- 知识八态条目、状态和课程、文献索引在 1440×900 与 390×844 下，都由正文 reader 接收滚轮：`reader.scrollTop` 0 → 950，`window.scrollY` 与应用顶栏 top 保持 0。
- 上述 6 个组合均能用真实滚轮滚到正文末尾。
- 72 行 Lean 源码在两个尺寸下都没有纵向内部滚动：源码 `scrollTop` 保持 0，鼠标滚轮 +450 使 reader 前进 450 px。
- 两个尺寸下重复点击同一“跳到证明”均再次定位成功。

## 应用问题

### 手机知识正文横向超出

390px 视口下，reader 的 `clientWidth=375`，但 `scrollWidth=476`；document 的宽度仍为 390，因为阅读容器裁掉了超出的部分。

详细祖先尺寸见 `overflow-and-native-scrollbar-diagnostic.json`：

- `.reader-document` 宽 375 px，左右 padding 14.4 px。
- `.knowledge-content` 宽 346.219 px，`display:grid`，隐式 grid 列实际计算成 461.938 px。
- 其直接子 `.knowledge-layout` 的 `min-width:auto`，宽 461.938 px、右缘 476.328 px。
- `.node-detail`、声明框、公式等随它一起扩宽。

### 手机工作区标签覆盖阅读工具栏

见 `mobile-header-overlap-diagnostic.json` 和 `mobile-native-visible-before.png`：

- 应用顶栏底缘：98.297 px。
- `.top-tabs`：top 55.297 px、bottom 145.875 px、高 90.578 px。
- 阅读工具栏：98.297–164.297 px。
- 工具栏操作按钮：112.797–148.797 px。

顶部工作区标签超出了自身顶栏，覆盖阅读工具栏的一部分。基础 `.top-tabs` 的 `height:100%` 在新的固定高度 flex 壳中获得了较大的计算高度；手机规则需要限制它。

## 采集器调整与原生滚动条独立复核

第一轮 Playwright headless 使用了默认 `--hide-scrollbars`，使其原生 thumb 拖动探针失败。这一失败来自采集环境设置，不能当作应用的滚动条缺陷。采集脚本现已显式移除该参数：`ignoreDefaultArgs: ['--hide-scrollbars']`。

随后在同一生产构建上做了只读复核：

| 尺寸 | 实际原生滚动条保留宽度 | thumb 拖动前 reader | thumb 拖动后 reader | window.scrollY |
| --- | ---: | ---: | ---: | ---: |
| 1440×900 | 15 px | 0 | 1178 | 0 |
| 390×844 | 15 px | 0 | 1312 | 0 |

`desktop-native-visible-before.png` / `desktop-native-visible-after-drag.png` 与对应的 mobile 图片，记录了真实可见滚动条及拖动前后状态。该次操作没有覆盖浏览器 CSS，也没有用 JavaScript 代替拖动。

手机关闭目录按钮的定位现已限定在 `aside[aria-label="知识目录"]` 内；原先全页同名匹配不唯一属于采集器问题。目录选择后的自动关闭仍需由修复后的构建独立验证。

原有修改前基线目录未改动。待完成上述应用修复后，需重新构建并运行完整 release capture。真人试用人数仍为 0。
