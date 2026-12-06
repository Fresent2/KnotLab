import { useMemo } from 'react';
import { pdCode, smoothing } from '../../../../packages/diagram-engine/diagram';
import type { Projection } from '../../../../packages/geometry-engine/projection';
import { mirrorBraid, type Braid } from '../../../../packages/knot-model/braid';
import { crossingSign, type Diagram } from '../../../../packages/knot-model/diagram';
import type { Calculation } from '../math.worker';
import { useCalculation } from '../use-calculation';
import { SmoothingSketch } from './DiagramView';
import { Polynomial } from './MathText';

export function MirrorComparison({ braid, diagram, original }: { braid: Braid; diagram: Diagram; original: Calculation }) {
  const reflected = useMemo(() => mirrorBraid(braid), [braid]);
  // Reflection exchanges the over/under pair while preserving the oriented arcs and their cyclic order.
  const reflectedDiagram = useMemo<Diagram>(() => ({ ...diagram, crossings: diagram.crossings.map(crossing =>
    ({ ...crossing, over: crossing.over === 0 ? 1 : 0 })) }), [diagram]);
  const mirror = useCalculation(reflected, reflectedDiagram);
  if (!mirror.result) return <p role="status">{mirror.error ?? '正在计算镜像图的多项式…'}</p>;
  const counter = mirror.result;
  return <section aria-label="当前图与镜像的计算">
    <h3>当前图与镜像</h3>
    <p>交换当前图每处的上下穿，以相同的定向弧重新计算。原图仍可选交叉。</p>
    <div className="table-scroll"><table className="data-table"><thead><tr><th>取值</th><th>当前图</th><th>镜像</th></tr></thead><tbody>
      <tr><th scope="row">Writhe</th><td>{original.bracket.writhe}</td><td>{counter.bracket.writhe}</td></tr>
      <tr><th scope="row">Jones</th>{[original, counter].map((value, index) =>
        <td key={index}><Polynomial terms={value.bracket.jones} jones /></td>)}</tr>
      <tr><th scope="row">Alexander{original.alexander.normalized ? '' : ' 单位类代表'}</th>{[original, counter].map((value, index) =>
        <td key={index}><Polynomial terms={value.alexander.normalized ?? value.alexander.raw} variable="t" /></td>)}</tr>
    </tbody></table></div>
  </section>;
}

export function DiagramReading({ target, projection, selected, component, onComponent, matched, canShowRii, onRii }: {
  target: string; projection: Projection; selected: number | null; component: number | undefined;
  onComponent: (component?: number) => void; matched: boolean; canShowRii: boolean; onRii: () => void;
}) {
  const diagram = projection.diagram;
  const index = selected ?? 0;
  const crossing = diagram.crossings[index];
  if (target === 'moves') return <section aria-label="当前图的局部变换">
    <h3>检查局部 RII 窗口</h3>
    <p>当前图有 {diagram.crossings.length} 个交叉。可在已核对的 XY 闭辫上选一个窗口，观察一对正负交叉的出现或消去。</p>
    <button type="button" disabled={!canShowRii} onClick={onRii}>在原图打开 RII 窗口</button>
    {!canShowRii && <p role="status">{matched ? 'RII 窗口需要至少两股。' : '当前投影与闭辫未建立逐端口对应。'}</p>}
  </section>;
  if (target === 'diagram' || target === 'components') return <section aria-label="沿当前图数分支">
    <h3>沿当前图数分支</h3>
    <p>这里有 {projection.paths.length} 个分支、{diagram.crossings.length} 个交叉。点一个分支，沿亮起的线穿过交叉回到起点。</p>
    <div className="course-options" role="group" aria-label="追踪分支">
      <button aria-pressed={component === undefined} onClick={() => onComponent()}>全部</button>
      {projection.paths.map((_, i) => <button key={i} aria-pressed={component === i} onClick={() => onComponent(i)}>分支 {i + 1}</button>)}
    </div>
  </section>;
  if (!crossing || selected === null) return <p role="status">{crossing ? '请在原图选择一个交叉。' : '当前图没有交叉。沿每个独立圆环走一圈即可回到起点。'}</p>;
  const tuple = pdCode(diagram)[index];
  return <section aria-label="当前交叉的端口">
    <h3>C{index + 1} 的{target === 'ports' ? '四个端口' : '上下穿与方向'}</h3>
    <p>这是一个{crossingSign(crossing) > 0 ? '正' : '负'}交叉。下穿股从 a{tuple[0]} 进入、沿 a{tuple[2]} 离开。连续的上穿股连接 a{tuple[1]} 与 a{tuple[3]}。PD 从入射下穿端起逆时针读为 <code>[{tuple.join(', ')}]</code>。</p>
    {target === 'ports' && <div className="course-pairs">{(['A', 'B'] as const).map(choice =>
      <div key={choice}><SmoothingSketch crossing={crossing} choice={choice} numbered /><span>{choice} 平滑</span>
        <code>端口 {smoothing(crossing, choice).map(pair => pair.join('–')).join('、')}</code></div>)}</div>}
  </section>;
}
