import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import type { Projection } from '../../../../packages/geometry-engine/projection';
import type { BracketResult } from '../../../../packages/polynomial-engine/bracket';
import type { FoxAlexanderResult, FoxMatrixJSON } from '../../../../packages/polynomial-engine/fox-alexander';
import { Laurent } from '../../../../packages/math-core/laurent';
import { pdCode, writhe } from '../../../../packages/diagram-engine/diagram';
import { crossingSign } from '../../../../packages/knot-model/diagram';
import { DiagramView, SmoothingStateView } from './DiagramView';
import { MathText, Polynomial } from './MathText';

const COLORS = ['#6b4bc3', '#168779', '#ba652d', '#3279ba', '#bd4674', '#677e2e', '#7f5b37', '#8e56a6', '#536eab', '#389c7e', '#ad5872', '#6d7184'];

/** Affine display-only fit; the Diagram itself and every port/arc remain unchanged. */
export function fittedProjection(projection: Projection): Projection {
  const points = projection.paths.flat();
  const minX = Math.min(...points.map(p => p[0])), maxX = Math.max(...points.map(p => p[0]));
  const minY = Math.min(...points.map(p => p[1])), maxY = Math.max(...points.map(p => p[1]));
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const scale = 4.8 / Math.max(maxX - minX, maxY - minY, 1e-4);
  const point = (p: readonly [number, number]): readonly [number, number] => [(p[0] - cx) * scale, (p[1] - cy) * scale];
  const hit = (h: Projection['crossings'][number]['over']) => ({ ...h, direction: [h.direction[0] * scale, h.direction[1] * scale] as const });
  return { ...projection, paths: projection.paths.map(path => path.map(point)),
    crossings: projection.crossings.map(c => ({ point: point(c.point), over: hit(c.over), under: hit(c.under) })) };
}

