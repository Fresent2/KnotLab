# 单结 Wirtinger 余子式定理：从覆盖的绝对模到单位类

**命题 `alexander-cofactor-theorem`。对有至少一个交叉的定向驯单结正则平面图，在项目的相容 Wirtinger 经线、关系字和 deck 变量约定下，删去 Fox 方阵的任意一行与任意一列所得行列式，生成绝对 Alexander 模的同一个非零零阶 Fitting 理想，因而代表同一个 Alexander 单位类；零交叉平凡结单独取此类为 1。**

这是既有命题的完整自然语言证明，原命题 ID、陈述、公式和原假设文字保留。另一项目代理已逐项独立审阅下列推导与原文定位，确认原命题的自然证明闭合，状态由 D 改为 C；真人数学审稿人数为 0。审阅记录见本轮独立数学审查文件。本文没有新增匹配该完整命题的 Lean 证明。`KnotLab.FoxCheck.check_sound` 继续只证明接受证书蕴含所提交有限代数数据正确，不能代替本页的拓扑及模论论证。

## 0. 对象、符号与依赖

取有向驯结 $K\subset S^3$，紧外部 $E=S^3\setminus\operatorname{int}N(K)$。固定基点和相容的上方接入路径。几何正经线记为 $\mu_i$，其链接数为 $+1$；程序生成元为 $x_i=\mu_i^{-1}$。使用

\[
\varphi:\pi_1(E)\longrightarrow\mathbb Z,\qquad
\varphi(x_i)=1,\quad \varphi(\mu_i)=-1,
\qquad \Lambda=\mathbb Z[t,t^{-1}].
\]

所有链群和同调都采用**左** $\Lambda$ 模，链坐标写为列向量；$t$ 是使层号增加 1 的 deck 变换。若文献把几何正经线送到另一个变量 $t_{\rm geom}$，这里的字典为 $t=t_{\rm geom}^{-1}$，必须整套矩阵同时替换。本文固定这个字典，不使用尚待证明的一般互反性来抹去变量方向。

设图有 $n>0$ 个横截双交叉，全部上下穿和方向已确定。沿单个有向分支，相邻两次下穿之间的最大弧给 $n$ 个生成元。第 $i$ 个交叉的上穿、入射下穿、出射下穿分别为 $o_i,u_i,v_i$，符号为 $\varepsilon_i\in\{1,-1\}$。标签可以重合。关系字和 Fox 矩阵为

\[
r_i=x_{o_i}^{\varepsilon_i}x_{u_i}x_{o_i}^{-\varepsilon_i}x_{v_i}^{-1},
\qquad J_{ij}=\alpha\!\left(\frac{\partial r_i}{\partial x_j}\right).
\]

行标关系，列标生成元；这里 $\alpha:\mathbb Z[F(x_1,\ldots,x_n)]\to\Lambda$ 是将 $g$ 送到 $t^{\varphi(g)}$ 的群环同态。$\varphi$ 取整数值，$\alpha$ 取 Laurent 值，二者不混用。记 $Q_{rc}=J^{\widehat r,\widehat c}$。其转置才是下文所用列向量呈示映射。

下列已有完整自然证明来自 Iteration07，本轮直接沿用而非重新列作缺口：

| 已有 ID | 此处实际使用的结论 |
|---|---|
| `wirtinger-presentation` | 由真实结图得到的呈示复形 $P\to E$ 诱导保持 $\varphi$ 的基本群同构。 |
| `wirtinger-redundant-relation` | 每个指定的交叉关系属于其余关系的正规闭包；结论包含 $n=1$。 |
| `fox-relator-consequence` | 正规后果在交换化 Fox 微分下成为原行的 $\Lambda$ 线性组合。下文复写实际公式。 |
| `alexander-cover-chain-model` | 相容循环覆盖的 $H_1$ 是同一个左 $\Lambda$ 模，且 $\partial_2=J^{\mathsf T}$。 |
| `alexander-boundary-kernel-basis` | $\ker\partial_1$ 的差基及其明确逆坐标映射。 |

基础使用整数 Laurent 环为整环、有限行列式的多线性和伴随矩阵恒等式。证明不使用 PID 或 Smith 标准形，也不调用 `seifert-alexander-formula`、`burau-alexander-closure`、`alexander-knot-symmetry` 或 `reidemeister-theorem`。

## 1. 先识别绝对模，不能把整个 Fox 余核直接当作它

定义

