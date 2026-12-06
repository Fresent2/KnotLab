# KnotLab Iteration 05 · 交接与续建

本包直接继承经验证的 `KnotLab-Iteration-04.zip`，没有推倒重来。输入大小58,823,884字节，SHA-256为：

```text
17ad97536f46cb41d2a82d11c1f2e1cd6e372da80f90a2064f143836929385d9
```

全部1285项输入有效载荷的字节数及SHA-256与原 `archive-manifest.json` 一致。原根文档保存在 `docs/iteration-04/SNAPSHOT-*`，历史测试不作为本轮通过证据。本轮最终执行、初次失败和独立解压范围分别见 [VALIDATION](docs/iteration-05/VALIDATION.md)、[INDEPENDENT-UNPACK](docs/iteration-05/INDEPENDENT-UNPACK.md)。

## 1. 先运行实际页面

```sh
node scripts/serve-static.mjs
```

打开 `http://127.0.0.1:4173/#academy`。该入口无需npm安装，直接服务随包 `apps/web/dist`；不要双击HTML。八章38课、六阶段路线和所有旧ID、知识关系、hash深链接、原生滚动及阅读恢复保留。

请首先实际走以下路径：

1. `#draw`清空画布 → 鼠标逐点画闭合图 → 显式确认上下穿 → PD → 当前Jones和Fox–Alexander账本。
2. 同图 → 真实平滑状态/圈数 → Fox生成弧与关系字 → 贡献 → 可点矩阵 → 规范余子式与单位。
3. 同图 → “RI局部变换” → 点击实际边内部、检查空圆盘 → 插入正/负卷曲 → 精确比较 → 按见证消去 → 撤销与重做。
4. 同图 → Seifert → 实际有向圈 → 半扭带/圈带关系 → 生成森林与整数循环基 → 每个曲面分支Euler和构造亏格。
5. 本机Lean环境下提交当前Fox证书 → 真正接受 → 完整自然证明/真实类型/源码下载 → 返回同图；修改交叉后旧回执立即撤下。
6. 群、Alexander课程继续进入纽结外部、Dehn填充、整数手术矩阵、Smith及Kirby入门。原闭辫、投影、RII、Burau和旧checker保持。

## 2. 固定开发与正式工具链

