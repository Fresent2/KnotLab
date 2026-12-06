# KnotLab · 纽结理论实验室

KnotLab 把同一条有向闭辫接到三维曲线、平面图、精确多项式、中文课程和可追查的数学依据。第一次学习纽结，可以从图上选 C₂，追出平滑后的每一圈，算出一项，再查看它在最终多项式中去了哪里。

**Iteration 02 · 单页阅读** 将四章课程、知识条目和文献索引接入同一个阅读工作区：左侧一个可收起的知识目录，右侧一个连续正文滚动区，顶栏保持可见。可以直接滚动鼠标滚轮、拖动右侧原生滚动条，或聚焦正文后使用 PageDown。长公式和 Lean 源码保留局部横向滚动；正文的纵向阅读统一由右侧滚动条控制。

本轮沿用下面的课程、图谱、计算内核与已审计声明，没有新增数学证明；恢复并重新核对的具体范围见[本轮验收](docs/iteration-02/validation.md)。

**Iteration 01 的内容基础** 保留四章 24 节课与旧知识/Lean 深链接，扩充到 **56 个图解条目、18 个固定手算例、41 道带提示与答案的结构化练习、32 份已核读指定段落并进入正文的文献**。7 个标准预设和 227 个已审计 Lean 声明继续可查，其中 142 条为定理；本轮没有新增 Lean 证明。

[本轮交接与下一轮起点](HANDOFF.md) · [发布说明](docs/iteration-02/RELEASE_NOTES.md) · [验收与证据](docs/iteration-02/validation.md) · [适用范围](docs/limitations.md)

## 快速打开

需要 Node.js **22.12 或更新版本**。项目 `packageManager` 固定 npm **11.13.0**；本轮 Node 为 24.22.3，最终安装与构建按固定 npm 版本执行。首次安装依赖需要联网。

```sh
npx --yes npm@11.13.0 ci
npm run dev
```

打开终端显示的环回地址，默认 `http://127.0.0.1:5173/`。相机旋转只改变观看位置；“数学投影”会重新计算交叉与端口。三维模型需要 WebGL；缺少 WebGL 时仍可阅读平面图、课程并计算多项式。

只查看本包已经构建的静态站，可在项目目录直接运行下面这条命令，无需先安装 npm 依赖：

```sh
node scripts/serve-static.mjs
```

打开 `http://127.0.0.1:4173/`。这个入口通过普通 HTTP 提供 `apps/web/dist/`，支持 Worker 和本地公式字体。它不启动实时 Lean 服务。

Windows 便捷入口保留在 `scripts/Start-KnotLab.ps1` 与 `scripts/Install-KnotLabShortcuts.ps1`。需要快捷方式时，在解压后的新目录运行安装脚本生成；本包不带指向原开发机的 `.lnk`。本轮未在 Windows 上重新验收快捷方式。

## 三条最值得亲手走的路径

### 1. C₂：从交叉到单项

在三叶结上选中 **C₂**，点 **下一步 · A/B 平滑**。其余两个交叉保持 A：AAA 有两圈，贡献 `−A⁵−A`；点 B 得到 ABA 的一圈，贡献 `A`。点平滑图中的圈号追踪闭环，再到“逐项相加”核对八态与同次幂抵消。多项式页的状态表也能返回这一完整平滑图。

对应课程：`#course/ab-smoothing`、`#course/state-sum`。对应新条目：`#knowledge/trefoil-eight-states/proof`。

### 2. Jones：从末项追回原项

进入 **多项式 → Jones 多项式**，逐个读交叉符号，确认 `w=3`。乘 `−A⁻⁹` 后换元，在最终项中点 `−t⁴`，查看 `A⁻⁷ → −A⁻¹⁶ → −t⁴`。最终为 `t+t³−t⁴`。再选择镜像三叶结，比较变量反演与同一次幂的系数。

对应课程：`#course/jones-normalize`、`#course/mirror-jones`。Jones 对称不能单独证明无手性，课程附有明确边界例。

### 3. Alexander：从一格乘加到余子式

载入 **八字结**，进入 **Alexander 矩阵**。辫词是 `[1,-2,1,-2]`，选第 4 层及 **第 3 行第 2 列**，逐项核对同时更新的两列。查看完整 `I−B`，划去首行首列，得到 `−t⁻²+3t⁻¹−1`，单结标准代表为 `−t⁻¹+3−t`。课程中的图明确显示 `3×3 → 2×2`。

