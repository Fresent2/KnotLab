# Iteration 05：Lean 构建、可执行检查与复现

本轮保留固定 **Lean 4.24.0 / Mathlib 4.24.0**。Mathlib 精确提交为
`f897ebcf72cd16f89ab4577d0c826cd14afaafc7`。本文的通过记录来自实际构建、审计和运行；教学定理覆盖率另见统一注册表，不能用声明数量替代。

## 1. 从输入包重新建立的基线

输入 `KnotLab-Iteration-04.zip` 的 SHA-256 为
`17ad97536f46cb41d2a82d11c1f2e1cd6e372da80f90a2064f143836929385d9`。

本环境开始时没有可用 Elan/Lean，也没有原 `.lake`。恢复 Elan 后安装指定的 `leanprover/lean4:v4.24.0`，按既有 `lake-manifest.json` 恢复固定依赖，下载 Mathlib 的 1467 个所需缓存文件。缓存是指定版本的依赖产物；KnotLab 自身证明和本机检查器随后实际编译。

| 基线检查 | 实际结果 | 证据 |
|---|---:|---|
| 旧项目完整 Lake 构建 | 2943 jobs 成功 | `evidence/iteration-05/lean/baseline-build.log` |
| 旧库声明审计 | 327 声明，其中 211 theorem | `evidence/iteration-05/lean/baseline-audit.log` |
| 旧本机 CLI 基线 | 17/17 通过 | `evidence/iteration-05/lean/baseline-cli.json` |
| 工具链与依赖恢复 | 完成 | `evidence/iteration-05/lean/prepare.log` |

基线 CLI 的 17 项包括 8 项 RII 接受/拒绝案例和 9 个正确平滑状态。正式本轮回归还重新执行 12 个平滑篡改拒绝案例。

输入包中 `formalization/` 的 40 个既有文件全部比对：**37 个逐字节不变**；修改的 3 个是集成入口 `Audit.lean`、`KnotLab.lean`、`Main.lean`。既有数学证明模块、固定工具链文件和 Mathlib 锁文件均保留。逐文件 SHA-256 在 `evidence/iteration-05/lean/inherited-source-preservation.json`。

## 2. 当前实际编译与审计结果

第二次完整构建成功，共 3021 jobs。审计导出 **410 个声明、246 条 theorem**；相对重新核验的输入基线，增加 **83 个声明、35 条 theorem**。新增六个模块：

| 模块 | 声明数 | 实际作用 |
|---|---:|---|
| `KnotLab.FoxAlgebra` | 22 | 可执行稀疏整数 Laurent 运算、自由群 Fox 语义、精确行列式 |
| `KnotLab.FoxCoverage` | 4 | 有限编号覆盖检查与唯一归属的可靠性 |
| `KnotLab.FoxDiagram` | 14 | 独立有向弧追踪、关系字生成、实际覆盖检查接口 |
| `KnotLab.FoxCheck` | 17 | 当前 Fox 声明的完整代数比较及可靠性定理 |
| `KnotLab.FoxJson` | 1 | 有界 JSON 解码、完整输入键绑定与真实执行入口 |
| `KnotLab.TrefoilPresentation` | 25 | 两个实际 PresentedGroup 的互逆同态与具体同构 |

全部正式模块没有未完成占位证明和自定义逃避公理。审计允许的公理仍只有 `propext`、`Classical.choice`、`Quot.sound`；没有引入 `native_decide` 的额外信任公理。

当前源码与产物指纹：

| 对象 | SHA-256 |
|---|---|
| 正式源码规范指纹 | `a1c12541cd5cf01a525da7df246fd2d39f8e70d1c53adebaca3ea51d946833ce` |
| `data/knowledge/lean-audit.json` | `4dea3fd835eb5300231867258457ec8b019335b7008eacf984c3b9b7054af3c2` |
| 当前编译的 `knotcheck` | `b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f` |

实际日志均位于 `evidence/iteration-05/lean/`。`formal-verify-initial.log` 对应加入 Fox 证书后的 372/225 阶段；`formal-verify-second.log` 对应加入真实覆盖定理及三叶呈示同构后的 410/246 阶段。候选正式门槛已再次实际运行，保存在 `formal-verify-release.log`：构建、公理审计、全部既有 CLI 和 9 接受/33 拒绝的 Fox CLI 均通过。`release-fingerprints.json` 确认源码、审计 JSON 和检查器三项 SHA-256 与第二次验证完全一致。该次门槛复用本目录已有构建产物，不替代之后在新目录清空项目产物的独立解压重编译。

## 3. 新 Fox 证书究竟证明什么

版本 1 证书限 **单分支、至多 6 交叉，余子式至多 5 阶**。浏览器的精确多项式计算仍可处理 12 交叉；这是两个不同的计算预算。检查器固定删除最后关系行、最后生成元列，无交叉单圈使用一个生成元、没有关系和空行列式 1。