\[
A_K=H_1(\widetilde E;\mathbb Z),
\]

其中 $\widetilde E$ 对应 $N=\ker\varphi$。已有覆盖链证明给出

\[
\Lambda^n\xrightarrow{J^{\mathsf T}}\Lambda^n
\xrightarrow{\partial_1}\Lambda,
\qquad
\partial_1(a_1,\ldots,a_n)=(t-1)\sum_j a_j,
\qquad
A_K\cong_\Lambda\ker\partial_1/\operatorname{im}J^{\mathsf T}.
\tag{1}
\]

这里仅需 $P\to E$ 诱导基本群同构。两个循环覆盖的基本群分别识别为同一个核 $N$；一阶 Hurewicz 给 $H_1\cong N/[N,N]$，并且选取指数 1 的环路 $x$ 后 deck 作用为 $[h]\mapsto[xhx^{-1}]$。另选这样的 $x$ 只改变一个核内共轭，在交换化上为恒等。因此该同构保持 $t$ 作用，不要求 $P$ 是整个结外部的形变收缩，也不要求 $P$ 无高阶同伦。

令 $B=\operatorname{coker}J^{\mathsf T}$。把全部覆盖顶点作为相对空间，链群的 $C_0$ 消失，故这是相对第一同调。由 $\partial_1J^{\mathsf T}=0$ 得明确正合列

\[
0\longrightarrow A_K\longrightarrow B
\xrightarrow{\overline{\partial}_1}(t-1)\Lambda\longrightarrow0.
\tag{2}
\]

固定 $c$，将 $(t-1)f$ 送到 $f[e_c]\in B$，给出一个 $\Lambda$ 线性截面：因为 $t-1$ 非零且 $\Lambda$ 无零因子，$f$ 唯一；合成 $\overline{\partial}_1$ 确为恒等。因此 $B\cong A_K\oplus\Lambda$。这里额外的自由方向是可以直接定位的，完整 $J$ 的零行列式并不表示 Alexander 多项式为零。相对外部模和相对呈示复形模也相同：它们的相对同调长正合列中，绝对 $H_1$、顶点集 $H_0$ 和连通覆盖 $H_0$ 的映射均为同构，直接追逐正合列得到中间同构。

## 2. 删任意一行确实保持边界像

固定欲删除的关系 $r_r$。已有平面冗余证明在施加任何关系前构造了自由群中的关系恒等式，因此可把 $r_r$ 写成

\[
r_r=\prod_{k=1}^q w_k r_{i_k}^{\eta_k}w_k^{-1},
\qquad i_k\ne r,\quad \eta_k\in\{1,-1\}.
\]

令 $\overline D=\alpha\circ D$ 表示先作左 Fox 微分再施 $\alpha$。每个 $r_i$ 的指数和为 0，即 $\alpha(r_i)=1$。乘积、逆元和共轭公式逐项给

\[
\overline D(r_i^{-1})=-\overline D(r_i),\qquad
\overline D(wr_iw^{-1})=t^{\varphi(w)}\overline D(r_i).
\]

第二式中含 $\overline D(w)$ 的两项因 $\alpha(r_i)=1$ 恰好消去；整段共轭因子的评价也为 1，所以外层乘积没有额外前缀。故

\[
J_{r,*}=\sum_{k=1}^q\eta_k t^{\varphi(w_k)}J_{i_k,*}.
\tag{3}
\]

被删行在其余行张成的子模内。删行前后在 $C_1$ 的边界像相等，因此式 (1) 中可把 $J$ 换成 $J^{\widehat r,*}$。这一步依靠**任一几何关系的正规冗余**；仅知所有行的坐标和为零并不足够。Fox II 的 §2，印刷 p.199，正是此三种关系操作的原始出处；这里已经给出当前变量下的完整推导。

## 3. 删列是对边界核的可逆坐标变换

Fox 基本恒等式给 $(t-1)\sum_jJ_{ij}=0$，整环性推出每行坐标和为 0。对任意所选列 $c$，定义

\[
b_j=e_j-e_c\quad(j\ne c),\qquad
\Psi_c:\Lambda^{n-1}\longrightarrow\ker\partial_1,
\quad(q_j)_{j\ne c}\longmapsto\sum_{j\ne c}q_jb_j.
\]

其逆为丢弃第 $c$ 个坐标。因为核中 $a_c=-\sum_{j\ne c}a_j$，丢弃后可唯一恢复；检查其余坐标又直接证明独立性。于是

