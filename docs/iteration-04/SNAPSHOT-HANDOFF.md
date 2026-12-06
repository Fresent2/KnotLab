# KnotLab Iteration 04 · 交接与续建

本包继承已上传的 Iteration-03，没有重写或替换原工程。输入 ZIP SHA-256：

```text
00825e1620d4ef545a922514bba36b515f6d81ed4e1b4676d5e5f14e38dc2be9
```

旧交接原文保存于 `docs/iteration-03/SNAPSHOT-HANDOFF.md`。本文件记录当前版本，历史报告不作为本轮通过证据。最后发布的实际测试、构建、环境及独立解压结果分别见 `docs/iteration-04/VALIDATION.md`、`docs/iteration-04/INDEPENDENT-UNPACK.md`。

## 一、先运行这五条路径

无需安装 Node 依赖即可阅读已构建页面：在项目根执行 `python3 -m http.server 8080 --directory apps/web/dist`，访问 `http://localhost:8080/#academy`。不要直接双击 index.html：浏览器对 file 协议下模块和 Worker 有限制。

1. 学院六阶段 →「怎样读一张结图」→ 绘图工作台 → 从空白逐点画闭合圆 → 计算 → PD 与独立圆环。
2. 绘图工作台 → 从空白画相交折线 → 闭合 → 逐个确认上下穿 → Jones → A/B、真实平滑圈、态和、归一化、最终项来源。
3. 同一个有效单结 → Alexander → 彩色生成弧 → 关系字 → Fox 前缀贡献 → 可点击矩阵 → 删行列与精确行列式 → 对称归一化。
4. `#proofs` → `#theorem/fox-wirtinger-row` 或 `#theorem/abelianized-fox-product-rule` → 完整中文论证、真实 Lean 类型、步骤映射、公理和完整模块下载。
5. 自由群、Wirtinger、Alexander 课程 → 纽结外部、Dehn 填充、手术同调与带标架链环；原精确斜率、Smith、局部 RII 和闭辫计算仍在。

建议首先导入 `data/drawings/trefoil.json` 或从学院打开该案例，熟悉交叉确认后再从空白画。教学预设不是唯一输入途径；真实鼠标绘制已经纳入生产浏览器测试。

## 二、恢复固定开发环境

```sh
npx --yes --package=npm@11.13.0 npm ci
npm run data:validate
npm test
npm run build
npm run dev
```

需要 Node >=22.12.0；本轮实测 Node 24.22.3、npm 11.13.0。依赖与锁文件保持原版本，不要为了安装方便执行不受控升级。浏览器测试使用 Playwright；通常先执行 `npx playwright install chromium`，或通过 `PLAYWRIGHT_EXECUTABLE_PATH` 指向实际可执行 Chromium。本轮托管环境的官方浏览器下载受限，采用已记录来源的 Chromium158执行，并未把该临时浏览器打进项目或新增应用依赖。详见验证报告。

```sh
KNOTLAB_E2E_PREVIEW=1 npm run test:e2e
npm run test:static
npm run formal:prepare
LEAN_NUM_THREADS=2 npm run formal:verify
```

正式工具链继续为 Lean 4.24.0 / Mathlib 4.24.0。不要在同一 `.lake` 目录并行运行 Lake；本轮早期发生过生成对象冲突，恢复方法与失败日志完整保留。源码包不包含 node_modules、平台相关 `.lake` 缓存或 checker 二进制；静态网站已包含本轮审计与完整公开 Lean 源，实时本机证书需要恢复工具链后运行开发服务器。

## 三、本轮实际结构与数据

- 8章、38课；原32课ID和相对顺序保留。六阶段跨越原章节，不更改历史深链接。
- 266段结构化讲义、38个完整手算例、89道分层练习；新增6课，实质深化23旧课。正文中的大型拓扑结论仍按证明提纲或研究缺口标记，不能由“课程有14个入口”推断每条定理已完整证明。
- 85知识节点、229条关系；全部75旧节点、203旧关系保留。41来源中40项实际核读并支持课程，Cha2026页面仅元数据记录且明确访问受限，不被用作未核实证明依据。
- 定理注册表103条记录，97个去重教学定理另加6个固定实例。自然语言完整70，完整Lean范围46，双重完整35（36.08%）；B11、C24、D27、E6。完整Lean中有11条中文仍不足，因此保持D，不计A。
- 正式审计327声明/211条theorem，相比旧288/182增加39/29；其中12个本轮新增核心教学定理达成完整双重证明。不能把技术声明数当作教学覆盖率。

旧49独立节点按同一标准本轮回审为A17/B5/C12/D15，完整中文34、Lean28、双重17。这不是原包曾经记录的历史覆盖率；原包没有同口径统一注册表。详见 `THEOREM-COVERAGE.md`。

## 四、主要源码入口

