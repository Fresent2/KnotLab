import { Check, Download, RotateCcw, Upload } from 'lucide-react';
import type { VertexMotionResult, ProjectionEvidenceResult } from '../../../../packages/geometry-engine/spatial-witness-types';
import { SPATIAL_WITNESS_LIMITS } from '../../../../packages/geometry-engine/spatial-witness-types';

interface CommonProps { busy: boolean; error?: string; cancelled: boolean; recheckMessage?: string; onCancel: () => void; onImport: () => void; onRecheck: () => void; onExport: () => void }
const pointText = (p: readonly number[]) => '(' + p.map(value => Number(value.toPrecision(7))).join(', ') + ')';

export function MotionWitnessPanel({ result, currentKey, onApply, ...props }: CommonProps & {
  result?: VertexMotionResult; currentKey: string; onApply: () => void;
}) {
  const relevant = result && (currentKey === result.beforeGeometryKey || currentKey === result.afterGeometryKey);
  const applied = relevant && result.status === 'certified' && currentKey === result.afterGeometryKey && currentKey !== result.beforeGeometryKey;
  const canApply = result?.status === 'certified' && currentKey === result.beforeGeometryKey && !result.summary.identityMotion;
  const labels = { certified: '整条线性路径已通过精确检查', blocked: '检测到路径中的实际碰撞', uncertain: '未能认证这条路径' };
  return <article className="spatial-evidence-panel" data-testid="motion-evidence-panel">
    <p>选择一个控制点，再拖动三轴手柄或输入目标坐标。检查的是起点到目标的整条直线运动；松手不会直接修改原模型，通过后再确认应用。</p>
    <p className="spatial-proof-scope">此模式限闭合分段线性曲线中的单个顶点，其余点固定。原始数值坐标作为精确有理数参与检查；当前预算为 {SPATIAL_WITNESS_LIMITS.points} 点、{SPATIAL_WITNESS_LIMITS.components} 分支。它不是任意拖动轨迹或 Lean 空间拓扑证书。</p>
    {props.busy && <div className="evidence-progress" role="status">正在独立线程中检查全部必要边对和扫掠区域…<button onClick={props.onCancel}>取消证据检查</button></div>}
    {props.error && <p role="alert">{props.error}</p>}
    {props.cancelled && <p role="status">检查已取消；原模型未改变。</p>}
    {result && <section className={'evidence-decision ' + result.status} data-testid="motion-decision" data-status={result.status} data-current={Boolean(relevant)}>
      <h3>{labels[result.status]}</h3>
      {!relevant && <p>这份见证属于先前的空间对象；不能应用到当前模型。撤销回到对应对象后可以重新查看。</p>}
      {result.reasons.map((reason, i) => <p key={i}>{reason}</p>)}
      <dl><dt>移动点</dt><dd>{result.request.componentId} / {result.request.pointId}</dd><dt>目标坐标</dt><dd>{pointText(result.request.to)}</dd>
        <dt>已检查</dt><dd>{result.summary.fixedPairs} 个初始边对，{result.summary.sweepPairs} 个扫掠边对，{result.summary.movingPairs} 项同时间邻边条件</dd></dl>
      {result.collision && <div className="evidence-collision" data-testid="motion-collision"><strong>碰撞时刻 t = {result.collision.timeExact}</strong>
        <p>位置 {pointText(result.collision.point)}；空间画布中的红色线段与标记对应这次实际接触。</p>
        <p>边 {result.collision.firstEdge + 1}{result.collision.secondEdge === undefined ? '' : ' 与边 ' + (result.collision.secondEdge + 1)}。即使两个终点模型都有效，也不足以保证中间运动安全。</p></div>}
      {result.status === 'uncertain' && <p>“未能认证”不等于已经证明这条路径发生碰撞。可以缩小移动范围，或返回普通编辑。</p>}
      {canApply && <button className="primary" onClick={onApply} disabled={props.busy}><Check size={15} />确认应用已认证的移动</button>}
      {applied && <p className="evidence-applied" data-testid="motion-applied">当前模型与这份已认证路径的终点一致。撤销与重做保留同一见证；改变观察视角或投影不改变该空间路径。导入文件本身不证明本会话实际执行过该移动。</p>}
      {result.summary.identityMotion && <p>起点与目标相同，不新增撤销记录。</p>}
    </section>}
    <div className="evidence-file-tools"><button onClick={props.onExport} disabled={!result || props.busy}><Download size={14} />导出运动见证</button>
      <button onClick={props.onRecheck} disabled={!result || props.busy}><RotateCcw size={14} />重新核对运动见证</button>
      <button onClick={props.onImport} disabled={props.busy}><Upload size={14} />导入并复核运动见证</button></div>
    {props.recheckMessage && <p role="status" data-testid="motion-recheck-status">{props.recheckMessage}</p>}
    <a href="#course/local-moves">为什么终点有效仍不够？阅读运动与局部变换</a>
  </article>;
}