\[
\partial_2(d_i)=\sum_{j\ne c}J_{ij}b_j\quad(i\ne r),
\qquad
A_K\cong_\Lambda\operatorname{coker}(Q_{rc}^{\mathsf T}).
\tag{4}
\]

这是每个 $(r,c)$ 都成立的 $(n-1)\times(n-1)$ 方阵呈示。没有将 $\operatorname{coker}Q$ 和 $\operatorname{coker}Q^{\mathsf T}$ 混同；后续仅使用二者行列式相等。$n=1$ 时这里为零模的空基与 $0\times0$ 呈示。

## 4. 需要的代数引理：Fitting 理想不依赖有限呈示

下面在任意含幺交换环 $R$ 上证明，因而无需假设 $R$ 是整环或 PID。设有限呈示

\[
R^s\xrightarrow{M}R^m\xrightarrow{q}H\longrightarrow0.
\]

列是关系。记 $I_k(M)$ 为全部 $k\times k$ 子式生成的理想；$I_0(M)=R$，尺寸不足时 $I_k(M)=0$。定义候选

\[
\operatorname{Fitt}_\ell(H;M)=I_{m-\ell}(M)\quad(0\le\ell<m),
\qquad \operatorname{Fitt}_\ell(H;M)=R\quad(\ell\ge m).
\]

本命题最终只需要 $\ell=0$，同时核对一般下标是为了准确对应完整 Fox 相对矩阵的第一初等理想。

### 4.1 同一组生成元，更换关系集

固定满射 $q$。若矩阵 $M,M'$ 的列均生成 $\ker q$，每个 $M'$ 列是 $M$ 列的有限线性组合，故存在矩阵 $U$ 使 $M'=MU$；反向也有 $M=M'V$。对任意选定 $k$ 行与 $k$ 列，把 $MU$ 的各列展开为 $M$ 列的线性组合，再用行列式多线性展开。含两个相同原列的项为零；将剩下的互异列按顺序整理，每项是一个 $M$ 的 $k$ 阶子式乘某个 $R$ 元素。因此 $I_k(M')\subseteq I_k(M)$，反向同理，相等。

这包括添加后果关系、删除已是其余列组合的关系；不要求两份关系列表等长。任意可逆目标基变换也保持 $I_k$：先对行作同样的多线性展开得一个包含，再对逆矩阵得另一个。可逆关系基变换同理。

### 4.2 添加一个由旧生成元表达的新生成元

若新生成元 $y\in H$ 表示为 $q(a)$，其中 $a\in R^m$，扩大的生成元满射是 $(u,v)\mapsto q(u)+q(a)v$。其核恰由旧关系列 $(M_j,0)$ 和新定义关系 $(-a,1)$ 生成：核元素 $(u,v)$ 减去 $v(-a,1)$ 后为 $(u+av,0)$，其首分量在 $\ker q$。呈示矩阵为

\[
\begin{pmatrix}M&-a\\0&1\end{pmatrix}.
\]

左乘可逆矩阵 $\begin{pmatrix}I&a\\0&1\end{pmatrix}$ 得 $\operatorname{diag}(M,1)$。旧 $k=m-\ell$ 阶子式全部可加上末行末列，成为新 $(k+1)$ 阶子式。反过来，新 $(k+1)$ 阶子式若同时包含末行末列，就是旧 $k$ 阶子式的正负；只包含其一便为零；两者都不含时，是 $M$ 的 $(k+1)$ 阶子式，沿一行展开属于 $I_k(M)$。故

\[
I_{m+1-\ell}(\operatorname{diag}(M,1))=I_{m-\ell}(M).
\tag{5}
\]

若 $\ell\ge m$，按 $I_0=R$ 及单位块同样得到理想 $R$。因此添加或删除这样的生成元—定义关系对保持各阶候选理想。特别对零阶，任何非零最大子式都必须取单位块，从而直接回到旧最大子式。

### 4.3 任意两份有限呈示的共同生成元比较

设另一份呈示为 $R^{s'}\xrightarrow{M'}R^{m'}\xrightarrow{q'}H\to0$。对 $q'$ 的每个生成元选择通过 $q$ 的提升，组成 $L:R^{m'}\to R^m$，满足 $qL=q'$。考虑共同满射

