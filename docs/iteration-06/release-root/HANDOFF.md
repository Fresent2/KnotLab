# KnotLab Iteration 06 · 交接与继续开发

## 从真实交付开始

本轮基于用户上传的完整 Iteration-05 归档继续开发。输入归档为 **68,196,523 字节**，SHA-256 为：

```text
998a6301ff7d33cd6a0f613abc0fca9cf20cbcc5da061c5576ca5777d8b0a228
```

上行指纹以 `evidence/iteration-06/release-inventory.json` 记录的实测输入为最终依据。任务全文保存在 [TASKBOOK](docs/iteration-06/TASKBOOK.md)。旧版主文档在 `docs/iteration-05/SNAPSHOT-*.md` 原样归档；其中的“当前”仅指旧版。

先阅读 [START-HERE](START-HERE.md)，运行随包真实构建：

```bash
node scripts/serve-static.mjs --port 4173
```

打开 `http://127.0.0.1:4173/#spatial`。不要用 `file://` 直接打开：Worker、模块和字体需要 HTTP。普通静态服务器没有 Lean 执行服务，页面会明确显示不可用。

## 这一版交付了什么

| 层次 | Iteration 05 | Iteration 06 |
|---|---:|---:|
| 章节 / 稳定课程 ID | 8 / 38 | 8 / 38 |
| 新认知路线 / 问题路线 | 6阶段 / 旧问题目标 | 7单元 / 7问题目标 |
| 正文小节 / 手算例 / 习题 | 289 / 38 / 94 | 351 / 38 / 143 |
| 原创教材 SVG | 既有交互图 | 新增35，12计算或精确参数、23示意 |
| 知识节点 / 原有关系 | 85 / 229 | 85 / 229，保留原关系 |
| 教学定理 / 固定实例 | 100 / 6 | 100 / 6 |
| 完整自然证明 / 完整Lean | 75 / 48 | 90 / 48 |
| A / B / C / D / E | 39 / 11 / 25 / 25 / 6 | 48 / 13 / 29 / 10 / 6 |
| Lean审计声明 / theorem | 410 / 246 | 416 / 251 |

“完整自然证明”是使用列出的前提和依赖完成该条推导，不等于整个依赖链已在项目内闭合。四条仍引用未完成依赖，详见 [全量审查](docs/iteration-06/NATURAL-PROOF-AUDIT.md)。48/100=48% 为完整双重证明率；416不是教学定理分母。

新空间模式从真实有限 xyz 折线出发，具有 XY/XZ/YZ 工作平面、偏移、逐点绘制、轴/平面拖动、精确坐标、增删点、多分支、保存、正交投影及按需数学面板。原二维绘图和闭辫工作台保留。原31个关键计算内核文件逐字节未变，锁文件和Lean工具链不变。

## 最值得先亲手验证的路径

1. `#spatial` → 新建空白 → XY放两点 → XZ改变工作平面偏移再放两点 → 闭合 → 自动投影 → Jones/Alexander。
2. 加第二个分支，在另一平面画闭合圈；从Hopf案例理解真实套接与投影交叉的区别。
3. 三叶案例 → 计算 → Alexander → 在本机真实Lean桥接可用时提交证书。仅改Z坐标后旧结果与回执应立即撤下。
4. 固定空间三叶 → 保存投影快照 → 改投影角 → 重新计算 → 比较交叉数、writhe、PD、bracket和归一化不变量。
5. `#academy` → 七单元或问题路线 → 深入讲义、原创图和48道新增详解题；六个贯穿案例提供真实账本。
6. `#theorem/van-kampen` 阅读完整构造；`#theorem/bracket-r3-invariance` 查看默认折叠的真实LocalSkein源码与未形式化接口。

## 文件责任边界

