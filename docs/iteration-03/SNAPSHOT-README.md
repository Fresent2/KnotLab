# KnotLab · 纽结理论与手术学习实验室

KnotLab 把中文数学讲义、原创新图、可操作的精确计算、知识依赖和实际 Lean 源码放在同一份项目中。Iteration 03 面向已有基础代数拓扑知识的学生，新增一条从基本群与交换化，到纽结外部、Dehn 手术、带标架链环和四维二柄体的学习路径。

当前包含 **八章 32 节课程、75 个知识条目、203 条知识关系、26 个完整手算例、66 道带提示与答案的练习、37 份核读过指定段落的作品**。保留原四章全部 24 个小节 ID、原 56 个节点及既有数学计算。Lean 固定在 **4.24.0 / Mathlib 4.24.0**；真实构建审计得到 **288 个声明、182 条定理**，本轮新增 61 个声明、40 条定理。各代码片段的覆盖范围在正文分别说明。

[快速开始](START-HERE.md) · [本轮交接](HANDOFF.md) · [发布说明](docs/iteration-03/RELEASE_NOTES.md) · [实际验证](docs/iteration-03/validation.md) · [数学独立复核](docs/iteration-03/mathematical-review.md) · [适用范围](docs/limitations.md)

## 直接打开随包网页

安装 Node.js **22.12 或更新版本**，在解压后的项目目录运行：

```sh
node scripts/serve-static.mjs
```

访问 `http://127.0.0.1:4173/`。这个入口直接提供随包的 `apps/web/dist/`，无需先安装 npm 依赖。请通过 HTTP 打开，不要双击 `index.html`；Worker、按需 Lean 源码与本地公式字体都需要完整静态资源。

开发与重新构建使用固定 npm **11.13.0**：

```sh
npx --yes npm@11.13.0 ci
npm run dev
```

开发地址默认为 `http://127.0.0.1:5173/`。首次安装需要联网。Windows 启动和快捷方式脚本保留在 `scripts/`，应在新解压目录重新生成快捷方式；本轮没有 Windows 实机验收。

## 四个使用空间

- **课程学院**：按八章阅读学习目标、前置知识、定义、命题、证明、内嵌实验、完整算例和练习。已读标记、课程收藏和最近阅读小节保存在当前浏览器；已读不代表掌握。
- **图与几何**：原有三维与平面纽结工作台、精确多项式与新增手术实验。数学检查器可主动展开。课程会传递真实实验参数，回程恢复课程参数和正文位置。
- **知识图谱**：每个条目以一篇连续正文展示条件、图解、证明、用途、来源和实际 Lean 声明；局部关系可以按前置、证明依赖、后续应用和课程筛选。
- **文献图书馆**：按作者、作品、结论与章节检索。来源记录显示版本、实际核读范围、支持结论、采用页面与许可；“原文如何进入内置课程”连接原文定位、定义、证明、实验与习题。

课程、知识和来源共用一个可收起的目录和一个主正文滚动区。鼠标滚轮、原生滚动条和 PageDown 操作正文；长公式和源码仅在需要时横向滚动。固定顶栏、本页目录、返回顶部与浏览器前后退继续可用。手机目录选中后收起，并把焦点交给正文。

## 八章学习路径

| 章节 | 小节数 | 主要学习产出 |
| --- | ---: | --- |
| 第零章：代数拓扑预备 | 2 | 分清同伦、同痕、同胚；理解 van Kampen 和一阶 Hurewicz 的作用，手算群表示交换化 |
| 第一章：纽结基础 | 6 | 读取方向、交叉、分支与端口；理解三类 Reidemeister 变换及不变量的能力边界 |
| 第二章：Kauffman bracket | 6 | 从 A/B 平滑数圈，到八态求和与局部 RII 抵消 |
| 第三章：Jones 多项式 | 6 | 推导卷曲因子、writhe 补偿、变量替换与镜像判据 |
| 第四章：Alexander 多项式 | 6 | 逐层 Burau 乘法、余子式、单位类，以及固定 Seifert 矩阵对照 |
| 第五章：纽结外部与纽结群 | 2 | 区分结、管状邻域和外部，识别经纬线，从三叶图写出群表示并消元 |
| 第六章：三维流形与 Dehn 手术 | 3 | 检验本原斜率、解释填充群关系、推导并实验手术后第一同调 |
| 第七章：带标架链环与 Kirby 入门 | 1 | 从链接矩阵求完整阿贝尔群，理解二柄体交叉形式及柄滑动的代数效果 |

