# Iteration06 自然语言证明审查

## 范围与判定

本轮逐条审查输入包的 **100 条独立教学定理**，另核对 6 个固定实例不进入分母。Iteration06 AI证明执行代理；高风险条目另由独立AI代理交叉复核。不是外部专家评审或真人试教。 教师试用 0 人、学生试用 0 人。全部 106 条原ID与数学陈述保留；正文中的重复引用归并到原ID。

- 保留输入包106个唯一ID、100个教学定理及6个单列实例，完整数学陈述逐字比较。
- 逐条核对定义域、假设、推导是否覆盖结论及反向/边界情形；不以证明字数作为完成判据。
- 完整自然语言推导可明确引用经典定理；注册表单独记录尚未在项目内完成的传递依赖。
- A必须与实际审计类型同范围；B明确列出已形式化的特化和未覆盖的几何；大型提纲保持D。
- 人工数学依赖、学习前置、后续应用条件和Lean实际证明项依赖分别处理。
- 所有形式验证结论仍以固定Lean/Mathlib 4.24.0的实际构建、公理与源码哈希为正式证据。

审查后的完整自然证明为 **90/100**，从输入的 75 增加 15。A/B/C/D/E 为 **48/13/29/10/6**。完整匹配Lean仍为 48/100；完整双重证明由 39 增至 48，这 9 条增长全部来自补齐已有完整Lean定理的中文论证。

原始写作源是 `data/knowledge/iteration-06/author-proof-reviews.py`，审查数据为同目录的 `theorem-review.json` 与 `proof-audit-notes.json`。发布注册表为 `data/knowledge/theorems.json`。每条内容哈希与审查记录保存在 `evidence/iteration-06/natural-proof-audit.json`。生成器只重算统计和哈希，不把自动运行称为新的数学审稿。

## 本轮15条自然证明补全

| ID | 输入状态 → 当前 | 本次完成的实质论证 |
| --- | --- | --- |
| `seam-component-count` | D → A | 新补内部类/触边类的不交分类与压缩展开双射，含空边界情形。 |
| `seam-boundary-partner` | D → A | 新补有限度1/2图路径必终止、唯一另一端点及反向追踪，推出无不动点对合。 |
| `seam-planarity` | D → A | 新补相邻接缝两种剪接情形、无交叉细通道与连通关系限制，按宽度归纳。 |
| `seam-associativity` | D → A | 新补共同三层图、路径压缩不变及内部圈早/晚脱离的互斥穷尽计数。 |
| `r2-universal-expansion` | D → A | 新补非交换商代数逆对计算及固定前后文，最后调用接受证书的精确语义。 |
| `annular-state-sum` | D → A | 新补状态项保乘、完整有限枚举和非零股数保证闭包圈数至少1。 |
| `port-circle-count` | D → A | 新补连通关系限制与无端口类数两个必要前提；正式port类型允许非单射映射。 |
| `port-annular-count` | D → A | 新补交叉内平滑、层间接缝及闭合边的恢复，再应用一般端口压缩公式。 |
| `smoothing-state-check` | D → A | 新补解析成功、全部端口对检查、独立圈、状态成员与精确贡献；范围只是一态。 |
| `van-kampen` | D → C | 新补开覆盖细分、辅助路径选择无关、同伦网格逐格核分析及泛性质双逆。 |
| `abelianization-h-one` | D → C | 新补闭路链映射、基点路径逆映射、二维边界消失与两次合成；不假定待证Hurewicz。 |
| `jones-topological-invariance` | D → B | 新补四类变化及两种RI后沿Reidemeister序列传递；经典Reidemeister仍D可直接跳转。 |
| `bracket-r3-invariance` | D → B | 新补六端配对、efe全路径、八项展开、六种合法高度型和任意外部线性闭合；Lean局部部分B。 |
| `mayer-vietoris-sequence` | D → C | 新补支撑保持细分链同伦、小链同调双向、真实短正合列、连接映射、三处正合及自然性。 |
| `regular-cover-deck-group` | D → C | 新补提升、右陪集Hg纤维、正规化子条件、连续延拓与群律；给定覆盖不需分类存在性。 |

其中9条原有完整Lean中文补全与6条经典/局部数学论证分别计数。新增5条技术Lean theorem没有被虚构成5条新的独立教学定理。

## 对高风险步骤的具体检查

