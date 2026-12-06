import study from '../../../../data/knowledge/spatial-learning-cases.json';
import { Laurent, type LaurentJSON } from '../../../../packages/math-core/laurent';
import { MathText } from './MathText';
import { ReadingText } from './ReadingText';
import { TextbookFigure } from './TextbookFigure';
import './spatial-learning-cases.css';

const poly = (value: unknown, variable = 't', scale = 1, denominator = 1) => Laurent.fromJSON(value as LaurentJSON).toLatex(variable, scale, denominator);
const matrix = (rows: unknown[][]) => `\\begin{pmatrix}${rows.map(row => row.map(cell => poly(cell)).join('&')).join('\\\\')}\\end{pmatrix}`;
const entry = (id: string) => study.cases.find(item => item.id === id)!;
const lesson = (id: string, title: string) => <a href={`#course/${id}`}>{title}</a>;

export function SpatialLearningCases() {
  const unknot = entry('unknot'), trefoil = entry('trefoil'), eight = entry('figure-eight'), hopf = entry('hopf'), unlink = entry('unlink');
  return <section className="spatial-learning-cases" aria-label="六个空间数学研究案例">
    <h3 data-reader-heading>从空间对象开始的六个研究案例</h3>
    <p>先预测，再改变真实输入，最后沿着几何、组合、代数和证明的顺序解释结果。这里的数值由保存的三维控制点重新投影计算；完整计算账本可以展开阅读。你也可以从空白空间开始，独立画出自己的曲线。</p>
    <details className="spatial-learning-case" data-case="unknot"><summary>01 · 空间单圆：最简单的对象也要把概念分清</summary><div>
      <p>从空白空间画布画一个闭合的平面多边形，再抬高几个点并检查闭合与嵌入。平面单圆的标准模型有 {unknot.pointCount} 个真实控制点；默认投影没有交叉，Diagram 仍须保留一个独立圆环。</p>
      <p><ReadingText>{'外部是实心环面，变形收缩到核心圆，因此结群为 $\\mathbb Z$。没有交叉时，bracket 的唯一空状态含一个圈，其值是1；Fox 呈示有一个经线、零条关系，删去唯一生成元列后采用空行列式1。这三个结论来自不同的定义，不能互相代替。'}</ReadingText></p>
      <CaseValues value={unknot} />
      <p><ReadingText>{'有向 Seifert 构造得到一个盘、零条带，$\\chi=1$、边界数1、亏格0。平凡结零填充得到 $S^2\\times S^1$；经线填充恢复 $S^3$。仅算出第一同调还不足以识别这些流形，几何粘合提供了额外依据。'}</ReadingText></p>
      <nav><a href="#spatial">从空白空间开始</a><a href="#spatial?example=unknot">打开空间单圆</a>{lesson('read-diagram', '空间曲线讲义')}{lesson('dehn-filling-group', '填充的群推导')}</nav>
    </div></details>
    <details className="spatial-learning-case" data-case="trefoil"><summary>02 · 三叶结：从真实坐标走完一条数学推导</summary><div>
      <p>载入 {trefoil.pointCount} 点空间三叶。默认投影得到 {trefoil.crossingCount} 个正交叉；逐个点击交叉，在空间中核对两段的深度。再沿下穿切开的最大弧读出三个经线生成元，确认 PD、状态、群关系和 Fox 矩阵都使用这同一份图。</p>
      <p><ReadingText>{'完整态和共有 $2^3=8$ 行。计算卷曲数3并作 $(-A^3)^{-3}$ 校正后，令 $A=t^{-1/4}$ 得到 Jones。三个交叉关系用共轭连接经线；先用其中一条消去一个生成元，再把剩余关系化为 $aba=bab$，同时反向检查被消去的生成元如何恢复。'}</ReadingText></p>
      <CaseValues value={trefoil} />
      <SpatialCaseLedger id="trefoil" />
      <p><ReadingText>{'有向平滑有2个圈，接回3条带得到 $\\chi=2-3=-1$；一个边界分支给出构造亏格1。图循环基有两项，但基环的三维推离还需另做几何工作。课内固定 Seifert 矩阵的行列式与 Fox 结果相同；这不是对任意输入自动生成 Seifert 矩阵的保证。'}</ReadingText></p>
      <nav><a href="#spatial?example=trefoil">打开真实空间三叶</a>{lesson('state-sum', '八态的全部图形')}{lesson('diagram-wirtinger', '从几何推导群')}{lesson('fox-calculus', '逐字 Fox 推导')}{lesson('alex-unit', '圈带、循环基和固定矩阵')}</nav>
    </div></details>
    <details className="spatial-learning-case" data-case="projections"><summary>03 · 同一条三叶结，十个观察方向</summary><div>
      <p>下面十次记录使用完全相同的空间控制点，只改变投影方向。角度以度计。四交叉图的 bracket 与三交叉图不同，writhe 同时改变，归一化后恰好抵消；五交叉图还说明交叉数变化未必使 writhe 变化。</p>
      <div className="spatial-case-table"><table><thead><tr><th>方位 / 仰角</th><th>交叉</th><th>w</th><th>bracket</th><th>Jones</th><th>Alexander</th></tr></thead><tbody>{study.multipleProjections.results.map((row, index) => <tr key={index}>
        <td>{row.projection.azimuth}° / {row.projection.elevation}°</td><td>{row.crossingCount}</td><td>{row.writhe}</td><td><MathText>{poly(row.bracket, 'A')}</MathText></td><td><MathText>{poly(row.jones, 't', -1, 4)}</MathText></td><td><MathText>{poly(row.alexander)}</MathText></td>
      </tr>)}</tbody></table></div>
      <details className="spatial-case-subdetail"><summary>同时比较实际 PD 编码</summary>{study.multipleProjections.results.map((row, index) => <p key={index}><strong>{row.projection.azimuth}° / {row.projection.elevation}°：</strong><code>{JSON.stringify(row.pd)}</code></p>)}</details>
      <p>有限次吻合是对这些输入的精确核对。一般拓扑不变性还须依靠合法局部变换的保持性以及 Reidemeister 定理。镜像改变空间对象；从下方观察同一条曲线则没有做这件事。</p>
      <nav><a href="#spatial?example=trefoil">自己保存两个投影并比较</a>{lesson('jones-normalize', '为何两个变化恰好抵消')}<a href="#theorem/jones-topological-invariance">阅读不变性的依赖链</a></nav>
    </div></details>
    <details className="spatial-learning-case" data-case="figure-eight"><summary>04 · 八字结：用不同算法核对同一个结</summary><div>
      <p>默认空间八字结产生 {eight.crossingCount} 个交叉、{eight.states} 个完整状态。先按每一态的真实圈数求 bracket，再从下穿弧推群关系和 Fox 矩阵。独立的闭辫 Burau 计算只用于已识别的这个标准案例；任意编辑后的空间曲线不会自动继承那个闭辫身份。</p>
      <CaseValues value={eight} /><SpatialCaseLedger id="figure-eight" />
      <p><ReadingText>{'作者文献中八字结的一组固定 Seifert 基给出 $S=\\begin{pmatrix}-1&0\\\\-1&1\\end{pmatrix}$。于是 $S-tS^{\\mathsf T}=\\begin{pmatrix}t-1&t\\\\-1&1-t\\end{pmatrix}$，行列式为 $-(t-1)^2+t=-t^2+3t-1$，乘 $t^{-1}$ 得 $3-t-t^{-1}$。这一计算有明确固定基的前提，不能只看图的四个交叉就填出矩阵。'}</ReadingText></p>
      <nav><a href="#spatial?example=figure-eight">打开空间八字结</a>{lesson('fox-alexander-matrix', '余子式为何有意义')}{lesson('alex-unit', '固定 Seifert 矩阵与来源')}<a href="https://katlas.math.toronto.edu/drorbn/AcademicPensieve/Projects/PG/PG@240212.pdf" target="_blank" rel="noreferrer">作者稿 §8.4，pp.43–44</a></nav>
    </div></details>
    <details className="spatial-learning-case" data-case="links"><summary>05 · Hopf 与双环：空间套接、方向与适用范围</summary><div>
      <p><ReadingText>{'画两条不相交的闭曲线，先追踪分支数，再只数两分支之间的混合交叉。正 Hopf 的两个混合交叉均为正，所以 $\\operatorname{lk}=(1+1)/2=1$；分裂双环的链接数为0。链接数0不能反推分裂，一般链环还有更细的信息。'}</ReadingText></p>
      <div className="spatial-case-comparison"><div><h4>正 Hopf 链环</h4><CaseValues value={hopf} /></div><div><h4>分裂双环</h4><CaseValues value={unlink} /></div></div>
      <TextbookFigure id="link-comparison" />
      <p>只反转一条分支，混合交叉符号变号，链接数变号；两条都反转则恢复原链接数。请在实验里分别运行这两次操作。当前单结 Fox–Alexander 余子式流程对多分支对象显示不适用，不能用删一个行列的旧公式冒充一般链环 Alexander 理论。</p>
      <nav><a href="#spatial?example=hopf">打开 Hopf</a><a href="#spatial?example=unlink">打开分裂双环</a>{lesson('follow-components', '分支与链接数')}</nav>
    </div></details>
    <details className="spatial-learning-case" data-case="surgery"><summary>06 · 从结到流形：先说清边界上粘了什么</summary><div>
      <p><ReadingText>{'取管状邻域后，结外部的边界是环面。选经线 $\\mu$ 与首选纬线 $\\lambda$，检查 $\\gcd(p,q)=1$，再将新实心环面的经线粘到 $p\\mu+q\\lambda$。van Kampen 给出 $\\pi_1(E)/\\langle\\!\\langle\\mu^p\\lambda^q\\rangle\\!\\rangle$；这是加入一条关系的原因，不能跳过外围映射。'}</ReadingText></p>
      <TextbookFigure id="dehn-filling" />
      <p><ReadingText>{'平凡结例有 $\\lambda=1$，所以 $(5,2)$ 填充的群为 $\\mathbb Z/5\\mathbb Z$；零填充保留 $\\mathbb Z$。三叶的首选纬线在群中不同，尽管任意结整数 $p$ 手术的第一同调仍为 $\\mathbb Z/p\\mathbb Z$。对于正 Hopf 的标架 $(2,2)$，链接矩阵 $Q=\\begin{pmatrix}2&1\\\\1&2\\end{pmatrix}$ 的整数 Smith 因子为 $(1,3)$，故第一同调为 $\\mathbb Z/3\\mathbb Z$。这些不变量没有分类所有三维流形。'}</ReadingText></p>
      <nav><a href="#surgery/dehn?p=0&q=1&preset=unknot">平凡结零填充</a><a href="#surgery/dehn?p=1&q=0&preset=unknot">经线填充</a><a href="#surgery/surgery-matrix?preset=hopf&f=2,2">Hopf 整数手术</a>{lesson('dehn-filling-group', '完整正规商推导')}{lesson('framed-link-homology', '链接矩阵与四维二柄迹')}</nav>
    </div></details>
  </section>;
}