输入键绑定当前几何控制点及顺序、闭合与方向、明确上下穿选择、每个交叉的四端口方向、上穿奇偶、有向弧及独立圆环。JSON 适配层将该键解析后与提交数据逐项比较。HTTP 传输层还重新执行数值几何提取；它不会先用 TypeScript 的 Fox 结果替代 Lean 的代数拒绝。

Lean 可执行检查器从有向 Diagram 独立追踪下穿到下穿的最大生成弧，核对完整生成元、实际弧/端口归属、正负交叉关系字、每个字母的前缀贡献、Fox 矩阵、行和、删行列、余子式、原始行列式、单位和规范结果。重复生成元的贡献在同一列相加。

`KnotLab.FoxCheck.check_sound` 的四个结论是：

1. 提交矩阵逐格解释为 Mathlib 整数 Laurent 多项式后，等于提交关系字在 **Mathlib `FreeGroup Nat`** 中的共同经线交换化 Fox 导数。
2. 提交的余子式等于相应前 $n-1$ 行、前 $n-1$ 列的 Fox 子矩阵。
3. 提交的原始多项式解释值等于该矩阵的 **Mathlib `Matrix.det`**。
4. 显示结果与原式满足精确等式
   $$P_{\mathrm{norm}}(t)=s\,t^kP_{\mathrm{raw}}(t).$$

`check_unit` 另外证明 $s t^k$ 是 Laurent 环中的实际单位，检查器同时要求 $s\in\{1,-1\}$。可执行规范检查要求结果反演对称且在 $t=1$ 取值 1；它拒绝异常系数，不进行人为对称化。

`FoxAlgebra.determinant_value` 是对任意有限方阵的一般定理。Lean 使用第一行 Laplace 递归，浏览器使用子集动态规划，两者独立实现。Lean 算法没有除法，因而不需要非零主元前提，包含零主元、换行符号、负 Laurent 指数与空矩阵情形。

`FoxCoverage.check_sound` 从“数量等于编号总数、编号没有重复、全部落在有效范围”推出列表是完整编号范围的一个排列；`unique_owner` 进一步推出每个实际弧/端口恰有一个所有者。这一检查实际接入 `FoxDiagram.presentation?`。`FoxCheck.check_arc_owner`、`check_port_owner` 把结论传递到当前已接受证书。

这些结论没有证明鼠标几何、浮点横截判定、平面实现、补空间基本群的几何 Wirtinger 定理、Alexander 模的覆盖空间识别或 Alexander 多项式的完整拓扑不变性。它们也没有把 TypeScript 实现整体形式化。详见 [证明缺口](LEAN-PROOF-GAPS.md)。

## 4. 真实接受与拒绝

`node scripts/test-fox-checker.mjs` 直接通过 stdin/stdout 调用构建出的 `knotcheck`，不是测试替身。每次 `npm run formal:verify` 都执行此脚本。

9 个接受输入为：平凡结、正三叶、镜像三叶、八字、$T(2,5)$、正 RI 平凡结、负 RI 平凡结、反向三叶、6 交叉稳定化的 $T(2,5)$。包含 0 阶至 5 阶实际余子式。

33 个拒绝输入覆盖系数、原式、矩阵、逐字贡献、前缀、生成元归属、关系符号、删行列、单位、版本、输入键、上下穿、方向与弧端。另有重算输入键后仍提交旧关系/归属的上穿和弧端篡改，确保拒绝并非仅靠旧输入键不匹配。

当前完整 CLI 记录在 `evidence/iteration-05/fox/cli-receipts.json`。HTTP 和真实鼠标路径记录在同目录，分别记录检查器指纹及 `productionPreview` 状态。首轮开发服务器 HTTP 的 42 请求中，9 接受、19 由真实 Lean 拒绝、14 在传输/几何绑定层拒绝；两类拒绝不能混计为 33 次 Lean HTTP 拒绝。最终生产回归以该记录和总验证报告中的实际版本为准。

第一次解释执行探针因绘图字段数写成 6 而拒绝正确输入；实际绘图有 5 个字段，该解析错误已修正。随后 9 个正确输入在解释执行和编译本机执行中均通过。正式当前日志保存了真实构建与测试结果，不把这个修复前阶段描述为通过。

## 5. 三叶呈示同构的完整范围

令

$$G_3=\langle x,y,z\mid x=yzy^{-1},\ z=xyx^{-1},\ y=zxz^{-1}\rangle,$$
$$G_2=\langle x,y\mid xyx=yxy\rangle.$$

