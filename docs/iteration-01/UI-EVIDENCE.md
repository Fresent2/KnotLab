# UI 验收与新旧对照

本轮最终截图来自 **Chromium 158.0.8127.0 / Linux** 的实际页面。基础 11 张来自最终生产预览；扩展 13 张来自没有 Vite/Lean 桥接的普通 HTTP 静态服务。全部 24 张都是本轮采集，未重新标注或替换像素。桌面视口为 1536×1050，手机视口为 390×844 CSS 像素；全页截图可能更高。

## 两个可量化的界面改进

| 同一场景 | 原版基线 | 最终版 |
| --- | --- | --- |
| 390 px 页面中平面图顶边 | 954.859 px | 440.219 px；完整平面图可见于首个 844 px 视口 |
| C₂ SVG 焦点 | 通用 CSS outline 被 SVG 单位放大并遮挡图 | 移除 SVG 通用 outline，以交叉附近的局部线圈标记焦点；方向键选择保留 |
| 手机页面宽度 | 对照截图记录 | 视口与文档宽度均为 390 px，无整页横向溢出 |

这些测量只描述本次固定视口和场景，不能替代实机、读屏器或 WCAG 审计。手机触控来自浏览器触控模拟，真实手机尚未试用。

### 同一 C₂ 的焦点对照

原版：

![原版焦点遮挡](../../evidence/iteration-01/baseline/02-keyboard-focus.png)

最终版：

![最终局部焦点](../../evidence/iteration-01/final/02-keyboard-focus.png)

### 最终课程里的八态树

![三层八叶及完整状态账本](../../evidence/iteration-01/final/details/24-course-eight-state-tree.png)

## 24 张最终截图索引

| 文件 | 实际内容 |
| --- | --- |
| [01-geometry.png](../../evidence/iteration-01/final/01-geometry.png) | 桌面主工作台与任务入口 |
| [02-keyboard-focus.png](../../evidence/iteration-01/final/02-keyboard-focus.png) | C₂ 键盘局部焦点 |
| [03-bracket-aaa.png](../../evidence/iteration-01/final/03-bracket-aaa.png) | AAA 两圈与贡献 |
| [04-bracket-aba.png](../../evidence/iteration-01/final/04-bracket-aba.png) | ABA 一圈与贡献 |
| [05-jones-last-term.png](../../evidence/iteration-01/final/05-jones-last-term.png) | Jones 末项追溯 |
| [06-alexander-cell.png](../../evidence/iteration-01/final/06-alexander-cell.png) | 八字结矩阵格乘加 |
| [07-course.png](../../evidence/iteration-01/final/07-course.png) | 课程阅读入口 |
| [08-theorem-proof.png](../../evidence/iteration-01/final/08-theorem-proof.png) | 命题、原创图、逐步依据、用途 |
| [09-mobile-geometry.png](../../evidence/iteration-01/final/09-mobile-geometry.png) | 390 px 首屏完整平面图 |
| [10-mobile-polynomials.png](../../evidence/iteration-01/final/10-mobile-polynomials.png) | 390 px 多项式与推导 |
| [11-dark-polynomials.png](../../evidence/iteration-01/final/11-dark-polynomials.png) | 深色主题 |
| [12-pd-worked-example.png](../../evidence/iteration-01/final/details/12-pd-worked-example.png) | 第一章 PD 固定手算例 |
| [13-literature-only-course.png](../../evidence/iteration-01/final/details/13-literature-only-course.png) | 没有 Lean 绑定的文献课 |
| [14-eight-state-proof.png](../../evidence/iteration-01/final/details/14-eight-state-proof.png) | 完整八态的新知识条目 |
| [15-positive-curl.png](../../evidence/iteration-01/final/details/15-positive-curl.png) | 正卷曲、两种平滑与校正 |
| [16-figure-eight-minor.png](../../evidence/iteration-01/final/details/16-figure-eight-minor.png) | 3×3 划去首行列得到 2×2 |
| [17-seifert-proof.png](../../evidence/iteration-01/final/details/17-seifert-proof.png) | Seifert 固定例与文献范围 |
| [18-source-catalog.png](../../evidence/iteration-01/final/details/18-source-catalog.png) | 按 Roberts 与 Jones 章筛选文献 |
| [19-mobile-course.png](../../evidence/iteration-01/final/details/19-mobile-course.png) | 390 px 课程与提示/答案 |
| [20-mobile-matrix.png](../../evidence/iteration-01/final/details/20-mobile-matrix.png) | 390 px 逐层矩阵与余子式 |
| [21-keyboard-matrix-cell.png](../../evidence/iteration-01/final/details/21-keyboard-matrix-cell.png) | 矩阵格键盘激活 |
| [22-static-offline-lean.png](../../evidence/iteration-01/final/details/22-static-offline-lean.png) | 普通静态服务实际返回核验不可用 |
| [23-no-webgl.png](../../evidence/iteration-01/final/details/23-no-webgl.png) | WebGL 不可用的真实降级 |
| [24-course-eight-state-tree.png](../../evidence/iteration-01/final/details/24-course-eight-state-tree.png) | 课程三层八叶树已修正 |

基础与扩展采集的 `pageerror` 均为 0，扩展截图的 13 个页面宽度检查均无整页横向溢出。采集脚本另从实际课程 SVG 读取到 AAA、AAB、ABA、ABB、BAA、BAB、BBA、BBB 八个完整叶标签。

## 证据的边界和复现

- [基线布局测量](../../evidence/iteration-01/baseline/metrics.json)、[最终布局测量](../../evidence/iteration-01/final/metrics.json)、[扩展场景测量](../../evidence/iteration-01/final/details/metrics.json)。
- 原上传包的 126 张 Edge 截图单独位于 [historical-ui](../../evidence/historical-ui/README.md)，不计入本轮最终图。
- 本轮中期图位于 `evidence/iteration-01/interim/` 与 `visual-review/`；最终验收以 `final/` 和验收文档为准。
- 复现：先 `npm run build`，再运行 `node scripts/capture-evidence.mjs` 与 `node scripts/capture-release-details.mjs`；需要已安装的 Playwright Chromium，或通过 `PLAYWRIGHT_EXECUTABLE_PATH` 指定可用浏览器。
- 图片显示了实际场景；自动化断言、真实 Lean 回执和数学独立复算的证据见 [完整验收](validation.md)。