function CaseValues({ value }: { value: typeof study.cases[number] }) {
  return <div className="spatial-case-values"><p>{value.componentCount} 个分支 · {value.crossingCount} 个交叉 · {value.states} 个状态 · writhe {value.writhe}</p>
    <MathText block>{`V(t)=${poly(value.jones, 't', -1, 4)}`}</MathText>
    {value.alexander ? <MathText block>{`\\Delta(t)=${poly(value.alexander)}`}</MathText> : <p>多分支：单结 Alexander 流程不适用。</p>}
  </div>;
}

function SpatialCaseLedger({ id }: { id: 'trefoil' | 'figure-eight' }) {
  const record = study.ledgers[id], fox = record.alexander;
  return <details className="spatial-case-subdetail" data-ledger={id}><summary>展开由这份空间投影生成的完整计算账本</summary><div>
    <h4>从 PD 到全部状态</h4><pre>{JSON.stringify(entry(id).pd)}</pre>
    <div className="spatial-case-table"><table><thead><tr><th>完整状态</th><th>a−b</th><th>圈数 k</th><th>该态的完整贡献</th></tr></thead><tbody>{record.bracket.states.map((state, index) => <tr key={index}>
      <td>{state.choices.join('')}</td><td>{state.aMinusB}</td><td>{state.circles}</td><td><MathText>{poly(state.contribution, 'A')}</MathText></td>
    </tr>)}</tbody></table></div>
    <p>按同指数合并全部贡献，使用这一图的 writhe，并作变量替换：</p>
    <MathText block>{`\\langle D\\rangle=${poly(record.bracket.bracket, 'A')}`}</MathText>
    <MathText block>{`(-A^3)^{-w}=${poly(record.bracket.normalization, 'A')},\\qquad V(t)=${poly(record.bracket.jones, 't', -1, 4)}`}</MathText>
    <h4>交叉关系与 Fox 前缀的逐字贡献</h4><MathText block>{fox.presentation.presentationLatex}</MathText>
    {fox.presentation.relations.map((relation, row) => <details className="spatial-case-subdetail" key={relation.crossing}><summary>C{row + 1}：<MathText>{`${relation.wordLatex}=1`}</MathText></summary>
      {fox.derivatives[row].steps.map(step => <p key={step.position}>第 {step.position + 1} 个字母，生成元 x{step.generator + 1}，指数 {step.letterExponent}；前缀层号 {step.prefixExponent} → {step.nextPrefixExponent}，贡献 <MathText>{poly(step.contribution)}</MathText> 到第 {step.generator + 1} 列。</p>)}
    </details>)}
    <h4>关系矩阵、余子式与单位</h4><MathText block>{`J=${matrix(fox.matrix)}`}</MathText>
    <p>删除关系行 C{fox.deletedRow! + 1} 与生成元列 x{fox.deletedColumn! + 1}。删列对应链边界核的差基；删行则使用结图关系冗余，二者的理由不同。</p>
    <MathText block>{`Q=${matrix(fox.minor)}`}</MathText>
    <p>第一行行列式展开的每项如下，交错符号已经写出：</p>{fox.determinant.expansion.map(term => <MathText block key={term.column}>{`${term.sign < 0 ? '-' : '+'}(${poly(term.entry)})(${poly(term.minorDeterminant)})=${poly(term.contribution)}`}</MathText>)}
    <MathText block>{`\\det Q=${poly(fox.raw)},\\qquad\\Delta(t)=(${fox.sign < 0 ? '-' : ''}t^{${fox.shift}})\\det Q=${poly(fox.normalized)}`}</MathText>
    <p>独立的标准闭辫 Burau 规范结果：<MathText>{poly(record.comparison.burauNormalized)}</MathText>。规范化只允许乘单位，须核对反演对称和在1处的值；比较通过不等于完成任意空间编辑的同痕证明。</p>
  </div></details>;
}