| 维护对象 | 入口 |
|---|---|
| 空间结构/解析/身份 | `packages/geometry-engine/spatial.ts` |
| 线段距离、嵌入与草稿判定 | `spatial-validation.ts` |
| 正交基、交叉深度与Diagram | `spatial-projection.ts` |
| 空间预设与确定性基准 | `spatial-examples.ts`、`data/spatial/` |
| 三维工具、射线、gizmo | `apps/web/src/components/SpatialCanvas.tsx` |
| 历史、保存、面板、输入版本 | `SpatialWorkbench.tsx` |
| 右侧投影与联动 | `SpatialProjection.tsx` |
| Worker超时/取消/迟到隔离 | `use-spatial-calculation.ts`、`spatial.worker.ts` |
| 课程、路线、题目 | `data/knowledge/curriculum.json`、`learning-paths.json`、`course-study.json` |
| 图与计算案例 | `export-textbook-figures.mjs`、`export-spatial-learning-cases.mjs` |
| 定理作者源与注册表 | `scripts/build-theorem-registry.mjs`、`data/knowledge/theorems.json` |
| 新RIII代数形式化 | `formalization/KnotLab/LocalSkein.lean` |
| 发布冻结与独立清单 | `freeze-release.py`、`check-release-freeze.py`、`release-inventory.py` |

不要将旧的一次性内容迁移/写作脚本当作重建步骤运行；它们可能覆盖后续人工审校。标准生成流程如下。

## 固定重建顺序

Node至少22.12；本轮实测Node24.22.3。包管理器固定npm11.13.0，Lean/Mathlib均4.24.0。

```bash
npm exec --yes --package=npm@11.13.0 -- npm ci --ignore-scripts
npm run formal:prepare
npm run formal:verify
npm run data:export
npm run spatial:export
npm run figures:export
npm run build
npm test
KNOTLAB_E2E_PREVIEW=1 npm run test:e2e
npm run test:static
```

正式验证先于数据导出，因为Lean源哈希、声明索引和源码片段应与最新构建一致。教材生成器都是由当前数学内核读取确定性输入；`data:validate` 的 `--check` 会拒绝过期产物。Playwright需要单独可用的Chromium。本轮执行环境复用了已存在的Chromium158运行文件，没有将浏览器及npm/Mathlib缓存塞入归档。

实时Lean需先构建`knotcheck`，然后用`npm run preview -- --port 4173`，通过Vite本机桥接调用真实二进制。纯静态托管继续支持浏览器精确计算与审计阅读。

## 发布证据与可复现性

[VALIDATION](docs/iteration-06/VALIDATION.md)记录最后一次完整门禁的实际计数，[INDEPENDENT-UNPACK](docs/iteration-06/INDEPENDENT-UNPACK.md)记录新目录安装、重建和复测。`evidence/iteration-06/`包含早期失败日志和最终通过日志；前期失败不冒充最终成功，后者明确标注发布阶段。

空间测试用真实鼠标从空白画布构造非平面平凡结、三叶和Hopf，实际操作X/Y/Z轴与XY平面手柄。证书测试实际调用Lean；Worker故障/超时测试只改变传输与运行条件，不伪造数学成功结果。

## 不得扩大宣传的范围

- 普通编辑只检查离散前后对象，不证明拖动路径环境同痕。线段距离和正则投影是有容差的数值检查。
- 几何最多1200点/8分支，投影最多256交叉；完整精确计算保留640点/4分支/12交叉；Fox–Alexander限单结，实时Fox证书最多6交叉、5阶余子式。
- 空间→组合图尚未形式化。Lean Fox回执证明具体有限代数陈述；不宣称证明任意xyz输入的环境同痕类型。
- LocalSkein证明非交换代数中的RII/RIII关系及线性闭包传递，不是完整空间Reidemeister定理。
- 通用Seifert矩阵、一般多变量Alexander、三维碰撞自由同痕证书、连续自由笔迹、Whitehead/Borromean专用预设未实现。
- 真人教学试用0人；自动代理和浏览器自动化不是学生反馈。

下一轮直接使用 [详细工程提示词](docs/iteration-06/NEXT-ITERATION-PROMPT.md)，优先做真实几何见证和剩余拓扑证明接口。
