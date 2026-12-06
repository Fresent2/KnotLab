# KnotLab · 交互式纽结理论教材与数学实验室

**Iteration04已实现从空白画布到两个精确多项式的完整路径。** 学生可以按六阶段路线学习，逐点画自己的结、确认上下穿、读取PD、检查每个Jones平滑态和Fox–Alexander矩阵，再阅读相应自然证明与实际Lean源码。原有闭辫、三维投影、RII、Burau、手术与连续阅读功能保留。

当前为 **8章38课、266个讲义段落、38个完整手算例、89道带提示答案的练习、85个知识节点与229条知识关系**。来源库共41项，其中40项有明确实际核读范围并进入教学，1项仅记录元数据/访问限制，不算核读来源。六节新深讲与23节既有课实质深化；原32个课ID、75个节点和37个来源ID均保留。

统一注册表含 **97条独立教学定理和另列6个实例**：70条完整中文证明、46条完整陈述匹配Lean、35条完整双重证明，覆盖率 **35/97=36.08%**。新完成12条核心双重证明；技术Lean声明另外统计为327项，其中211条theorem，增加39/29。不得把这些不同分母合并成“全部定理已形式化”。

[快速开始](START-HERE.md) · [交接](HANDOFF.md) · [实际验证](docs/iteration-04/VALIDATION.md) · [数学审核](docs/iteration-04/MATHEMATICAL-REVIEW.md) · [证明覆盖](docs/iteration-04/THEOREM-COVERAGE.md) · [适用边界](docs/limitations.md)

## 直接使用随包静态网页

安装Node.js **22.12或更新版本**，在解压项目根目录运行：

```sh
node scripts/serve-static.mjs
```

打开 **http://127.0.0.1:4173/#academy**。不需要先安装npm依赖；不要直接双击index.html。所有静态assets、本地公式字体和Worker应保持完整。

| 入口 | 作用 |
|---|---|
| `#academy` | 六阶段路线、传统章节入口、继续上次课程、固定综合案例 |
| `#draw` | 从空白逐点绘图或恢复当前本地绘图 |
| `#draw?example=trefoil` | 已核对的十二点三叶折线，可编辑后重新计算 |
| `#draw?example=figure-eight` | 八字几何案例、16态、Fox/Burau对照 |
| `#proofs` | 全库教学定理状态、检索与筛选 |
| `#theorem/fox-wirtinger-row` | 完整正负Fox行推导及准确Lean类型/源码 |
| `#course/fox-calculus` | 自由群字、群环、Fox规则、逐项手算和证明 |
| `#surgery/surgery-matrix?preset=hopf&f=2,2` | Hopf整数手术矩阵与Smith见证 |

## 从几何直觉到低维流形

六阶段跨越原有八章，不改历史课程ID。每课提供三种深度入口：几何直觉、数学理论、计算与深入。传统八章目录和局部知识依赖阅读同时保留。

| 阶段 | 课程数 | 核心学习产出 |
|---|---:|---|
| 数学对象与几何直觉 | 3 | 曲线、结图、分支、同痕与投影的区别 |
| 纽结图与组合结构 | 6 | 上下穿、方向、四端口、PD、闭辫和不变量逻辑 |
| 组合不变量与Jones | 9 | A/B、真实闭环、全部态和、卷曲补偿、换元与镜像 |
| 代数拓扑与纽结群 | 7 | 自由群、正规闭包、呈示、van Kampen、交换化与Wirtinger |
| Alexander理论 | 9 | 群环/Fox、覆盖与模、矩阵/余子式/单位，以及Burau和Seifert联系 |
| 从纽结到低维流形 | 4 | 外围斜率、Dehn填充、手术群/同调、标架链环和Kirby入门 |

新增课为 `free-groups`、`group-presentations`、`diagram-wirtinger`、`fox-calculus`、`alexander-module`、`fox-alexander-matrix`。38课均有连续讲义、手算与习题；经典大定理仍可能只完成证明提纲，课程和统一注册表都明确标记。14项教学结构记录不等于所有数学证明已完整。