本机证书命令要求先安装 Git 与 [官方 Elan](https://github.com/leanprover/elan/blob/master/README.md#installation)，并使 `lake` 可执行。Elan 会读取 `formalization/lean-toolchain` 选择固定 4.24.0；`formal:prepare` 恢复项目依赖，不负责安装 Elan。

```sh
npm exec --yes --package=npm@11.13.0 -- npm ci
npm run data:validate
npm test
npm run build
npm run formal:prepare
LEAN_NUM_THREADS=2 npm run formal:verify
npm run dev -- --port 4173
```

Node需>=22.12.0；本轮实测Node24.22.3、npm11.13.0。`package-lock.json`、Lean4.24.0与Mathlib4.24.0清单保持输入版本。不要通过更新依赖消除环境问题；不要在同一 `.lake` 并行执行Lake。

运行实际浏览器：

```sh
KNOTLAB_E2E_PREVIEW=1 npm run test:e2e
npm run test:static
```

Playwright需实际Chromium，通常先 `npx playwright install chromium`，也可设置 `PLAYWRIGHT_EXECUTABLE_PATH`。本轮容器恢复的Chromium158不作为项目依赖或随包二进制；环境来源、失败记录和使用范围在验证报告。并行测试必须使用不同 `--output`，避免Playwright清理同一trace目录。

普通静态根路径/子路径没有本机Lean服务，会明确显示Fox核验不可用；浏览器精确算法仍工作。新机器需恢复固定Lean后启动Vite本机服务，不能把已保存审计当作实时回执。ZIP不含 `node_modules`、工具链、`.lake` 或平台checker。

## 3. 本轮实际增量

| 口径 | 输入04 | 当前05 |
|---|---:|---:|
| 章 / 课 / 知识节点 / 关系 | 8 / 38 / 85 / 229 | 8 / 38 / 85 / 229 |
| 讲义段 / 手算例 / 结构化习题 | 266 / 38 / 89 | 289 / 38 / 94 |
| 来源 / 实际核读 / 仅元数据 | 41 / 40 / 1 | 41 / 40 / 1 |
| 独立教学定理 / 另列实例 | 97 / 6 | 100 / 6 |
| 完整自然证明 / 完整Lean | 70 / 46 | 75 / 48 |
| A双重证明 / B / C / D | 35 / 11 / 24 / 27 | 39 / 11 / 25 / 25 |
| 技术Lean声明 / theorem | 327 / 211 | 410 / 246 |

完整双重覆盖39/100=39%。新增两个完整匹配Lean教学结论是Fox证书可靠性、三叶实际PresentedGroup同构；另外两条A是原有完整Lean的中文证明补全。Seifert圈带Euler新结论为C，6项固定实例继续E。旧未完成条目、几何陈述和ID均未删减。`trefoil-group`含有几何基本群识别，仍为B；另有9条Lean完整而中文不足的条目仍D。

本轮实质深化7课：`group-presentations`、`local-moves`、`curl-correction`、`fox-calculus`、`fox-alexander-matrix`、`alex-unit`、`wirtinger-trefoil`。新增23讲义段和5道不同任务习题。所有85知识正文、106证明记录与38课程使用明确的LaTeX渲染路径；长公式在局部横滚，主正文继续原生纵滚。[课程与公式审查](docs/iteration-05/COURSE-ROADMAP.md)

## 4. 主要维护入口

| 内容 | 源码 |
|---|---|
| 绘图格式、交点、方向、上下穿、输入键 | `packages/geometry-engine/drawing.ts` |
| 当前图Wirtinger / Fox–Alexander | `packages/surgery-engine/diagram-wirtinger.ts`、`packages/polynomial-engine/fox-alexander.ts` |
| 当前Fox证书生成/结构/完整复核 | `packages/certificate-engine/fox.ts`、`data/schemas/fox-certificate.schema.json` |
| 实际HTTP边界与本机进程 | `apps/web/server/lean-bridge.ts` |
| 回执面板与生命周期 | `apps/web/src/components/DrawingFoxCertificate.tsx`、`apps/web/src/use-drawing-fox-certificate.ts` |
| RI空盘、实际点列、见证重建与逆操作 | `packages/geometry-engine/drawing-ri.ts` |
| RI两侧精确核对及取消 | `packages/polynomial-engine/drawing-ri.ts`、`apps/web/src/ri.worker.ts`、`use-ri-calculation.ts` |
| 真实编辑器 / RI面板 | `DrawingWorkbench.tsx`、`DrawingRIPanel.tsx`，均在 `apps/web/src/components/` |
| Seifert平滑/圈带/生成森林/循环基 | `packages/diagram-engine/seifert.ts` |
| 实际Seifert显示及有符号扭带 | `DrawingSeifertPanel.tsx`、`DiagramView.tsx`、`packages/geometry-engine/seifert-band.ts` |
| 统一公式阅读 | `apps/web/src/components/ReadingText.tsx`、`MathText.tsx`及对应阅读CSS |
| 课程 / 统一教学定理 | `data/knowledge/curriculum.json`、`teaching.json`、`theorems.json` |
| 本轮人工证明审查源 | `data/knowledge/iteration-05/theorem-review.json` |
| 证书代数语义与实际组合检查 | `formalization/KnotLab/{FoxAlgebra,FoxCoverage,FoxDiagram,FoxCheck,FoxJson}.lean` |
| 实际三叶呈示群同构 | `formalization/KnotLab/TrefoilPresentation.lean` |
| 发布清单/冻结/保留清点 | `scripts/{package-release,freeze-release,check-release-freeze,release-inventory}.py` |

`formalization`原40文件中37逐字节保留；3处集成入口加入新模块。当前审计源指纹为 `a1c12541cd5cf01a525da7df246fd2d39f8e70d1c53adebaca3ea51d946833ce`。真实检查器、审计JSON指纹及每次命令见正式记录。

## 5. 不可扩大宣传的数学范围

### Fox证书

版本1：单分支、至多6交叉、5阶余子式、256KiB，固定删最后行和最后列。Lean重新运行独立的整数Laurent列表算术和Laplace行列式，不读浏览器DP缓存。证明接受时矩阵等于提交关系字的自由群级交换化Fox导数，余子式和行列式真实相符，规范表达式为给定单位倍；另证单位和弧/端口唯一归属。

几何数值提取、JSON解析语义、下穿切分全正确性、显示前缀轨迹完整语义、几何Wirtinger、覆盖模和Alexander拓扑余子式定理仍分开。CLI键绑定不证明控制点与Diagram的几何对应；HTTP额外重新提取数值几何。实际接受是有限计算证书，不是结型识别。

### RI

空盘检查保守，模板只替换实际单直边内部。合法性先于多项式比较。消去仅支持当前确切插入见证，普通编辑会清除见证；刷新/JSON导入不恢复操作历史。新点可能使图超出12交叉/640点预算，届时拒绝。没有一般自由图RII/RIII。文档给出三维嵌入弧同痕，环境同痕延拓及到端口代数的完整Lean接口未完成。

### Seifert

真实输出圈、带、按分量Euler/边界/构造亏格和整数循环基。带glyph是局部投影示意，不是空间曲面。没有通用正推离、链接数或Seifert矩阵；保留的三叶/八字固定矩阵不套给任意图。冗余RII可以改变算法曲面的亏格，不能把它宣传为纽结最小亏格。

### 保留输入

普通精确计算12交叉、4分支、640点。Jones支持有效非空链环；新Fox算法/证书限单结。手术/Smith保持原有限输入范围，尚无任意手绘图首选纬线或外围基算法。所有过期Worker与回执必须继续按完整对象键隔离。

## 6. 下一轮优先事项与具体起点

1. **把已运行的检查接到更多正式语义**：为 `FoxDiagram` 一般下穿追踪证明终止/路径/最大性；为 `FoxAlgebra` 展示前缀贡献补独立语义；把规范判据接到单位归一化唯一性。复用当前42份CLI夹具与真实HTTP负例，不先扩大预算。
2. **持久可复查RI见证**：先设计带版本的操作记录和严格导入重建，再实现已有任意几何RI卷曲的识别/消去。必须检查空盘、边界接线和实际空间/组合对应；不以Jones/Alexander相等为合法判据。
3. **选择一条完整自由图RII路径**：只在精确说明的两弧空盘中构造两交叉，保留方向、外接与上下穿见证，连接原局部代数。先真实操作和拒绝测试，再扩展RIII。
4. **Seifert矩阵选定域**：当前已有图循环基，但还缺空间带模型、基环正推离及两两链接数。先选择一个可正确实现的输入族，走通真实同图的矩阵与Fox对照；没有这些构造就继续只显示圈带。
5. **补旧中文证明**：优先 `seam-component-count`、`seam-boundary-partner`、`seam-planarity`、`seam-associativity` 等9条已有完整Lean但中文仍D的条目。逐条核对完整声明，不拆出同义标题刷计数。
6. **高级拓扑桥梁**：固定Mathlib结构调查见证明缺口。vanKampen、Hurewicz、奇异同调MV、一般Wirtinger、Alexander覆盖和手术几何继续作为研究义务；不能用同名的范畴/层论结论替代。
7. **真实使用与设备**：老师0、学生0。安排真实任务观察后再修课程，不把自动化或代理审查当人类反馈。Safari/Firefox/真实手机/辅助技术尚需验证。

[详细可直接使用的Iteration06提示词](docs/iteration-05/NEXT-ITERATION-PROMPT.md)保留本轮实际限制及完整验收路径。

## 7. 修改、导出与冻结顺序

Lean改动先 `npm run formal:verify`，再 `npm run data:export`；课程/审查改动也重新导出并校验。核算案例用 `drawings:export`、`course:cases`；新证书夹具用 `scripts/export-fox-certificates.mjs`。数据验证拒绝陈旧源哈希、审计类型、缺失ID、依赖环和伪A状态。

原作者脚本与本轮一次性草稿不等于可重放最终生成器。本轮早期阅读迁移草稿只保存为 `evidence/iteration-05/curriculum/authoring-draft.py.txt`，不得覆盖已人工复核的正文；正常重建以当前JSON和正式export脚本为准。

发布前运行全部单元、生产构建、完整生产浏览器、普通静态根/子路径、正式Lean与实际证书。`release-freeze.json`绑定运行源码、数学数据、正式Lean源、测试和静态字节；docs/evidence可补独立解压记录，但程序不可悄改。包清单另验证每个归档文件，外部SHA验证ZIP整体。临时host路径在文本证据中规范化，数学值、退出结果和截图像素不改。

任何最终失败、跳过、环境受限或尚未形式化必须保留原始证据与准确解释。大初始JS分块仍有Vite体积警告；本轮未声明跨设备性能或教学有效性。
