# Iteration 03：真实 Lean 恢复、课程证明与审计

## 已执行结果

在恢复 Iteration 02 的同一份源码上，固定 Lean/Mathlib 4.24.0 已恢复并真实执行。本轮新增 `KnotLab.Surgery`、`KnotLab.PeripheralAlgebra`、`KnotLab.ClassicalCourse`，合计 **61 个导出声明，其中 40 条定理**；其余是带证明字段的群等价、具体同态、关系模型和矩阵定义。全项目当前审计 **288 个声明、182 条定理**，没有将定义或课程文字计入定理数量。

`npm run formal:verify` 以退出码 0 完成默认 Lake 构建 **2937 jobs**、完整项目声明扫描、公理审计和真实检查器的 **29 份正反例**：8 份 RII 正反例、9 份单态接受输入、12 份篡改拒绝输入。公理仅使用既有白名单 `propext`、`Classical.choice`、`Quot.sound`。三份新文件分别以 `-DwarningAsError=true` 编译，均退出码 0，最终合并日志为空。

这一次重新核验与 Iteration 02 未恢复 checker 的状态不同。最终浏览器里的真实 HTTP 接口测试由本轮集成验收另行记录，不用 CLI 结果冒充浏览器结果。

## 新证明的实质范围

完整代码见 [`Surgery.lean`](../../formalization/KnotLab/Surgery.lean)、[`PeripheralAlgebra.lean`](../../formalization/KnotLab/PeripheralAlgebra.lean) 与 [`ClassicalCourse.lean`](../../formalization/KnotLab/ClassicalCourse.lean)，逐项课程映射见 [Lean 课程阅读指南](LEAN_COURSE_GUIDE.md)。本轮增加：

- 对任意交换目标群，Wirtinger 共轭关系的交换化；三叶结消元及第三个关系的冗余性。
- 具体 S₃ 相邻换位见证：在 `Equiv.Perm (Fin 3)` 中核验 `xyx=yxy=swap 0 2` 且 `xy≠yx`，0、1、2 对应课文的 1、2、3。此条不构造表示群同态，也不证明满射性或拓扑群识别。
- 通过指数和同态的核，构造 `ℤ²/⟨(1,−1)⟩ ≃+ ℤ`。这是指定三叶群表示的交换化代数步骤。
- 本原斜率的反向等价、Bézout 整数基补全，以及在非交换群里具有可交换外围元素这一前提时的反向斜率关系。
- 在明确首选纬线零同调的假设下，推导 `p[μ]+q[λ]=p[μ]`。实际构造 `ℤ/⟨p⟩ ≃+ ZMod |p|`，覆盖负 p、零 p 和单位 p。
- Hopf 链环矩阵的具体 unimodular 行列变换，以及完整的 `ℤ²/im([[2,1],[1,2]]) ≃+ ZMod 3`。
- 奇异 Hopf 矩阵 `[[1,1],[1,1]]` 的 cokernel 与 `ℤ` 的等价，正确保留自由部分。
- 任意整数 a、b、c、k 下，二分支矩阵的 `PᵀAP` 公式及 P 的整数逆。它验证受限柄滑动的代数效果。
- 环面交换子关系与两元素交换性的等价；在明确边界整数映射 `(a,b)↦a+kb` 后，证明其核为 `ℤ(-k,1)`、商为 `ℤ`，以及固定纬向系数为 1 时首选经向系数唯一。
- 原有第一章：交叉切向量的行列式在交换、单支反向、双支反向下的精确变化。
- 原有第二、三章：Laurent 正负卷曲因子，以及对任意整数 writhe 和任意 Laurent 多项式的正负卷曲归一化补偿。几何 RI 的局部模型仍是显式前提。
- 原有第四章：三股局部 Burau 矩阵的辫关系；任意有限方阵在 `tu=1` 时的 Seifert 型行列式互反公式；课程给定三叶 Seifert 矩阵的精确多项式。

模块统计为 Surgery 42/26、PeripheralAlgebra 5/3、ClassicalCourse 14/11（声明/定理）。一般 Jones 全部 Reidemeister 不变性、Burau 的全局 Markov/闭包对应与 Seifert 矩阵的几何来源没有因此变成完整形式化。

这些证明没有把文献中的 van Kampen、Hurewicz、Alexander 对偶、外围结构、Dehn 填充的几何构造或整数手术呈现定理伪装成已形式化。完整一般 Smith 算法和浏览器的算法执行也没有被本文件统一证明。具体代数证明与当前网页输入获得实时 Lean 证书是不同的能力；本轮新增实验不生成新的实时证书种类。

## 工具恢复及固定版本

从官方发行 API 核对版本、资产长度及 SHA-256，再下载对应发行包并复核摘要。工具安装在工作目录之外，未修改固定清单，也不随项目 ZIP 分发。

