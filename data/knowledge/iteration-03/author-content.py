"""Original Iteration 03 course authoring. Writes fragments only; never overwrites canonical data."""
import json
from pathlib import Path
OUT=Path(__file__).parent

def ref(s,l,support):return {'sourceId':s,'locator':l,'supports':support}
H='hatcher-algebraic-topology-2002'; C='calegari-three-manifolds-ch0-2024'; F='calegari-floer-2023'; M='martelli-geometric-topology-2025'; R='roberts-knotes-2015'
rloops=ref(H,'§1.1，印刷 pp.25–28；§1.2，Theorem 1.20，pp.43–46','基点闭路、同伦和 van Kampen 的假设及证明机制')
rtorus=ref(H,'§1.1，Example 1.13，p.34；§1.2，Proposition 1.26，p.50','环面基本群与附加二维胞腔所杀死的正规闭包')
rh1=ref(H,'§2.A，Theorem 2A.1 及证明，pp.166–168','路径连通空间的一阶同调是基本群的交换化')
rmv=ref(H,'§2.2，Mayer–Vietoris 序列，pp.149–152','把粘合的拓扑问题转成同调正合序列')
rext=ref(M,'§11.2.3，pp.348–349；§11.3.1，Proposition 11.3.1、Corollary 11.3.2，p.355','紧纽结外部、经线生成同调、首选纬线的唯一性')
rper=ref(F,'§1.1.1–1.1.3，pp.1–3','Alexander 对偶、边界同调、经纬线和手术斜率')
rwirt=ref(R,'§8.4，Theorem 8.4.4 及证明，pp.125–126；Exercise 8.4.25，p.129','从弧与交叉构造群表示，以及交换化练习')
rcwirt=ref(C,'§2.5，Example 2.11，pp.21–22','三叶结的 Wirtinger 表示与外围曲线；本项目重新标记生成元')
rslope=ref(C,'§2.4，pp.17–18','环面整数坐标、可延拓映射和 p/q 手术约定')
rfill=ref(M,'§10.1.1，pp.305–306；§11.3.3，pp.356–358','Dehn 填充由被杀死的本原斜率确定')
rhom=ref(M,'§11.3.3，Proposition 11.3.9 及证明，pp.357–358','单结 p/q 手术后第一同调的推导')
rexamples=ref(F,'§1.1.3，Examples 1.2–1.3，p.3','平凡结手术与三叶结同调球的对照')
rlens=ref(C,'§2.4，Examples 2.5–2.6，pp.18–19','本课程透镜空间命名和 ±1 平凡结手术')
rhandles=ref(F,'§1.1.4，Lemma 1.5 及证明，pp.3–4','整数手术、四维二柄及交叉形式的链接矩阵')
rkirby=ref(F,'§1.1.5，p.4','柄滑动的标架变化和链接矩阵的行列变化')
rlw=ref(M,'§11.3.5，Theorem 11.3.15 及证明，pp.359–360','Lickorish–Wallace 定理的 Heegaard 分解与 Dehn twist 证明路线')

def sec(id,title,kind,body,formula=None,refs=None):
 d={'id':id,'title':title,'kind':kind,'body':body}
 if formula:d['formula']=formula
 if refs:d['references']=refs
 return d

def step(title,text,formula=None,basis=None):
 d={'title':title,'text':text}
 if formula:d['formula']=formula
 if basis:d['basis']=basis
 return d

def ex(q,h,a):return {'question':q,'hint':h,'answer':a}

def figure(c,*panels):return {'caption':c,'panels':list(panels)}

def lesson(id,title,node,target,body,objectives,prereqs,sections,question,answer,formula,basis,refs,experiment,worked,exercises,pitfall):
 return {'id':id,'title':title,'node':node,'target':target,'body':body,'objectives':objectives,'prerequisites':prereqs,'sections':sections,'question':question,'answer':answer,'formula':formula,'basis':basis,'lean':[],'action':'打开本课实验','references':refs,'evidence':{'kind':'literature','scope':basis},'experiment':experiment,'workedExample':worked,'exercises':exercises,'pitfall':pitfall}

lessons=[]
lessons.append(lesson('loops-and-gluing','闭路、同伦与粘合：环面从哪里来','van-kampen','topology',
 '从结图走向手术，首先要分清研究的是哪条曲线、它能在哪里运动，以及粘合允许添加什么关系。本课以“正方形粘成环面”为贯穿例，把基本群的几何定义接到可实际计算的群表示。',
 ['区分路径同伦、结的同痕和空间同胚','说出 van Kampen 定理在二开集情形的完整假设','从环面的二维胞腔读出交换子关系，并解释实心环面只留一个生成元'],[],[
 sec('three-equivalences','先分清三种“变形”','definition','基点闭路是连续映射 α:[0,1]→X，满足 α(0)=α(1)=x₀。路径同伦要求变形全过程固定两个端点，却允许闭路穿过自身；它始终不能穿过被排除的纽结 K。结的同痕要求每一时刻仍是嵌入圆；环境同痕进一步由整个环境空间的一族同胚推动。单个同胚只描述两空间的对应，不自动给出连接它与恒等映射的变形。因此，把三叶结当作 S³ 中的普通闭路缩成一点，不能证明它作为嵌入圆是平凡结。',refs=[rloops]),
 sec('pi-one','基本群把可拼接的闭路变成代数','definition','π₁(X,x₀) 的元素是固定基点的闭路同伦类；乘法先走第一条路再走第二条路，逆元倒着走，单位是常值路。改变走路速度给出结合律所需的重参数同伦。基点沿一条路径移动时会产生同构；不同选择可能相差内自同构，所以写具体经纬线字时仍须固定通往基点的路径。',r'\pi_1(X,x_0)=\{\text{based loops}\}/\simeq', [rloops]),
 sec('van-kampen-statement','van Kampen：粘合带来哪些关系','theorem','设 X=U∪V，U、V 是道路连通开集，U∩V 也道路连通，且基点 x₀ 位于交集中。令 $i_U$、$i_V$ 是从交集到两部分的包含诱导映射，则 π₁(X,x₀) 是 π₁(U)*π₁(V) 对所有 $i_U(w)i_V(w)^{-1}$ 的正规闭包取商。用带边界的流形粘合时先加领圈，使闭块可替换成满足这些假设的开邻域。',r'\pi_1(X)\cong\frac{\pi_1(U)*\pi_1(V)}{\langle\!\langle i_U(w)i_V(w)^{-1}:w\in\pi_1(U\cap V)\rangle\!\rangle}',[rloops]),
 sec('van-kampen-proof','证明机制：为什么是正规闭包','proof','证明思路分两步。把任意闭路的参数区间细分到每段落在 U 或 V 中，再用交集内的路径把分段端点接回基点，便得到来自两部分的群元素之积，说明满射。若该积在 X 中零同伦，把同伦方形细分成小格，使每格落入 U 或 V。相邻格共享的边相消；改变所属部分时，只增加交集在两侧的像相等这一关系。通往基点的连接路径让这些关系以共轭形式出现，故核恰是正规闭包。这里解释了完整证明的机制；细分存在性与各次消去的严格组织采用 Hatcher 的原证明，不把这一段标成 Lean 中的拓扑定理。',refs=[rloops]),
 sec('torus-from-square','环面：一个交换子关系足够','example','正方形先粘起四个顶点和两对边，得到含 μ、λ 两圈的楔和，其基本群是自由群 F(μ,λ)。再贴上正方形内部这个二维胞腔；沿边界走一周读到 μλμ⁻¹λ⁻¹，于是添加 μλ=λμ。任意字可整理为 μᵐλⁿ。分别投影到两个圆，绕数给出 (m,n)，所以这种整理不会把不同整数对误认；这给出与 ℤ² 的互逆映射。',r'\pi_1(T^2)=\langle\mu,\lambda\mid\mu\lambda\mu^{-1}\lambda^{-1}=1\rangle\cong\mathbb Z^2',[rtorus]),
 sec('solid-torus','实心环面：把一个方向填成圆盘','proof','D²×S¹ 可由 (z,u)↦((1−t)z,u) 形变收缩到 {0}×S¹。边界上的 ∂D²×{u₀} 是经线，它在实心环面内界定一个圆盘，因此基本群中为单位；{z₀}×S¹ 的纬向曲线保留为生成元。这不是说一条经线在所有“外部”里都可缩：本课说的是它所包围的这个实心环面，纽结外部是另一块空间。',r'\pi_1(D^2\times S^1)\cong\mathbb Z,\qquad [\mu]\mapsto0,\quad[\lambda]\mapsto1',[rtorus])],
 '环面上两条基本闭路是否已经能交换？为什么？','可以。正方形内部给出交换子闭路的填充圆盘，van Kampen 把这个边界字设为单位；只保留两条圈而没有二维胞腔时则是自由群，通常不能交换。',r'\langle\mu,\lambda\mid[\mu,\lambda]=1\rangle\cong\mathbb Z^2',
 '完整给出环面群表示后的代数识别和实心环面形变收缩；van Kampen 的拓扑证明采用有定位的证明思路。Lean 代码只在实际审计后连接可覆盖的代数步骤，不等同于整个粘合定理。',[rloops,rtorus],{'kind':'peripheral','preset':'unknot'},
 {'title':'完整算例：同样两条圈，粘不粘面会改变什么','input':'把正方形水平边记 μ、竖直边记 λ，边方向分别一致。','steps':[
 step('只看一维骨架','两个顶点识别后的圈可以按任意顺序拼接，尚没有使两者交换的关系。',r'\pi_1(S^1\vee S^1)=F(\mu,\lambda)'),
 step('加入二维内部','定向走边界得到一个交换子字；附加圆盘恰把其正规闭包杀死。',r'\mu\lambda\mu^{-1}\lambda^{-1}=1'),
 step('整理具体闭路','先使用交换律移动各类字母，再做相邻逆元消去。',r'\mu^2\lambda\mu^{-1}\lambda^3=\mu\lambda^4\longleftrightarrow(1,4)'),
 step('比较两种填充','把 μ 填成圆盘留下 λ；把 λ 填成圆盘留下 μ。必须记录杀死的是哪条边界曲线。',r'\mathbb Z^2/\langle(1,0)\rangle\cong\mathbb Z')],
 'conclusion':'群表示记下了被粘入的二维信息；能否交换由关系决定，不能从画了两条圈直接猜。',
 },[ex('在两圆楔和中能否把 μλμ⁻¹λ⁻¹ 消成空字？','自由群只消去相邻的逆字母；检查首尾以外每一对相邻字母。','不能，它是非空约化字。加上环面的二维胞腔之后才变为单位。'),ex('一条闭路在 S³ 中可缩，为什么它在 S³∖K 中可能不可缩？','允许同伦的空间不同；想一想经线缩成圆盘时是否穿过 K。','在 S³ 中同伦可经过 K；在补空间里禁止。纽结经线在补空间有非零链接数，不能缩成一点。'),ex('π₁ 的同伦是否要求每条中间闭路都是嵌入？','回顾闭路是连续映射，而不是嵌入映射。','不要求，可自交、可重复走。结的同痕却要求每时每刻保持嵌入。')],
 '“圈可缩”总要说明在哪个空间中；不要把普通路径同伦当成结的同痕。'))