| 论证 | 已检查的关键点 | 仍保留的边界 |
| --- | --- | --- |
| van Kampen | 开集原像Lebesgue分割；交集基点路径；共同细分和选路不变；同伦网格每格边界关系；泛性质存在与唯一 | 只用明确的双开集、共同基点及三个道路连通假设；尚无项目Lean拓扑证明 |
| 第一Hurewicz | 闭路同伦给奇异二链边界；基点辅助路径的反向映射；二维边界消失；循环端点系数抵消；两次合成 | 道路连通与整数奇异同调；没有把Hurewicz本身作为前提 |
| Mayer–Vietoris | 支撑保持细分链同伦；每个有限链统一细分次数；小链包含的单射与满射；连接同态选择无关；三处正合；自然性 | 不能直接把整个奇异链群写成两开集链群之和；先经过小链 |
| 甲板群 | 给定覆盖的提升；纤维右陪集Hg；稳定子正规化子条件；片层内连续延拓；复合顺序与核 | 既有覆盖不要求半局部单连通；从任意子群构造覆盖的分类定理仍D |
| 一般图RIII | e/f完整六端配对；efe的全部内部点路径；八项展开；四条混合恒等式加正负两型；同一盘外线性闭合 | Lean只覆盖中央系数的非交换代数；尚无任意几何六端口解释 |
| Jones完整不变性 | 平面同痕、RII、RIII与正负RI分别处理；写出所调用Reidemeister定理完整陈述和使用位置 | Reidemeister定理项目内仍D；本条是明确使用它的完整推导 |

独立AI代理另逐段复核上述六项，并抽查 `LoopMatching.stack_assoc`、`PortDiagram.smoothedCircleCount_eq`、`SmoothingCheck.check_sound` 与任意矩阵Seifert互反的实际Lean类型。该交叉核对不冒称真人评审；正式编译依原始构建日志。

## 审查中实际修正的内容

- 将甲板群证明中的Hg称为**右陪集**，写清H从左作用的轨道记为H\G；保留右G作用与相容群律。
- 把RIII中简略的“从端点可见”替换为六端配对表与efe全路径；一般盘改画为矩形采用保持圆周次序的盘同胚，四种混合上下穿型给出实际等式。
- `port-circle-count` 的旧假设“端口嵌入”改为“有限端口映射（不要求单射）”。实际Lean类型为 `port : P → V`，未要求单射；这是纠正术语并放宽到原形式定理真实范围，没有缩小任何原数学陈述。其余假设逐字保留。
- 为三叶群的补空间识别补上Wirtinger的D状态依赖；为Fox乘积/消去改为无循环的真实推导方向；移除置换数分支和单点平滑论证中无关的权重/检查器前提。
- 补强手术群的领圈开覆盖、环面群的实际开集、链环矩阵的Mayer–Vietoris核与链接坐标。Fox正规关系后果从一般正规闭包假设推导，真实Wirtinger冗余只标为后续应用条件。
- 给 6 条大型D定理补充明确证明路线与待证引理。增加路线不计为完整证明；没有为了提高覆盖率把未完成经典定理缩成一个矩阵恒等式。

## 尚未在项目内部闭合的依赖

完整自然证明中有 **4 条** 使用至少一项未完成注册结论。页面在正文前给出可跳转D标记；传递缺口一并列出。

| 当前定理 | 未完成依赖 |
| --- | --- |
| `jones-chirality-test` | Reidemeister 定理（reidemeister-theorem，D） |
| `alexander-unit-normalization` | 单结 Alexander 的互反性与在1处取值（alexander-knot-symmetry，D）；Seifert 矩阵的 Alexander 公式（seifert-alexander-formula，D）；带基点连通覆盖的子群分类（covering-space-classification，D） |
| `trefoil-group` | 从弧与交叉构造 Wirtinger 表示（wirtinger-presentation，D） |
| `jones-topological-invariance` | Reidemeister 定理（reidemeister-theorem，D） |

## 仍未完成的10条

