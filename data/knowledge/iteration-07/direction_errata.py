"""Scoped direction errata: current Diagram/Fox courses only; no peripheral surgery rewrite."""
def apply_direction_errata(curriculum):
    by={l['id']:l for c in curriculum for l in c['lessons']}
    replacements={
      ('diagram-wirtinger','iteration06-wirtinger-why-conjugation'):r'固定观察者在正深度侧、基点在图上方，路径按从左到右连接，且交叉符号为 $\varepsilon=\operatorname{sign}\det(v_{\rm over},v_{\rm under})$。几何正经线 $\mu$ 以与有向结的链接数为 $+1$ 定向；在这套接柄约定下，局部关系是 $\mu_v=\mu_o^{-\varepsilon}\mu_u\mu_o^\varepsilon$。'+ '\n\n'+r'当前 Diagram 程序采用它们的逆向生成元 $x_i=\mu_i^{-1}$（基点接柄同时保留）。逐项取逆得到 $x_v=x_o^\varepsilon x_u x_o^{-\varepsilon}$，这正是原内核的关系字。旧版将程序生成元直接称“正经线”会把共轭符号说反；本轮修正几何解释，保留实际字、Fox行和不变量。旧手术预设的外围正经线使用它自己的明确约定，不作全局替换。',
      ('diagram-wirtinger','wirtinger-local'):r'设 $o,u,v$ 是程序中上穿、下穿入、下穿出的生成元；它们是几何正经线连同接柄所得基点环路的逆。交叉符号仍为 $\varepsilon=\operatorname{sign}\det(v_{\rm over},v_{\rm under})$，观察者在正深度侧，基点位于图上方。于是程序关系为 $v=o^\varepsilon uo^{-\varepsilon}$，关系字 $r=o^\varepsilon uo^{-\varepsilon}v^{-1}$。'+ '\n\n'+r'几何正经线的关系却是 $\mu_v=\mu_o^{-\varepsilon}\mu_u\mu_o^\varepsilon$；令 $x=\mu^{-1}$ 才得到前一式。这个逆向选择必须与后续 $x\mapsto t$ 一起记录，不能把“正交叉”直接翻译成某一种正经线共轭公式。SVG的纵轴翻转仅是显示步骤。',
      ('fox-calculus','fox-geometric'):r'本课对实际 Diagram 采用程序生成元 $x_i=\mu_i^{-1}$，其中 $\mu_i$ 是带接柄的几何正经线。交换化规定 $x_i\mapsto t$，因此走过 $x_i$ 的提升从第 $k$ 层到第 $k+1$ 层，而几何正经线 $\mu_i$ 从第 $k$ 层到第 $k-1$ 层。这个方向区别不改变后面的自由字算法。'+ '\n\n'+r'正字母 $x_j$ 贡献本层的正向生成边；负字母 $x_j^{-1}$ 贡献低一层那条正向边的负号。Fox导数记录每种边被走过几次及其所在层，因而产生Laurent多项式。这里的“正字母”是程序生成元的正指数，不能再误写成几何正经线。',
      ('alexander-module','iteration06-cover-why'):r'本课沿程序生成元取指数同态 $\varphi:\pi_1(E)\to\mathbb Z$，规定 $x_i\mapsto1$；在图上方基点和当前符号约定下 $x_i=\mu_i^{-1}$，所以几何正经线 $\mu_i\mapsto-1$。这与通常按几何正链接数定义的满同态互为负号，核却相同，因而对应同一个连通循环覆盖；改变的是选取哪一个方向为deck生成元 $t$。'+ '\n\n'+r'覆盖分类要求空间道路连通、局部道路连通且半局部单连通，结外部满足这些条件。圆周覆盖原型中，从整数 $k$ 到 $k+1$ 的正向基环在本课对应 $x$；几何正经线对应反向。只有指数为0的闭路能提升为闭路，覆盖的层号不是投影后可见的额外空间高度。',
      ('alexander-module','module-geometric'):r'沿一张有向Seifert曲面切开结外部，再将切开的块复制到整数层，可以直观构造循环覆盖。但“哪一侧接到下一层”必须与指数同态一起规定：本课令程序生成元 $x=\mu^{-1}$ 向前一层，几何正经线 $\mu$ 向后一层。若先按几何正经线编号，只需把所有层号同时取负；不能一边更换生成元方向，一边保留未转换的正负侧编号。'+ '\n\n'+r'严格对象由 $\ker\varphi$ 对应的覆盖给出，$t$ 是与 $x\mapsto1$ 相容的deck平移。将 $\varphi$ 换成 $-\varphi$ 不改变核或覆盖空间，只把 $\Lambda$ 作用的变量替换为 $t^{-1}$。这不是把 $t$ 指定为某个数值。',
      ('alexander-module','module-definition'):r'令 $E=S^3\setminus\operatorname{int}N(K)$，取 $\varphi:\pi_1(E)\to\mathbb Z$ 使当前 Diagram 的程序生成元 $x_i$ 映到1；几何正经线 $\mu_i=x_i^{-1}$ 映到 $-1$。记对应 $\ker\varphi$ 的连通覆盖为 $\widetilde E\to E$，并选与这一编号相容的正向平移为 $t$。定义 $A_K=H_1(\widetilde E;\mathbb Z)$，以 $t\cdot[\gamma]=[t\gamma]$ 赋予左 $\Lambda=\mathbb Z[t,t^{-1}]$ 模结构。'+ '\n\n'+r'若使用另一文献的几何正经线变量，须同步作 $t\leftrightarrow t^{-1}$。两个约定对应相同核，却不应在矩阵中无声混用。$A_K$ 与下层空间的 $H_1(E)=\mathbb Z$ 是不同对象。',
    }
    for (lesson,id),body in replacements.items():
        next(s for s in by[lesson]['sections'] if s['id']==id)['body']=body
    for id in ['diagram-wirtinger','fox-calculus','alexander-module','fox-alexander-matrix']:
        l=by[id]
        if id=='diagram-wirtinger':
            intro=r'本课程序生成元 $x_i$ 是带接柄的几何正经线 $\mu_i$ 的逆；下文严格区分这两个方向。'
            if intro not in l['body']: l['body']+='\n\n'+intro
            for sid in ['iteration06-wirtinger-meridians','wirtinger-arc-definition']:
                section=next(s for s in l['sections'] if s['id']==sid)
                note=r'当前 Diagram 的标签 $x_i$ 具体取这一几何正经线基点环路的逆；小圆的方向与接柄一起确定生成元，不能只说“绕一圈”而省略方向。'
                if note not in section['body']: section['body']+='\n\n'+note
            for sid in ['iteration06-wirtinger-trace-example','wirtinger-abelian-circle']:
                section=next(s for s in l['sections'] if s['id']==sid)
                section['body']=section['body'].replace('每个经线都送到','每个程序经线生成元都送到').replace('把每个经线送到整数1','把每个程序经线生成元送到整数1')
        if id=='alexander-module':
            section=next(s for s in l['sections'] if s['id']=='module-chain-complex')
            section['body']=section['body'].replace('经线映到1，故覆盖的顶点是整数层','程序生成元 $x_i$ 映到1、几何正经线 $\\mu_i$ 映到 $-1$，故覆盖的顶点是整数层')
        if id=='fox-alexander-matrix':
            section=next(s for s in l['sections'] if s['id']=='matrix-cofactor-theorem')
            section['body']=section['body'].replace('所有经线统一映到$t$','所有程序经线生成元 $x_i=\\mu_i^{-1}$ 统一映到$t$')
        if id=='fox-calculus':
            # This old worked example deliberately swaps the current x2 and x3.
            l['workedExample']['input']=r'把当前三叶第一关系明确重命名为 $x=x_1,\ y=x_3,\ z=x_2$，因此 $r=yzy^{-1}x^{-1}$；此手算列顺序为 $(x,y,z)=(x_1,x_3,x_2)$，不同于程序原列序。'
        for section in l['sections']:
            section['body']=section['body'].replace('全部经线送到', '全部程序经线生成元送到').replace('对于经线生成元全部映到', '对于程序经线生成元全部映到')

    for exercise in by['diagram-wirtinger']['exercises']:
        exercise['answer']=exercise['answer'].replace('再将每个经线送到1', '再将每个程序经线生成元送到1')

    for exercise in by['alexander-module']['exercises']:
        exercise['answer']=exercise['answer'].replace('正经线提升将所在层移到下一层；对应甲板变换记为 t。',r'程序生成元 $x=\mu^{-1}$ 的提升向前一层，几何正经线 $\mu$ 向后一层；向前的甲板变换记为 $t$。')
