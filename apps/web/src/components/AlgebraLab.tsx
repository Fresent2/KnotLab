import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Workflow } from 'lucide-react';
import { PROJECTION_LABELS, type Projection, type ProjectionKind } from '../../../../packages/geometry-engine/projection';
import type { Braid } from '../../../../packages/knot-model/braid';
import type { Diagram } from '../../../../packages/knot-model/diagram';
import type { KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import type { BracketResult } from '../../../../packages/polynomial-engine/bracket';
import { derivationLessons } from '../../../../packages/knowledge-engine/curriculum';
import type { useCalculation } from '../use-calculation';
import { AlexanderLab, type AlexanderProgress } from './AlexanderLab';
import { BracketDerivation, visibleSmoothingIndex, type DerivationProgress } from './BracketDerivation';
import { DiagramView, SmoothingStateView } from './DiagramView';
import { Polynomial } from './MathText';
import './algebra-lab.css';

export type PolynomialMode = 'bracket' | 'jones' | 'alexander';
const ranges = { bracket: [0, 1], jones: [2, 4] } as const;

function StateTable({ result, diagram, crossing, onCrossing, current, onState }: {
  result: BracketResult; diagram: Diagram; crossing: number | null; onCrossing: (value: number | null) => void;
  current: number; onState: (index: number) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'A' | 'B'>('all');
  const [page, setPage] = useState(0);
  const rows = result.states.map((state, index) => ({ state, index })).filter(({ state }) =>
    crossing === null || filter === 'all' || state.choices[crossing] === filter);
  const pages = Math.max(1, Math.ceil(rows.length / 8));
  const currentPage = Math.min(page, pages - 1);
  return <section className="lab-section state-table" aria-label="Kauffman 态求和">
    <h3>Kauffman 态求和</h3>
    <div className="filter-row">
      <label>交叉点 <select aria-label="态表交叉点" value={crossing ?? ''} onChange={event => {
        onCrossing(event.target.value === '' ? null : Number(event.target.value));
        setPage(0);
      }}>
        <option value="">全部交叉点</option>
        {diagram.crossings.map((_, index) => <option key={index} value={index}>{'C' + (index + 1)}</option>)}
      </select></label>
      <label>表内平滑筛选 <select aria-label="表内平滑筛选" disabled={crossing === null} value={filter} onChange={event => {
        setFilter(event.target.value as typeof filter);
        setPage(0);
      }}>
        <option value="all">A 与 B</option><option value="A">A</option><option value="B">B</option>
      </select></label>
      <span>{rows.length} / {result.states.length} 个状态</span>
    </div>
    <div className="table-scroll"><table className="data-table" aria-label="全部平滑状态与贡献">
      <thead><tr><th scope="col">状态</th><th scope="col">A − B</th><th scope="col">闭环数</th><th scope="col">Laurent 贡献</th></tr></thead>
      <tbody>{rows.slice(currentPage * 8, (currentPage + 1) * 8).map(({ state, index }) => <tr key={index}>
        <th scope="row"><button className="state-word" type="button" aria-pressed={current === index}
          aria-label={'绘制状态 ' + (state.choices.join('') || '空状态')} onClick={() => onState(index)}>
          {state.choices.length ? state.choices.map((choice, column) =>
            <span key={column} className={crossing === column ? 'active' : ''}>{choice}</span>) : '空状态'}
        </button></th>
        <td>{state.aMinusB}</td><td>{state.circles}</td><td><Polynomial terms={state.contribution} /></td>
      </tr>)}</tbody>
    </table></div>
    {pages > 1 && <div className="pagination">
      <button aria-label="上一页状态" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={15} /></button>
      {currentPage + 1} / {pages}
      <button aria-label="下一页状态" disabled={currentPage === pages - 1} onClick={() => setPage(currentPage + 1)}><ChevronRight size={15} /></button>
    </div>}
  </section>;
}

export function AlgebraLab({ braid, label, calculation, projection, projectionKind, projectionError, onProjection,
  selected, select, matched, mode, onMode, progress, onProgress, onLearn, matrix, onMatrix, onLesson }: {
  braid: Braid; label: string; calculation: ReturnType<typeof useCalculation>;
  projection?: Projection; projectionKind: ProjectionKind; projectionError?: string; onProjection: (kind: ProjectionKind) => void;
  selected: number | null; select: (index: number | null) => void; matched: boolean;
  mode: PolynomialMode; onMode: (mode: PolynomialMode) => void;
  progress: DerivationProgress; onProgress: (value: DerivationProgress) => void;
  onLearn: (id: string, section?: KnowledgeSection) => void;
  matrix: AlexanderProgress; onMatrix: (progress: AlexanderProgress) => void; onLesson: (id: string) => void;
}) {
  const drawings = useRef<HTMLDivElement>(null);
  const { result, alexander } = calculation;
  const bracket = result?.bracket;
  const range = mode === 'alexander' ? ranges.bracket : ranges[mode];
  const shown = { ...progress, step: Math.max(range[0], Math.min(range[1], progress.step)) };
  const diagram = projection?.diagram;
  const index = mode === 'bracket' ? visibleSmoothingIndex(shown) : undefined;
  const state = index === undefined ? undefined : bracket?.states[index];
  const pending = <section className="lab-section">
    <p role="status">{calculation.cancelled ? '计算已取消。' : calculation.error ??
      (mode !== 'alexander' && !projection ? projectionError : '正在精确计算…')}</p>
    {calculation.busy && <button onClick={calculation.cancel}>取消计算</button>}
    {calculation.cancelled && <button onClick={calculation.resume}>重新计算</button>}
    {mode !== 'alexander' && !projection && <button onClick={() => onMode('alexander')}>从闭辫计算 Alexander</button>}
  </section>;
  function chooseState(stateIndex: number) {
    onProgress(shown.step === 1 ? { ...shown, sumIndex: stateIndex } : { ...shown, smoothingIndex: stateIndex });
    drawings.current?.scrollIntoView({ block: 'nearest' });
  }
  return <div className="lab-content" aria-label="多项式实验">
    <nav className="polynomial-options" aria-label="多项式计算种类">
      <button type="button" aria-label="Kauffman bracket" aria-pressed={mode === 'bracket'} onClick={() => onMode('bracket')}>
        <strong>Kauffman bracket</strong>{bracket && <Polynomial terms={bracket.bracket} />}
      </button>
      <button type="button" aria-label="Jones 多项式" aria-pressed={mode === 'jones'} onClick={() => onMode('jones')}>
        <strong>Jones 多项式</strong>{bracket && <Polynomial terms={bracket.jones} jones />}
      </button>
      <button type="button" aria-label="Alexander 矩阵" aria-pressed={mode === 'alexander'} onClick={() => onMode('alexander')}>
        <strong>Alexander 矩阵</strong>
        {alexander && <span><Polynomial terms={alexander.normalized ?? alexander.raw} variable="t" />{!alexander.normalized && <small> · 相差单位</small>}</span>}
      </button>
    </nav>
    <div className={'polynomial-workbench' + (mode === 'alexander' ? ' polynomial-matrix' : '')}>
      <div className="polynomial-drawings" ref={drawings}>
        <section className="viewer" aria-label="多项式的原结图">
          <div className="viewer-heading"><Workflow size={17} /><h2>原结图</h2>
            <select aria-label="数学投影" value={projectionKind} onChange={event => onProjection(event.target.value as ProjectionKind)}>
              {Object.entries(PROJECTION_LABELS).map(([key, value]) => <option value={key} key={key}>{value}</option>)}
            </select>
          </div>
          <DiagramView projection={projection} error={projectionError} selected={selected} onSelect={select}
            directions arcLabels={false} localDirections={mode === 'jones'} showSigns={mode === 'jones'} />
          <div className="polynomial-caption"><strong>{label}</strong>
            <span>{selected !== null ? '已选 C' + (selected + 1) : diagram?.crossings.length ? '可点选交叉' : diagram ? '无交叉' : '投影不可用'}</span></div>
        </section>
        {projection && state && <section className="viewer" aria-label="平滑图与圈数">
          <div className="viewer-heading"><Workflow size={17} /><h2>完整平滑图</h2></div>
          <SmoothingStateView projection={projection} choices={state.choices} selected={selected} onSelect={select}
            expectedCircles={state.circles} />
          <div className="polynomial-caption"><strong>{state.choices.join('') || '空状态'}</strong><span>{state.circles} 圈</span></div>
        </section>}
      </div>
      {mode === 'alexander'
        ? alexander ? <div className="polynomial-method">
          <p className="polynomial-provenance">{matched
            ? '当前 XY 图已逐端口核对。可以在原图和展开辫图之间定位同一层。'
            : 'Alexander 从当前闭辫计算。当前投影的交叉与展开辫层分别显示。'}</p>
          <AlexanderLab result={alexander} progress={matrix} onChange={onMatrix}
            onLearn={() => onLearn('alexander', 'proof')} onLesson={onLesson} />
        </div> : pending
        : bracket && diagram ? <div className="polynomial-method">
          <BracketDerivation braid={braid} diagram={diagram} result={bracket} selected={selected} select={select}
            progress={shown} onChange={onProgress} matched={matched} range={range} onLearn={onLearn}
            onRead={() => onLesson(derivationLessons[shown.step])} />
          <button type="button" className="text-button" onClick={() => onLearn(mode, 'proof')}>查阅本方法的图解与依据</button>
        </div> : pending}
    </div>
    {mode === 'bracket' && bracket && diagram && index !== undefined && <StateTable result={bracket} diagram={diagram}
      crossing={selected} onCrossing={select} current={index} onState={chooseState} />}
  </div>;
}