| ID | 当前边界 |
| --- | --- |
| `wirtinger-presentation` | 目前有定位文献与证明提纲；完整的本地自然语言证明和匹配的拓扑 Lean 证明均未完成。 |
| `surgery-trace` | 目前有定位文献与证明提纲；完整的本地自然语言证明和匹配的拓扑 Lean 证明均未完成。 |
| `alexander-cofactor-theorem` | 需要逐步补全本条的自然语言证明并明确形式化对象、前提和完整结论；当前不得计入双重证明。 |
| `reidemeister-theorem` | 尚缺相对端点的一般位置定理、有限奇异事件分类及全部局部变换的环境同痕延拓；上文是证明路线，不计入完整自然证明。 Lean尚未建立驯链环、正则投影与一般环境同痕对应的完整对象和定理。 |
| `burau-alexander-closure` | 尚缺穿孔盘群作用与当前矩阵约定的严格对应、闭包覆盖链复形识别及第一主余子式比例的完整证明。 上文为证明路线；现有矩阵关系和有限算例不能升级为完整自然证明或Lean拓扑证明。 |
| `seifert-alexander-formula` | 尚缺切开Seifert曲面的覆盖构造、两侧推离同调映射及Alexander模呈示的完整本地证明。 Lean的任意矩阵互反恒等式不覆盖Seifert矩阵的几何来源及其Alexander解释。 |
| `alexander-knot-symmetry` | 尚缺Seifert公式，以及真实Seifert配对反对称化等于曲面整数交叉配对、辛基与幺模性的完整本地论证。 已完成的任意矩阵互反步骤只覆盖证明的一部分；本条仍不计入完整自然证明。 |
| `wirtinger-redundant-relation` | 尚缺标准平面图中关系身份的具体构造和逐项方向核验，尤其是能解出任意被删关系的共轭乘积。 自然语言内容为证明路线；不得把Fox行和为零或某个实例的行依赖当作一般冗余关系证明。 |
| `covering-space-classification` | 尚缺路径类空间的拓扑基、均匀覆盖性、与任意给定覆盖的双向同构及共轭分类的完整本地论证。 已有给定覆盖的甲板群证明不自动构造任意子群对应的覆盖；两条定理的假设和结论分开记录。 |
| `alexander-cover-chain-model` | 尚须完整说明覆盖分类、Fox胞腔边界以及Hurewicz的相容作用；当前是明确依赖拓扑定理的论证。 |

## 全部100条逐项结论

下表包含本轮新补证明与全部继承证明；判定同时考虑数学推导与实际Lean范围，未以字数或相邻代码自动决定完成状态。