新增八节均已内置正文、明确范围的证明或证明思路、原创 SVG 实验、完整算例、提示与答案、知识跳转和逐段文献。原四章的 `local-moves`、`state-sum`、`jones-normalize`、`alex-unit` 另增加 21 段深入讲解；原有其他小节、实践和链接继续保留。

主要新课程依据 Hatcher 的基本群/同调章节、Calegari 的三维流形与 Floer 讲义中经典手术部分、Roberts 的结理论讲义、Martelli 的手术与 Kirby 章节。项目采用原创中文组织、证明表达和矢量图；没有把整本讲义、Floer 理论或四维拓扑全课程声称为已经实现。具体页码与教学映射见 [课程对应表](docs/iteration-03/course-map.md) 和 [文献核读记录](docs/iteration-03/references.md)。

## 值得亲手走的四条路径

### 从三叶图到基本群

打开 `#course/wirtinger-trefoil`。在实际三叶闭辫图中选择生成弧与交叉，观察三条共轭关系。课程完整消去一个生成元得到 `xyx=yxy`，再交换化得到无限循环群；非交换像说明这个基本群本身不是阿贝尔群。实验也可切换平凡结。范围限于已核对的这两个预设，尚无任意手绘图的通用群生成器。

### 从边界环面到 Dehn 填充

打开 `#course/primitive-slopes` 或 `#surgery/dehn?p=5&q=2`。边界类约定为 `pμ+qλ`，μ 是经线，λ 是首选零标架纬线。依次检验 `(1,0)`、`(0,1)`、`(1,1)`、`(5,2)`、`(2,4)`，拖动绘制进度，核对前四项分别给出零群、ℤ、零群、ℤ/5，而最后一项不构成本原手术斜率。平方图的平面斜率是 q/p，手术名称是 p/q；二者明确区分。

单分支 S³ 纽结的手术后 H₁ 为 ℤ/|p|，p=0 时为 ℤ。改变 q 可能改变流形，H₁ 无法分类所有流形。同一 p 的相同输出不能用来判定同胚。曲线绘制限制与精确整数计算限制分开显示。

### 从 Hopf 链环到 Smith 标准形

打开 `#surgery/surgery-matrix?preset=hopf&f=2,2`。正 Hopf 图的链接数为 +1，矩阵为 `[[2,1],[1,2]]`。逐步查看整数行列变换，得到对角线 `(1,3)`，所以 H₁≅ℤ/3。展开 U、V 核对 U A V=D。

再比较 Hopf `(1,1)` 的自由 ℤ、无链环 `(2,2)` 的 ℤ/2⊕ℤ/2，以及零矩阵的 ℤ²。行列式只在非零时给出有限群阶；完整结构来自 Smith 因子。界面展示实际运算轨迹，非法输入撤下旧结果。

### 保留的多项式路径

三叶 C₂ 的 AAA→ABA 平滑分别贡献 `−A⁵−A` 与 `A`；八态合并、Jones 的 writhe 校正与镜像比较、八字结的 Burau 矩阵与余子式仍可逐步查看。可从 `#course/state-sum`、`#course/jones-normalize`、`#course/alex-minor` 进入。

## Lean 代码与证明范围

各段“展开对应的 Lean 代码”读取真实审计位置，展示源代码、声明与依赖；支持复制当前声明或下载含 imports 的完整 Lean 模块。完整模块须放在项目固定工具链中编译，单个片段可能依赖同文件的前置定义。

本轮增加三个模块：