lessons.append(lesson('abelianization-homology','从群表示到第一同调：保留多少信息','abelianization-h-one','topology',
 '手术后同调的计算看起来像整数线性代数，是因为第一同调正好保留基本群的交换部分。先学会把关系写成指数和，再理解这一步为什么会主动丢失非交换信息。',
 ['用交换化的泛性质解释“让所有元素交换”','把有限群表示变成整数关系矩阵','完整算出三叶表示的交换化，并说明为何不能据此识别纽结'],['based-loops','van-kampen'],[
 sec('abelianization-definition','交换化是带有泛性质的商群','definition','对群 G，交换子子群 [G,G] 由所有 aba⁻¹b⁻¹ 生成，且在共轭下保持不变，因此是正规子群。定义 Gᵃᵇ=G/[G,G]。若 f:G→A 是到交换群的同态，每个交换子的像都为单位，于是 f 唯一经由商映射分解。这说明交换化是强制交换后保留尽量多信息的构造。',r'G^{\mathrm{ab}}=G/[G,G],\qquad \mathrm{Hom}(G,A)\cong\mathrm{Hom}(G^{\mathrm{ab}},A)',[rh1]),
 sec('hurewicz-one','第一维 Hurewicz 定理','theorem','若 X 道路连通，把基点闭路看成奇异一维循环，得到自然同态 h:π₁(X,x₀)→H₁(X;ℤ)。它满射，核恰为交换子子群，所以 H₁(X;ℤ)≅π₁(X,x₀)ᵃᵇ。道路连通条件用于把分散在不同位置的循环接到同一个基点；本课始终用整数系数。',r'H_1(X;\mathbb Z)\cong\pi_1(X,x_0)^{\mathrm{ab}}',[rh1]),
 sec('hurewicz-mechanism','证明机制：闭路怎样变成链','proof','路径同伦的方形可剖成两个三角形，说明同伦闭路相差一个二维边界；一个三角形又说明拼接 fg 与链和 f+g 同调，所以 h 定义良好且是同态。任意一维循环可把首尾相接的边接成闭路，再选通往基点的路径，得到满射。交换子在交换的同调群里显然为零。反向包含需要把一个边界二维链的三角形边配对，并把各顶点接到基点；每个三角形的边界关系在交换化中为零，从而原闭路在 Gᵃᵇ 中也为零。最后这一链级构造的严密版本见 Hatcher pp.166–167；本项目不宣称它已经整体形式化。',refs=[rh1]),
 sec('exponent-matrix','从关系字到整数矩阵','theorem','设 G=⟨g₁,…,gₙ|r₁,…,rₘ⟩。交换化后，rᵢ 只留下每个生成元的总指数；若把这 n 个整数作为矩阵的一列，则 Gᵃᵇ≅ℤⁿ/im A。理由是自由群的交换化为 ℤⁿ，而正规闭包中的共轭在交换群中不改变关系向量。只看矩阵的实数秩会漏掉有限挠群；需要整数初等变换或 Smith 标准形。',r'G^{\mathrm{ab}}\cong\mathbb Z^n/A\mathbb Z^m',[rh1,ref(R,'§8.3，Exercises 8.3.15–8.3.16，p.124','表示的交换化和到交换群的同态')]),
 sec('trefoil-abelian-proof','完整证明：三叶关系的交换化是 ℤ','proof','暂把 G=⟨x,y|xyx=yxy⟩ 当作一个代数给定的群；下一章会从三叶结图推出它。在交换化中用加法记号，关系成为 2[x]+[y]=[x]+2[y]，即 [x]=[y]，所以 Gᵃᵇ 由一个元素生成。还不能立即断言它无挠：把 x、y 同时送到整数 1，原关系两侧都送到 3，因此得到 G→ℤ，继而得到 Gᵃᵇ→ℤ。它与 n↦n[x] 的复合双向都是恒等，故 Gᵃᵇ 正是无限循环群。',r'\langle x,y\mid xyx=yxy\rangle^{\mathrm{ab}}\cong\mathbb Z',[rwirt,rh1]),
 sec('information-loss','同调刻意忘记了什么','example','平凡结群本来就是 ℤ；三叶结群有非交换的置换群像，例如 x↦(12)、y↦(23) 满足辫关系却不交换。两者交换化都为 ℤ。第一同调相同不能推出群同构，更不能推出空间同胚或纽结等价。这正是后面同一个分子 p 的不同手术可能具有相同 H₁ 的原因。',refs=[rwirt])],
 '所有生成元在交换化中相等，是否已足够证明群是 ℤ？','还不够：也可能留下一个有限阶关系。需要构造到 ℤ 的同态，使该生成元映到 1，并与 ℤ→Gᵃᵇ 互逆，才能排除挠。',r'2x+y=x+2y\quad\Longleftrightarrow\quad x=y',
 '本课完整证明给定三叶群表示的交换化及泛性质的代数应用；H₁≅π₁ᵃᵇ 的链级拓扑定理采用文献证明思路。是否已有 Lean 覆盖按实际声明逐条展示。',[rh1,rwirt],{'kind':'wirtinger','preset':'trefoil'},
 {'title':'完整算例：指数矩阵不只是求秩','input':'先研究三叶表示，再比较两个二生成元交换群。','steps':[
 step('将等式移到一边','把 xyx=yxy 写成关系字 xyxy⁻¹x⁻¹y⁻¹，x、y 的总指数分别为 1、−1。',r'A=\begin{pmatrix}1\\-1\end{pmatrix}'),
 step('做整数基变换','关系向量是本原向量，可以补成 ℤ² 的基；商掉它留下一个自由生成元。',r'\mathbb Z^2/\langle(1,-1)\rangle\cong\mathbb Z'),
 step('检查有限例','diag(2,4) 表示 2a=0、4b=0，商是 ℤ/2⊕ℤ/4；它有 8 个元素但没有阶为 8 的元素。',r'\operatorname{coker}\begin{pmatrix}2&0\\0&4\end{pmatrix}\cong\mathbb Z/2\oplus\mathbb Z/4'),
 step('识别不能省略的信息','diag(1,8) 也行列式为 8，却给出 ℤ/8，其中有阶为 8 的元素。相同阶数并不决定群结构。',r'\operatorname{coker}\operatorname{diag}(1,8)\cong\mathbb Z/8')],
 'conclusion':'实数秩给自由部分的秩，整数关系决定挠部分；后面的手术矩阵实验必须两者都算。'},
 [ex('交换化以后，关系 z=xyx⁻¹ 变成什么？','把群乘法改为加法，并保留逆元的负号。','[z]=[x]+[y]−[x]=[y]；共轭不改变交换化中的像。'),ex('求 ⟨a,b|a²=1,b⁴=1⟩ 的交换化。','先加入交换关系，再分别看两条指数关系。','ℤ/2⊕ℤ/4。原群是两个循环群的自由积，不能把原群也误写成直和。'),ex('三叶结和平凡结 H₁ 都为 ℤ，这能证明它们相同吗？','想一想交换化之前的群可能是否交换。','不能。三叶结群映满非交换的 S₃，而平凡结群 ℤ 的所有像都交换。')],
 '群表示中的等号不允许随意交换字母；只有明确进入交换化或同调以后才可以用整数线性代数。'))

