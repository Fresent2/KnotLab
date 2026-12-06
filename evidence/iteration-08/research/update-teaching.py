"""Idempotent Iteration08 teaching changes, limited to the owned JSON files.

This is an authoring record, not a build step.  It preserves earlier section
identifiers, question text/order, targets, prerequisites and proof statuses.
Run from the project root.  The resulting JSON is checked in the release gates.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
DATA = ROOT / 'data/knowledge'
CORE = ['invariant-test', 'regular-isotopy', 'jones-variable', 'fox-alexander-matrix']
MARK = '（第八轮）'


def read(name):
    return json.loads((DATA / name).read_text())


def ref(source, locator, supports):
    return {'sourceId': source, 'locator': locator, 'supports': supports}


ALEX = ref('alexander-invariants-1928', '§3–4，印刷pp.278–281；三叶矩阵与未编号定理在p.281',
           '区域矩阵、删两列的行列式与三叶的单位类；不是当前Fox矩阵')
JONES = ref('jones-original-1985', 'Theorems 1–3，pp.103–105；Theorem 15，p.107',
            '由代数迹到链环不变量的历史来源及分支数检查值')
BRACKET = ref('kauffman-state-models-1987', 'Lemmas 2.3–2.4、Proposition 2.5，p.398；Theorems 2.6、2.8，pp.399–400',
              '单圈归一化的bracket、卷曲校正与Jones换元')
SUM = ref('kauffman-new-invariants-1988', '§V，印刷pp.220–223（作者Bracket.pdf第27–30页），尤其p.222',
          '原始二元和式、卷曲规则、单圆值与Jones特化的公开介绍')
EXIST = ref('kauffman-regular-isotopy-1990', 'Definition 2.2、Theorem 2.3，p.421；Definition 2.4、Proposition 2.5，p.422；§VI，pp.452–465',
            '原始和式规则的一般存在唯一性、正则同痕与环境同痕的区分')
LOOP = ref('kauffman-regular-isotopy-1990', 'Figure 4(1)，p.423；与Definition 2.2，p.421合读',
           '额外圈因子为z逆乘a与a逆之和再减1；p.422末段的加1为原文局部排印不一致')
SPECIAL = ref('kauffman-regular-isotopy-1990', 'Proposition 3.2，p.432（作者IRH.pdf第17页）；Figure 4(3)，p.423',
              '二元F到单圈归一化Jones的精确换元及固定三叶文献公式')
DUBROVNIK = ref('kauffman-regular-isotopy-1990', '§VII，p.466（作者IRH.pdf第51页）',
                'Dubrovnik差式与原始和式的变量、writhe及分支数转换；原文省略一般转换证明')


def section(id, title, kind, body, formula=None, references=None, theorem=None, status=None, lean=None):
    out = {'id': id, 'title': title, 'kind': kind, 'body': body}
    if formula is not None: out['formula'] = formula
    if references: out['references'] = references
    if theorem: out['theoremId'] = theorem
    if status: out['proofStatus'] = status
    if lean: out['lean'] = lean
    return out


S = {}
S['invariant-test'] = [
    section('iteration08-invariant-history', '四个年代分别解决了什么问题', 'explanation',
        r'Alexander在1928年把图中各区域的线性关系组织成矩阵；删去合适的两列后，行列式在单位因子之外给出不变量。Jones在1985年从辫群表示与代数迹得到另一种链环多项式。Kauffman在1987年给Jones提供逐交叉平滑的状态模型，因而把抽象构造变成可以手算的有限和。1988年《American Mathematical Monthly》的介绍明确写出二元和式规则；1990年《Transactions AMS》的Theorem 2.3和§VI给出一般存在唯一性的系统证明。年份对应不同作品，不能把1990年论文的1988年收稿时间当作发表年份，也不能仅按“变量多一个”推断它包含此前所有不变量。',
        references=[ALEX, JONES, BRACKET, SUM, EXIST]),
    section('iteration08-invariant-same-diagram', '公平比较先固定一张实际输入图', 'example',
        r'本轮“不变量对照”入口使用固定的十二点正三叶折线。一次交叉分析产生唯一的Diagram，三个交叉均为正，故$w=3$。Jones分支枚举这张图的全部$2^3=8$个平滑态；Alexander分支沿同一Diagram追踪弧、写出三个关系，再做Fox导数。前者得到$V=t+t^3-t^4$，后者得到规范代表$\Delta=t^{-1}-1+t$。二者的输入相同，计算中间对象不同：平滑圈不应被画成群生成元，Fox余子式也不是Jones状态的一部分。旧空间课的三十六点三叶仍是另一个明确保留的采样；它与十二点模型的多项式一致，不代表端口、生成元编号或矩阵逐项相同。本对照页只切换推导步骤和选择，不编辑原图。要做镜像实验，请转到自由绘图区载入同一个十二点三叶例，使用“镜像”后重新计算并保存新输入，不能把旧结果沿用到新图。',
        formula=r'D\longmapsto\bigl(V_D(t),\,[\Delta_D(t)]_{\pm t^k}\bigr)',
        references=[BRACKET, ALEX]),
    section('iteration08-invariant-relation-types', '区分换元定理、平行构造与有限演示', 'explanation',
        r'Kauffman的Proposition 3.2提供一条真正的换元定理：在匹配的单圆值和卷曲约定下，将二元$F$的$a,z$换成指定的$A$表达式得到Jones。这与“同一张图也可以计算Alexander”是两种关系；后者是共同输入，尚未给出从当前$F$到Alexander的一般代换。本项目只实现二元单圆及正负卷曲的规则运算，并用原文的固定三叶公式检查特化；任意绘图的通用二元求值器尚未实现。由此，页面上可计算的Jones与Fox多项式、引用的二元一般定理、以及当前实例的Lean代数回执，应分别核对其输入与结论。',
        references=[SPECIAL, EXIST]),
]

S['regular-isotopy'] = [
    section('iteration08-sum-four-diagrams', '二元原始和式：四图必须共用窗外', 'definition',
        r'令$\Lambda_D(a,z)$赋值于非空未定向链环图，单个平面圆取1。这里采用原始和式版本，系数环为$\mathbb Z[a^{\pm1},z^{\pm1}]$。四幅局部图只有圆盘内不同：两个交叉交换上下穿，另外两个图给四个端点的两种相邻平滑。固定端口0、1、2、3依次位于东北、西北、西南、东南；本轮演示的盘外接法始终为$(0,3),(1,2)$。交叉内部为$(0,2),(1,3)$；$D_0$采用$(0,1),(2,3)$，$D_\infty$采用$(0,3),(1,2)$。把盘外接回后，两个交叉各是一分支，$D_0$是一圈，$D_\infty$是两圈。这四图不加方向：同时给两种平滑强行继承同一组方向，会伪造不存在的有向接法。正负卷曲的方向另在卷曲图中一致指定。',
        formula=r'\Lambda_{+}+\Lambda_{-}=z(\Lambda_{0}+\Lambda_{\infty}),\qquad\Lambda_{\bigcirc}=1',
        references=[SUM, EXIST]),
    section('iteration08-sum-existence-scope', '为什么三条局部规则还不是存在性证明', 'explanation',
        r'递归解一个交叉时可以选择不同交叉、不同基点或不同分支顺序；必须证明所有选择给出同一值，并且RII、RIII不改变它。1990年原文Definition 2.2列规则，Theorem 2.3在p.421陈述存在唯一的正则同痕不变量，证明放在§VI。该节先用下降图给初值，再按不合基点行走顺序的交叉归纳；随后分别验证基点改变、分支顺序、skein式及RII/RIII。课堂引用这一整条几何结论，未把一次圈值检验称作一般证明。本轮Lean只接受显式的卷曲等式作为假设并检查归一化代数；它不构造任意图的$\Lambda$，不证明几何卷曲律，也不补出RII/RIII或不同展开顺序的一致性。',
        references=[EXIST]),
    section('iteration08-sum-ri-algebra', '给定卷曲律后，正负RI校正的完整代数', 'proof',
        r'取交换环$R$中的单位$a$、整数$w$与原始值$\lambda$，定义$N_w(\lambda)=a^{-w}\lambda$。正卷曲前提是$\lambda_+=a\lambda$且新writhe为$w+1$。利用整数幂的乘法法则，$a^{-(w+1)}\lambda_+=a^{-w-1}a\lambda=a^{-w}\lambda$。负卷曲前提是$\lambda_-=a^{-1}\lambda$且新writhe为$w-1$；同理$a^{-(w-1)}\lambda_-=a^{-w+1}a^{-1}\lambda=a^{-w}\lambda$。这两行给出所述条件命题的完整证明，且不需要假设$z$可逆，因为这里没有除以$z$。取$w=0,\lambda=1$，单圆、添正卷曲的圆、添负卷曲的圆分别得到$1$、$a^{-1}a=1$、$aa^{-1}=1$。把此代数用于几何图，仍须使用前一段文献确立的原始卷曲律和一般正则同痕不变性。',
        formula=r'a^{-(w+1)}(a\lambda)=a^{-w}\lambda,\qquad a^{-(w-1)}(a^{-1}\lambda)=a^{-w}\lambda',
        references=[EXIST], theorem='kauffman-ri-normalization', status='complete',
        lean=['KnotLab.Kauffman.positive_curl_normalization', 'KnotLab.Kauffman.negative_curl_normalization']),
    section('iteration08-sum-loop-factor', '从同一个窗外推出额外圈因子', 'example',
        r'使用第一段固定的盘外接法。两个交叉闭合成正、负卷曲圆，原始值分别$a$与$a^{-1}$；一个平滑是一圈，值为1，另一个是两圈。设额外圈因子为$\delta_F$，和式直接给$a+a^{-1}=z(1+\delta_F)$，所以$\delta_F=z^{-1}(a+a^{-1})-1$。此处使用了$z$是单位。非空$k$分支平凡链环因此取$\delta_F^{k-1}$，尤其单圈的幂为0，而不是再乘一次圈因子。1990年原文p.423的Figure 4(1)写减1，与规则一致；p.422末段出现加1，代回上式会多出$2z$，故本项目把它记录为原文局部排印不一致，不照抄错误符号。',
        formula=r'\delta_F=\frac{a+a^{-1}}{z}-1,\qquad \Lambda_{U_k}=\delta_F^{\,k-1}\ (k\ge1)',
        references=[LOOP, EXIST]),
]

S['jones-variable'] = [
    section('iteration08-variable-kauffman-specialization', '二元到Jones：把每个变量和归一化写全', 'explanation',
        r'1990年Proposition 3.2在同一单圈归一化下给出$a=-A^3$、$z=A+A^{-1}$。于是原始$\Lambda_D$变为本课的$\langle D\rangle(A)$，而$F_D=a^{-w(D)}\Lambda_D$变为$(-A^3)^{-w(D)}\langle D\rangle(A)$。最后取$A=t^{-1/4}$，便得到本项目的$V_D(t)$。这里始终使用同一个有向图的writhe，适用于非空有向链环；单圈都取1，不需要另乘一个分支数因子。多分支链环允许半整数$t$幂，与本课此前的指数结论相容。形式上的四次根可写成独立变量$q$并令$t=q^4,A=q^{-1}$，无须选择复数的解析分支。另有一个环的细节：原始系数环中的$z$可逆，但$A+A^{-1}$不是$\mathbb Z[A^{\pm1}]$的单位，所以严格代入先在$\mathbb Q(A)$或把$A+A^{-1}$倒置后的局部化环中进行，再由等式化简回Laurent多项式。',
        formula=r'V_D(t)=F_D\!\left(-t^{-3/4},\ t^{-1/4}+t^{1/4}\right)',
        references=[SPECIAL, BRACKET]),
    section('iteration08-variable-trefoil-source-check', '固定正三叶：二元文献公式的逐项核算', 'example',
        r'原文pp.422–423给出的这一手性三叶公式为$F_T=(a^{-2}+a^{-4})z^2+(a^{-3}+a^{-5})z-2a^{-2}-a^{-4}$。代入$a=-A^3,z=A+A^{-1}$，第一组成为$(A^{-6}+A^{-12})(A^2+2+A^{-2})$，第二组成为$(-A^{-9}-A^{-15})(A+A^{-1})$，末组成为$-2A^{-6}-A^{-12}$。展开后$A^{-6},A^{-8},A^{-10},A^{-14}$项抵消，剩下$A^{-4}+A^{-12}-A^{-16}$；再将指数逐个乘$-1/4$，得到$t+t^3-t^4$。对于$w=3$的正三叶，原始值为$a^3F_T$，其特化是$-A^5-A^{-3}+A^{-7}$，与十二点默认图的全部八态之和一致。这里计算的是已从原文指定的三叶公式；转到自由绘图区修改输入后，不能继续把这一个固定公式冒称新输入的二元结果。',
        formula=r'F_T(-A^3,A+A^{-1})=A^{-4}+A^{-12}-A^{-16}\quad\longmapsto\quad t+t^3-t^4',
        references=[SPECIAL]),
    section('iteration08-variable-unlink-and-versions', '用双圆检查归一化，再区分Dubrovnik', 'example',
        r'将额外圈因子中的$a,z$作同样代换，得到$(-A^3-A^{-3})/(A+A^{-1})-1=-A^2-A^{-2}$，因而双平凡链环的Jones是$-t^{1/2}-t^{-1/2}$。可以先交叉相乘核对这个等式，避免在整数Laurent环里假装分母本来就是单位。Dubrovnik版本则把和式换成有固定平滑次序的差式；在1990年§VII的约定中，它仍采用正卷曲乘$a$、负卷曲乘$a^{-1}$，所以差别不能只说成“卷曲因子不同”。其与原始和式的转换还涉及$i$、writhe及分支数。项目历史页逐项列出原文转换和适用约定；本课的上式及三叶算例都只使用原始和式版本，不把两个版本的字母直接混用。',
        formula=r'\left.\delta_F\right|_{a=-A^3,\,z=A+A^{-1}}=-A^2-A^{-2}',
        references=[LOOP, DUBROVNIK, SPECIAL]),
]

S['fox-alexander-matrix'] = [
    section('iteration08-matrix-original-region-calculation', '1928年的三叶矩阵不是当前Fox矩阵', 'example',
        r'Alexander原文p.281以三个交叉和五个区域写出$3\times5$矩阵。保留前三列的行列式为$-t(1-t+t^2)$；保留后三列得到$-(1-t+t^2)$。两者相差单位$t$，去掉允许的$\pm t^k$后给同一个多项式。按原文最低非零项为正常数的代表是$1-t+t^2$；本项目中心化后写成$t^{-1}-1+t$。这个例子来自区域方程，删去的是两列；本课当前Fox输入则以弧为生成元，以交叉关系为行，删一行一列。二者得到同一个单位类，并不表示两个矩阵尺寸、基或删除理由相同。本文只引用原文§3–4及这个算例；原文对全部图变换的不变性证明另有后续章节，未冒称已在本轮全部核读。',
        formula=r'M_{1928}=\begin{pmatrix}-t&0&t&1&-1\\-t&1&0&t&-1\\-t&t&1&0&-1\end{pmatrix},\quad \det M_{[:,1:3]}=-t(1-t+t^2)',
        references=[ALEX]),
    section('iteration08-matrix-canonical-twelve-points', '十二点同图账本：从一个关系到整个余子式', 'example',
        r'在本轮十二点正三叶Diagram的实际编号中，第一条关系为$r_1=x_3x_2x_3^{-1}x_1^{-1}$。程序采用$x_i=\mu_i^{-1}$，其中$\mu_i$是几何链接数为$+1$的经线；覆盖变量约定是$x_i\mapsto t$，所以$\mu_i\mapsto t^{-1}$。沿$r_1$的前缀高度依次为$0,1,2,1,0$，各字母给Fox贡献$1,t,-t,-1$，按生成元汇总为第一行$(-1,t,1-t)$。另外两行循环置换，得到下式。默认删末行末列，余子式是$(-1)(-1)-t(1-t)=1-t+t^2$，移指数$-1$后为$t^{-1}-1+t$。这张Diagram的Jones分支同时给$t+t^3-t^4$。实验应展示实际关系、八态、原始矩阵和删行删列位置；它没有把两个不同不变量识别成彼此的函数，也没有通过当前数值一致证明一般换元定理。',
        formula=r'J=\begin{pmatrix}-1&t&1-t\\1-t&-1&t\\t&1-t&-1\end{pmatrix},\qquad \det J_{\widehat3,\widehat3}=1-t+t^2',
        references=[ALEX]),
]


def exercise(question, hint, answer):
    return {'question': MARK + question, 'hint': hint, 'answer': answer}


E = {
 'invariant-test': [
    exercise('概念题：某页同时显示三叶的Jones和Alexander，是否已经给出从二元F到Alexander的换元定理？',
        '把共同输入、函数代换、单个算例这三种证据分别写出来。',
        '没有。同一个Diagram可以送入两个不同算法；这只确立输入一致。一个一般换元定理还须给出确切变量替换、归一化、对象范围及证明。当前原文核查支持原始和式F到Jones的特化，未建立F到Alexander的一般特化。'),
    exercise('实验题：先在不变量对照页下载固定十二点三叶账本，再到自由绘图区载入同一个三叶例、点击“镜像”并重新计算。记录两图的writhe、Jones和Alexander；哪一项支持手性判别？',
        '对照页保持原图不变；自由绘图区的“镜像”才改变几何/交叉输入。分别保存文件，并比较多项式系数，不用近似数值抽样。',
        r'默认正三叶的$w=3$、$V=t+t^3-t^4$、$\Delta=t^{-1}-1+t$；镜像的$w=-3$、$V=t^{-1}+t^{-3}-t^{-4}$，中心化Alexander仍相同。Jones不同结合其一般不变性可排除同痕；writhe本身可被RI改变，不能独立作环境同痕不变量。二元固定三叶文献框不应自动变成修改后任意图的求值结果。'),
 ],
 'regular-isotopy': [
    exercise(r'手算题：原图$w=-2$、$\Lambda=b$，加一个负卷曲后逐项计算F，说明何处用了单位假设。',
        r'新writhe为$-3$，原始值为$a^{-1}b$；不要把$-(w-1)$写成$-w-1$。',
        r'原值为$a^2b$；新值为$a^{-(-3)}a^{-1}b=a^3a^{-1}b=a^2b$。负整数幂与$a^{-1}$要求$a$是单位。这一步不含$z^{-1}$，因此不需要假设$z$可逆。'),
    exercise('推导题：固定本课四图的同一窗外接法，从一圈、两圈与正负卷曲求出额外圈因子；为什么不能写加1？',
        r'先写$a+a^{-1}=z(1+\delta_F)$，再解出$\delta_F$。',
        r'由$z$是单位得$\delta_F=(a+a^{-1})/z-1$。若写加1，右侧变成$a+a^{-1}+2z$，不满足原式。两圈值就是$\delta_F$，单圈值仍是1；这是规则的有限相容检查，不是任意图良定义证明。'),
 ],
 'jones-variable': [
    exercise(r'手算题：从$\delta_F=(a+a^{-1})/z-1$求双平凡链环的Jones，并用$t=1$检查分支数。',
        r'先取$a=-A^3,z=A+A^{-1}$；可将待证等式两边乘$A+A^{-1}$。',
        r'得到$\delta_F=-A^2-A^{-2}$，再取$A=t^{-1/4}$得$V_{U_2}=-t^{1/2}-t^{-1/2}$。在$t=1$为$-2$，符合$(-2)^{2-1}$。单圆是1，不能把双圆也规范成1而仍声称沿用本项目约定。'),
    exercise(r'证明题：为什么不能把$z\mapsto A+A^{-1}$直接称为到$\mathbb Z[A^{\pm1}]$的环同态？怎样严谨修补？',
        r'环同态把单位送到单位。假设$(A+A^{-1})h(A)=1$，再考虑$A=i$。',
        r'所有整数Laurent多项式都可在非零复数$i$处评价，而$i+i^{-1}=0$，故假设等式会给$0=1$。所以$A+A^{-1}$不是目标环的单位，无法作为原环单位$z$的像。可先把目标扩大为$\mathbb Q(A)$或将$A+A^{-1}$倒置的局部化环；特化定理随后说明结果实际化简为所需Laurent多项式。'),
 ],
 'fox-alexander-matrix': [
    exercise(r'手算题：计算本课1928年矩阵的前三列与后三列行列式，并给出二者的单位比和中心化代表。',
        r'前三列得到$-t(1-t+t^2)$；后三列可沿第一行展开，再核对符号。',
        r'后三列沿第一行展开得$t(-t)-1(1)+(-1)(-t)=-t^2-1+t=-(1-t+t^2)$。前三列沿第一行展开得$-t+t(-t^2+t)=-t+t^2-t^3$，二者相差$t$。去掉符号并移指数到对称范围得$t^{-1}-1+t$。这是区域矩阵的两个删列选择，不是当前Fox呈示的删行选择。'),
    exercise('实验题：在同图对照中打开第一条关系，独立写出四个前缀贡献，再核对默认Fox余子式；为什么不能拿旧三十六点图的生成元编号直接逐项比较？',
        r'读取实际$r_1=x_3x_2x_3^{-1}x_1^{-1}$及删末行、末列的位置；负字母贡献在下降后的层。',
        r'高度为$0,1,2,1,0$，贡献为$x_3$上的$1$、$x_2$上的$t$、$x_3$上的$-t$、$x_1$上的$-1$，故首行为$(-1,t,1-t)$。默认余子式为$1-t+t^2$。三十六点模型的图追踪顺序与弧编号可能不同；应先给出编号对应或比较允许的单位类，不能因字符串不同宣布两个Alexander不一致。'),
 ],
}


def append_unique(values, more):
    for value in more:
        if value not in values: values.append(value)


curriculum = read('curriculum.json')
study = read('course-study.json')
teaching = read('teaching.json')
sources = read('sources.json')
by = {l['id']: l for ch in curriculum for l in ch['lessons']}

# Correct only the known bibliographic numbering error, including its redundant
# copies in existing references.  Do not rewrite old mathematical statements.
corrections = {
    'Lemma 2.3与Propositions 2.4–2.5': 'Lemmas 2.3–2.4与Proposition 2.5',
    'Lemma 2.3、Propositions 2.4–2.5': 'Lemmas 2.3–2.4、Proposition 2.5',
}


def fix_locator(value):
    if isinstance(value, dict):
        for key, item in value.items():
            if key in ('locator', 'locators'):
                if isinstance(item, str):
                    for old, new in corrections.items(): item = item.replace(old, new)
                    value[key] = item
                elif isinstance(item, list):
                    value[key] = [fix_locator(x) for x in item]
            else: fix_locator(item)
    elif isinstance(value, list):
        for item in value: fix_locator(item)
    elif isinstance(value, str):
        for old, new in corrections.items(): value = value.replace(old, new)
    return value


fix_locator(curriculum)
fix_locator(sources)
fix_locator(teaching)
for step in teaching['fox-wirtinger-row']['steps'][1:3]:
    step['text'] = step['text'].replace(r'e_{\beta }', 'e_b')

for lesson_id in CORE:
    lesson = by[lesson_id]
    lesson['sections'] = [s for s in lesson['sections'] if not s['id'].startswith('iteration08-')] + S[lesson_id]
    lesson['exercises'] = [e for e in lesson['exercises'] if not e['question'].startswith(MARK)] + E[lesson_id]
    for s in S[lesson_id]:
        append_unique(lesson['references'], s.get('references', []))
        append_unique(lesson['lean'], s.get('lean', []))
    st = study['lessons'][lesson_id]
    st['experimentHref'] = '#invariants'
    st['experimentLabel'] = '在同一张图上核对Jones与Alexander'
    st['delivery'] = 'textbook-deepened-iteration08'
    st['completion']['sectionCount'] = len(lesson['sections'])
    st['completion']['lectureCharacters'] = sum(len(s['body']) for s in lesson['sections'])
    st['completion']['markedOutlineSections'] = [s['id'] for s in lesson['sections'] if s.get('proofStatus') == 'outline']
    st['completion']['markedConditionalSections'] = [s['id'] for s in lesson['sections'] if s.get('proofStatus') == 'conditional']
    st['completion']['reviewedIteration'] = 8
    st['remainingGap'] = ('本轮补充原始文献定位、同一Diagram上的两条计算和二元规则边界。'
        '一般二元存在唯一性仍引用文献；新增Lean仅覆盖显式卷曲假设下的归一化代数。'
        '本课既有一般结论的证明状态保持不变，以统一定理页为准。真人教师0人、学生0人。')
    append_unique(st['theoremIds'], [s['theoremId'] for s in S[lesson_id] if 'theoremId' in s])

teaching['kauffman-two']['figure'] = {
    'caption': r'原始和式的四幅未定向局部图共用窗外：交换上下穿的两个值相加，等于两种相邻平滑值之和乘$z$。下列示意只展示局部；完整固定闭合与圈数见“不变量对照”。',
    'panels': [
        ['一处交叉', 'cross-positive', r'局部值$\Lambda_+$；加号用于区分这对交叉图。'],
        ['交换上下穿', 'cross-negative', r'局部值$\Lambda_-$；四端和窗外保持相同。'],
        ['上下帽杯', 'turn', r'本轮记为$\Lambda_0$，对应$(0,1),(2,3)$。'],
        ['左右贯通', 'through', r'本轮记为$\Lambda_\infty$，对应$(0,3),(1,2)$。'],
    ],
}
teaching['kauffman-two']['steps'] = [
    {'title': '给出原始和式及系数环',
     'text': r'对非空未定向链环图赋值于$\mathbb Z[a^{\pm1},z^{\pm1}]$，单圆取1。四图仅在同一圆盘内不同，窗外完全相同；两个交叉交换上下穿，另两图是相邻平滑。',
     'formula': r'\Lambda_++\Lambda_-=z(\Lambda_0+\Lambda_\infty)', 'references': [SUM, EXIST]},
    {'title': '一般存在唯一性在原文哪里证明',
     'text': r'1990年Definition 2.2与Theorem 2.3在p.421列规则并陈述唯一正则同痕不变量；§VI pp.452–465通过下降图归纳，验证选择独立、skein以及RII/RIII。1988年Monthly §V是同一原始和式构造的介绍，不能把后来论文的收稿年冒充发表年。',
     'references': [EXIST, SUM]},
    {'title': '正负卷曲分别校正',
     'text': r'采用正卷曲乘$a$、负卷曲乘$a^{-1}$。先忘掉方向求$\Lambda$，再由同一有向图求$w$并令$F=a^{-w}\Lambda$。正卷曲给$a^{-(w+1)}a\Lambda=a^{-w}\Lambda$；负卷曲给$a^{-(w-1)}a^{-1}\Lambda=a^{-w}\Lambda$。新增Lean检查这两个有明确卷曲前提的代数命题，不证明几何前提本身。',
     'formula': r'F_D(a,z)=a^{-w(D)}\Lambda_D(a,z)', 'basis': 'writhe', 'references': [EXIST]},
    {'title': '单圆、正卷曲圆、负卷曲圆',
     'text': r'单圆$w=0,\Lambda=1$，所以$F=1$。添正卷曲后$w=1,\Lambda=a$，归一化为$a^{-1}a=1$；添负卷曲后$w=-1,\Lambda=a^{-1}$，归一化为$aa^{-1}=1$。这些是本地二元演示真实支持的规则运算。',
     'references': [EXIST]},
    {'title': '用同一个闭合读额外圈',
     'text': r'固定闭合使两交叉成为正负卷曲圆、两平滑成为一圈和两圈，故$a+a^{-1}=z(1+\delta_F)$。解得$\delta_F=(a+a^{-1})/z-1$。Figure 4(1) p.423及原始规则都给减1；p.422末段的加1不相容，已作为来源勘误记录。',
     'formula': r'\Lambda_{U_k}=\left(\frac{a+a^{-1}}z-1\right)^{k-1}\quad(k\ge1)', 'references': [LOOP]},
    {'title': '到Jones的确切关系',
     'text': r'Proposition 3.2给出$a=-A^3,z=A+A^{-1}$，使$\Lambda$成为单圈取1的bracket，$F$成为其writhe校正。再取$A=t^{-1/4}$即本项目Jones。因$z$原本可逆，严格代入先在$\mathbb Q(A)$或适当局部化环中进行；不把$A+A^{-1}$冒称整数Laurent环的单位。',
     'formula': r'V_D(t)=F_D(-t^{-3/4},t^{-1/4}+t^{1/4})', 'references': [SPECIAL]},
    {'title': 'Dubrovnik和Alexander各自的边界',
     'text': r'所核读Dubrovnik采用差式，而原始版本采用和式；§VII的两者都用正卷曲$a$、负卷曲$a^{-1}$，转换还带$i$、writhe与分支数。Alexander在同一图上由Fox呈示独立计算；本轮没有建立从这里的二元$F$到Alexander的一般特化，因而不会在关系图中画出无依据的代换箭头。',
     'references': [DUBROVNIK, ALEX]},
]
teaching['kauffman-two']['uses'] = {
    'summary': '在“不变量对照”中读四图共同窗外、正负卷曲校正与历史原文。Jones和Alexander来自同一固定十二点三叶Diagram；编辑实验请转到自由绘图区。二元本地求值只支持单圆及正负卷曲。',
    'example': r'单圆和正负卷曲圆的$F$都为1。固定正三叶的文献$F_T$另可精确代换为$t+t^3-t^4$；这一核算没有实现任意绘图的二元多项式算法。',
    'entry': 'jones',
}
teaching['kauffman-two']['references'] = [SUM, EXIST, LOOP, SPECIAL, DUBROVNIK]
teaching['kauffman-two']['proofScope'] = ('一般存在唯一性、RII/RIII及几何卷曲律引用1990年原文。'
    'kauffman-ri-normalization仅形式化交换环中单位a、整数w以及显式正负卷曲等式所蕴含的归一化不变。'
    '没有通用二元求值器，没有从当前F到Alexander的一般特化，也没有把固定三叶参考公式当作当前任意图计算。')

source_by = {s['id']: s for s in sources}
updates = {
 'alexander-invariants-1928': {
  'locators': ['§4，p.281：3×5区域矩阵、两个删列行列式与未编号不变量定理'],
  'supports': ['1928年区域矩阵与现代弧生成元Fox矩阵应分别解释'],
  'lessons': ['invariant-test', 'fox-alexander-matrix'], 'nodes': ['alexander'],
  'note': 'Iteration08（2026-12-05 UTC）重新目视核读p.275及pp.278–281，尤其p.281三叶矩阵，并用独立整数Laurent置换展开核对两种3×3行列式。仅核读上述段落；后续§6、§10一般不变性证明未在本轮通读。',
 },
 'jones-original-1985': {
  'locators': ['Figure 2，p.106；Theorem 12及Theorem 15，p.107：历史skein画法与分支数检查'],
  'supports': ['1985年的迹构造与1987年的bracket状态模型是不同历史步骤'],
  'lessons': ['invariant-test', 'jones-variable'], 'nodes': ['jones'],
  'note': 'Iteration08（2026-12-05 UTC）重新读pp.103–107的定义、Theorems 1–3、Figure 2、Theorems 12与15；本项目变量和交叉约定由1987/1990的bracket特化固定，不把1985原图的正负下标未经转换直接移植。AMS原站未取回，实际读取ETH同一原始论文镜像。',
 },
 'kauffman-state-models-1987': {
  'locators': ['Definition 2.1，p.396；Proposition 2.2，p.397；Lemmas 2.3–2.4、Proposition 2.5，p.398；Theorem 2.6与Proposition 2.7，p.399；Theorem 2.8，p.400'],
  'supports': ['Jones变量A=t^(-1/4)及单圈归一化的准确来源'],
  'lessons': CORE, 'nodes': ['bracket', 'jones', 'kauffman-two'],
  'note': 'Iteration08（2026-12-05 UTC）重读pp.396–400并目视pp.398–400的卷曲及换元段落。再次清除课程/来源定位中残留的“Proposition 2.4”：原文编号为Lemma 2.4。未改变既有定理ID或证明状态。',
 },
 'kauffman-new-invariants-1988': {
  'locators': ['§V，pp.220–223（作者Bracket.pdf第27–30页）：HOMFLY与原始二元Kauffman的区分、和式/卷曲/单圆及Jones特化'],
  'supports': ['1988年原始二元和式介绍及准确刊年；不能把同标题Astérisque作品混作同一篇'],
  'lessons': ['invariant-test', 'regular-isotopy', 'jones-variable'], 'nodes': ['kauffman-two'],
  'note': 'Iteration08（2026-12-05 UTC）实际取回作者UIC Bracket.pdf并核读封面及§V pp.220–223，关键规则在p.222。正式刊载American Mathematical Monthly 95(3),195–242,March 1988；作者主页列表的1987不作为刊年。此URL是既有同一作品的镜像，不另计来源，也未混同1988年Astérisque同名作品。',
  'doi': '10.2307/2323625',
 },
 'kauffman-regular-isotopy-1990': {
  'locators': ['Lemma 2.1，pp.420–421；Definition 2.2与Theorem 2.3，p.421；Definition 2.4与Proposition 2.5，p.422',
               'Figure 4(1)–(3)，p.423；Propositions 3.1–3.2，pp.431–432',
               '§VI，pp.452–465：Definition 6.4–6.5与Lemmas 6.6–6.11的构造、选择独立及RII/RIII段落',
               '§VII，p.466：Dubrovnik差式与转换；原文省略一般转换证明'],
  'supports': ['原始和式一般存在唯一性的明确原文定理与证明位置',
               'F=a^(-w)Λ的正负RI代数；准确Jones特化；原始和式与Dubrovnik区别',
               '额外圈因子减1及原文p.422末段局部排印不一致'],
  'lessons': CORE, 'nodes': ['kauffman-two', 'jones', 'writhe'],
  'note': 'Iteration08（2026-12-05 UTC）从作者站IRH.pdf实际核读pp.420–423、431–432、452–466。对§VI使用扫描页OCR辅助逐段阅读，并目视关键规则、Figure 4与§VII公式；阅读范围见research/reading-ledger.json，不宣称重新独立完成整个几何存在性证明。正式刊年1990（Trans. AMS318(2),417–471,April）；1988是收稿年。PDF含JSTOR封页，PDF页码=印刷页码−415。p.422末段圈因子印成加1，而p.423 Figure 4(1)及axioms给减1；本项目采用后者并保留勘误记录。',
  'doi': '10.1090/S0002-9947-1990-0958895-7',
 },
}
for sid, update in updates.items():
    source = source_by[sid]
    append_unique(source['locators'], update['locators'])
    append_unique(source['supports'], update['supports'])
    append_unique(source['lessonIds'], update['lessons'])
    append_unique(source['nodeIds'], update['nodes'])
    if update['note'] not in source['readNote']:
        source['readNote'] += ' ' + update['note']
    if 'doi' in update: source['doi'] = update['doi']

for name, value in [('curriculum.json', curriculum), ('course-study.json', study),
                    ('teaching.json', teaching), ('sources.json', sources)]:
    (DATA / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')

print(json.dumps({'coreLessons': CORE, 'newSections': sum(map(len, S.values())),
    'sections': sum(len(l['sections']) for l in by.values()), 'newExercises': sum(map(len, E.values())),
    'exercises': sum(len(l['exercises']) for l in by.values()), 'sources': len(sources)}, ensure_ascii=False))