学院综合案例保存平凡结、正/镜像三叶、八字和T(2,5)的全部状态及Fox/Burau矩阵。另有八份可导入实际几何文件，增加RI平凡结、Hopf和无链接双环；机器可读完整账本及原创中文案例册在 `data/drawings/` 和 [CASEBOOK.md](docs/iteration-04/CASEBOOK.md)。

## 真正的自由绘图

桌面端从空白SVG画布逐点放置控制点，点击起点或闭合按钮形成闭曲线。可以移动、插入、删除点，添加分支，反转方向、翻转全部上下穿成镜像，撤销/重做、缩放/平移，保存当前图和JSON导入导出。版本1文件记录数学坐标、方向、闭合、明确交叉选择和可重建核对的Diagram。

平面曲线的交点本身不确定上下穿。新交叉显示待确认，用户逐个点击或明确确认当前默认选择后才能计算。非闭合、重叠、顶点接触、近切触、三重/邻近歧义交叉及超预算输入会报告具体问题。拖点改变交叉结构时重新提取，旧结果失效，不可靠确认不沿用。

当前上限为 **12横截交叉、4分支、640控制点**；坐标绝对值不超过1000。几何采用保守数值谓词，折线不做未经验证的自动平滑。绘图编辑不等于环境同痕证明，单纯多项式相等也不能证明两个结等价。

## 两条共享Diagram的精确计算路径

**Jones**直接运行原有四端口态和，BigInt整数系数、整数Laurent指数，最多4096状态；包括全部独立圆环。可选择实际完整平滑图、追踪闭环、查看每行贡献/部分和、writhe补偿与A=t⁻¹⁄⁴换元，并从最终项追到贡献状态。长账本按32行分页，求和仍包含全部状态。

**Fox–Alexander**直接由当前单结图追踪下穿到下穿的生成弧，构造实际共轭关系字，按前缀指数逐项Fox微分；重复列贡献相加。矩阵逐格可追溯，行和与关系交换化重新检查。标准单结Wirtinger余子式用无除法子集动态规划精确计算，保留原式和单位变换，只接受反演对称且Δ(1)=1的规范值。空单圈使用一生成元无关系、空行列式1。

计算在可取消Worker中执行，输入键含完整几何、方向和组合结构，回调同时核对请求序号及Worker身份。导入文件中的旧结果和证书从不成为当前证据。未经编辑的固定案例可以比较独立闭辫匹配/Burau算法；一般自定义图不会声称已经得到同等闭辫交叉验证。

新Fox算法限单分支。多分支仍可用Jones等已验证功能；没有把单结余子式定理扩大到任意有限群呈示或链环，也没有实现多变量Alexander、通用Seifert曲面/基或连通和构造器。原有闭辫Burau和受限链环行为继续保留。

## 证明页面与真实Lean

| 状态 | 数量 | 含义 |
|---|---:|---|
| A | 35 | 完整自然语言证明＋同范围实际编译Lean |
| B | 11 | 自然证明完整，Lean只覆盖部分关键步骤 |
| C | 24 | 自然证明完整，尚无完整Lean |
| D | 27 | 自然证明尚未完成；即使有相关或完整代数Lean也不能计双重 |
| E | 6 | 另列固定实例，不进入97教学定理分母 |

因此完整自然证明是70；完整Lean匹配是46，其中11条尚缺完整中文证明，不能计入A。原49节点按同一标准回审为17A；继承正文补登记与本轮新证明分开统计，不能用扩大或缩小分母制造覆盖率提升。

固定Lean/Mathlib **4.24.0**实际构建327声明/211theorem，白名单为propext、Classical.choice、Quot.sound。新增FoxDerivative、GroupCourse、FoxAlexanderExamples三个模块；前两者提供精确范围的一般结论，固定矩阵算例单列E。正式库不含sorry、admit或逃避证明的新增axiom。原35份证明/工具链文件逐字节保留，只有根导入和审计扩展。