lessons.append(lesson('exterior-peripheral','纽结外部与经纬线：把边界保留下来','meridian-longitude','topology',
 '手术并非切掉一条没有厚度的线再随意粘回；它沿一个实际的边界环面进行。为此，必须把非紧补空间换成带边界的紧外部，并为边界选定可信的经纬坐标。',
 ['区分补空间 S³∖K 与紧外部 E(K)','解释 ∂E(K)≅T²，并指出经线在哪块空间中可缩','由 Mayer–Vietoris 推出 H₁(E)=ℤ，并唯一确定首选纬线'],['van-kampen','abelianization-h-one','torus-boundary'],[
 sec('exterior-definition','对象：一条结、一个邻域和一个外部','definition','本课假设 K 是 S³ 中的定向光滑结，或等价地采用有管状邻域的驯结。取闭管状邻域 N(K)≅S¹×D²，其核心为 S¹×{0}。定义紧外部 E(K)=S³∖int N(K)，它的边界是 S¹×S¹。补空间 S³∖K 非紧，但可把穿孔的法向圆盘径向推出到其边界，从而形变收缩到 E(K)；两者有同样的基本群与同调。示意实验显示抽象法向坐标，不计算任意结的零标架曲线。',r'E(K)=S^3\setminus\operatorname{int}N(K),\qquad\partial E(K)\cong T^2',[rext]),
 sec('peripheral-definition','经线与首选纬线的精确定义','definition','经线 μ 是 ∂N(K) 上在 N(K) 中界定法向圆盘的曲线，定向使 lk(μ,K)=+1。先取任意沿核心方向一周的纬线 λ₀；另一个这样的纬线可写为 λ₀+kμ。首选纬线 λ 额外要求 lk(λ,K)=0，等价于它在 E(K) 的第一同调中为零。可以将一张 Seifert 曲面与小邻域相交，得到这条边界曲线。为避免边界诱导定向反号混淆，本课程用 ∂N(K) 的固定经纬坐标记录 pμ+qλ。',r'\operatorname{lk}(\mu,K)=1,\qquad\operatorname{lk}(\lambda,K)=0',[rper,rext]),
 sec('exterior-h-one','定理：外部一阶同调及边界映射','theorem','对于上述单分支结，H₁(E(K);ℤ) 为无限循环群，由经线像生成。边界同调映射在首选基下为 (a,b)↦a；核恰为 ℤ[λ]。这里 λ 在同调中为零，绝不意味着它在基本群中必为单位。',r'H_1(E(K))\cong\mathbb Z\langle[\mu]\rangle,\qquad i_*(a[\mu]+b[\lambda])=a[\mu]',[rext,rper]),
 sec('mv-proof','完整推导：从 Mayer–Vietoris 到经线生成元','proof','给 E 与 N 加领圈后应用 Mayer–Vietoris。因为 H₂(S³)=H₁(S³)=0，得到 H₁(T²)→H₁(E)⊕H₁(N) 是同构。H₁(N)=ℤ；μ 进入 N 的像为零，任意 λ₀ 进入 N 的像是生成元。于是该同构把第二分量的核 ℤμ 同构到 H₁(E)⊕0，故 μ 生成 H₁(E) 且无限阶。写 $i_E(\\lambda_0)=k i_E(\\mu)$，则 λ=λ₀−kμ 的像为零。任何其他与 μ 配成同样定向基的纬线都形如 λ+nμ；要继续映到零只能 n=0。这同时证明首选纬线的存在和唯一性（固定定向后）。',r'0\longrightarrow H_1(T^2)\xrightarrow{(i_E,-i_N)}H_1(E)\oplus\mathbb Z\longrightarrow0',[rmv,rext]),
 sec('surface-proof','为什么 Seifert 曲面给出零同调的纬线','proof','设 F⊂S³ 是以 K 为边界的定向 Seifert 曲面。取足够小的 N(K)，删去 F 在邻域内的领圈，得到 E(K) 内的定向曲面，其边界是 ∂N(K) 上的一条纬向曲线。因此这条曲线是 E 中二维链的边界，第一同调类为零；由刚才的唯一性，它就是首选纬线。曲面有正亏格时，这并没有给出边界曲线的填充圆盘，所以不能推出基本群中为单位。',refs=[ref(M,'§11.3.2，Definition 11.3.3、Proposition 11.3.4，pp.355–356','Seifert 曲面与首选纬线')]),
 sec('unknot-exterior','平凡结的外部：两个实心环面互换角色','example','平凡结的 E(U) 本身是实心环面。K 的首选纬线 λ 在外部界定圆盘，K 的经线 μ 却沿外部的核心方向走一周。所以“经线界定圆盘”必须注明是 N(K) 的经线还是 E(U) 自身的经线。后面的零手术把新实心环面的经线接到 λ，正是把两个实心环面的经线对接。',refs=[rext,rlens])],
 '为什么不能把三维管道上任意一条平行曲线直接叫作首选纬线？','沿管道推进时可以额外绕经线任意整数圈；这些曲线的自推离链接数不同。首选纬线必须满足零链接，或等价地在外部同调中为零。',r'\lambda_0\longmapsto\lambda=\lambda_0-k\mu',
 '在引用 Mayer–Vietoris 的前提下完整推导经线生成同调和纬线唯一性；管状邻域与 Seifert 曲面的存在依经典拓扑。抽象边界图不代表已计算任意三维模型的 preferred longitude。',[rext,rper,rmv],{'kind':'peripheral','preset':'unknot'},
 {'title':'完整算例：改正一条有三次扭转的纬线','input':'假设某条平行曲线 λ₀ 在外部同调中为 3[μ]。','steps':[
 step('读出偏差','它沿核心方向一周，确是一个纬线候选，但与 K 的链接数为 3，并非零标架。',r'i_*(\lambda_0)=3[\mu]'),
 step('消去经向扭转','保持纬向系数为 1，减去三份经线。该向量仍本原，仍可由简单闭曲线代表。',r'\lambda=\lambda_0-3\mu'),
 step('核对所需性质','由边界映射线性性，λ 的同调像为零；它与 μ 的交数没有变化。',r'i_*(\lambda)=3[\mu]-3[\mu]=0'),
 step('说明还没有证明什么','λ 界定 E 内的定向曲面，但一般不界定圆盘；此计算不能据此把纽结群中 λ 直接删去。')],
 'conclusion':'外围坐标需要同时记录边界曲线及其进入外部后的像；边界的 ℤ² 与外部的 ℤ 不是同一个群。'},
 [ex('∂E(K) 的 H₁ 是 ℤ²，E(K) 的 H₁ 是 ℤ。失去哪一个方向？','沿 Seifert 曲面观察边界曲线。','首选纬线方向在包含映射下为零；经线方向留下无限循环生成元。'),ex('在任意三维流形中，一条结都能无条件选出整数零标架吗？','回顾本课用到了环境 S³ 的哪些同调群。','不能直接照搬。本课用 S³（或另行论证的整数同调球）确定首选纬线；一般环境需要额外选择或不同的外围数据。'),ex('为什么 λ 同调为零不意味着 λ 可缩？','二维链或有亏格曲面与一个圆盘有什么不同？','同调为零只要求它是二维链边界；零同伦要求有圆盘延拓。正亏格 Seifert 曲面的边界通常不满足后者。')],
 '实验中的抽象环面坐标说明经纬性质；它没有给任意空间折线自动算出 preferred longitude。'))