| 工作 | 文件或目录 |
| --- | --- |
| 几何输入格式、横截交点、四端口和失效匹配 | `packages/geometry-engine/drawing.ts` |
| 局部显示邻域与小尺度几何 | `packages/geometry-engine/crossing-neighborhood.ts` |
| 固定可编辑几何例子 | `packages/geometry-engine/drawing-examples.ts`、`data/drawings/` |
| 真正的鼠标编辑器 | `apps/web/src/components/DrawingWorkbench.tsx` |
| Jones/Fox分步账本与状态分页 | `apps/web/src/components/DrawingLedgers.tsx` |
| Worker生命周期及过期结果屏障 | `apps/web/src/use-drawing-calculation.ts`、`apps/web/src/drawing.worker.ts` |
| 两种不变量的统一绘图入口 | `packages/polynomial-engine/drawing-calculation.ts` |
| 一般单结的Wirtinger/Fox/余子式算法 | `packages/surgery-engine/diagram-wirtinger.ts`、`packages/polynomial-engine/fox-alexander.ts`；旧预设与手术入口为 `packages/surgery-engine/wirtinger.ts` |
| 六阶段和逐课三层入口 | `data/knowledge/learning-paths.json`、`apps/web/src/components/LearningRoadmap.tsx`、`apps/web/src/components/LessonStudyGuide.tsx` |
| 课程正文及真实矩阵案例 | `data/knowledge/curriculum.json`、`data/knowledge/iteration-04/` |
| 统一定理、证明状态与课程引用 | `data/knowledge/theorems.json`、`packages/knowledge-engine/theorems.ts` |
| 证明阅读与筛选 | `apps/web/src/components/TheoremRegistryView.tsx` |
| 交换化Fox、自由群与固定余子式Lean | `formalization/KnotLab/{FoxDerivative,GroupCourse,FoxAlexanderExamples}.lean` |
| 正式构建、公理审计和导出 | `scripts/formalize.mjs`、`formalization/Audit.lean` |

目录中的实际文件名以仓库内容为准；本次发布校验会检查上述交接引用。算法说明见 `DRAWING-ARCHITECTURE.md`、`FOX-ALEXANDER.md`，实际八组几何计算见 `CASEBOOK.md`。本轮没有通用连通和、Seifert曲面构造或任意结首选纬线算法。

## 五、计算边界必须保留

绘图用数学x向右/y向上坐标，屏幕输入只转换一次y。上下穿必须显式确认；二维轮廓不能决定空间结型。当前上限为12横截交叉、4分支、640控制点、1MB JSON。拒绝开放曲线、相切、重叠、顶点交叉、三重交叉及过近交叉；不要用自动平滑绕过验证。

Jones直接复用一般四端口态和，精确BigInt Laurent计算，支持有效多分支非空图。Fox–Alexander仅支持单分支；群关系中重复弧标签必须相加。行列式是无除法子集动态规划，空矩阵为1；原始余子式保留，只有真实满足互反性与在1处取值±1才进行单位对称归一化。不能人为对称化错误结果。

修改、拖动和取消会撤下旧结果并终止旧Worker；完整规范输入键包含方向、全部确认及组合结构。同一个带example的历史URL返回时不应重新加载预设覆盖编辑。普通手绘图不声称经过闭辫独立算法或实时Lean证书；只有未修改且有已验证闭辫对应的固定例子显示匹配/Burau交叉核对。

## 六、形式化与数学的下一步

1. **真实Fox结果证书**：优先覆盖规范Diagram→弧/关系见证→交换化前缀导数→矩阵→无除法行列式→单位归一化，绑定当前输入；明确几何提取和拓扑余子式定理仍是独立边界。不要把现有静态引理编译标记直接贴到所有浏览器结果上。
2. **一般非交换Fox**：当前A覆盖共同经线取t的交换化导数，已真正下降到Mathlib.FreeGroup。非交换ℤF值导数的良定义、乘积与基本公式仍是B，不能混用两种值域。
3. **三叶呈示群同构**：旧Lean只证明群元素的关系消元；注册表 `trefoil-group` 已诚实降为B。利用PresentedGroup泛性质构造双向同态并证明互逆，再申请A。
4. **补全旧中文证明**：11条已有完整Lean而中文仅提纲的定理保留D；对照真实形式化假设写可读证明，比添加同义教学节点更有价值。
5. **经典拓扑缺口**：Reidemeister一般定理、一般图RIII和完整Jones拓扑不变性、几何Wirtinger识别、Alexander模/覆盖与余子式定理、van Kampen/Hurewicz/Mayer–Vietoris完整拓扑形式化均未完成。准确陈述、已有Lean结构检索、子引理和依赖在 `LEAN-PROOF-GAPS.md`。
6. **真实实验升级**：通用合法RI/RII局部编辑、局部盘与外部接线见证、Seifert平滑圆及带结构、持久案例状态和可复查操作记录，比单纯增加预设更优先。必须保留旧输入及失败反馈。

## 七、修改后的导出顺序

课程/知识内容修改后运行 `npm run data:export`，并验证相关引用。矩阵案例若算法有改动，运行 `npm run course:cases`；几何案例运行 `npm run drawings:export`。Lean源码修改必须先真实 `npm run formal:verify`，再重新 `npm run data:export`，否则注册表会拒绝旧源哈希。

`scripts/author-*.py` 中部分是本轮一次性编写脚本，记录了当时生成过程；不要不加检查地在已人工修订的最终JSON上全量覆盖。真正持续维护的入口和映射见各文件说明。导出后必须重新 `npm run data:validate`、`npm test`、`npm run build`，并针对具体风险运行相关浏览器回归。

## 八、交付冻结和证据

`archive-manifest.json`列出ZIP内全部有效载荷的实际SHA-256与字节数。`evidence/iteration-04/release-freeze.json`另绑定被测运行源码及构建静态文件；文档与后补验收证据不纳入运行冻结，以允许独立解压报告进入最终包而不改变已测试程序。包的外部SHA-256不写入包自身，避免循环哈希。

普通静态站根路径和子目录部署、真实HTTP Lean接受/拒绝、鼠标从空白构图、过期Worker、桌面与390px布局均有实际测试。未开展教师或学生真人试用，参与人数为0；不能以代理审查或自动截图代替教学效果证据。大型数据包首屏仍有Vite chunk体积警告，下一轮可在不丢失深链接和静态部署能力的条件下分包。

详细的下一轮可直接使用提示词见 `docs/iteration-04/NEXT-ITERATION-PROMPT.md`。先读取本轮验证与未完成项，再从已冻结源码继续，不要回到空项目重建。