export function DrawingJonesLedger({ result, projection, onCrossing }: {
  result: BracketResult; projection: Projection; onCrossing: (index: number) => void;
}) {
  const [stateIndex, setStateIndex] = useState(0);
  const [selected, setSelected] = useState(0);
  const [term, setTerm] = useState<number>();
  const [statesOpen, setStatesOpen] = useState(false);
  const [statePage, setStatePage] = useState(0);
  const [originPage, setOriginPage] = useState(0);
  const pageSize = 32;
  const fitted = useMemo(() => fittedProjection(projection), [projection]);
  const index = Math.min(stateIndex, result.states.length - 1), state = result.states[index];
  const sourceExponent = term === undefined ? undefined : term + 3 * result.writhe;
  const origins = sourceExponent === undefined ? [] : result.states.flatMap((s, i) => {
    const coefficient = Laurent.fromJSON(s.contribution).coefficient(sourceExponent);
    return coefficient ? [{ state: i, coefficient: coefficient * (result.writhe % 2 ? -1n : 1n) }] : [];
  });
  const pages = Math.ceil(result.states.length / pageSize), page = Math.min(statePage, pages - 1);
  const originPages = Math.ceil(origins.length / pageSize), currentOriginPage = Math.min(originPage, Math.max(0, originPages - 1));
  const choose = (i: number) => { setSelected(i); onCrossing(i); };
  return <article className="drawing-ledger" aria-label="Jones 计算账本">
    <div className="drawing-result" data-testid="drawing-jones"><span>Jones 多项式</span><Polynomial terms={result.jones} jones /></div>
    <p>每个状态的每个闭环都由当前图追踪。系数使用 BigInt；此处没有把自由绘图转成闭辫。</p>
    <h3>1 · 选择 A / B，追踪平滑闭环</h3>
    <div className="drawing-state-controls">{state.choices.map((choice, c) => <button key={c} aria-label={`切换平滑 C${c + 1}`} aria-pressed={selected === c}
      onClick={() => { choose(c); setStateIndex(index ^ (1 << (state.choices.length - 1 - c))); }}>C{c + 1}: {choice}</button>)}</div>
    <div className="drawing-ledger-plot"><SmoothingStateView projection={fitted} choices={state.choices} selected={state.choices.length ? selected : null}
      expectedCircles={state.circles} onSelect={choose} /></div>
    <div className="drawing-state-navigation"><button aria-label="上一平滑态" disabled={index === 0} onClick={() => setStateIndex(index - 1)}><ChevronLeft size={16} /></button>
      <label>状态 <input aria-label="完整平滑状态编号" type="number" min="1" max={result.states.length} value={index + 1} onChange={e => {
        const n=Number(e.target.value); if(Number.isInteger(n)&&n>=1&&n<=result.states.length) setStateIndex(n-1);
      }} /> / {result.states.length}</label><strong>{state.choices.join('') || '空状态'}</strong>
      <button aria-label="下一平滑态" disabled={index + 1 === result.states.length} onClick={() => setStateIndex(index + 1)}><ChevronRight size={16} /></button></div>
    <dl className="drawing-facts"><div><dt>A−B</dt><dd>{state.aMinusB}</dd></div><div><dt>闭环数 k</dt><dd data-testid="drawing-state-circles">{state.circles}</dd></div></dl>
    <MathText block>{`A^{${state.aMinusB}}(-A^2-A^{-2})^{${state.circles - 1}}`}</MathText>
    <div className="drawing-equation" data-testid="drawing-state-contribution"><Polynomial terms={state.contribution} /></div>
    <h3>2 · 全部状态求和</h3>
    <MathText block>{'\\langle D\\rangle=\\sum_s A^{a(s)-b(s)}(-A^2-A^{-2})^{k(s)-1}'}</MathText>
    <div className="drawing-equation"><Polynomial terms={result.bracket} /></div>
    <details onToggle={event => setStatesOpen(event.currentTarget.open)}><summary>逐态贡献和部分和（{result.states.length} 态）</summary>
      {statesOpen && <>{pages > 1 && <nav className="drawing-state-navigation" aria-label="态和账本分页"><button disabled={page === 0} onClick={() => setStatePage(page - 1)}>上一页</button><span>第 {page + 1} / {pages} 页，每页最多 {pageSize} 态</span><button disabled={page + 1 === pages} onClick={() => setStatePage(page + 1)}>下一页</button><button onClick={() => setStatePage(Math.floor(index / pageSize))}>定位当前状态</button></nav>}
      <div className="drawing-table-scroll"><table><thead><tr><th>状态</th><th>圈数</th><th>贡献</th><th>累积和</th></tr></thead><tbody>
        {result.states.slice(page * pageSize, (page + 1) * pageSize).map((s,offset)=>{ const i=page*pageSize+offset; return <tr key={i} className={i===index?'selected':''}><td><button onClick={()=>setStateIndex(i)}>{s.choices.join('')||'空'}</button></td><td>{s.circles}</td>
          <td><Polynomial terms={s.contribution}/></td><td><Polynomial terms={result.partialSums[i]}/></td></tr>; })}</tbody></table></div></>}</details>
    <h3>3 · Writhe 归一化</h3>
    <p>当前各交叉符号为 {projection.diagram.crossings.map(c => crossingSign(c) === 1 ? '+1' : '−1').join('，') || '无交叉'}，所以 <MathText>{`w(D)=${result.writhe}`}</MathText>。</p>
    <MathText block>{'f_D(A)=(-A^3)^{-w(D)}\\langle D\\rangle'}</MathText>
    <div className="drawing-equation"><Polynomial terms={result.normalization} /> · <Polynomial terms={result.bracket} /> = <Polynomial terms={result.jones} /></div>
    <h3>4 · 精确换元与每项来源</h3>
    <p><MathText>{'A=t^{-1/4}'}</MathText>。点选一项，追溯归一化前哪些平滑态贡献了这一系数。</p>
    <div className="drawing-term-controls">{result.jones.map(t => <button key={t[0]} aria-pressed={term===t[0]} onClick={()=>{setTerm(t[0]);setOriginPage(0);}}><Polynomial terms={[t]} jones/></button>)}</div>
    {sourceExponent !== undefined && <div className="drawing-term-trace" data-testid="drawing-term-trace"><p>对应 bracket 的 <MathText>{`A^{${sourceExponent}}`}</MathText> 项；下列系数已含 writhe 符号。</p>
      <p>{origins.length} 个状态贡献到这一项；含符号系数相加得到所选项系数。</p>
      {origins.slice(currentOriginPage*pageSize,(currentOriginPage+1)*pageSize).map(o=><button key={o.state} onClick={()=>setStateIndex(o.state)}>{result.states[o.state].choices.join('')||'空态'}：{o.coefficient.toString()}</button>)}
      {originPages>1&&<nav className="drawing-state-navigation" aria-label="多项式项来源分页"><button disabled={currentOriginPage===0} onClick={()=>setOriginPage(currentOriginPage-1)}>上一页来源</button><span>{currentOriginPage+1} / {originPages}</span><button disabled={currentOriginPage+1===originPages} onClick={()=>setOriginPage(currentOriginPage+1)}>下一页来源</button></nav>}</div>}
    <a href="#course/state-sum">阅读态和课程 <ExternalLink size={13}/></a><a href="#course/jones-normalize">阅读归一化与证明</a>
    <p className="drawing-scope">组合算法检查通过；一般手绘图没有沿用闭辫专用的实时 Lean 单态证书。</p>
  </article>;
}