lessons.append(lesson('wirtinger-trefoil','三叶结的群：从三条弧写到两个生成元','trefoil-group','wirtinger',
 '一张结图不仅能计算多项式，还能把补空间的闭路组织成生成元与关系。本课沿项目的标准正两股闭辫 σ₁³ 逐处读图；弧名和交叉名与互动实验一致，可从公式反查图上的位置。',
 ['区别 PD 的盘外短弧与 Wirtinger 的长弧','从三个交叉写出三个具体共轭关系','通过可逆代数消元得到 xyx=yxy，并完整计算交换化'],['based-loops','van-kampen','meridian-longitude','abelianization-h-one'],[
 sec('wirtinger-arcs','弧生成元：每次下穿之间的一整段','definition','Wirtinger 弧是沿结从一次下穿到下一次下穿之间的最大连续段，中途可以经过上穿。每条弧取一个正向小经线，并选通向同一基点的路径，得到一个群生成元。本实验固定 σ₁³ 的三个正交叉：x 从 C₁ 下穿后经过 C₂ 上穿，直到 C₃ 下穿前；z 从 C₂ 下穿后经 C₃ 上穿到 C₁ 下穿前；y 从 C₃ 下穿后经 C₁ 上穿到 C₂ 下穿前。',refs=[rwirt,rcwirt]),
 sec('wirtinger-theorem','Wirtinger 表示定理与本例的关系','theorem','给定定向结图，取每条上述弧的经线为生成元，每个交叉给出下穿入、下穿出经线由上穿经线共轭的关系；符号取决于共同的方向和基点路径约定。所有关系给出纽结群的一个表示。对于一个连通结图，一条适当交叉关系可由其余关系推出。本实验具体读为 C₁:x=yzy⁻¹，C₂:z=xyx⁻¹，C₃:y=zxz⁻¹；不能把这一组符号不加判断套到镜像或任意图。',r'G=\langle x,y,z\mid x=yzy^{-1},\ z=xyx^{-1},\ y=zxz^{-1}\rangle',[rwirt,rcwirt]),
 sec('geometric-proof','为什么交叉处出现共轭','proof','将图的每条下穿处短段略向下压，先看上方桥弧的补空间：绕各桥的小经线给出自由群生成元。把每条下穿通道接回时相当于附加一个二维关系；追踪该通道边界，先沿基点路径绕过上穿弧，再绕入射下穿弧，最后沿相反路径退回，正产生共轭。以 van Kampen 组织这些附加得到上面的表示。这是几何证明的路线，局部交叉图和开集构造的完整论证见 Roberts Theorem 8.4.4；本实验有限预设与代数消元另作精确核对。',refs=[rwirt]),
 sec('trefoil-elimination','完整消元证明：从三元到二元','proof','用 C₂ 定义 z=xyx⁻¹，代入 C₁ 得 x=yxyx⁻¹y⁻¹；两边右乘 yx，得到 xyx=yxy。反过来，若 x、y 满足辫关系，令 z=xyx⁻¹，便恢复 C₂；把辫关系两边右乘 x⁻¹y⁻¹ 恢复 C₁。第三条也自动成立，因为 zxz⁻¹=xyxy⁻¹x⁻¹=(yxy)y⁻¹x⁻¹=y。因此添加或删除 z 只是一个可逆的生成元消去，群表示没有丢失关系。',r'\pi_1(E(3_1))\cong\langle x,y\mid xyx=yxy\rangle',[rcwirt,rwirt]),
 sec('trefoil-abelianization','交换化：为何三个经线只剩一个','proof','对每条共轭关系取交换化，C₁ 给 [x]=[z]，C₂ 给 [z]=[y]，所以三个生成元合为一个。把 x、y、z 都映到整数 1 时，三个关系全部成立；这个同态排除了任何有限阶关系。因此交换化为 ℤ，生成元就是正经线。它与上一课由 Mayer–Vietoris 得到的 H₁(E)=ℤ 完全一致，提供两条不同的推导路线。',r'H_1(E(3_1);\mathbb Z)\cong G^{\mathrm{ab}}\cong\mathbb Z',[rh1,rwirt]),
 sec('noncommuting-example','同调不够：一个真正非交换的像','example','令 x=(12)、y=(23) 是 S₃ 中的相邻换位，按同一个置换乘法约定，两侧 xyx 与 yxy 都是 (13)，故得到三叶群到 S₃ 的满同态。两个换位不交换，所以三叶群不交换。平凡结群为 ℤ，任何像都交换，故两群不同。这一证明不需要声称某个多项式能完整分类所有纽结。下方 Lean 精确核验 xyx=yxy、xyx=(13) 和 xy≠yx；代码用 Fin 3 的标签 0、1、2 对应课文的 1、2、3。它不自动构造呈示群到 S₃ 的满同态，也不替代从结图识别基本群的拓扑论证。',r'xyx=yxy=(13),\qquad xy\ne yx',[ref(R,'§8.4，Remark 8.4.14，p.128','三叶结表示与有限群像的用途')])],
 '删掉第三条交叉关系会不会让群变大？','对本例不会。先由前两条得到 xyx=yxy，再代入 z=xyx⁻¹ 可直接算出 zxz⁻¹=y。这说明被删除关系确实冗余；不能只因为“看起来相似”而删掉任意关系。',r'z=xyx^{-1},\quad x=yzy^{-1}\quad\Longleftrightarrow\quad xyx=yxy',
 'Wirtinger 定理采用文献几何证明路线；有限标准三叶图的弧、交叉和全部关系已逐一写出。可逆消元及交换化给出完整代数证明，连接的 Lean 代码只覆盖其实际声明，不证明任意输入的图提取算法。',[rwirt,rcwirt,rh1],{'kind':'wirtinger','preset':'trefoil'},
 {'title':'完整算例：点击 C₂，再消去 z','input':'固定正两股闭辫 σ₁³；x、y、z 是最大下穿间弧，非 PD 的六条短弧。','presetId':'trefoil','steps':[
 step('从 C₂ 读局部关系','C₂ 的上穿弧为 x，入射下穿弧为 y，出射下穿弧为 z，因此这里记录 z=xyx⁻¹。',r'z=xyx^{-1}','wirtinger-presentation'),
 step('送到 C₁','C₁ 上穿弧为 y；将刚得到的 z 代入 x=yzy⁻¹。',r'x=yxyx^{-1}y^{-1}'),
 step('做可逆乘法','两侧同时右乘 yx，利用相邻逆元消去，不交换任何 x、y。',r'xyx=yxy'),
 step('核对 C₃','回代 z 后，借助唯一辫关系计算第三个共轭。',r'zxz^{-1}=xyxy^{-1}x^{-1}=y'),
 step('取交换化','用加法记号得到 2x+y=x+2y。再用总指数映到 ℤ，排除有限阶。',r'[x]=[y]=[z],\quad H_1\cong\mathbb Z')],
 'conclusion':'每一个代数等号都能回到图上的具体弧或交叉；展示范围是平凡结和这张已核对的三叶预设。'},
 [ex('在 C₁，哪条弧承担共轭生成元？','查看关系 x=yzy⁻¹ 的最外侧字母。','y 是上穿弧，z 是下穿入射弧，x 是下穿出射弧。'),ex('为什么原来的六个 PD 短弧只对应三个 Wirtinger 生成元？','Wirtinger 弧在上穿时继续，不在每个交叉端口都截断。','每条最大下穿间弧包含两段 PD 短弧，跨过一次上穿；三个下穿处将整条结分成三条这样的长弧。'),ex('不使用交换律，验证第三条关系如何由前两条得到。','先将 z 和 z⁻¹ 都用 x、y 表示，再只消相邻逆元。','zxz⁻¹=xyx⁻¹xxy⁻¹x⁻¹=xyxy⁻¹x⁻¹；由 xyx=yxy，后者为 yxyy⁻¹x⁻¹=y。')],
 '实验使用经过核对的有限预设；不是对任意空间投影自动求 Wirtinger 群的一般算法。'))