对应课程：`#course/row-column`、`#course/alex-minor`。`#course/alex-unit` 还用固定三叶 Seifert 矩阵独立复算；工作台实时算法仍是未约化 Burau 首主余子式。

## 课程、知识条目和来源

**知识图谱 → 入门课程** 按四章排列，每章六节。桌面左栏列出章节和小节；手机点“展开知识目录”切换，选中后目录收起并把键盘焦点交给正文。右上角“本页目录”可定位当前文章的段落，右下角可返回顶部。上方“原结图”和实践步骤使用当前工作台输入；下方“固定例题输入”写清手算假设，点“在工作台载入本例”才改变当前结。返回讲解可继续原有推导；切换小节时，新练习的答案保持收起。

| 章节 | 固定手算例 | 新结构化练习 | 正文实际引用的去重作品 |
| --- | ---: | ---: | ---: |
| 纽结基础 | 3 | 12 | 12 |
| Kauffman bracket | 3 | 12 | 10 |
| Jones 多项式 | 6 | 8 | 10 |
| Alexander 多项式 | 6 | 9 | 12 |

四章会复用同一作品，各章来源数不直接相加。全索引为 32 份已核读作品，32 份进入正文，0 份仅题录记录。[来源索引](data/knowledge/sources.json)

**查定理** 可以搜索“消去逆交叉”、`r2_laurent`、中文用途、定理或 Lean 全名，并叠加主题、类型和状态。条目首先呈现命题与条件、原创图和逐步论证，之后是用途、来源定位与实际声明。新增条目接入旧节点的阅读关系；人工教学关系与 Lean 提取的形式依赖分别保存。

**文献索引** 可按作者、标题、结论或章节筛选。每份作品记录实际核读的位置、支持范围、采用它的课程/条目及许可；从来源打开课程后，浏览器后退可返回原筛选和滚动位置。来源链接提供原文入口，包内没有第三方论文全文或扫描插图。

纽结库支持“三叶”、`3₁*`、`T(2,3)` 等记号。输入只筛选列表，点中才换结。390 px 下默认收起侧栏，先显示完整平面图；打开侧栏时焦点进入控件，关闭后回到触发按钮。交叉可用方向键、Home/End、Enter/空格选择。

### 链接约定

旧链接 `#knowledge/<id>[/proof|uses|source|certificate]` 与 `#lean/<完整声明名>/source` 保持有效。新增 `#course/<lesson-id>`、`#sources`、`#algebra` 支持刷新和浏览器前进/后退。链接定位页面内容，不序列化当前结、已展开答案或本次核验回执；刷新后工作台从默认三叶结开始。

## 精确计算与形式化的范围

输入限于 **1–6 股、至多 12 个交叉**的有向闭辫。系数使用 BigInt，内部使用整数 A 指数。空辫保留独立圆环。整图状态枚举与逐层配对两条 bracket 算法继续交叉核对；有效的非 XY 投影可按自己的平面图计算，交叉与辫层的对应只在逐端口匹配后提供。

Iteration 01 在实际 Worker 路径预先压缩固定弧连接，并按闭辫键复用 Burau 过程。固定 6 股 12 交叉的 4096 态基准中，21 次交替测量的中位时间从 31.524 ms 降至 18.175 ms；相同闭辫五次请求的 Burau 计算由 5 次降至 1 次。全部原始样本与复现说明见 [内核报告](docs/iteration-01/kernel.md)。这个结果只衡量该内核工作负载。

界面区分三种依据：

- **文献依据**：经典结论、手算与证明范围有具体来源，允许 `lean: []`。
- **已审计声明**：包内保存实际 Lean 源码与白名单审计，当前输入的状态另行显示。
- **当前接受回执**：本次输入真正交给本机 `knotcheck` 并收到接受后，才显示当前证书/平滑态已验证。输入变化、取消或恢复旧历史不会复活原回执。

### 启用本机 Lean

