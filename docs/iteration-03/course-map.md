# Iteration03：从代数拓扑走向纽结与手术的课程地图

本轮把原四章接入一条可以在应用内连续阅读、实验、回看证明和代码的学习路线。保留原 24 课的 ID 与练习，新增四个章节、8 课、51 个讲义小节、25 道带提示及答案的练习；另外给原四章各一课增加连续讲义，共 21 节。新增 19 个知识节点配有原创解释、证明范围、算例及 38 个公式图解面板。

这是一套面向已接触群、商群、矩阵和初步点集拓扑的代数拓扑学生的入门桥接课。它没有把三维流形或四维 Kirby 理论压成几个计算按钮。每课分别写明几何前提、代数推导、实验输入和 Lean 的精确覆盖范围；无法在这次迭代完整形式化的拓扑定理保留文献证明定位与明确的证明思路标记。

## 建议学习顺序

初学者先读“代数拓扑预备”，弄清闭路同伦与结的同痕的区别，以及为什么第一同调会丢失非交换信息。然后按原四章学习图、状态和、Jones 与 Alexander；已有纽结图经验的学生可以把这四章用作复习和实验。接下来依次读“纽结外部与纽结群”“三维流形与 Dehn 手术”“带标架链环与 Kirby 入门”。

先修关系是知识依赖，不是强制访问锁。尤其应在第一次输入 p/q 之前完成经线、首选纬线和本原斜率；在解释链接矩阵之前完成“交换化后的关系是整数向量”。读者可以先预测答案，再操作本课内嵌实验，最后展开习题答案与 Lean 代码。

| 新课 ID | 核心学习结果 | 内嵌实验与可复算对象 | 与知识图谱的连接 |
| --- | --- | --- | --- |
| `loops-and-gluing` | 区分同伦、同痕与环境同痕；用 van Kampen 理解环面表示与实心环面收缩 | `peripheral`：指出公共环面及进入实心环面后被杀死的方向 | `based-loops` → `van-kampen` → `torus-boundary` |
| `abelianization-homology` | 陈述第一维 Hurewicz；把群关系转成整数指数关系，并证明三叶交换化无挠 | `wirtinger`：三条生成元关系在交换化后合并成一个无限循环方向 | `abelianization-h-one`、`trefoil-abelianization` |
| `exterior-peripheral` | 区分补空间与紧外部；用 Mayer–Vietoris 算 H₁；确定首选零标架 | `peripheral`：μ、λ 在邻域与外部中的不同像 | `knot-exterior`、`meridian-longitude` |
| `wirtinger-trefoil` | 从三个交叉读三元表示，完整消去 z；理解三叶群非交换而 H₁ 为 ℤ | `wirtinger`：σ₁³ 的弧 x、y、z 与 C₁、C₂、C₃ 双向定位 | `wirtinger-presentation`、`trefoil-group` |
| `primitive-slopes` | 证明整数曲线嵌入当且仅当互素；完成 Bézout 粘合基；区别 0 与 ∞ | `dehn`：检查 (0,1)、(1,0)、(5,2)、共同变号与拒绝 (2,4) | `primitive-slope` |
| `dehn-filling-group` | 用 van Kampen 消去新核心，得到斜率的正规商；理解 λ 不能提前在群中删掉 | `dehn`：观察新经线与 μᵖλᑫ；本实验不自动计算一般结的外围字 | `dehn-filling`、`surgery-group` |
| `dehn-homology-examples` | 在明确单结、S³、首选经纬线假设下推出 H₁=ℤ/p；理解同调不分类流形 | `dehn`：零、无穷、负分子、±1 与 5/2 | `surgery-homology` |
| `framed-link-homology` | 读整数链接矩阵、Smith 因子与自由部分；理解二柄交叉形式和受限柄滑动 | `surgery-matrix`：Hopf (2,2)、奇异 Hopf (1,1)、无链接环 | `linking-matrix`、`smith-normal-form`、`surgery-trace`、`handle-slide` |

## 文献如何进入讲义