lessons.append(lesson('primitive-slopes','环面斜率：为什么必须互素','primitive-slope','dehn',
 'Dehn 填充由一条将要界定圆盘的边界曲线决定。环面上“绕几圈”必须精确到整数对，并排除同一条简单曲线被重复走过的输入；这就是本原条件的意义。',
 ['由参数曲线读出经纬绕数 p、q','用 Bézout 等式证明互素等价于不提前闭合','解释无向斜率的共同变号及零、无穷的区别'],['torus-boundary','meridian-longitude'],[
 sec('slope-definition','斜率是无向本质简单闭曲线','definition','在固定基 (μ,λ) 下，将边界环面认作 ℝ²/ℤ²。整数对 (p,q) 给出 t↦(pt,qt) mod ℤ²。它沿 μ 方向走 p 圈、λ 方向走 q 圈；两方向的正负分别控制行走方向。本原非零向量满足 gcd(|p|,|q|)=1，对应一条本质简单闭曲线。无向斜率忘掉行走方向，所以 (p,q) 与 (−p,−q) 代表同一斜率。',r'\gamma_{p,q}(t)=(pt,qt)\bmod\mathbb Z^2,\qquad\gcd(|p|,|q|)=1',[rslope,rper]),
 sec('primitive-theorem','本原性与嵌入的等价','theorem','对非零整数对 (p,q)，上述映射从 ℝ/ℤ 到 T² 是嵌入，当且仅当 gcd(|p|,|q|)=1。若公因数 d>1，它在 t=1/d 就返回起点，是本原曲线的 d 重覆盖。实验拒绝 (2,4) 作为填充输入，尽管其像与 (1,2) 的像相同，因为前者给出的参数化不是一个边界经线的嵌入。',r'\gamma_{p,q}(t)=\gamma_{p,q}(s)\Longrightarrow t-s\in\mathbb Z\quad(\gcd(p,q)=1)',[rper]),
 sec('bezout-proof','完整证明：用 Bézout 排除提前返回','proof','若 gcd(|p|,|q|)=1，取整数 a、b 满足 ap+bq=1。若两参数给出同一点，则 p(t−s) 和 q(t−s) 均为整数，从而 t−s=a·p(t−s)+b·q(t−s) 也是整数。于是 S¹ 上映射单射；由定义域紧而环面 Hausdorff，它是嵌入。反之，若 d>1 同时整除 p、q，取 t−s=1/d 得到同一点，而这个差不为整数，故不单射。零向量是常值曲线，同样不合格。',r'ap+bq=1\ \Longrightarrow\ t-s=a\,p(t-s)+b\,q(t-s)\in\mathbb Z',[rslope]),
 sec('completion','为什么一条本原经线可以补成粘合矩阵','proof','Bézout 也可写成 ps−qr=1。因此向量 (p,q) 可以补上第二列 (r,s)，形成整数行列式为 1 的矩阵；它的逆仍是整数矩阵，给出抽象坐标环面的同胚。若第一列的两个数有共同因子 d>1，任意这种行列式都被 d 整除，不可能等于 ±1。实际定向三维粘合的入、出边界具有相反的诱导定向；这里的 +1 是固定经纬坐标下的矩阵约定，不能和边界反向粘合的符号混为一谈。',r'B=\begin{pmatrix}p&r\\q&s\end{pmatrix},\qquad\det B=ps-qr=1',[rslope]),
 sec('parameter-cases','零斜率与无穷斜率是两条不同曲线','example','(0,1) 表示首选纬线 λ，记为 0；(1,0) 表示经线 μ，记为 ∞，不是一个巨大有限整数。(1,1) 是 μ+λ；(5,2) 是 5μ+2λ。输入共同变号不改变无向斜率，单独变号通常会改变。对 (5,2)，可选第二列 (2,1)，因为 5·1−2·2=1。',r'(0,1)\mapsto0,\quad(1,0)\mapsto\infty,\quad(5,2)\mapsto5/2',[rslope])],
 '为什么不把 (2,4) 静默约分，然后当作合法原输入？','几何图像可以说明其像对应 (1,2)，但输入所声称的经线走了两遍，不能是边界同胚下的嵌入经线。因此先明确报非本原；学生主动选择 (1,2) 后才获得另一个合法填充参数。',r'\gcd(2,4)=2\ne1',
 '本原曲线与 Bézout 补基的中文证明完整给出；整数代数部分可由 Lean 单独审计。环面同胚分类和对任意嵌入曲线的分类使用经典文献，不由本实验的折线动画证明。',[rslope,rper],{'kind':'dehn','p':5,'q':2},
 {'title':'完整算例：5/2 的曲线与补基','input':'经向坐标水平、纬向坐标竖直；对边同向识别。','steps':[
 step('先验证输入','Euclid 算法给 gcd(5,2)=1，因此这是允许的本原斜率。',r'5=2\cdot2+1'),
 step('追踪基本方形','沿 (5t,2t) 在平面上前进；每跨过整数边便从已识别的对边继续，t=1 返回起点。图中每段只是同一条闭曲线的切片。',r'\gamma(t)=(5t,2t)\bmod\mathbb Z^2'),
 step('给出完整整数基','选 r=2、s=1，矩阵及其整数逆同时可直接检查。',r'\begin{pmatrix}5&2\\2&1\end{pmatrix}^{-1}=\begin{pmatrix}1&-2\\-2&5\end{pmatrix}'),
 step('读进入外部后的关系','在首选纬线同调为零的前提下，填充添加 5[μ]+2[λ]=5[μ]=0。',r'H_1(M_{5/2}(K))\cong\mathbb Z/5')],
 'conclusion':'同一个 (p,q) 同时控制曲线、本原验证、粘合经线与同调关系；显示同调不构成三维几何重建。'},
 [ex('给 (3,2) 找一组 r、s，使 ps−qr=1。','试取 s=1。','r=1、s=1 可行，因为 3·1−2·1=1。'),ex('在 (2,4) 曲线中首次返回起点是什么时刻？','同时检查 2t 与 4t 什么时候都是整数。','t=1/2。它重复走过本原方向 (1,2)，所以不是 S¹ 的单射参数化。'),ex('为什么 (0,0) 不是零手术？','零手术的“零”是有理数 0/1，而不是零向量。','(0,0) 给常值曲线；零手术用 (0,1)，杀死首选纬线。')],
 '环面图上的绕数不是纽结本身的交叉数；非本原输入没有本轮定义的合法填充结果。'))