| 模块 | 已实现内容 | 未包含的几何结论 |
| --- | --- | --- |
| `Surgery.lean` | 三叶关系消元、交换化商同构、本原性与 Bézout、循环商、Hopf 余核同构、矩阵合同 | 任意结图的群识别、完整 Dehn 拓扑构造、通用 Smith 算法或 Kirby 等价 |
| `PeripheralAlgebra.lean` | 环面交换子关系、外围整数映射的核/商、纬线修正唯一性 | 整个 Mayer–Vietoris 与几何外围结构 |
| `ClassicalCourse.lean` | 卷曲与条件性 Jones 补偿、三股 Burau 辫关系、Seifert 型行列式互反与固定三叶算例 | 完整 Jones/Alexander 拓扑不变性 |

课程的 van Kampen、Hurewicz、Mayer–Vietoris、一般 Wirtinger 与手术表示结论依所引原文和中文论证，不会因为附近有 Lean 代码就标成整个理论已形式化。[逐课 Lean 指南](docs/iteration-03/LEAN_COURSE_GUIDE.md) · [真实审计记录](docs/iteration-03/lean-verification.md) · [完整形式化状态](FORMALIZATION_STATUS.md)

启用原有真实 RII 和单态 Lean 核验：

```sh
npm run formal:prepare
npm run formal:verify
npm run data:export
npm run dev
```

需要安装 Elan；首次准备会下载固定 Lean/Mathlib 依赖。只有当前输入实际得到本机 `knotcheck` 接受后，页面才显示当前证书已验证。新增 Dehn/Smith 实验没有新的实时 Lean 证书类型。静态站可以读审计与代码，不能执行本机 Lean。

## 构建、验证与部署

```sh
npm test
npm run data:export
npm run data:validate
npm run build
npx playwright install chromium
KNOTLAB_E2E_PREVIEW=1 npm run test:e2e
npm run test:static
```

`PLAYWRIGHT_EXECUTABLE_PATH` 可指定已有 Chromium。真实 Lean 专项在找不到 checker 时会明确跳过；跳过不算核验成功。本轮的实际命令、通过数、失败修正与解压复测以 [validation.md](docs/iteration-03/validation.md) 为准。

静态部署目录是 **apps/web/dist/**；完整保留 assets、字体、LICENSE 和 THIRD_PARTY_NOTICES。资源使用相对路径，hash 路由支持刷新。子路径可用以下命令检查：

```sh
node scripts/serve-static.mjs --base /knotlab/ --port 4174
```

`npm run preview` 提供含本机 Lean 桥接的生产预览；普通静态服务不包含该桥接。三维模型需要 WebGL；无 WebGL 时仍能使用平面图、课程与精确代数。输入闭辫的原边界仍为 1–6 股、最多 12 个交叉。新手术输入为整数 ±1,000,000，矩阵界面限一或两个分支；任意多分支编辑和通用 Kirby 图尚未实现。

## 维护与后续验证

正式发布数据位于 `data/knowledge/`。本轮作者分片在 `data/knowledge/iteration-03/`；`scripts/merge-iteration03.mjs` 可幂等合并、纠正关系方向并从实际引用重建文献回链。后续直接改正式数据时，勿无意重放旧分片覆盖修改。更改 Lean 后必须真实构建、审计，再导出数据。

`archive-manifest.json` 覆盖 ZIP 全部有效载荷；用 `python3 scripts/check-package.py` 核对发布快照。包中不含 node_modules、.lake、工具链、Git 历史或机器凭据；重新开发会产生预期的清单差异。

真人教师、学生和实际试用场次均为 **0**。自动化和代理数学复核不能替代课堂反馈；Firefox、Safari/WebKit、真实手机、读屏器、低端设备和慢网络仍需验证。公开发布候选的含义与剩余边界见 [HANDOFF](HANDOFF.md)，不能据此声称完整数学理论或教学效果已经验证。

原创代码、中文讲义与原创数学 SVG 按 [MIT](LICENSE) 提供；第三方代码和字体保留各自许可。文献全文与扫描图不随包分发。