证明页显示实际假设、自然步骤、逐步Lean映射、类型、imports、源码位置、完整模块下载、公理与源指纹。人工学习先修、数学依赖、文献关系和Lean实际常量依赖分别记录。

**没有新增一般手绘图的实时Jones/Fox证书。** 新定理编译不代表TypeScript实现已整体形式化。完整Jones拓扑不变性、几何Wirtinger、Alexander覆盖/余子式、van Kampen/Hurewicz/Mayer–Vietoris及手术几何识别仍有精确缺口。三叶群元素消元恒等式也不冒充两个PresentedGroup的具体同构。

启用原有本机RII与单态checker：

```sh
npm run formal:prepare
LEAN_NUM_THREADS=2 npm run formal:verify
npm run data:export
npm run dev
```

需要Elan和首次联网恢复固定Lean/Mathlib。不要对同一.lake目录并行构建。静态站只能读源码和审计；本机接口实际接受当前输入才会显示实时核验成功。

## 开发与复现

固定npm为 **11.13.0**，首次依赖恢复需要联网：

```sh
npx --yes --package=npm@11.13.0 npm ci
npm run dev
```

开发入口通常为http://127.0.0.1:5173/。完整再生和构建：

```sh
npm run data:export
npm run drawings:export
npm run course:cases
npm test
npm run data:validate
npm run build
```

课程/证明作者清单改变后须重建注册表；几何/算法改变后须重建实际几何账本。校验器主动拒绝陈旧数据，不静默接受旧成功标记。

浏览器验证：

```sh
npx playwright install chromium
KNOTLAB_E2E_PREVIEW=1 npm run test:e2e
npm run test:static
```

可以用PLAYWRIGHT_EXECUTABLE_PATH指定已安装Chromium。本轮因环境浏览器包装器缺失，使用单独恢复的Chromium158测试，来源和校验哈希在证据中；它不加入项目依赖或ZIP。正式测试通过数、初次失败与修复、真实截图和独立解压复测见[VALIDATION.md](docs/iteration-04/VALIDATION.md)。

静态部署目录为 `apps/web/dist/`。保持assets、字体、LICENSE与THIRD_PARTY_NOTICES完整；使用相对资源和hash路由，支持普通根路径与子路径。可运行 `node scripts/serve-static.mjs --base /knotlab/ --port 4174` 自查。`npm run preview`带本机Lean桥接，普通静态服务器没有该桥接。

在安装依赖前，可以独立核验未修改的解压目录；重建后再核验运行源码与静态产物是否复现：

```sh
python3 scripts/verify-archive.py --root .
python3 scripts/check-release-freeze.py
```

也可直接对ZIP运行 `python3 scripts/verify-archive.py ../KnotLab-Iteration-04.zip`，并用 `--expected-sha256` 附上独立公布的哈希。包内清单只证明内部字节一致，不能单独证明作者身份。发布维护脚本 `freeze-release.py` 和 `package-release.py` 分别生成被测源码/产物冻结及完整ZIP；独立新目录复测记录见[INDEPENDENT-UNPACK.md](docs/iteration-04/INDEPENDENT-UNPACK.md)。

## 发布范围与继续开发

本轮发布候选覆盖所记录的Linux Chromium、桌面/手机模拟视口、鼠标/滚轮、深浅主题、无WebGL和普通静态部署。没有真人教师/学生试用，参与人数均为0；没有声明Safari、Firefox、Windows脚本或iOS/Android实机已验收。大分块性能提示和更细的算法/数学边界见[limitations](docs/limitations.md)。

下一轮优先推进当前图的可执行Fox证书、三叶呈示具体同构、自由图合法局部变换与可检查Seifert构造。完整提示词在[这里](docs/iteration-04/NEXT-ITERATION-PROMPT.md)。

项目MIT许可见[LICENSE](LICENSE)，第三方代码/字体许可及文献使用范围见[第三方声明](docs/iteration-01/THIRD_PARTY_NOTICES.md)。旧轮次源码说明和验收材料保留用于追溯，不当作本轮通过证据。
