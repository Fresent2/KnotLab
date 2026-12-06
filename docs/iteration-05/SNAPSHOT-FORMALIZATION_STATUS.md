# 形式化状态 · Iteration 05

正式工具链固定 **Lean 4.24.0 / Mathlib 4.24.0**。当前实际审计 **410个声明，其中246条theorem**；输入Iteration04为327/211，本轮增加83/35。该技术统计包含定义和辅助引理，不代表410个教学定理。[正式构建和审计](docs/iteration-05/LEAN-VALIDATION.md)记录真实命令、源指纹、二进制指纹与接受/拒绝结果。

## 教学定理覆盖

| 指标 | 输入04 | 当前05 | 本轮增量 |
|---|---:|---:|---:|
| 独立教学定理 | 97 | 100 | +3 |
| 完整自然语言证明 | 70 | 75 | +5 |
| 完整陈述匹配Lean | 46 | 48 | +2 |
| A完整双重证明 | 35 | 39 | +4 |
| B部分形式化 | 11 | 11 | 0 |
| C自然证明完整、待形式化 | 24 | 25 | +1 |
| D证明未完成 | 27 | 25 | −2 |
| E固定实例，另列 | 6 | 6 | 0 |

覆盖率从35/97=36.08%变为39/100=39%。两条新增A为Fox证书可靠性、三叶具体呈示群同构；另两条A来自已有完整Lean的圆环权和配对乘法的中文证明补全。Seifert圈带Euler结论新登记为C。9条已有完整Lean但中文仍未完整的条目保持D。[全量注册表及逐项范围](docs/iteration-05/THEOREM-COVERAGE.md)

## 新执行链与可靠性

| 模块 | 本轮实际数学内容 |
|---|---|
| `FoxAlgebra.lean` | 可执行稀疏整数Laurent列表；算术语义；自由字微分与Mathlib.FreeGroup的对应；首行Laplace递归等于Mathlib.Matrix.det |
| `FoxCoverage.lean` | 长度、无重复、范围检查蕴含完整编号排列及唯一所有者 |
| `FoxDiagram.lean` | 有向端口/弧追踪、下穿生成弧与关系构造；实际接受检查中的弧/端口覆盖与唯一归属 |
| `FoxCheck.lean` | 实际主张检查；`check_sound`；`check_unit`；`check_arc_owner`、`check_port_owner` |
| `FoxJson.lean` | 有界JSON、完整输入键与Diagram绑定、CLI适配 |
| `TrefoilPresentation.lean` | 两个实际PresentedGroup之间的双向同态、关系消去、互逆性和明确生成元像 |

设提交关系为$r_i$，生成元为$x_j$。`check_sound`的准确结论是：接受蕴含提交矩阵的$(i,j)$格等于这些自由群元素的交换化Fox微分，提交余子式等于固定删末行末列的矩阵，原始值等于其Mathlib行列式，规范表达式等于给定的符号单项式倍。另证该单项式为单位，以及当前弧/端口恰有一个生成元所有者。

附加的执行检查还验证局部关系、前缀贡献、行和、单分支、规范对称性和在1处取值。每项检查不自动都有一条独立的一般语义定理；尤其显示用前缀轨迹的完整逐步语义、下穿切分最大性、一般遍历全正确性仍留有明确义务。

第一版真实证书为单分支、至多6交叉和5阶余子式；原浏览器精确计算12交叉不变。实际CLI为9个正确输入接受、33个篡改拒绝；HTTP分别记录真实Lean拒绝和传输/几何边界拒绝。界面仅在实际返回当前键的接受回执后展示核验状态，静态部署不可执行本机Lean。[证书格式与边界](docs/iteration-05/FOX-CERTIFICATES.md)

## 三叶同构

`KnotLab.TrefoilPresentation.exists_equivalence`构造

$$\langle x,y,z\mid x=yzy^{-1},\ z=xyx^{-1},\ y=zxz^{-1}\rangle\cong\langle x,y\mid xyx=yxy\rangle.$$

具体映射为$x\mapsto x$、$y\mapsto y$、$z\mapsto xyx^{-1}$，反向映射把$x,y$送回同名生成元；两边关系经证明后调用PresentedGroup泛性质，再在生成元上证明合成恒等。这不是只在任意群元素中验证一个恒等式。旧 `trefoil-group` 包含补空间几何识别，仍为B；没有把更强陈述删掉。

## 保留的正式库

原40个formalization文件中37个逐字节保留，仅修改 `Audit.lean`、`KnotLab.lean`、`Main.lean` 三个集成入口以加入新模块。既有配对拼接、圆环计数、Laurent代数、闭辫RII、单态平滑检查、交换化Fox自由群下降、条件RI补偿、Burau局部关系、斜率及手术代数保持。详细旧模块说明保存在 [Iteration04状态快照](docs/iteration-04/SNAPSHOT-FORMALIZATION_STATUS.md)，实际当前所有声明类型、位置及公理来自 `data/knowledge/lean-audit.json`。

公理白名单为 `propext`、`Classical.choice`、`Quot.sound`。正式通过模块无sorry/admit、无逃避证明的自定义axiom；不通过把目标自身写成假设取得虚假完成。候选和独立解压均须运行实际编译与审计，静态源码展示不能替代运行日志。

## 仍未完成的拓扑接口

- 数值控制点到有效Diagram的几何提取没有Lean正确性证明；CLI绑定也不是浮点几何证明。
- 有限覆盖不等于一般下穿遍历的完整几何意义；Wirtinger呈示与补空间基本群识别仍未完成。
- Fox矩阵余子式到无限循环覆盖Alexander模、拓扑不变性及不同表示/余子式等价的完整链未完成。
- 自由图RI有实际几何见证及中文空间弧同痕说明；环境同痕延拓和组合/代数完整Lean接口未完成。原闭辫RII不是通用自由图RII/RIII。
- Seifert圈带、循环基与Euler结果有自然证明和执行核验；无通用正推离链接数矩阵，无最小亏格判定，未形式化整个曲面构造。
- 完整Reidemeister/Jones拓扑不变性、vanKampen、Hurewicz、奇异同调Mayer–Vietoris、Dehn填充几何及一般Kirby/Smith算法仍有缺口。

固定Mathlib已有基本群路径同伦群胚、覆盖提升、奇异同调基础；名称相似的范畴VanKampen及层论MayerVietoris不能代替本课需要的拓扑定理。调查依据与精确待证命题见 [LEAN-PROOF-GAPS](docs/iteration-05/LEAN-PROOF-GAPS.md)。

Lean证明编译通过不等于全部TypeScript实现已形式化。固定数值检查仍为E，测试替身不作为实际checker证据，未完成条目保留并继续显示。
