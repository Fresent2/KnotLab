# KnotLab · 交互式纽结理论教材与数学实验室

**Iteration05 把当前绘图的 Fox 运算接到真实 Lean 检查器，并增加有几何见证的自由图 RI 实验。** 学生可以从空白画布构造纽结，检查 Jones 与 Fox–Alexander 的完整计算，提交当前输入取得实际接受或拒绝，阅读准确对应的自然语言和 Lean 证明，再在空局部圆盘内操作实际卷曲。Seifert 实验从同一个 Diagram 生成有向平滑圈、半扭带对应、整数循环基及构造亏格。

当前数据为 **8章38课、289段讲义、38个完整手算例、94道带提示与答案的习题、85个知识节点、229条关系**。六阶段路线、传统章节和局部依赖阅读并存。41项来源中40项有实际核读范围，1项仅保存元数据及访问限制。知识、课程和证明正文使用作者显式标注的 LaTeX；不在运行时猜测数学公式。

统一注册表为 **100个独立教学定理及另列6个实例**：75条完整自然证明、48条完整匹配 Lean、39条完整双重证明。A/B/C/D/E 为 **39/11/25/25/6**；双重覆盖为 **39/100=39%**。相对输入04，完整自然证明增加5、完整Lean教学定理增加2、双重证明增加4。正式技术声明另计 **410项，其中246条 theorem**，不能与教学定理分母混用。

[直接启动](START-HERE.md) · [交接](HANDOFF.md) · [实际验证](docs/iteration-05/VALIDATION.md) · [数学审核](docs/iteration-05/MATHEMATICAL-REVIEW.md) · [覆盖率](docs/iteration-05/THEOREM-COVERAGE.md) · [适用范围](docs/limitations.md)

## 运行随包静态站

需要 Node.js >=22.12.0，在项目根执行：

```sh
node scripts/serve-static.mjs
```

打开 **http://127.0.0.1:4173/#academy**。无需安装依赖即可使用包内的构建产物。不要通过 `file://` 双击页面；保留全部 assets、字体与 Worker 文件。子目录部署：

```sh
node scripts/serve-static.mjs --port 4188 --base /knotlab/
```

访问 **http://127.0.0.1:4188/knotlab/#academy**。普通静态托管可以完整执行浏览器数学计算；本机 Lean 证书需要下述服务。

| 入口 | 内容 |
|---|---|
| `#academy` | 六阶段学习路线、章节、继续上次课程、案例 |
| `#draw` | 空白逐点绘图或恢复当前本地绘图 |
| `#draw?example=trefoil` | 可编辑的真实三叶折线、8态、Fox矩阵 |
| `#draw?example=figure-eight` | 八字实际图、16态、Fox/Burau比较 |
| `#proofs` | 全库证明状态及筛选 |
| `#theorem/fox-certificate-soundness` | 当前Fox检查器的完整准确可靠性结论 |
| `#theorem/trefoil-presentation-equivalence` | 三叶三元与二元实际呈示群同构 |
| `#course/fox-calculus` | 群环规则、交换化特例、前缀手算 |
| `#course/local-moves` | 合法局部圆盘与RI/RII区别 |
| `#course/alex-unit` | 单位类、Seifert圈带与矩阵的条件 |
| `#surgery/surgery-matrix?preset=hopf&f=2,2` | 原整数手术矩阵与Smith见证 |

## 从图到两个精确多项式

自由图采用可编辑折线：逐点绘制、显式闭合、插入/删除/移动点、分支、交叉确认、反向、镜像、缩放平移、撤销重做、本地保存和JSON导入导出。几何与四端口组合结构分开；计算只接受从当前几何重新提取并通过验证的 Diagram。二维轮廓本身不能决定上下穿。

当前支持 **最多12个横截交叉、4个分支、640个点**，JSON绘图文件不超过1 MB（1,000,000 字节）。拒绝开放、相切、重叠、顶点交叉、三重/过近交叉及超预算输入。屏幕y轴只在输入输出处转换；数学内核保持x向右、y向上。没有未经检查的自动平滑。

Jones 直接枚举四端口平滑态，BigInt整数系数、整数Laurent指数，包含独立圆环，最多4096态。逐态贡献、部分和、真实平滑图、圈数、writhe归一化及变量替换可检查；账本分页不截断数学求和。多分支Jones可能含半整数t指数。

Fox–Alexander 仅用于单分支：实际下穿切分 → Wirtinger弧和关系字 → 交换化Fox逐项贡献 → 矩阵 → 规范余子式 → 无除法子集动态规划 → 单位归一化。重复生成元贡献相加，平凡单圈有一个生成元、无关系，空行列式为1。若结果不满足单结对称性及在1处的取值条件，报告异常，不人为修改系数。

两算法由可取消Worker运行。编辑、取消及新计算同步撤下旧结果；请求号、完整输入键和Worker身份共同防止旧结果回写。只有具有已核对闭辫对应的未编辑固定案例显示匹配/Burau独立核对，普通手绘图不宣称获得该特定交叉验证。

## 当前图的真实 Fox 证书

