# 独立解包数学专项复测（candidate v2）

**结论：PASS；本次范围内没有发现发布阻断失败。** 日期：2026-12-04（用户时区）。审查执行者为独立分工的 AI 代理；真人参与数为 0。

## 来源与执行隔离

所有待测源码、数据、SVG 和生成器均来自新解包目录：

`<WORKSPACE>/independent-iteration-06-v2/KnotLab-Iteration-06`

本次没有从原开发目录读取数学实现或复制既有结论。Node 为 v24.22.3，Vite 解析路径为该新目录的本地 `node_modules/vite/package.json`。JSON 记录了 4 个空间内核文件、3 个生成器、独立 Python 校验器及 casebook 的 SHA-256。原始标准输出、标准错误、退出码、工作目录、耗时和附加脚本全文保存在同名 `.log`；结构化结果在同名 `.json`。

未编辑任何项目源码，未运行 Lake，未重复完整 unit suite。Vite 可更新新目录内的依赖缓存。独立 Python 校验器通过 `runpy` 执行新解包脚本；只把它最后对 `figure-independent-checks.json` 的写入截获到标准输出，避免覆盖包内证据，其数学检查与数据读取保持原样。报告写入主开发目录指定的 `evidence/iteration-06/unpacked/`。

## 实际重算结果

| 项目 | 实际入口 | 结果 |
| --- | --- | --- |
| 空间案例册 | `node scripts/export-spatial-casebook.mjs --check` | PASS；8 个空间案例、固定同一三叶几何的 10 个投影；准确参考值及 Burau 交叉核对通过 |
| 学院空间案例摘要 | `node scripts/export-spatial-learning-cases.mjs --check` | PASS；8 案例、10 投影，三叶和八字结完整账本与当前 casebook 一致 |
| 教材图与 fixture | `node scripts/export-textbook-figures.mjs --check` | PASS；35 幅，其中 12 幅 computed、23 幅 schematic |
| 独立有限图与 SVG 检查 | 新解包的 `evidence/iteration-06/figure-independent-checks.py` | PASS；8 态、3 个 Wirtinger 关系、2 个整数循环、4 段有理斜率图线 |
| 实际 API 往返与预算反例 | 从新解包源码以 Vite SSR 加载并调用；脚本见 log | PASS；反向三叶与 Hopf 的旧格式往返保持 Diagram；5 分支和 700 点反例正确限制旧适配器 |

五次执行退出码均为 0，标准错误均为空。表中每项均为本次实际运行；不把同一生成器检查计作新的单元测试。

### 空间案例与投影

默认交叉数实际为：unknot 0，trefoil 3，mirror-trefoil 3，figure-eight 4，cinquefoil 5，hopf 2，unlink 0，trefoil-and-circle 3。固定三叶几何的 10 个投影中出现 3、4、5 个交叉以及 3、4 两种 writhe；生成器的精确不变量参考值与独立 Burau 路径检查通过。学习摘要引用的 casebook SHA-256 为：

`4d73e70499fc617c049b3d405a024f4a050e3af511ad22a76ad2daa64c4b7b81`

### 独立有限计算

Python 检查不导入生产 TypeScript 的平滑、Wirtinger、整数循环或斜率实现，直接从包内有限 fixture 重新构造组合对象并核对 SVG。

- 三叶的八个 A/B 状态圈数依次为 `2,1,1,2,1,2,2,3`（AAA、AAB、ABA、ABB、BAA、BAB、BBA、BBB）。整系数 Laurent 多项式累加得 `A^-7 - A^-3 - A^5`。
- 最大 overpass 弧导出的关系为 `x1=x3 x2 x3^-1`、`x2=x1 x3 x1^-1`、`x3=x2 x1 x2^-1`，与 fixture 对应。
- 有向 Seifert 圈为 `[0,4,2]` 与 `[1,5,3]`。带基下的两条整数循环 `(-1,1,0)` 和 `(1,0,1)` 边界均为零，并与图示方向约定对应。
- 环面 `(3,2)` 的切分参数用精确有理数得到 `0,1/3,1/2,2/3,1`；四段展开线的端点与 primitive-slope、Dehn 示意 SVG 的实际坐标对应。

这些是固定有限数据和图线的一致性检查，不把 Dehn 填充、正推离或覆盖示意当作一般拓扑构造的机器证明。

### 旧格式导出与预算

本次直接调用新源码的 `analyzeSpatialKnot → drawingFile → JSON → parseDrawing → analyzeDrawing`，以实际 `diagramSignature` 比较结果。

| 固定模型 | 几何 / 投影 | 实际结果 |
| --- | --- | --- |
| trefoil，分支方向改为 -1 | 3 个交叉 | 导出格式为 `knotlab-drawing`，重新提取的 Diagram 完全一致 |
| Hopf 默认方向 | 2 个交叉 | 同样往返保持 Diagram |
| 5 个分离闭圆，每圆 12 点 | 几何 valid、投影 0 交叉 | 没有旧 drawing 适配结果；明确报 5 分支超过旧接口 4 分支 |
| 1 个闭圆，700 点 | 几何 valid、投影 0 交叉 | 没有旧 drawing 适配结果；明确报 700 点超过旧接口 640 点 |

因此“低交叉数即可旧格式计算”并不成立；包内实现正确同时执行旧接口的点数、分支数和交叉预算。这一复测没有扩大预算。

## 范围与限制

本次还只读核对新包 theorem registry 摘要：106 条记录，其中 100 条教学定理、6 条实例；A48、B13、C29、D10、E6，自然证明完整 90、Lean 完整 48、双完整 48，含未闭合依赖的自然证明 4。该读取不构成本代理对 Lean 的重新构建结果；Lean 由另一个独立任务负责。

本次结论限于新包中的有限案例、固定投影、图形数据、真实导出往返和两个预算反例。没有在此声称一般同痕完备性、一般几何判定的 Lean 认证、浏览器帧率或真人教学验收。完整单元、浏览器交互和 Lean 构建不属于此报告的执行范围。