这些课程采用原创中文组织和图解，不是第三方讲义的全文翻译。具体版本、实际阅读位置与访问限制见 [references.md](references.md)；机器可检查的“来源—课—定义/定理/证明节—实验—习题—节点—Lean”记录见 `data/knowledge/iteration-03/source-map.json`，共 29 行。

| 课 | 实际用到的来源位置 | 内化后的证明或问题 |
| --- | --- | --- |
| 闭路与粘合 | Hatcher §1.1 pp.25–28、34；Theorem 1.20 pp.43–46；Proposition 1.26 p.50 | 用方形胞腔解释交换子关系；要求学生解释为何楔和中的约化交换子尚不为单位 |
| 交换化与 H₁ | Hatcher Theorem 2A.1 pp.166–168；Roberts Exercise 8.4.25 p.129 | 说明满射与核的链级机制；另给三叶无限循环商的完整代数证明 |
| 外部与经纬线 | Hatcher Mayer–Vietoris pp.149–152；Martelli pp.348–349、355–356；Calegari Floer 预备 pp.1–3 | 从正合序列得到 H₁(E)=ℤ；再把任意纬线校正为唯一零同调纬线 |
| 三叶群 | Roberts Theorem 8.4.4 pp.125–126、Remark 8.4.14 p.128；Calegari Chapter 0 Example 2.11 pp.21–22 | 将文献 a,c,b 明确重标为 x,y,z；完整可逆消元及 S₃ 非交换像 |
| 本原斜率 | Calegari Chapter 0 §2.4 pp.17–18；Floer 预备 pp.1–3 | 用 Bézout 给单射与整数基补全的两种证明；区分它们各自的假设 |
| 填充与群 | Hatcher van Kampen；Martelli §10.1.1 pp.305–306、§11.3.3 pp.356–358 | 加入核心 c 后可逆消元；单独说明共同变号只取逆关系 |
| 填充与 H₁ | Martelli Proposition 11.3.9 pp.357–358；Calegari Examples 1.2–1.3 p.3 | 保留 p=0 与负 p；几何识别零平凡结手术；用 Poincaré 同调球说明 H₁ 的限度 |
| 标架与二柄 | Calegari Lemma 1.5 pp.3–4、§1.1.5 p.4；Martelli Theorem 11.3.15 pp.359–360；Sage `smith_form` | 原创 Hopf 与奇异余核计算；解释交叉形式的几何来源，并限制矩阵合同的结论 |

所有新课都有学习目标、知识节点先修、定义或前提、精确结论、正文证明或标明范围的证明思路、可复算算例，以及完整的“问题—提示—答案”。25 道新练习既有计算，也有反例与假设检查：例如非本原参数第一次返回的时刻、λ 同调为零与可缩的区别、同阶有限群不必同构、相同 Smith 因子不能证明 Kirby 等价。

## Lean 代码接到哪一步

所有 8 门新课均有实际通过审计的相关代码入口；这不表示每门课的全部拓扑论证已经形式化。51 个新小节中有 20 个 `proof` 小节，其中 8 个直接附有对应 Lean 声明。其余证明中的拓扑输入、几何识别或纸面组合论证按照正文范围和文献定位学习。

| 课程中的可形式核对步骤 | 代码入口（省略共同前缀 `KnotLab.Surgery.`） | 没有被该代码自动证明的部分 |
| --- | --- | --- |
| 环面交换子关系的代数含义 | `torus_commutator_iff` | van Kampen、胞腔附加和 π₁(T²) 的拓扑识别 |
| 共轭的交换化、三叶加法关系与真实整数商 | `conjugation_abelianizes`、`trefoil_relation_kernel`、`trefoilAbelianEquiv` | 一般第一维 Hurewicz 定理 |
| 外围整数映射的核与唯一零纬线校正 | `peripheralHom`、`peripheral_kernel`、`peripheralQuotientEquiv`、`preferred_longitude_unique` | Mayer–Vietoris 建立实际外部同调映射的步骤 |
| 三叶表示消元与第三关系冗余 | `trefoil_wirtinger_iff`、`trefoil_third_relation` | 一般图的 Wirtinger 定理以及 S₃ 例的几何解释 |
| 具体 S₃ 换位的辫关系、取值及不交换性 | `trefoil_noncommuting_permutations` | 从呈示群构造满同态，以及从结图识别实际纽结群 |
| 本原整数向量共同变号与补基 | `primitive_neg_iff`、`bezout_completion` | 圆的嵌入性、环面同胚与定向粘合 |
| 交换外围元素的共同变号 | `peripheral_slope_inverse` | 填充基本群的完整正规商定理 |
| 首选纬线为零后的循环商，包括 p=0 | `filling_relation`、`fillingQuotientEquiv`、`zeroFillingEquiv`、`filling_class_zero_iff` | 具体手术流形同胚类型 |
| Hopf 与奇异 Hopf 的完整加法商同构 | `hopf_kernel`、`hopfCokernelEquiv`、`singular_hopf_kernel`、`singularHopfCokernelEquiv` | 几何边界同调等于相应矩阵余核的桥接 |
| 受限柄滑动的整数合同恒等式及逆 | `slide_congruence`、`slide_inverse` | 柄滑动带存在、合法性与一般 Kirby 等价 |