lessons.append(lesson('dehn-filling-group','Dehn 填充：粘进一个实心环面会杀死什么','surgery-group','dehn',
 '填充的几何动作只有一句：把新实心环面的经线接到选定斜率。真正需要推导的是，这为何只在原基本群里增加一条正规关系，而不会额外留下一个无关生成元。',
 ['用边界映射写出 E(K) 与新实心环面的粘合','从 van Kampen 的 amalgamated presentation 消去新核心生成元','分别识别零、无穷和一般 p/q 的被杀死关系'],['van-kampen','knot-exterior','meridian-longitude','primitive-slope','wirtinger-presentation'],[
 sec('filling-definition','填充与手术的定义','definition','设 E 有一个环面边界，V=D²×S¹。选边界同胚 φ:∂V→∂E，使新经线 $m_V$ 的像是本原斜率 γ=pμ+qλ。定义填充 E(γ)=E∪φV；当 E=E(K) 时，这就是先钻掉 K 的邻域再填入的 p/q Dehn 手术 $M_{p/q}(K)$。本课始终固定 S³ 中单结的首选经纬线。',r'M_{p/q}(K)=E(K)\cup_\varphi(D^2\times S^1),\qquad\varphi(m_V)=p\mu+q\lambda',[rfill,rslope]),
 sec('surgery-group-theorem','群论结论：对斜率取正规商','theorem','固定基点及从边界通往它的路径，令 μ、λ 也表示它们进入 G=π₁(E(K)) 后的像。它们互相交换，因为来自同一个边界环面。则填充后的基本群为 G 对 μᵖλᑫ 的正规闭包取商。外围映射不必单射，结论仍成立。需要正规闭包，而不是通常的循环子群，因为所有共轭的基点版本都被同一个填充圆盘杀死。',r'\pi_1(M_{p/q}(K))\cong G/\langle\!\langle\mu^p\lambda^q\rangle\!\rangle',[rloops,rfill]),
 sec('group-proof','完整代数推导：新核心生成元如何被消去','proof','把 γ 补成边界基 (γ,δ)，其中 δ=rμ+sλ 且 ps−qr=1。新实心环面的群由核心 c 生成；其经线在群中为单位，纬线映到 c。应用 van Kampen 后，群表示可写成 (G*⟨c⟩)/⟪γ,δc⁻¹⟫。第二条关系强制 c=δ，允许消去新生成元 c；第一条留下 γ=1。因此商群是 G/⟪γ⟫。这一步可逆：从该商群把 c 定义为 δ，就满足两条粘合关系。整个推导以 van Kampen 与边界同胚存在为前提，代码中验证的代数关系不能扩大成完整三维拓扑证明。',r'\frac{G*\langle c\rangle}{\langle\!\langle\gamma,\delta c^{-1}\rangle\!\rangle}\cong\frac{G}{\langle\!\langle\gamma\rangle\!\rangle}',[rloops,rslope]),
 sec('infinity-proof','无穷斜率：为什么会回到 S³','proof','对 (p,q)=(1,0)，新经线接到原经线 μ，可以使用原来 N(K) 与 E(K) 的粘合映射，因此得到原 S³。不同补充纬线的选择相差一个能延拓到实心环面的边界变换，不改变填充结果。群公式相应给出 π₁(E(K))/⟪μ⟫=1；这也是经线正规生成纽结群的几何理由。这里用几何粘合识别 S³，不从“群是平凡群”倒推一个未经论证的识别。',r'M_{1/0}(K)\cong S^3',[ref(M,'§11.3.3，Proposition 11.3.6，p.357','无穷斜率手术的几何识别')]),
 sec('zero-versus-general','零手术与一般手术的关系不能混淆','example','零手术添加 λ=1；整数 n 手术添加 μⁿλ=1；5/2 手术添加 μ⁵λ²=1。虽然 λ 在 H₁(E) 中为零，一般却不在 π₁(E) 中为单位。因此只有交换化以后才能把一般关系化成 p[μ]=0。当前三叶群实验没有自动推导任意外围 longitude 字，故不会把其群商伪装成已经计算完的任意手术群。',r'0:\lambda=1;\qquad n:\mu^n\lambda=1;\qquad5/2:\mu^5\lambda^2=1',[rper,rhom])],
 '为什么新实心环面自己的核心 c 不增加一个自由的 ℤ 因子？','因为第二条边界粘合关系把 c 识别为原群里 δ 的像，c 可被消去。只留下“新经线界定圆盘”所产生的正规关系。',r'\pi_1(M_{p/q}(K))\cong\pi_1(E(K))/\langle\!\langle\mu^p\lambda^q\rangle\!\rangle',
 '完整写出 van Kampen 前提下的表示消元；文献承担其拓扑粘合定理。三维实验是边界与关系的教学示意，不重建任意填充流形，也不自动求一般非交换群商的标准形。',[rloops,rfill,rslope],{'kind':'dehn','p':5,'q':2},
 {'title':'完整算例：平凡结的 5/2 填充','input':'K=U 为平凡结，G=⟨μ⟩，首选 λ 在外部已零同伦。','presetId':'unknot','steps':[
 step('固定外部群','E(U) 是实心环面；注意其核心方向是 K 的 μ，λ 在 E(U) 中界定圆盘。',r'G=\langle\mu\rangle\cong\mathbb Z'),
 step('补成边界基','使用 γ=5μ+2λ、δ=2μ+λ，行列式为 1。',r'\gamma=\mu^5\lambda^2,\qquad\delta=\mu^2\lambda'),
 step('写两条粘合关系','在 G 中 λ=1，所以新经线关系为 μ⁵=1，新核心关系为 c=μ²。',r'\langle\mu,c\mid\mu^5=1,\ c=\mu^2\rangle'),
 step('消去 c','第二条不是一个额外的独立自由方向；删掉它与 c 后得到五阶循环群。',r'\pi_1(M_{5/2}(U))\cong\langle\mu\mid\mu^5=1\rangle\cong\mathbb Z/5')],
 'conclusion':'在平凡结例中群本身已交换，因此基本群和第一同调相同；这个简化不能推广到任意结。'},
 [ex('整数 −2 手术杀死哪个群元素？','整数 n 的参数是 (n,1)。','μ⁻²λ；不能把它误写成 μλ⁻²。'),ex('为什么 λ 在同调为零仍要出现在群公式中？','交换化是一个商映射，核里可以有非平凡元素。','λ 可属于交换子子群却在基本群中非平凡。先把它删去会丢失非交换手术关系。'),ex('若换一条通往基点的路径，斜率字变为 gγg⁻¹，结果是否改变？','比较两者生成的正规闭包。','不改变，⟪γ⟫=⟪gγg⁻¹⟫；这也是公式必须使用正规闭包的原因。')],
 '被杀死的简单曲线的同伦类与其同调类不同；普通整数计算只得到交换化后的信息。'))