export function ProjectionEvidencePanel({ result, current, onStart, selected, onSelect, onViewEdges, ...props }: CommonProps & {
  result?: ProjectionEvidenceResult; current: boolean; onStart: () => void; selected?: number; onSelect: (index: number) => void; onViewEdges: (index: number) => void;
}) {
  const evidence = result?.evidence;
  return <article className="spatial-evidence-panel" data-testid="projection-evidence-panel">
    <p>从全部原始空间边重新扫描每一对投影边，核对交叉是否完整，以及参数、深度、端口和符号。导入文件中的“已接受”标记不会被采用。</p>
    <button className="primary" disabled={props.busy} onClick={onStart}>重新生成并复核投影证据</button>
    {props.busy && <div className="evidence-progress" role="status">正在重新扫描所有空间边对…<button onClick={props.onCancel}>取消投影证据检查</button></div>}
    {props.error && <p role="alert">{props.error}</p>}{props.cancelled && <p role="status">投影证据检查已取消。</p>}
    {result && <section className={'evidence-decision ' + (result.status === 'verified' && current ? 'certified' : 'uncertain')} data-testid="projection-evidence-decision" data-status={result.status} data-current={current}>
      <h3>{result.status === 'verified' ? current ? '当前固定投影的有限证据已复核' : '这份证据属于先前的几何或投影' : '当前投影未取得可复核证据'}</h3>
      {result.issues.map((issue, i) => <p key={i}>{issue}</p>)}
      {evidence && <><dl><dt>全部边对</dt><dd>{evidence.enumeration.totalPairs}</dd><dt>邻接边对</dt><dd>{evidence.enumeration.adjacentPairs}</dd>
        <dt>无交叉边对</dt><dd>{evidence.enumeration.disjointPairs}</dd><dt>横截交叉</dt><dd>{evidence.enumeration.crossingPairs}</dd></dl>
        <p>证据包括没有交叉的边对计数；删除或增加一个交叉都会在完整重扫中暴露。</p>
        <div className="evidence-crossing-list">{evidence.crossings.map(c => <details key={c.key} open={selected === c.index}>
          <summary onClick={event => { event.preventDefault(); onSelect(c.index); }}>交叉 {c.index + 1} · 边 {c.first.edge + 1} / {c.second.edge + 1} · 符号 {c.sign > 0 ? '+' : '−'}</summary>
          <button disabled={!current} onClick={() => onViewEdges(c.index)}>在空间中查看这两条边</button>
          <dl><dt>参数 s</dt><dd><code>{c.first.parameterExact}</code></dd><dt>参数 r</dt><dd><code>{c.second.parameterExact}</code></dd>
            <dt>上穿／下穿</dt><dd>边 {c.overEdge + 1} / 边 {c.underEdge + 1}</dd><dt>深度差</dt><dd><code>{c.depthDifferenceExact}</code></dd>
            <dt>逆时针端口</dt><dd>{c.ports.map(p => '边' + (p.edge + 1) + (p.incoming ? '入' : '出')).join(' → ')}</dd></dl>
        </details>)}</div></>}
    </section>}
    <div className="evidence-file-tools"><button onClick={props.onExport} disabled={!evidence || props.busy}><Download size={14} />导出投影证据</button>
      <button onClick={props.onRecheck} disabled={!evidence || props.busy}><RotateCcw size={14} />复核已有投影证据</button>
      <button onClick={props.onImport} disabled={props.busy}><Upload size={14} />导入并复核投影证据</button></div>
    {props.recheckMessage && <p role="status" data-testid="projection-recheck-status">{props.recheckMessage}</p>}
    <p className="spatial-proof-scope">这份证据只针对一个固定线性投影：把当前保存的浮点投影基当作精确有理系数。它不证明一个角度邻域全部有效，也不属于 Lean 空间几何证明。检查预算为 {SPATIAL_WITNESS_LIMITS.points} 点、{SPATIAL_WITNESS_LIMITS.components} 分支、{SPATIAL_WITNESS_LIMITS.crossings} 交叉。</p>
    <a href="#course/crossing-arrows">阅读投影参数、深度与四端口</a>
  </article>;
}
