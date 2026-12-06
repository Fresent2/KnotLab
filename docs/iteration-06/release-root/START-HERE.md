# KnotLab · Iteration 06

本包包含可直接运行的静态网页、完整源码、固定依赖清单、三维空间编辑器、数学教材、Lean 源码及实际验证记录。本轮从可编辑的 **xyz 分段线性空间曲线** 出发，自动生成深度确定上下穿的二维图，再复用已有精确计算内核。

## 直接运行随包网页

安装 Node.js 22.12 或更新版本，在解压后的项目根目录执行：

```sh
node scripts/serve-static.mjs
```

打开 **http://127.0.0.1:4173/#spatial**，或打开 **http://127.0.0.1:4173/#academy** 开始七单元学习路线。此命令直接服务 `apps/web/dist/`，无需安装 npm 依赖。保留完整 assets、字体和 Worker 文件；网页须通过 HTTP 访问。

## 第一次三维绘图

1. 点“三维建模 → 新建空白”。选 **XY** 工作平面，点“对准工作平面”，在网格上逐点放置控制点。
2. 调整工具栏中的 **Z 偏移**，再点击添加不同高度的新点；已有点不会移动。切换 **XZ / YZ** 并对准，可从其他平面继续延伸同一条曲线。
3. 至少三个点后点“闭合分支”，或在同一工作平面上点击该分支起点。只有全部分支闭合且空间线段无碰撞，才进入投影检查。
4. 选“移动点”，点选控制点，拖动红 X、绿 Y、蓝 Z 轴或平面手柄；下方可精确输入坐标。支持线段插点、删点、撤销和重做。
5. 点“新建分支”，继续画第二条独立曲线。可分别着色、反向、平移、隐藏和删除；隐藏只改变显示，仍参与数学检查。
6. 右键旋转、滚轮缩放、中键平移；“旋转观察”模式还支持左键旋转。三种正交视图和重置按钮在画布右上角。
7. 右侧勾选“锁定投影”时，左侧旋转只改变观察视角；取消锁定后，右侧投影随相机变化。点击交叉会在三维中高亮实际两段线并显示深度差。
8. 点“计算 Jones 与 Alexander”，按需打开 Jones、Alexander、PD、Seifert 或比较投影面板。改变 xyz 或数学投影后，重新运行计算。

普通编辑只检查离散对象的有效性，没有证明整个拖动过程保持纽结类型。从有效模型产生碰撞的编辑会被拒绝；导入的碰撞草稿可保留并逐步修复，修复前不允许计算。合法空间对象在某些方向也可能投影退化，此时调整角度或显式“寻找邻近正则投影”。

空间建模预算为1200点、8分支，可靠投影最多256交叉；完整精确计算保留640点、4分支、12交叉上限。Fox–Alexander只适用于单结；实时Fox核验另限6交叉、5阶余子式。超出完整计算预算时，仍可在投影预算内查看空间对象、PD、Seifert数据及适用的链接数。

## 推荐的完整路径

| 入口 | 建议操作 |
|---|---|
| `#spatial?example=trefoil` | 三个正交叉 → 八个真实平滑态 → Jones → Wirtinger/Fox → Alexander → Seifert |
| `#spatial?example=hopf` | 两个真实空间圆环 → 链接数 +1 → 反转一个分支 → 链接数 −1 |
| `#spatial?example=figure-eight` | 十六个平滑态 → Fox 结果 → 学院中与独立 Burau 案例对照 |
| `#academy` | 七单元顺序、七个问题路线、六个贯穿案例、先修闭包 |
| `#proofs` | 100 个教学定理和另列 6 个实例；先读自然证明，再展开 Lean |
| `#draw` | 保留的二维绘图、手动上下穿和带见证的局部 RI 实验 |

保存按钮与自动保存记录全部空间分支、视角和投影。JSON 导入后重新检查，不采用保存的结果或证书。导出包括三维 JSON、当前二维图和 SVG。撤销历史与投影比较快照仅属于当前会话。

## 本机真实 Lean 核验

静态站可以精确计算并阅读已审计证明，但没有本机 Lean 接口。要核验当前 Fox 计算，先安装 Git 与 Elan，并确保 `lake` 可执行；项目固定 Lean 4.24.0 / Mathlib 4.24.0：

```sh
npm exec --yes --package=npm@11.13.0 -- npm ci
npm run formal:prepare
LEAN_NUM_THREADS=2 npm run formal:verify
npm run dev -- --port 4173
```

在单结 Alexander 面板点击“用 Lean 核验当前 Fox 计算”。只有实际编译的本机检查器返回当前主张接受，界面才显示接受状态。证书限单分支、最多 6 交叉；普通精确计算限 12 交叉。空间嵌入和数值投影提取不在该 Lean 证书范围内。

## 阅读与交接

- [项目说明](README.md)、[交接](HANDOFF.md)、[架构](ARCHITECTURE.md)、[数学约定](conventions.md)。
- [三维编辑器](docs/iteration-06/SPATIAL-KNOT-EDITOR.md)、[投影算法](docs/iteration-06/PROJECTION-MATHEMATICS.md)、[几何验证](docs/iteration-06/SPATIAL-VALIDATION.md)。
- [课程路线](docs/iteration-06/CURRICULUM-ROADMAP.md)、[图录](docs/iteration-06/FIGURE-CATALOG.md)、[自然证明审核](docs/iteration-06/NATURAL-PROOF-AUDIT.md)。
- [实际验证](docs/iteration-06/VALIDATION.md)、[独立解压](docs/iteration-06/INDEPENDENT-UNPACK.md)、[数学审查](docs/iteration-06/MATHEMATICAL-REVIEW.md)。
- [当前限制](docs/limitations.md)、[Iteration 07 提示词](docs/iteration-06/NEXT-ITERATION-PROMPT.md)。

解压后运行 `python3 scripts/check-package.py` 核对全部归档文件；运行 `python3 scripts/check-release-freeze.py` 核对被测运行源码和静态产物。包中没有 `node_modules`、平台相关 `.lake`、工具链或测试浏览器。许可见 [LICENSE](LICENSE) 与 [第三方说明](docs/iteration-01/THIRD_PARTY_NOTICES.md)。