安装 [Elan 4.5.0](https://github.com/leanprover/elan/releases/tag/v4.5.0)，然后运行：

```sh
npm run formal:prepare
npm run formal:verify
npm run data:export
npm run dev
```

固定工具链为 Lean/Mathlib **4.24.0**，依赖提交见 `formalization/lake-manifest.json`。首次准备需联网。Iteration 01 的真实构建、公理审计、29 个可执行正反例及生产接口 20 份接受/拒绝输入均通过，详见 [真实核验记录](docs/iteration-01/lean-verification.md)。Iteration 02 没有重建 Lean；本轮三项真实 Lean 浏览器专项因缺少 checker 明确跳过，不能沿用旧回执作为新接受。ZIP 不附 `.lake`、工具链或本机二进制，解压后需按上面命令准备。

RII 仅支持环带的合法相邻逆交叉窗口。单态核验仅提供给已逐端口匹配的 XY 图。完整 Jones 一般不变性、任意平面图对应和 Alexander 普遍理论仍有待形式化，详见 [FORMALIZATION_STATUS.md](FORMALIZATION_STATUS.md)。

## 构建与静态托管

```sh
npm run data:export
npm run data:validate
npm run build
npm run serve:static
```

部署目录是 **`apps/web/dist/`**。把其中内容整体放到静态主机，保留 `assets/`、`LICENSE.txt` 和 `THIRD_PARTY_NOTICES.md`。资源使用相对路径，课程采用 hash 链接；本轮已用普通文件服务在根路径和 `/knotlab/` 下实测 Worker、公式字体、计算及刷新深链接。

子路径本机复现：

```sh
npm run serve:static -- --base /knotlab/ --port 4174
```

打开 `http://127.0.0.1:4174/knotlab/`。`npm run preview` 是带本机 Lean 桥接的 Vite 生产预览；`serve:static` 是独立静态文件服务，实时核验在该模式下如实显示不可用，并给出启用步骤。

## 验证与维护

```sh
npm test
npm run data:export
npm run data:validate
npm run build
npx playwright install chromium
KNOTLAB_E2E_PREVIEW=1 npm run test:e2e
npm run test:static
```

PowerShell 设置环境变量可用 `$env:KNOTLAB_E2E_PREVIEW='1'`，再运行 `npm run test:e2e`。可选 `PLAYWRIGHT_EXECUTABLE_PATH` 指定已安装的 Chromium；普通开发机安装 Playwright 浏览器后无需设置。已装 Edge 时，常规用例也支持 `PLAYWRIGHT_CHANNEL=msedge`。`KNOTLAB_E2E_URL` 可指向已运行的同版本工作台。

真实 Lean 专项在找不到 checker 时明确跳过；跳过不代表核验成功。静态专项始终启动两个普通文件服务。完整通过数、工具版本、失败原因与重试记录见 [本轮验收](docs/iteration-02/validation.md)。

维护教学内容时修改 `data/knowledge/curriculum.json`、`nodes.json`、`teaching.json`、`sources.json`，再导出和验证。`scripts/merge-iteration01.mjs` 仅用于重放 Iteration 01 作者分片；之后直接编辑发布数据时不要无意重放覆盖。新增绘图类型须进入共享的 `figure-panel.schema.json`。独立数学复算脚本使用 Python/SymPy，运行说明在研究记录中。

## 项目文档

- [单页阅读改进与操作说明](docs/iteration-02/RELEASE_NOTES.md)、[新旧实测与截图](docs/iteration-02/UI-EVIDENCE.md)、[本轮独立集成审查](docs/iteration-02/integration-review.md)

- [当前进度](PROGRESS.md)、[架构](ARCHITECTURE.md)、[数学约定](conventions.md)、[路线图](ROADMAP.md)、[验收跟踪](REQUIREMENTS.md)
- [前两章研究记录](docs/iteration-01/chapters12-research.md)、[后两章研究记录](docs/iteration-01/chapters34-research.md)、[独立集成审查](docs/iteration-01/integration-review.md)
- [教师试用任务与空白记录表](docs/iteration-01/teacher-trial.md)：当前真人教师、初学者与实际场次均为 **0**。

原创代码、中文教学内容和原创数学 SVG 按 [MIT](LICENSE) 提供。第三方代码、界面图标与 KaTeX 字体保留各自许可，全文见 [第三方声明](docs/iteration-01/THIRD_PARTY_NOTICES.md)。