function FoxMatrix({ matrix, selected, onSelect, deletedRow, deletedColumn, label }: {
  matrix: FoxMatrixJSON; selected?: [number, number]; onSelect?: (r:number,c:number)=>void;
  deletedRow?: number | null; deletedColumn?: number; label: string;
}) {
  if (!matrix.length) return <p className="drawing-equation">空矩阵（0 × 0），行列式为 1。</p>;
  return <div className="drawing-table-scroll"><table className="fox-matrix" aria-label={label}><thead><tr><th>关系 / 生成元</th>{matrix[0].map((_,j)=><th key={j}><MathText>{`x_{${j+1}}`}</MathText></th>)}</tr></thead>
    <tbody>{matrix.map((row,i)=><tr key={i}><th>C{i+1}</th>{row.map((entry,j)=><td key={j}
      className={`${deletedRow===i||deletedColumn===j?'fox-deleted':''} ${selected?.[0]===i&&selected?.[1]===j?'fox-selected':''}`}>
      {onSelect?<button aria-label={`Fox 矩阵第 ${i+1} 行第 ${j+1} 列`} onClick={()=>onSelect(i,j)}><Polynomial terms={entry} variable="t"/></button>:<Polynomial terms={entry} variable="t"/>}</td>)}</tr>)}</tbody></table></div>;
}