lessons.append(lesson('dehn-homology-examples','手术后的 H₁：零、无穷、透镜空间','surgery-homology','dehn',
 '这一课把三条已建立的桥接起来：经线生成外部同调，首选纬线在其中为零，填充杀死一个斜率。由此可以完整推导所有 S³ 中单结的 p/q 手术第一同调，并看清这个答案的力量与局限。',
 ['不用猜测，完整推导 $H_1(M_{p/q}(K))$','正确处理 p=0、q=0、p=±1 和非本原输入','用几何粘合识别平凡结的特例，并说明同调不分类流形'],['abelianization-h-one','meridian-longitude','surgery-group','primitive-slope'],[
 sec('hypotheses','先核对适用条件','definition','K 必须是 S³ 中的一个单分支定向驯结；μ、λ 是本课程的正经线与首选零链接纬线；p、q 是互素整数且不同时为零。记 $M_{p/q}(K)$ 为上一课的填充。这些条件保证 H₁(E(K))=ℤ⟨[μ]⟩、[λ]=0，并保证斜率真是一条嵌入经线。多分支手术要改用下一章的关系矩阵。',refs=[rhom,rper]),
 sec('homology-theorem','定理：只有分子控制第一同调','theorem','在上述条件下，$H_1(M_{p/q}(K);\\mathbb Z)$≅ℤ/pℤ；若 p=0，约定 ℤ/0ℤ=ℤ；若 p≠0，群的阶为 |p|。当 p=±1 时群为零群。结论不依赖 q 或具体纽结 K，但这仅是第一同调这一不变量的结论。',r'H_1(M_{p/q}(K);\mathbb Z)\cong\begin{cases}\mathbb Z/|p|\mathbb Z,&p\ne0,\\\mathbb Z,&p=0.\end{cases}',[rhom]),
 sec('homology-proof','完整推导：先商群，再交换化','proof','上一课给 π₁(M)=G/⟪μᵖλᑫ⟫。对正规商取交换化，等于先把 G 交换化，再把该关系的像设为零：因为任何到交换群的同态都恰好在它杀死这个关系时经由该商分解。由 Gᵃᵇ=H₁(E)=ℤ[μ] 且 [λ]=0，新增关系成为 p[μ]+q[λ]=p[μ]=0。故结果是 ℤ/pℤ。若 p=0 没添加非零关系，仍为 ℤ；若 p≠0，用除法算法把每个整数归到模 |p| 的唯一余数，得恰有 |p| 个元素。',r'\frac{G}{\langle\!\langle\mu^p\lambda^q\rangle\!\rangle}^{\!\mathrm{ab}}\cong\frac{G^{\mathrm{ab}}}{\langle p[\mu]+q[\lambda]\rangle}=\frac{\mathbb Z}{p\mathbb Z}',[rh1,rhom]),
 sec('unknot-zero','平凡结零手术为什么是 S¹×S²','proof','E(U) 是实心环面，其经线是结 U 的首选纬线 λ。零填充把另一个实心环面的经线也接到这条 λ，因此可取两个 D²×S¹ 沿 ∂D²×S¹ 对接。两个圆盘沿边界粘成 S²，而 S¹ 因子保持不变，得到 S²×S¹。这是对流形本身的几何识别；H₁=ℤ 只是随后的核对，单独这一同调群不足以作识别。',r'M_0(U)\cong S^2\times S^1,\qquad H_1\cong\mathbb Z',[rexamples]),
 sec('unknot-unit-lens','无穷、±1 与透镜空间的命名','example','无穷斜率恢复原 S³。对平凡结，外部实心环面内的经向圆盘 Dehn twist 把 μ 变为 μ±λ，因此 ±1 手术也给 S³。对 p>0、gcd(p,q)=1，本课程沿 Calegari Example 2.5 的手术命名，记平凡结 p/q 填充所得空间为 L(p,q)；其 H₁=ℤ/p。不同书籍可能反转边界方向或交换参数，本项目不作跨文献定向参数的自动换算。',r'M_{1/0}(U)\cong M_{1}(U)\cong M_{-1}(U)\cong S^3,\quad M_{5/2}(U)=L(5,2)',[rlens,rexamples]),
 sec('same-homology','为什么相同 p 不保证同胚','example','第一同调只见到交换化。一个明确的对照是：平凡结的 +1 手术给 S³，而正三叶结的 +1 手术给 Poincaré 同调球；两者 H₁ 都为零，后者基本群却是阶为 120 的二元二十面体群。这一经典三叶手术识别引用 Calegari 的算例，本项目没有独立实现它的完整群化简或几何构造。因而实验只把“同调相同”作为可验证输出，绝不把它显示成“流形相同”。',refs=[rexamples])],
 'H₁ 不依赖 q，为什么还要输入 q？','q 仍决定被填充的边界斜率和非交换群关系，通常会影响流形；只是在外部的一阶同调里 λ 的像为零，所以这一个不变量看不见 q。',r'p[\mu]+q[\lambda]=p[\mu]',
 '在已经说明的拓扑定理前提下，手术同调的代数推导完整给出。Lean 关联只覆盖显式的关系、循环商或固定算例；透镜空间及 Poincaré 球的拓扑识别依所列文献。',[rhom,rh1,rlens,rexamples],{'kind':'dehn','p':0,'q':1},
 {'title':'完整算例表：同一实验的五次输入','input':'任意 S³ 中单结；需要识别流形名称时另限定 K=U。','steps':[
 step('零斜率 (0,1)','本原。新增同调关系 0=0，因此 H₁=ℤ；只有对平凡结另由几何粘合识别为 S¹×S²。',r'H_1(M_0(K))\cong\mathbb Z'),
 step('无穷斜率 (1,0)','本原。经线被杀死；几何上恢复 S³，同调为零。',r'H_1(M_{1/0}(K))=0'),
 step('整数一 (1,1)','本原。H₁ 为零，但对一般结不能据此写 S³。',r'\mathbb Z/1\mathbb Z=0'),
 step('有理斜率 (5,2)','本原。关系 5[μ]=0 给五阶循环群。',r'H_1(M_{5/2}(K))\cong\mathbb Z/5'),
 step('非本原 (2,4)','gcd 为 2，拒绝填充输入；界面不得悄悄把它当作 1/2 或显示 ℤ/2 为合法手术结果。',r'\gcd(2,4)=2')],
 'conclusion':'先验证输入，再计算关系，最后才在有额外拓扑论证的特例中给出流形名称。'},
 [ex('−7/3 手术的 H₁ 是什么？','检查互素，再取分子的绝对值。','gcd(7,3)=1，故 H₁≅ℤ/7；负号影响定向约定，不改变循环群同构类型。'),ex('5/2 与 5/3 的 H₁ 是否相同？能否只据此判断同胚？','将两条斜率分别送入外部 H₁。','都为 ℤ/5，但这个计算本身不能判断同胚，需要更多拓扑资料。'),ex('为什么 p=0 时 q 只能是 ±1？','使用 gcd(|p|,|q|)=1。','gcd(0,|q|)=|q|，所以 |q|=1；它们给同一个无向零斜率。')],
 '不要从 H₁=0 推出 S³，也不要把 (p,q) 的公共因子忽略后仍沿用原分子计算。'))