\[
Q:R^m\oplus R^{m'}\longrightarrow H,
\qquad Q(u,v)=q(u)+q'(v).
\]

其核由列 $(M_j,0)$ 和 $(-Le_a,e_a)$ 生成：对核元素 $(u,v)$，减去 $(-Lv,v)$ 后为 $(u+Lv,0)$，恰落入旧核。所以从 $q$ 出发逐一添加 $q'$ 的生成元及其定义关系，确实得到 $Q$ 的一份有限呈示；对 $q'$ 作对称构造，也得到同一个 $Q$ 的另一份有限呈示。第 4.2 节保证前后理想不变，第 4.1 节保证固定 $Q$ 下两份关系列表给相同理想。由此候选只依赖 $H$，记为 $\operatorname{Fitt}_\ell(H)$。

这既证明呈示不变性，也覆盖相同模的不同基、生成元数和关系数。它不依赖“任何同构呈示都只差同阶方阵的左右可逆变换”这一过强断言。参见 Stacks Project，Lemma 15.8.2，Tag 07Z8；本节用共同生成元显式证明所需有限情形，没有把该引理名称当作未展开的证明。

## 5. 合法群呈示操作如何接入上述模论

在同一自由群生成元下，添加正规后果关系的 Fox 行由式 (3) 给出；取逆、共轭和在两个关系之间作乘法分别给负号、$t^k$ 倍和加行。这些都保持相应关系子模，落在第 4.1 节范围内。

添加群生成元 $y=w(x_1,\ldots,x_n)$ 时，必须运输指数。为允许反复作此操作，记当前旧生成元的整数指数为 $m_j=\varphi(x_j)$；初始标准Wirtinger情形全部 $m_j=1$。令 $m=\varphi(w)$，新生成元满足 $\varphi(y)=m$，**不能擅自仍令每个新生成元都映到 1**。添加关系 $s=yw^{-1}$。其交换化 Fox 行是

\[
\bigl(-\overline D_1w,\ldots,-\overline D_nw,1\bigr),
\]

旧关系对新列的导数为 0。这里 $-\overline D_jw$ 来自
$\overline D_j(yw^{-1})=t^m(-t^{-m}\overline D_jw)$，并非遗漏前缀。覆盖一胞腔的新基取

\[
e'_y=e_y-\sum_j\overline D_jw\,e_j.
\]

这是三角可逆基变换。当前第j类旧边的边界是 $t^{m_j}-1$。Fox 基本恒等式给 $\sum_j\overline D_jw(t^{m_j}-1)=t^m-1$，所以 $\partial_1e'_y=0$，而新增二胞腔的边界恰为 $e'_y$。因此链复形分裂增加一个 $\Lambda\xrightarrow{1}\Lambda$ 的二维—一维可缩块，绝对 $H_1$ 不变；在有限模呈示中就是第 4.2 节的单位稳定化。删除该定义生成元是逆过程。

这逐一说明实际生成元、关系和矩阵怎样改变。Fox II，§1–2，Theorem (1.1) p.198、(2.1) p.200 给出 Tietze 与 Jacobian 的经典完整背景；本页的呈示不变性已由第 4 节独立证明，不需要另假设任意图之间有已形式化的 Reidemeister 序列。

## 6. 单结的几何条件给出非零性：在 $t=1$ 看见一条循环

由项目关系字的直接 Fox 微分，允许 $o_i,u_i,v_i$ 重合时仍有

\[
J_{i,*}=(1-t^{\varepsilon_i})e_{o_i}
+t^{\varepsilon_i}e_{u_i}-e_{v_i},
\qquad J_{i,*}(1)=e_{u_i}-e_{v_i}.
\tag{6}
\]

沿有向结遍历每一次下穿。每个生成弧从一次下穿出发、到下一次下穿结束，因此在以生成弧为顶点、以交叉处“入弧接出弧”为有向边的图上，每点一入一出；由于原输入只有一个分支，遍历到全部 $n$ 个顶点和 $n$ 条边，是一条有向循环。此关联图不是结的投影四价图，也不是 Seifert 圈图。式 (6) 正是它的负关联矩阵。

删去任意一条边 $r$，得到覆盖全部 $n$ 个顶点的路径树。再删去任意顶点列 $c$，把该点当根。其约化关联矩阵的行列式为 $\pm1$：若 $n\ge2$，树有一个不等于根的叶点；对应列只含一个 $\pm1$，沿该列展开后删去这片叶和边，得到较小树的同一问题。归纳最终到一个根、没有边的 $0\times0$ 矩阵，其行列式为 1。$n=1$ 时循环为单个自环，$J(1)=(0)$，任删行列直接得到相同的空矩阵基例。因此

\[
\det Q_{rc}(1)=\pm1,
\qquad\det Q_{rc}\ne0.
\tag{7}
\]

这证明任一余子式非零，并证明其整数系数公因子为 1。伴随矩阵恒等式
$Q_{rc}^{\mathsf T}\operatorname{adj}(Q_{rc}^{\mathsf T})=(\det Q_{rc})I$
还说明此非零行列式杀掉整个余核，所以 $A_K$ 是有限呈示挠 $\Lambda$ 模。没有利用一般互反性，也没有把一次具体矩阵计算当作所有单结的证明。

## 7. 方阵呈示的行列式生成阶理想，所有选择只差单位

式 (4) 的呈示具有 $n-1$ 个模生成元与同样多的关系。它恰有一个最大阶子式，故

\[
\operatorname{Fitt}_0(A_K)
=\bigl(\det Q_{rc}^{\mathsf T}\bigr)
=\bigl(\det Q_{rc}\bigr)\ne(0).
\tag{8}
\]

第 4 节证明左边与所有有限呈示的选择无关。因而对任意另外的 $(r',c')$，两个非零行列式 $f,g$ 生成同一理想。写 $f=ag$、$g=bf$，得 $(1-ab)f=0$；$\Lambda$ 是整环且 $f\ne0$，所以 $ab=1$，即 $a$ 是单位。

整数 Laurent 环的单位恰为 $\pm t^k$。证明是：非零 Laurent 多项式的最高、最低指数在乘法下分别相加，因为极端系数乘积非零；若 $fg=1$，两者指数宽度都必须为 0。于是 $f=ct^k$、$g=dt^{-k}$，整数系数满足 $cd=1$，所以 $c=d=\pm1$。因此

\[
\det Q_{r'c'}=\pm t^k\det Q_{rc}.
\tag{9}
\]

这不是说 $\Lambda$ 的所有理想均为主理想。本题的零阶 Fitting 理想为主理想，是因为已构造了这个特定模的方阵呈示。作为反例，$(2,t-1)$ 是非主理想：若有生成元，它须同时整除 2 和 $t-1$。按刚才的指数宽度论证，2的因子只能是 $ct^k$ 且整数c整除2；若c为±2就不能整除系数为1的 $t-1$，故只能是单位；但 $t\mapsto1$ 后再模 2 的环同态把这个理想送到 0，故它不是全环。

对于有限呈示挠模，通常把零阶 Fitting 理想的所有生成子式的最大公因子（只取到单位）称为模的阶；$\Lambda$ 是唯一分解环，因为它由 $\mathbb Z[t]$ 局部化于 $t$ 得到。这里不需对一个非主理想强行找生成元：式 (8) 已给主理想，其最大公因子就是该行列式。**本项目的 Alexander 单位类正是绝对 Alexander 模的这个阶**。若采用完整 Fox 相对矩阵的传统第一初等理想定义，也完全一致：将 $C_1$ 换成 $(b_j)_{j\ne c},e_c$ 基，删掉冗余关系列后，$B$ 的呈示矩阵是上方 $Q_{rc}^{\mathsf T}$、下方一行 0。其全部 $n-1$ 阶子式仅有省略零行的一项可能非零，故

\[
\operatorname{Fitt}_1(B)=\operatorname{Fitt}_0(A_K)
=\bigl(\det Q_{rc}\bigr).
\]

Fox II §4 的“第 $d$ 初等理想”以**行标关系**矩阵的“列数减 $d$”阶子式定义；故本处 $B$ 用第 1 阶，$A_K$ 用第 0 阶，不可无说明地互换下标。

## 8. 为什么所得单位类属于结，而不依赖选图

绝对模由配对 $(E,\varphi)$ 的覆盖同调定义。保持有向结的环境同痕在外部诱导同胚，运输相同的逆正经线指数 $\varphi$，并提升为交换 deck 作用的覆盖同胚。因此诱导 $\Lambda$ 模同构。第 4 节使其零阶 Fitting 理想不变，第 7 节把每一张有效标准 Wirtinger 图的任意余子式识别为这个相同理想的非零生成元，得到原命题的全部选择无关性及拓扑意义。

这条论证通过覆盖模直接比较，不需要本项目仍未闭合的一般 Reidemeister 完备性。改变 deck 方向时得到 $t\mapsto t^{-1}$ 的变量变换；本文没有进一步证明在固定变量下这种反演仍只差一个单位。一般互反性、Seifert 呈示、Burau 闭包公式仍保留各自尚缺的证明。

## 9. 零交叉平凡结的独立边界约定

零交叉正则单结图为一条平面简单闭曲线，已有 Wirtinger 证明的零交叉部分用平面 Jordan–Schoenflies 识别它为平凡结。其群呈示是 $\langle x\mid\ \rangle$，保留一个经线生成元、没有关系；不能建成空生成元的平凡群。覆盖链是

\[
0\longrightarrow\Lambda\xrightarrow{t-1}\Lambda.
\]

乘 $t-1$ 单射，所以 $A_U=0$。零模的方阵呈示为 $\Lambda^0\to\Lambda^0$，零阶 Fitting 理想为全环，空行列式为 1。因此定义 $\Delta_U\doteq1$。程序中“空行列式为 1”实施的是这条已写明的数学约定，而不是对一个不存在的 $0\times0$ Fox 方阵硬删行列。

## 10. 可以推出什么，以及仍不能推出什么

已完成的推导包含：任意合法删行列的绝对模方阵呈示；各阶 Fitting 理想的有限呈示不变性；实际 Tietze 操作的 Fox 行和可缩块；单结余子式非零及在 1 取 $\pm1$；所有余子式的 $\pm t^k$ 单位等价；零交叉边界情形；同图和不同有效图的模阶识别。

一般行和为零的矩阵没有这些结论。例如

\[
\begin{pmatrix}2&-2\\3&-3\end{pmatrix}
\]

的各行和均为零，但其一阶余子式含 2 与 3，二者不相差 Laurent 单位。缺少的是本文真实 Wirtinger 几何、任一行的正规冗余与单分支循环条件。

本文不推出一般多分支链环的同一删行列定理，不推出任意有限群呈示的任意余子式都代表此阶，不证明 Alexander 模由其阶完全分类，也不完成中心化、反演对称的普遍归一化定理。`alexander-knot-symmetry` 的“在 1 取值”部分在本页单位类层面已获得证明，其完整原陈述仍含一般互反性，故该既有条目不能仅据此改为完整。Fox 的软件预算与上述数学量词分开：实时证书仍限单结 6 交叉、5 阶余子式和 256 KiB；数学命题对任意有限交叉数成立。

## 11. 本轮一手核读与证明出处

| 作品 | 本轮实际核读定位 | 使用范围 |
|---|---|---|
| R. H. Fox, *Free Differential Calculus. II. The Isomorphism Problem of Groups*, Annals of Mathematics 59(2), 1954, 196–210 | §1 pp.197–198，Theorem (1.1)；§2 pp.199–202，尤其 p.199 三种关系微分与 p.200 Theorem (2.1)；§4 pp.204–205，定义与 (4.1) | 关系与生成元操作、交换化矩阵、初等理想的下标和不变性；本页给出当前对象的自足有限证明。 |
| The Stacks Project, §15.8, Lemma 15.8.2 (Tag 07Z8)，及 Definition 15.8.3 | 2026-12-05 实际读取官方当前正文；HTML 无印刷页码，以永久 tag 定位 | 有限模呈示的 Fitting 理想；本页只需有限呈示，并给出共同生成元证明。 |
| Ozsváth–Stipsicz–Szabó, *Grid Homology for Knots and Links*, 既有作者预版 | 本轮重新读取作者公开版 §11.5 pp.199–201、Remark 11.5.1、Proposition 11.5.2 与 §11.5.1 Theorem 11.5.5 / Corollary 11.5.6 | 绝对/相对模及现代 Alexander 定义的字典；不把书中转引的证明冒称本轮新证明。 |

原文入口：[Fox II](https://webhomes.maths.ed.ac.uk/~v1ranick/papers/fox2.pdf) · [Stacks 07Z8](https://stacks.math.columbia.edu/tag/07Z8) · [作者版 Grid Homology](https://web.math.princeton.edu/~petero/GridHomologyBook.pdf)。只保存链接、定位、阅读记录与本项目原创解释；不随包分发原论文全文或原图。

复核记录、实际三个结的全部余子式实验、状态决定及剩余 Lean 命题分别在本目录审查文件与 `evidence/iteration-09/research/` 登记。有限算例用于检验约定和实现，不作为上述一般证明的归纳基础。没有真人数学审稿或教学试用；代理独立审阅会明确署为代理。