详细声明与完整源码由正式审计产物提供，不在课程中复制一份可能漂移的代码。最终正式审计为 288 个声明、182 个定理；本轮增加 61 个声明、40 个定理。这个总数包含项目先前的成果，不是“新加了 182 个拓扑定理”。见 [lean-verification.md](lean-verification.md) 与 [LEAN_COURSE_GUIDE.md](LEAN_COURSE_GUIDE.md)。

## 原四章如何继续加深

| 保留课 ID | 新增连续讲义 | 精确代码及边界 |
| --- | --- | --- |
| `local-moves` | 合法局部窗口、交叉符号行列式、证书可靠性、不变量反证逻辑、补空间群桥接 | 保留受支持 RII 构造范围；新增 `ClassicalCourse.crossing_*` 的代数方向恒等式 |
| `state-sum` | 完整状态集合、展开次序双射、RII 四项消去、正负卷曲因子、固定三叶圈数与合并 | 一般次序论证为正文证明；`bracket_eq_wiredBracket` 只验证环带求值与接线态和的接口；`positive_curl_factor` 等验证 Laurent 等式 |
| `jones-normalize` | writhe 统一约定、任意整数 w 的条件性 RI 抵消、三叶逐项归一化、镜像系数比较 | `ClassicalCourse.positive_curl_normalization` 和负卷曲版本为实际机检；一般 RIII 和空间同痕不变性继续由经典理论提供 |
| `alex-unit` | 单位歧义、对称代表唯一性的纸面证明、任意有限方阵的 Seifert 反演恒等式、固定矩阵算例、Burau 局部辫关系、零标架连接 | `seifert_reciprocity`、`trefoil_seifert_polynomial`、`burau_braid_relation` 已机检；通用 Seifert 几何与 Markov 理论不因此完成 |

## 知识边的方向

新边统一按“起点是主语，终点是宾语”解释。`prerequisite` 表示起点是终点的先修；`used-in-proof` 表示起点用在终点的证明；`example-of` 从具体例子指向一般方法；`computed-by` 从待算结果指向其计算依据；`generalizes` 从推广后的结论指向被推广的情形；`applied-in` 从工具指向应用；`analogy` 只表示教学类比，不表示逻辑蕴含。

特别地，`linking-matrix → surgery-homology` 的推广仅指多分支整数标架相对于单结整数手术的关系矩阵推广，不声称一般有理多分支手术已被当前整数矩阵算法覆盖。文献支持边在独立的来源映射中记录；`formal-dependency` 仍来自 Lean elaboration 的实际依赖，不以教学关系代替。

## 教学验收还缺什么

这次完成的是内容、来源定位、计算接口和代码范围的工程审查。没有招募代数拓扑教师或学生参与试教，不能将“章节可读、公式可渲染、代码可编译”直接当作教学效果已验证。下一阶段应让读者独立完成三叶消元、5/2 填充同调、奇异 Hopf 余核和一次方向敏感的柄滑动，观察其是否能在离开页面后解释假设与限制；同时由低维拓扑教师复核全部定向约定和证明思路的教学充分性。
