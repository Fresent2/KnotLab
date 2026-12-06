# Iteration 04 · 生产页面图像证据

本目录引用的图片来自实际构建 `apps/web/dist`，通过普通静态HTTP服务和Chromium158运行。没有使用图像生成或设计稿；捕获脚本是 `scripts/capture-iteration04.mjs`。每次捕获结果在 `evidence/iteration-04/release/ui-report.json` 记录实际构建index的SHA-256、时间、可见标题、URL、浏览器版本、视口宽度及错误。

## 从空白画布到可检查的数学

桌面三叶图不是直接注入已经生成的Diagram：脚本使用真实鼠标逐点点击12个控制点，闭合后逐个确认交叉，再点击计算。三个交叉的八个状态、生成弧、Fox矩阵和单位归一化来自同一个当前输入。

![真实鼠标构造三叶结后的Jones账本](../../evidence/iteration-04/release/desktop-mouse-trefoil-jones.png)

![实际提取的Fox矩阵及选中格来源](../../evidence/iteration-04/release/desktop-mouse-trefoil-matrix.png)

## 学习路线与连续证明阅读

![六阶段学院首页](../../evidence/iteration-04/release/desktop-academy.png)

![Fox局部矩阵行的自然语言证明与Lean步骤](../../evidence/iteration-04/release/desktop-fox-proof.png)

![真实Lean源码展开](../../evidence/iteration-04/release/desktop-fox-lean.png)

## 手机宽度与旧手术模块

390CSS像素浏览器视口实际测试矩阵独立横向滚动与纵向面板阅读。此处不宣称经过真人手机、Safari或教师试用。

![移动宽度Fox矩阵](../../evidence/iteration-04/release/mobile-fox-matrix.png)

![保留的Hopf手术与Smith入口](../../evidence/iteration-04/release/desktop-hopf-surgery.png)

同目录另外保存空白画布、待确认交叉、完整Fox链、深色工作台、证明覆盖页以及手机学院/绘图/证明。全部16场景的捕获检查均无页面错误、HTTP错误或KaTeX错误；这只说明所列路径的实测结果，不是所有输入组合的穷尽保证。

初次失败、修复前后小尺度图和首次生产回归截图分别保留在 `drawing-first-failures/`、`drawing-reliability-dev/`、`production-first-failures/`。修复过程与最终发布套件结果见 `VALIDATION.md`，不将失败截图冒充当前成品。