| 工具 | 字节数 | SHA-256 |
| --- | ---: | --- |
| Elan 4.5.0 | 5,350,019 | `797beeb1244d07a6887942f85b32b5c03339c5a69adbb24ffa6ca747eb6bd5e4` |
| Lean 4.24.0 Linux | 459,625,674 | `b14f5e5159219dd1a1956c3b806813319f5e94ccd5bdfd56f54520609a5bb5ec` |

官方来源：[Elan v4.5.0](https://github.com/leanprover/elan/releases/tag/v4.5.0)、[Lean v4.24.0](https://github.com/leanprover/lean4/releases/tag/v4.24.0)。实际 Lean 提交为 `797c613eb9b6d4ec95db23e3e00af9ac6657f24b`，Lake 为 `5.0.0-src+797c613`。

九个依赖按 `lake-manifest.json` 的精确提交取出，Mathlib 仍为 `f897ebcf72cd16f89ab4577d0c826cd14afaafc7`；ProofWidgets 的 v0.0.74 标签与锁定提交一致。首次恢复下载 1398 份既有缓存，随后按新模块需要补充 ZMod、矩阵、整数 GCD 与群论战术缓存。准备脚本已更新所需缓存模块，未改变版本。

新模块编写过程中出现过错误的缓存模块路径及数处 Lean 类型/化简错误，已经修正并重新执行。初次日志保留用于追溯；最终成功记录是 `prepare-surgery-retry.log`、`all-new-modules-compile-final.log` 与 `verify-final.log`，不把失败尝试算作通过。

最后一次增量只补了课程已有 S₃ 换位算例的一个有限定理，使用内核检查的 `decide`，未使用 `native_decide`。它先在临时文件中真实编译并核对公理，再进入正式模块和审计目录；随后再次执行全库 `formal:verify` 与三个模块的警告门禁，均成功。之前 287/181 的真实回执保留为 `result-before-permutation.json` 与 `verify-before-permutation.log`，当前 288/182 以最终记录为准。

## 源码完整性及审计标识

与输入 ZIP 的 34 份正式源文件及清单比较：32 份逐字节不变，仅 `KnotLab.lean` 增加导入、`Audit.lean` 增加审计目录；新增 `KnotLab/Surgery.lean`、`KnotLab/PeripheralAlgebra.lean`、`KnotLab/ClassicalCourse.lean`，正式源及固定清单共 37 份。既有证明、checker 程序与固定清单没有改写。详细结果在 `source-diff.json`。

当前形式源哈希：

```text
4b1288d42c0b833c4d4387a7bf117beabf3e9acf6a15a6c51ca4c8c1630590b1
```

本环境实际 checker 的 SHA-256 为 `9f323bc12373b02a29e0b5f02353a1c0a3fc86a2a24b1feed9ddcefd20903f53`。二进制不随 ZIP 分发；不同系统重建不要求二进制字节相同，须通过相同数学与接口检查。

## 证据与复现

| 文件 | 记录 |
| --- | --- |
| `evidence/iteration-03/lean/toolchain-download.json` | 官方资产、长度、摘要核对和实际下载时间 |
| `evidence/iteration-03/lean/packages.json` | 九个锁定依赖的实际检出提交 |
| `evidence/iteration-03/lean/prepare.log` | 旧模块缓存恢复 |
| `evidence/iteration-03/lean/prepare-surgery-retry.log` | 修正后的新模块缓存准备 |
| `evidence/iteration-03/lean/all-new-modules-compile-final.log` | 三份正式新源码以警告作为错误编译，成功时为空 |
| `evidence/iteration-03/lean/verify-final.log` | 最终全库构建、审计与检查器真实执行 |
| `evidence/iteration-03/lean/verify.log`、`result-surgery-stage.json` | 新手术模块最先完成的阶段记录，最终统计以后续 final 为准 |
| `evidence/iteration-03/lean/permutation-prototype.log` | 最后一个 S₃ 有限见证提升前的实际编译及公理输出 |
| `evidence/iteration-03/lean/verify-before-permutation.log`、`result-before-permutation.json` | 补充 S₃ 见证前的 287/181 历史回执 |
| `evidence/iteration-03/lean/result.json` | 成功退出码、计数、哈希及新增声明逐条公理记录 |
| `evidence/iteration-03/lean/source-diff.json` | 原包正式源文件与本轮源码的比较 |
| `data/knowledge/lean-audit.json` | 当前全库真实导出的声明与依赖 |

按根目录 README 恢复 Elan 后，在项目根目录运行：

```sh
npm run formal:prepare
npm run formal:verify
npm run data:export
```

生产静态站不执行 Lean。需要当前 RII 或平滑态接受回执时，必须在本机完成 checker 构建，并通过 Vite 开发/生产预览的受限环回服务提交实际输入。旧回执不能因切换输入或恢复历史而重新生效。