| ID | 状态 | 审查结论 |
| --- | --- | --- |
| `mirror` | C | 逐态交换A/B、保留圈数并反转writhe；自然推导完整，未形式化任意图镜像。 |
| `r2-algebra` | A | 分别计算贯通与回接坐标，显式使用ab=1及中央圈系数；完整匹配两股代数类型。 |
| `r2-bracket` | A | 整数Laurent互逆单项式代入两股恒等式；四项展开包含内部圈项。 |
| `certificate-splice` | A | 从布尔拼接接受提取take/drop分解及合法生成元，构造实际插入见证。 |
| `certificate-sound` | A | 插入、消去两个分支均给正式关系；没有从多项式相同推断合法移动。 |
| `r2-two-strand-bracket` | A | 仅两股正式闭包，逆交叉局部相等送入同一闭合线性评价。 |
| `r2-two-strand-jones` | A | 两股bracket保持加上逆对符号和零，得到同一个writhe校正因子。 |
| `r2-two-strand` | A | 以实际接受证书和两股条件合成可靠性、bracket及Jones等式。 |
| `r2-exterior-closure` | A | 任意有限四端外部配对展开的双线性闭合；不冒充所有空间嵌入识别。 |
| `seam-component-count` | A | 新补内部类/触边类的不交分类与压缩展开双射，含空边界情形。 |
| `seam-boundary-partner` | A | 新补有限度1/2图路径必终止、唯一另一端点及反向追踪，推出无不动点对合。 |
| `seam-planarity` | A | 新补相邻接缝两种剪接情形、无交叉细通道与连通关系限制，按宽度归纳。 |
| `seam-bracket-weight` | A | 圈数分解后分别处理自然数减一；非空闭包前提没有被省略。 |
| `seam-associativity` | A | 新补共同三层图、路径压缩不变及内部圈早/晚脱离的互斥穷尽计数。 |
| `braid-layer-loops` | A | 贯通/回接闭包的有限端点追踪；证明范围保持已定义的合法辫层。 |
| `braid-turnback-square` | A | 重复回接精确形成一个内部圈，其他伙伴逐项保留。 |
| `state-product-expansion` | A | 字长归纳与分配律枚举全部状态，重复配对的系数相加而不删状态。 |
| `r2-universal-expansion` | A | 新补非交换商代数逆对计算及固定前后文，最后调用接受证书的精确语义。 |
| `matching-algebra` | A | 有限支撑线性延拓、圈指数加法与原配对结合律共同给代数乘法。 |
| `annular-state-sum` | A | 新补状态项保乘、完整有限枚举和非零股数保证闭包圈数至少1。 |
| `port-local-smoothing` | A | 正负交叉的实际四端口伙伴与指数约定逐项匹配；不只比较图形外观。 |
| `port-circle-count` | A | 新补连通关系限制与无端口类数两个必要前提；正式port类型允许非单射映射。 |
| `port-annular-count` | A | 新补交叉内平滑、层间接缝及闭合边的恢复，再应用一般端口压缩公式。 |
| `smoothing-state-check` | A | 新补解析成功、全部端口对检查、独立圈、状态成员与精确贡献；范围只是一态。 |
| `r2-annular` | A | 合法全股数RII接受证书经代数实现和同一环带闭合保持不变量；未扩大到任意图。 |
| `braid-r3` | C | 显式三股空间路径保持端点且无碰撞，投影交叉时刻交换；自然证明完整。 |
| `braid-permutation-count` | C | 闭包分支与端点置换循环实际双射，含固定点和空辫；删去不相关圈权前提。 |
| `pd-relabeling` | C | 弧标签双射同时保留端口顺序、方向、上穿及独立圈，逐态构造图同构。 |
| `state-expansion-order` | C | 展开树叶与完整状态双射，权重和圈数由状态固定，给存在与唯一性。 |
| `extra-loop-normalization` | C | 从单圈值1对非空圈数归纳，保持k-1指数；不非法求逆圈因子。 |
| `smoothing-circle-change` | C | 盘外平面性只允许两种无交错配对，明确数为m+1/m+2；删除检查器作为证明前提。 |
| `crossing-sign-reversal` | B | 行列式非零假设控制符号，单列反向及交换列完整；Lean仍只覆盖代数部分。 |
| `curl-normalization` | B | 正负局部平滑因子与任意writhe补偿均处理；一般图RI解释仍未完整形式化。 |
| `jones-chirality-test` | C | 不等不变量排除镜像等价；显式保留Jones/未完Reidemeister依赖及逆命题反例。 |
| `burau-inverse-block` | B | 任意行向量正负更新双向复合恢复；一般维矩阵包装未在原Lean类型中。 |
| `alexander-fixed-vector` | C | 逐块行和与乘积归纳证明全一向量固定，进而奇异；余子式识别另列D应用链接。 |
| `alexander-unit-normalization` | C | 指数中心与在1处符号唯一性；Alexander互反/取值经典输入明确显示未闭合依赖。 |
| `van-kampen` | C | 新补开覆盖细分、辅助路径选择无关、同伦网格逐格核分析及泛性质双逆。 |
| `abelianization-h-one` | C | 新补闭路链映射、基点路径逆映射、二维边界消失与两次合成；不假定待证Hurewicz。 |
| `meridian-longitude` | B | Mayer–Vietoris同构限制到经线核给外部H1及首选纬线；Lean仅整数映射部分。 |
| `wirtinger-presentation` | D | 几何桥弧/下穿通道路线仍缺完整开集和关系核识别；保留D并链接van Kampen。 |
| `trefoil-group` | B | 可逆关系消元完整，但补空间群识别仍用Wirtinger D；本轮补上这一可跳转依赖。 |
| `trefoil-abelianization` | A | 总指数的核、满射及逆映射给整数关系商；不把它当一般几何Hurewicz证明。 |
| `primitive-slope` | A | Bézout补基与共同变号匹配整数Lean类型；额外嵌入论证在独立B条目区分。 |
| `surgery-group` | C | 领圈明确满足van Kampen开覆盖/连通假设，新核心可逆消去给正规商，无外围单射要求。 |
| `surgery-homology` | A | 显式已知外部同调/纬线零像下的整数循环商；零与负分子边界都包含。 |
| `linking-matrix` | C | 补强多边界Mayer–Vietoris核计算、链接数对偶坐标与逐个填充的列关系余核。 |
| `surgery-trace` | D | 边界替换与二柄核心交数仍只是路线；横截代表、自交与完整几何识别保持D。 |
| `handle-slide` | A | 一般整数k的合同矩阵与整数逆明确；不从矩阵恒等式推出几何滑动带存在。 |
| `fox-product-rule` | B | 前缀和按拼接分段给非交换乘积及逆元；依赖独立自由消去，Lean只交换化。 |
| `fox-fundamental-identity` | B | 按有序前缀差望远镜求和，负字母处理保留乘法次序；Lean特化边界明确。 |
| `fox-wirtinger-row` | A | 正负关系逐位置贡献，重复标签相加；完整匹配任意同名生成元Lean公式。 |
| `alexander-cofactor-theorem` | D | 标准图的几何呈示、覆盖边界及平面冗余尚未全部建立；保持D且依赖逐项可见。 |
| `abelianized-fox-generator-rules` | A | 空字、正字母、负字母三种一般类型，未假设标签互异。 |
| `abelianized-fox-product-rule` | A | 字级递归及自由群商归纳，正式对象是Mathlib.FreeGroup而非仅预设字。 |
| `abelianized-fox-free-cancellation` | A | 两种相邻逆对、后缀前缀与任意上下文都处理，完整匹配实际消去定理。 |
| `fox-free-group-descent` | A | 尊重生成消去关系后经Quot.lift，涵盖其对称传递闭包。 |
| `abelianized-fox-inverse-rule` | A | 在g逆乘g上使用已证明乘积式，移项给精确前缀与负号。 |
| `abelianized-fox-fundamental-identity` | A | 有限全部生成元求和、正负字母、字长归纳及商归纳均有明确步骤。 |
| `fox-row-sum-zero` | A | 有限列基向量和为1后线性合并；同名列不影响证明。 |
| `smoothing-state-count` | A | 全部编号交叉的函数集合，归纳/有限函数基数给2^n；同权状态不混同。 |
| `opposite-port-involution` | A | 四个有限端口全量枚举覆盖完整定义域，非从少数未穷尽样本推一般结论。 |
| `crossing-determinant-identity` | A | 任意交换环二维双线性展开；不声称浮点交点判定已形式化。 |
| `ri-normalization-compensation` | A | 任意整数writhe与任意Laurent输入，正负因子互逆；局部几何另列。 |
| `burau-braid-relation` | A | 三阶一般参数矩阵九项同一多项式，保留非交换矩阵乘法次序。 |
| `seifert-determinant-reciprocity` | A | 矩阵转置、数乘行列式和tu=1给任意阶代数式；不等于真实结的互反定理。 |
| `fox-free-cancellation` | B | 两种逆对在完整非交换群环逐项抵消并下降；删除对乘积定理的循环前提。 |
| `reidemeister-theorem` | D | 补四步路线，明确相对一般位置、有限奇异事件及局部环境同痕延拓尚缺；保持D。 |
| `jones-topological-invariance` | B | 新补四类变化及两种RI后沿Reidemeister序列传递；经典Reidemeister仍D可直接跳转。 |
| `bracket-r3-invariance` | B | 新补六端配对、efe全路径、八项展开、六种合法高度型和任意外部线性闭合；Lean局部部分B。 |
| `burau-alexander-closure` | D | 补作用/覆盖/比例/闭包独立性的路线，未用有限Fox对照冒充拓扑识别；保持D。 |
| `seifert-alexander-formula` | D | 补切开曲面、无限覆盖及两侧推离矩阵的明确待证步骤；真实几何输入仍D。 |
| `alexander-knot-symmetry` | D | 区分已证偶数阶矩阵互反与缺失Seifert公式/曲面辛交叉配对；仍D。 |
| `smith-cokernel-decomposition` | C | 在已给定幺模分解前提下构造两次商同构和对角分解；不宣称Smith存在性已证明。 |
| `integer-presentation-abelianization` | C | 自由交换群泛性质及正规闭包指数像，双向生成元同态给完整商同构。 |
| `primitive-torus-embedding` | B | Bézout排除提前返回、紧Hausdorff单射成嵌入、非互素反例；Lean只整数部分。 |
| `torus-fundamental-group` | C | 补穿孔正方形与小盘开覆盖，交集生成元的交换子像及Z²双向同态。 |
| `solid-torus-fundamental-group` | C | 显式产品形变收缩和经线填充圆盘；基本群同伦不变性用途清楚。 |
| `wirtinger-redundant-relation` | D | 补关系共轭乘积路线并列出尚未构造的几何身份；保持D，不用行和代替。 |
| `jones-knot-exponent-integrality` | C | 单次平滑模4差为0，再由有向平滑分支奇偶性确定指数余类。 |
| `invariant-separation` | A | 保持性作为显式独立假设，反证只用函数值矛盾，证明与Lean范围一致。 |
| `dehn-surgery-homology` | B | 外部H1、正规填充、第一Hurewicz及循环商的完整自然推导；拓扑Lean链仍缺。 |
| `meridian-filling-sphere` | C | 明确恢复原管状邻域，补充纬线差异由实心环面内扭转延拓吸收。 |
| `unknot-zero-surgery` | C | 两个实心环面产品粘合直接给S²×S¹，并调用经线扭转延拓控制代表选择。 |
| `mayer-vietoris-sequence` | C | 新补支撑保持细分链同伦、小链同调双向、真实短正合列、连接映射、三处正合及自然性。 |
| `covering-space-classification` | D | 补路径类拓扑基、均匀覆盖、双向同构和共轭分类的待证路线；保持D。 |
| `regular-cover-deck-group` | C | 新补提升、右陪集Hg纤维、正规化子条件、连续延拓与群律；给定覆盖不需分类存在性。 |
| `seifert-circle-band-euler` | C | 盘/带Euler计数、带边界亏格公式、生成树基本循环独立生成；不声称最小结亏格。 |
| `fox-certificate-soundness` | A | 覆盖地址唯一性、Laurent列表语义、自由群Fox及Laplace行列式，接受推出完整代数结论。 |
| `trefoil-presentation-equivalence` | A | 两个实际PresentedGroup逐关系下降、双向同态与生成元上的复合恒等；几何识别另列。 |
| `free-word-normal-form` | A | 约化栈读逆对恢复的两种情况控制所有消去顺序，终止性和唯一性都证明。 |
| `free-group-universal-property` | A | 逐字评价尊重逆对消去，下降成同态，生成元像强制唯一性。 |
| `presentation-universal-property` | A | 自由延拓、正规闭包进核、商映射良定义及唯一性；补实际自由群定理依赖。 |
| `ambient-isotopy-complement-homeomorphism` | C | 限制映射与限制逆均落在补空间且连续；不推断反向补空间识别。 |
| `writhe-regular-isotopy` | C | RI新增一符号，RII成对反号，RIII按三对股追踪横截行列式不变。 |
| `alexander-cover-chain-model` | D | H1/甲板链已有新基础，但Fox胞腔边界与真实补空间相容仍缺；保持D。 |
| `alexander-boundary-kernel-basis` | C | 消去非零t-1而不求其逆，坐标给差基生成与独立，包含n=1空基。 |
| `fox-relator-consequence` | C | 重写为一般正规闭包假设下的共轭/逆关系线性组合；Wirtinger几何仅后续应用条件。 |
| `laurent-integer-units` | C | 最高最低支撑相加逼迫宽度零，整数系数互逆只能±1；完整双向论证。 |
| `wirtinger-abelianization` | B | 单分支下穿循环传播所有经线类，总指数映射排除额外有限阶；Lean仅局部交换化。 |