`TrefoilPresentation.Three`、`Two` 都是 Mathlib `PresentedGroup`，关系集由实际自由群元素定义。`toTwo_relations` 检查 $x\mapsto x,y\mapsto y,z\mapsto xyx^{-1}$ 消去 $G_3$ 的全部关系；`toThree_relations` 检查反向赋值消去 $G_2$ 的关系。`toThree_toTwo`、`toTwo_toThree` 通过实际商群的生成元延拓性质证明两个复合都是恒等同态。`exists_equivalence` 给出同构及全部三个生成元的明确像。

这次完成了两个群呈示的实际同构，仍保留“它们是三叶结补空间基本群”的几何义务。旧 `trefoil-group` 教学条目包含该几何陈述，因此不得只因这个代数同构完成就无条件提升为完整拓扑形式化。

## 6. 证明步骤与实际代码

机器可读的完整类型、imports、准确源码位置、公理及源码指纹在 `evidence/iteration-05/lean/proof-step-map.json`，直接从实际审计与文件生成。

| 自然语言步骤 | Lean 声明 |
|---|---|
| 合并同次项并保持 Laurent 值 | `FoxAlgebra.value_insert`、`value_add` |
| 精确乘法保持环乘积 | `FoxAlgebra.value_mul` |
| 字上计算下降到实际自由群导数 | `FoxAlgebra.derivative_freeGroup` |
| 逐阶 Laplace 展开保持行列式 | `FoxAlgebra.determinant_value` |
| 接受的矩阵、余子式与结果获得数学语义 | `FoxCheck.algebraCheck_sound`、`check_sound` |
| 指定规范因子确为单位 | `FoxCheck.check_unit` |
| 有限计数与无重复推出全覆盖 | `FoxCoverage.check_sound`、`unique_owner` |
| 将覆盖结论用于当前 Diagram | `FoxDiagram.presentation_coverage`、`FoxCheck.check_arc_owner`、`check_port_owner` |
| 三叶两套关系的延拓与两条逆律 | `TrefoilPresentation.toTwo_relations`、`toThree_relations`、`toThree_toTwo`、`toTwo_toThree` |
| 得到具体同构与生成元像 | `TrefoilPresentation.exists_equivalence` |

## 7. 复现命令与缓存界线

首次联网机器需要先安装 Elan，然后在项目根目录运行：

```sh
npm run formal:prepare
LEAN_NUM_THREADS=2 npm run formal:verify
npm run data:export
node scripts/test-fox-checker.mjs
```

在单个 `.lake` 目录中串行执行 Lake，避免多个构建同时写 C/IR 产物。ZIP 不携带 Elan、Mathlib 缓存或本机可执行文件；正式静态站仍可阅读源码/审计与浏览器精确计算，没有本机桥接时不显示当前 Fox 已通过 Lean。

## 8. 已执行的独立解压重编译

本次独立对象为候选 ZIP，SHA-256 为
`5b19396ec02ef750fe61aa9c609b8ab287b4f22dc83c09cf2abe70b0d3236d96`。
它解压到新的 `iteration05-independent/KnotLab-Iteration-05/`。开始前确认项目 `.lake/build` 完全不存在；没有复制旧项目的 `.olean`、生成 C、配置产物或 `knotcheck`。

仅复用同一台机器已经恢复的固定 Elan 工具链，以及明确链接的外部 `.lake/packages` 缓存。9 个外部包的实际 Git HEAD 都与独立解压目录的 `lake-manifest.json` 逐一相等；完整名称、修订号、缓存路径与使用方式记在 `evidence/iteration-05/independent/lean/cache-scope.json`。这属于**新的项目产物重编译、复用固定外部依赖缓存**，不称为完全无缓存的新操作系统验证。

在新目录实际执行：

```sh
LEAN_NUM_THREADS=2 node scripts/formalize.mjs verify
```

结果为 3021 jobs 成功，日志确认 **全部 42 个预期项目模块从源码重新生成**，随后完整审计 410 个声明、246 条 theorem，公理白名单不变。71 次实际 CLI 判定全部通过：8 项 RII、9 平滑接受、12 平滑篡改拒绝、9 Fox 接受、33 Fox 篡改拒绝。

新检查器是独立目录中新生成的普通文件，不是旧文件的符号链接。独立源码指纹、审计 JSON 和新检查器 SHA-256 三者均与上表冻结值完全一致。证据已从新目录完整复制回主项目：

- `evidence/iteration-05/independent/lean/formal-verify.log`
- `evidence/iteration-05/independent/lean/cache-scope.json`
- `evidence/iteration-05/independent/lean/summary.json`
- `evidence/iteration-05/independent/lean/cli-receipts.json`

浏览器、静态根路径/子路径与 npm 的独立复测由总验证报告分别记录；本节的通过结论严格限于上述 Lean 构建、审计、指纹及真实 CLI。