lessons.append(lesson('framed-link-homology','带标架链环：从手术矩阵走向四维','linking-matrix','surgery-matrix',
 '多条分支同时手术时，一条纬线在整个链环外部未必为零：它会记录与其他分支的链接。这些关系组成一个整数矩阵，也恰好成为相应四维二柄体的交叉形式。',
 ['从整数标架和两两链接数写出链接矩阵','用可追踪整数行列变换计算自由部分与挠部分','说明链接矩阵为何同时描述边界 H₁ 与四维交叉形式','区分真实柄滑动与其矩阵效果'],['surgery-homology','abelianization-h-one','meridian-longitude'],[
 sec('framing-definition','标架与整数手术系数','definition','对定向分支 Kᵢ，标架是法向二维圆盘束的平凡化；相对于 Kᵢ 作为 S³ 中单结的首选纬线，整数 fᵢ 表示推离曲线 λᵢ+fᵢμᵢ。相应整数手术杀死 fᵢμᵢ+λᵢ。黑板标架由图面的推离给出，其整数通常是自交叉的 writhe，不能自动当作零标架。实验中的整数框表示相对于首选零标架的手术系数。',refs=[rhandles]),
 sec('linking-matrix-theorem','定理：边界第一同调是链接矩阵的余核','theorem','设 L⊂S³ 有 n 个定向分支，按整数标架 fᵢ 手术，结果为 $M_L$。定义对称整数矩阵 A，Aᵢᵢ=fᵢ，Aᵢⱼ=lk(Kᵢ,Kⱼ)（i≠j）。则 $H_1(M_L;\\mathbb Z)$≅coker(A)=ℤⁿ/Aℤⁿ。此结论适用于整数标架；一般有理系数不能直接抄进一个整数链接矩阵后使用同一算法。',r'A_{ii}=f_i,\quad A_{ij}=\operatorname{lk}(K_i,K_j),\qquad H_1(M_L)\cong\operatorname{coker}A',[rext,rhandles]),
 sec('cokernel-proof','完整推导：纬线为什么带来非对角项','proof','Mayer–Vietoris 对 n 个管状邻域给 H₁(E(L))=ℤⁿ，以各正经线为基。一个闭曲线的第 j 个坐标就是与 Kⱼ 的链接数。首选 λᵢ 与 Kᵢ 的链接数为零，但对 j≠i，它作为 Kᵢ 的推离与 Kⱼ 的链接数仍为 lk(Kᵢ,Kⱼ)。因此 [λᵢ]=Σⱼ≠ᵢlk(Kᵢ,Kⱼ)[μⱼ]。第 i 次填充添加 fᵢ[μᵢ]+[λᵢ]=0，所有关系恰是 A 的各列（对称性使行列记法一致）。逐次做正规商并交换化，得到 ℤⁿ/Aℤⁿ。',r'[\lambda_i]=\sum_{j\ne i}\operatorname{lk}(K_i,K_j)[\mu_j]',[rext,rhandles]),
 sec('smith-theorem','Smith 标准形保留完整整数群结构','theorem','对整数矩阵 A，若 U、V 是整数可逆矩阵且 UAV=diag(d₁,…,dᵣ,0,…,0)，其中 dᵢ>0 且 dᵢ整除dᵢ₊₁，则 coker A≅ℤⁿ⁻ʳ⊕⊕ᵢℤ/dᵢ。dᵢ=1 的因子为零群，可以省略。左乘 U 只是更换目标基，右乘 V 只是更换关系基，因此保持余核同构类型。这一原则完整说明为何显示的整数初等变换有效；一般 Smith 算法的终止证明不在本课冒充 Lean 结果。',r'\operatorname{coker}A\cong\mathbb Z^{n-r}\oplus\bigoplus_{i=1}^{r}\mathbb Z/d_i',[rh1]),
 sec('hopf-proof','完整算例：标架 (2,2) 的正 Hopf 链环','proof','两分支链接数为 +1，故 A=[[2,1],[1,2]]。先交换两行得 [[1,2],[2,1]]；第二行减去第一行的两倍得 [[1,2],[0,−3]]；第二列减去第一列的两倍得 [[1,0],[0,−3]]；最后反转第二行符号得 diag(1,3)。每步都有整数逆，故 H₁=ℤ/3。合成矩阵为 U=[[0,1],[−1,2]]、V=[[1,−2],[0,1]]，可直接核对 det U=det V=1 且 UAV=diag(1,3)。',r'\begin{pmatrix}0&1\\-1&2\end{pmatrix}\begin{pmatrix}2&1\\1&2\end{pmatrix}\begin{pmatrix}1&-2\\0&1\end{pmatrix}=\begin{pmatrix}1&0\\0&3\end{pmatrix}'),
 sec('trace-intersection','从三维边界走到四维二柄体','theorem','从 B⁴ 出发，沿带标架链环附加 n 个二柄 D²×D²，附着区域为 S¹×D²；记结果为 $W_L$。边界把每个旧 S¹×D² 换成 D²×S¹，故 $\\partial W_L=M_L$。$W_L$ 有一个零柄和 n 个二柄，$H_2(W_L)$=ℤⁿ。在由各核心圆盘与推入 B⁴ 的 Seifert 曲面组成的自然基下，交叉形式矩阵就是 A。这个范围不包括任意带一柄、三柄的 Kirby 图。',r'\partial W_L=M_L,\qquad Q_{W_L}=A',[rhandles]),
 sec('intersection-proof','交叉形式的几何证明思路','proof','把每个二柄核心圆盘与附着圈的 Seifert 曲面接成闭曲面，再将曲面的内部推入 B⁴。两个不同基曲面的交数等于一条附着圈穿过另一张 Seifert 曲面的带符号次数，也就是链接数。一个基曲面的自交数则比较其给定标架推离与 Seifert 零标架推离，差恰为 fᵢ。于是非对角和对角条目分别是链接数与标架。这里给出几何证明机制，详细横截性和代表曲面处理依 Calegari Lemma 1.5；矩阵恒等式的 Lean 代码不覆盖这些四维几何论证。',refs=[rhandles]),
 sec('handle-slide','柄滑动的代数效果及其边界','example','在一个实际合法的柄滑动中，将第一基向量改为 e₁+e₂、第二个保持 e₂，对应 P=[[1,0],[1,1]]，新矩阵为 PᵀAP。对于 [[a,b],[b,c]]，结果为 [[a+2b+c,b+c],[b+c,c]]；Hopf (2,2) 例变为 [[6,3],[3,2]]，余核仍为 ℤ/3。能把矩阵做这种合同变化，不等于程序已经找到或验证了具体链环图上的滑动带；相同余核更不能证明 Kirby 等价。',r"A'=P^TAP=\begin{pmatrix}a+2b+c&b+c\\b+c&c\end{pmatrix}",[rkirby]),
 sec('kirby-perspective','这一章通往什么：手术表示定理','explanation','Lickorish–Wallace 定理说，每个闭连通定向三维流形都可由 S³ 中某条整数标架链环的手术得到。证明路线从 Heegaard 分解开始：把粘合映射相对 S³ 的差写成有限个 Dehn twists，再将各扭转曲线推进不同领圈高度，把每个 twist 换成整数手术。它说明课程中研究的对象非常普遍，却不给出从任意输入自动寻找到最简 Kirby 图的算法。本课只把这个证明路线作为后续四维课程的入口。',refs=[rlw])],
 '为什么 |det A| 不是完整的一阶同调答案？','非零行列式只给有限群的阶，不能决定其循环因子；零行列式还意味着自由部分。必须求整数 Smith 因子，例如 diag(2,4) 与 diag(1,8) 行列式同为 8，但余核不同。',r'H_1(M_L;\mathbb Z)\cong\mathbb Z^{n-r}\oplus\bigoplus_i\mathbb Z/d_i',
 '完整给出链接矩阵关系推导、Smith 余核解释及 Hopf 整数变换；四维交叉形式和一般手术表示定理采用有定位的几何证明思路。实验限平凡结、正 Hopf 与无链接环；矩阵合同不是任意 Kirby 图的几何合法性证书。',[rhandles,rkirby,rext,rlw],{'kind':'surgery-matrix','preset':'hopf','framings':[2,2]},
 {'title':'完整对照：有限群、自由部分与非循环挠群','input':'先选链接数 +1 的 Hopf，再选无链接环；整数系数相对首选零标架。','presetId':'hopf','steps':[
 step('Hopf (2,2)','四步整数变换给 diag(1,3)，所以没有自由部分，唯一非平凡因子为 ℤ/3。',r'\begin{pmatrix}2&1\\1&2\end{pmatrix}\sim\operatorname{diag}(1,3)'),
 step('Hopf (1,1)','第二行减第一行，再第二列减第一列，得到 diag(1,0)。一个零因子留下一个自由生成元。',r'\begin{pmatrix}1&1\\1&1\end{pmatrix}\sim\operatorname{diag}(1,0),\quad H_1\cong\mathbb Z'),
 step('无链接环 (0,4)','没有非对角链接项。标准形为 diag(4,0)，所以结果同时含自由和有限部分。',r'\operatorname{diag}(0,4)\sim\operatorname{diag}(4,0),\quad H_1\cong\mathbb Z\oplus\mathbb Z/4'),
 step('无链接环 (2,4)','已经满足 2整除4，故 Smith 因子是2、4，而不是1、8。',r'H_1\cong\mathbb Z/2\oplus\mathbb Z/4'),
 step('观察柄滑动的矩阵影子','对 Hopf (2,2) 用 e₁↦e₁+e₂ 得 [[6,3],[3,2]]；检查它仍有 Smith 因子1、3。',r'P^TAP=\begin{pmatrix}6&3\\3&2\end{pmatrix}')],
 'conclusion':'矩阵实验既显示算出的群，也保留整数变换作为计算凭据；几何结论始终保留其额外前提。'},
 [ex('整数标架为0的单个平凡结，其矩阵与 H₁ 是什么？','一阶矩阵只有标架这一格；注意零标准因子。','A=[0]，coker A=ℤ；几何上边界是 S¹×S²。'),ex('A=diag(2,2) 与 diag(1,4) 的余核是否同构？','比较群里最大元素阶。','前者 ℤ/2⊕ℤ/2，所有非零元素阶为2；后者 ℤ/4 有阶4元素，不同构，尽管行列式同为4。'),ex('对 [[a,b],[b,c]] 做 e₁↦e₁+e₂，为什么新自交数是 a+2b+c？','展开 Q(e₁+e₂,e₁+e₂)，注意对称双线性。','展开得 Q(e₁,e₁)+Q(e₁,e₂)+Q(e₂,e₁)+Q(e₂,e₂)=a+2b+c。'),ex('两个 Kirby 图有相同 Smith 因子，能否直接判它们表示同一三维流形？','Smith 因子只保存边界的第一同调。','不能。它们只证明 H₁ 同构；还需合法的几何 Kirby 变换或其他完整拓扑论证。')],
 '本轮不实现一般 Kirby 图自动判定；矩阵层的可逆变换、同调同构和几何同胚是三个不同的结论。'))

chapters=[{'id':'topology-bridge','title':'代数拓扑预备','lessons':lessons[:2]}, {'id':'knot-exteriors','title':'纽结外部与纽结群','lessons':lessons[2:4]}, {'id':'dehn-surgery','title':'三维流形与 Dehn 手术','lessons':lessons[4:7]}, {'id':'framed-surgery','title':'带标架链环与 Kirby 入门','lessons':lessons[7:]}]
for l in lessons:
 if 'conclusion' not in l['workedExample']:
  # Author entries below use a compact key only during drafting.
  pass
(OUT/'chapters.json').write_text(json.dumps(chapters,ensure_ascii=False,indent=2)+'\n')
print('authored',len(chapters),'chapters',len(lessons),'lessons')