本机证书命令要求先安装 Git 与 [官方 Elan](https://github.com/leanprover/elan/blob/master/README.md#installation)，并使 `lake` 可执行。Elan 会读取 `formalization/lean-toolchain` 选择固定 4.24.0；`formal:prepare` 恢复项目依赖，不负责安装 Elan。

```sh
npm exec --yes --package=npm@11.13.0 -- npm ci
npm run formal:prepare
LEAN_NUM_THREADS=2 npm run formal:verify
npm run dev -- --port 4173
```

固定 Lean/Mathlib 4.24.0，依赖版本由原锁文件保持。`formal:verify` 实际构建、核对源码哈希、导出类型和依赖、执行公理审计，并运行旧RII/平滑检查器及新的Fox正反例。不要在同一个 `.lake` 目录并行运行Lake。

在本机页面计算单结后，展开Alexander账本的Fox证书面板。证书绑定完整几何键、Diagram方向/上下穿/弧端、生成元与关系字、前缀贡献、矩阵、删行列、原始行列式、单位与规范值。真实HTTP桥接执行已编译 `knotcheck`；错误代数字段送入真实Lean拒绝，而非用TypeScript预检冒充。格式/预算/几何绑定拒绝与Lean拒绝单独记录。

第一版限制 **6交叉、5阶余子式、256KiB、单分支**，固定删最后行和最后列。Lean独立使用首行Laplace递归，并证明它等于Mathlib `Matrix.det`；浏览器使用独立子集动态规划。`check_sound` 证明接受后的提交关系字确实产生矩阵、余子式、行列式及单位倍；另外证明实际弧/端口的唯一归属和单项式的单位性。该结论不声称几何提取、Wirtinger补空间识别、Alexander完整拓扑不变性或全部TypeScript实现已形式化。

[证书格式、CLI/HTTP和精确范围](docs/iteration-05/FOX-CERTIFICATES.md) · [实际正式验证](docs/iteration-05/LEAN-VALIDATION.md)

## 有局部几何见证的 RI

“局部RI”工具选择实际直边及圆盘，检查没有其他曲线、端点或交叉进入圆盘。程序生成四个真实控制点和恰好一个已指定符号的新交叉；原交叉、方向和上下穿逐项对应。见证包含前后对象、完整键、窗口及交叉映射，可重新构造核验。

独立Worker重算两侧，核对 bracket 乘以 $-A^{3\varepsilon}$、writhe 增加 $\varepsilon$、Jones补偿和单结Alexander相等。合法性来自空盘与实际模板，不能由多项式相等倒推。中文说明给出明确的三维弧嵌入同痕；环境同痕延拓及其与端口计算的完整Lean接口仍未完成。

消去只支持当前这次带完整见证的插入，不冒称通用RI识别器。普通编辑使见证失效；撤销/重做恢复原对象。刷新或JSON重新导入保留绘图，但不恢复操作历史与实时回执。原闭辫RII保持，通用自由图RII/RIII未实现。

## Seifert 圈、带与循环基

从当前Diagram选每个交叉唯一“一入一出”的相邻端口平滑，沿实际弧追踪圈。原交叉对应带和符号；有向边表显示每条带的计算方向，循环系数方向与交叉正负相互独立。生成森林和非树边产生整数循环基，每个循环的整数边界均重新核对为零。

每个连通曲面分支独立计算 $\chi=s-c$、边界数及 $g=(2-\mu-\chi)/2$，从而正确处理Hopf和分裂双环。这里的亏格是该图构造曲面的亏格，不是最小纽结亏格；冗余RII的平凡结可产生正亏格的Seifert曲面。半扭带图形是有符号局部投影，不是已重建的可旋转三维曲面。

没有通用基环正推离与链接数算法，因此**不输出任意图的Seifert矩阵**。旧固定三叶、八字矩阵仍有明确来源并单独展示。[实现及自然证明](docs/iteration-05/SEIFERT-EXPERIMENT.md)

## 课程与证明

六阶段为几何直觉、图与组合、Jones、代数拓扑与纽结群、Alexander、低维流形。保留全部38课程ID、85节点、229关系和历史深链接。本轮深化自由群、PresentedGroup、交换化Fox、删行列条件、RI/RII局部实验和Seifert圈带；新增内容接入既有课程，不靠大量新标题扩张。

A仅指完整自然证明与完整匹配且已编译的Lean。B部分形式化，C完整自然证明待形式化，D证明未完成，E固定实例。9条已有完整Lean但中文仍不足的条目继续保留D；旧含有几何基本群识别的 `trefoil-group` 仍为B。新 `trefoil-presentation-equivalence` 精确陈述两个实际 `PresentedGroup` 的互逆同构，不删除旧几何义务来提高覆盖。

## 重建、验证与发布

```sh
npm run data:validate
npm test
npm run build
KNOTLAB_E2E_PREVIEW=1 npm run test:e2e
npm run test:static
```

浏览器测试需实际Chromium，可执行 `npx playwright install chromium`，或设置 `PLAYWRIGHT_EXECUTABLE_PATH` 指向本机浏览器。缺少Lean二进制的真实证书测试会明确跳过；跳过不等于通过。发布验证与独立解压实际运行了真实路径，详见验证记录。受限竞态测试替身只检验生命周期，不作为Lean接受证据。

修改Lean后先实际 `formal:verify`，再 `data:export`；修改课程后重新导出并验证引用；修改计算后重新 `drawings:export` / `course:cases` 并审查案例。一次性作者脚本不得未经检查覆盖人工修订的JSON。

发布包排除机器相关缓存与二进制，提供完整静态产物、源码、公理审计、测试、截图和 `archive-manifest.json`。`check-package.py`验证完整清单，`check-release-freeze.py`验证被测运行源码和静态产物。完整ZIP哈希另附，避免自身哈希循环。

许可证为MIT；第三方许可与文献边界见 [第三方说明](docs/iteration-01/THIRD_PARTY_NOTICES.md)。**未开展真人教学试用：教师0人、学生0人、场次0。** 自动化和代理审查不替代真实教学效果。