export function DrawingAlexanderLedger({ result, projection, onCrossing }: {
  result: FoxAlexanderResult; projection: Projection; onCrossing: (index:number)=>void;
}) {
  const [cell,setCell]=useState<[number,number]>([0,0]);
  const [arc,setArc]=useState<string|null>(null);
  const fitted=useMemo(()=>fittedProjection(projection),[projection]);
  const row=Math.min(cell[0],result.matrix.length-1), col=Math.min(cell[1],result.presentation.generators.length-1);
  const relation=result.presentation.relations[row];
  const derivative=result.derivatives[row];
  const groups=result.presentation.generators.map((g,i)=>({id:`x${i+1}`,arcIndices:g.arcIndices,color:COLORS[i%COLORS.length],
    isolatedComponents:g.arcIndices.length?[]:[0]}));
  const choose=(r:number,c:number)=>{setCell([r,c]);setArc(`x${c+1}`);onCrossing(r);};
  return <article className="drawing-ledger" aria-label="Fox Alexander 计算账本">
    <div className="drawing-result" data-testid="drawing-alexander"><span>Alexander 多项式</span><Polynomial terms={result.normalized} variable="t"/></div>
    <h3>1 · 从下穿到下穿：真实生成弧</h3>
    <p>同一颜色沿着曲线通过所有中途上穿，到下一次下穿结束。这里的弧来自当前图的端口追踪。</p>
    <div className="drawing-ledger-plot"><DiagramView projection={fitted} selected={relation?.crossing??null} onSelect={r=>choose(r,col)} directions arcLabels={false}
      showSigns arcGroups={groups} selectedArc={arc} onArcSelect={setArc}/></div>
    <h3>2 · Wirtinger 关系与自由群字</h3>
    <div className="drawing-equation"><MathText>{result.presentation.presentationLatex}</MathText></div>
    {!result.presentation.relations.length&&<p>无交叉平凡纽结有一个经线生成元、没有关系；群是无限循环群，不能当作平凡群。</p>}
    {result.presentation.relations.map((r,i)=><div className="fox-relation" key={i}><button aria-pressed={row===i} onClick={()=>choose(i,col)}>C{i+1} {r.exponent===1?'+':'−'}</button>
      <MathText>{r.latex}</MathText><MathText>{`r_{${i+1}}=${r.wordLatex}=1`}</MathText></div>)}
    <h3>3 · 逐字计算 Fox 微分</h3>
    <p>前缀指数为 p 时，正生成元向对应列贡献 <MathText>{'t^p'}</MathText>，逆元贡献 <MathText>{'-t^{p-1}'}</MathText>。重复生成元的贡献全部相加。</p>
    {relation&&derivative&&<><p>当前选择：C{row+1} 的关系，<MathText>{`\\partial/\\partial x_{${col+1}}`}</MathText>。</p>
      <div className="drawing-table-scroll"><table aria-label="逐项 Fox 微分"><thead><tr><th>位置</th><th>字母</th><th>前缀 p</th><th>对应列</th><th>贡献</th></tr></thead><tbody>
        {derivative.steps.map(s=><tr key={s.position} className={s.generator===col?'selected':''}><td>{s.position+1}</td><td><MathText>{`x_{${s.generator+1}}^{${s.letterExponent}}`}</MathText></td>
          <td>{s.prefixExponent}</td><td><MathText>{`x_{${s.generator+1}}`}</MathText></td><td><Polynomial terms={s.contribution} variable="t"/></td></tr>)}</tbody></table></div>
      <div className="drawing-equation"><MathText>{`J_{${row+1},${col+1}}=`}</MathText><Polynomial terms={result.matrix[row][col]} variable="t"/></div></>}
    <h3>4 · Alexander 矩阵</h3>
    <p>点任意矩阵格，查看它所属交叉、生成元和逐项来源。每个关系的交换化为 1；每行系数和都重新检查为 0。</p>
    <FoxMatrix matrix={result.matrix} selected={cell} onSelect={choose} deletedRow={result.deletedRow} deletedColumn={result.deletedColumn} label="Alexander 矩阵"/>
    <h3>5 · 合法余子式与精确行列式</h3>
    <p>{result.deletedRow===null?'无交叉：使用空矩阵。':`删去关系 C${result.deletedRow+1} 和生成元 x${result.deletedColumn+1}（上表淡色行列）。`}
      这一步使用单结标准 Wirtinger 表示的余子式定理；不直接推广到任意群表示或链环。</p>
    <FoxMatrix matrix={result.minor} label="Alexander 余子式"/>
    <p>使用无除法子集递推，{result.determinant.subsetCount} 个子集、{result.determinant.transitionCount} 次递推项；零主元不需要特殊除法。</p>
    {result.determinant.expansion.length>0&&<details><summary>按第一行展开的每个带符号项</summary><div className="drawing-table-scroll"><table><thead><tr><th>列</th><th>符号 × 元素 × 子行列式</th><th>贡献</th></tr></thead><tbody>
      {result.determinant.expansion.map(t=><tr key={t.column}><td>{t.column+1}</td><td>{t.sign} × <Polynomial terms={t.entry} variable="t"/> × <Polynomial terms={t.minorDeterminant} variable="t"/></td><td><Polynomial terms={t.contribution} variable="t"/></td></tr>)}</tbody></table></div></details>}
    {result.determinant.subsets.length>0&&<details><summary>查看子集动态规划的完整递推账本</summary><MathText block>{'D(S)=\\sum_{j\\in S}(-1)^{|S|-1+\\operatorname{pos}_S(j)}M_{|S|-1,j}D(S\\setminus\\{j\\}),\\quad D(\\varnothing)=1'}</MathText>
      <div className="drawing-table-scroll"><table><thead><tr><th>已选列（从 1 起）</th><th>前 r 行</th><th>精确值</th></tr></thead><tbody>{result.determinant.subsets.map((s,i)=><tr key={i}><td>{s.columns.map(c=>c+1).join(',')||'∅'}</td><td>{s.rows}</td><td><Polynomial terms={s.value} variable="t"/></td></tr>)}</tbody></table></div></details>}
    <div className="drawing-equation"><MathText>{'\\det M='}</MathText><Polynomial terms={result.raw} variable="t"/></div>
    <h3>6 · 单位归一化</h3>
    <MathText block>{'\\Delta(t)\\sim\\pm t^k\\Delta(t),\\qquad \\Delta(t)=\\Delta(t^{-1}),\\quad\\Delta(1)=1'}</MathText>
    <p>原余子式在 t=1 取值 {result.atOne}；乘单位 <MathText>{`${result.sign<0?'-':''}t^{${result.shift}}`}</MathText>。程序检查对称性和归一化条件，失败时报告异常，不修改系数来制造对称式。</p>
    <div className="drawing-equation"><Polynomial terms={result.normalized} variable="t"/></div>
    <a href="#course/fox-calculus">Fox 微分课程与证明 <ExternalLink size={13}/></a><a href="#course/fox-alexander-matrix">余子式为何给出 Alexander 多项式</a>
    <p className="drawing-scope">{result.scope}</p>
  </article>;
}

export function DrawingEncoding({ projection }: { projection: Projection }) {
  return <article className="drawing-ledger" aria-label="自定义图编码"><h3>同一已确认对象的 PD 编码</h3>
    <p>每行从入射下穿端开始逆时针读四个弧编号。PD 之外同时保存方向、上下穿与独立圆环，避免丢失信息。</p>
    <pre data-testid="drawing-pd">{JSON.stringify(pdCode(projection.diagram),null,2)}</pre>
    <dl className="drawing-facts"><div><dt>交叉</dt><dd>{projection.diagram.crossings.length}</dd></div><div><dt>独立圆环</dt><dd>{projection.diagram.isolatedCircles}</dd></div><div><dt>Writhe</dt><dd>{writhe(projection.diagram)}</dd></div></dl>
    <details><summary>完整四端口对象</summary><pre>{JSON.stringify(projection.diagram,null,2)}</pre></details>
    <a href="#course/four-ports">阅读四端口约定</a></article>;
}