## 一手来源与本轮核读范围

- Allen Hatcher，[*Algebraic Topology*, Chapter 1](https://pi.math.cornell.edu/~hatcher/AT/ATch1.pdf)：Theorem1.20印刷pp.43–46的van Kampen；Proposition1.39印刷p.71的正规覆盖与甲板群。项目证明采用自己的连续中文组织，给定覆盖的构造不假定覆盖分类已在项目证明。
- Allen Hatcher，[Chapter 2](https://pi.math.cornell.edu/~hatcher/AT/ATch2.pdf)：本轮补读Proposition2.21印刷pp.119–123中的小链、直径估计、锥边界与迭代细分段落；复核Mayer–Vietoris pp.149–150及Theorem2A.1 pp.166–168。只声明所列段落阅读，未声称通读全章。
- Louis H. Kauffman，[Temperley–Lieb introductory notes](https://homepages.math.uic.edu/~kauffman/TLCat.pdf)：沿用此前核读pp.1–3的配对与圈因子约定。RIII八项整理、六端点追踪、混合型及本轮Lean代码为项目原创推导；不附第三方扫描图或全文。

公式严格解析、历史陈述保护和状态计数有单测；它们能发现数据/排版不一致，不能代替上述逐条数学审查。真人教学效果尚未验证。
