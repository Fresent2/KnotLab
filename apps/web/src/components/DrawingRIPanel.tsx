import type { RIDisk, RISelection, RIWitness } from '../../../../packages/geometry-engine/drawing-ri';
import { useRICalculation } from '../use-ri-calculation';
import { MathText, Polynomial } from './MathText';

export interface DrawingRIMove { witness: RIWitness; direction: 'insert' | 'remove'; reference?: string }
export function DrawingRIPanel({ selection, disk, radius, onRadius, onInsert, onRemove, move, inputKey }:
  { selection?: RISelection; disk?: RIDisk; radius: number; onRadius: (radius: number) => void;
    onInsert: (sign: 1 | -1) => void; onRemove: () => void; move?: DrawingRIMove; inputKey?: string }) {
  const currentMove = move && inputKey === (move.direction === 'insert' ? move.witness.afterKey : move.witness.beforeKey) ? move : undefined;
  const check = useRICalculation(currentMove?.witness,inputKey), result = check.result;
  return <article className="drawing-ledger ri-ledger" aria-label="RI 局部几何与代数实验">
    <h3>1. 选择一块空圆盘</h3>
    <p>点击画布中的实际线段，再调整圆盘半径。圆盘只能与选中的一条直弧相交；控制点、其他线段和旧交叉都必须在盘外。</p>
    {selection && disk ? <><label className="ri-radius">局部圆盘半径 <input aria-label="RI 圆盘半径" type="number" min="0.001" max="50" step="0.01" value={radius} onChange={e=>onRadius(Number(e.target.value))}/></label>
      <p className={disk.valid?'ri-window-valid':'error-text'} role="status" data-testid="ri-window-status">{disk.valid?'空圆盘检查通过：只含选中直弧。':disk.reason}</p>
      <p>选中分支 {selection.component+1}，线段 {selection.edge+1}；到最近端点或无关线段的距离为 {disk.clearance.toPrecision(4)}。</p>
      <div className="ri-buttons"><button disabled={!disk.valid} onClick={()=>onInsert(1)}>插入正 RI 卷曲</button><button disabled={!disk.valid} onClick={()=>onInsert(-1)}>插入负 RI 卷曲</button></div>
    </> : <p className="muted" data-testid="ri-window-status">请在画布中的一条线段内部点击。</p>}
    <h3>2. 真实局部替换</h3>
    <p>四个新控制点在圆盘内形成一个三角卷曲，盘外曲线逐段保留。正负按钮明确指定新交叉的上下穿，使其符号分别为 <MathText>{'+1'}</MathText> 与 <MathText>{'-1'}</MathText>。</p>
    {currentMove ? <div data-testid="ri-witness">
      <p>当前操作：{currentMove.direction==='insert'?'插入':'消去'}{currentMove.witness.sign===1?'正':'负'}卷曲；新增交叉 C{currentMove.witness.newCrossingIndex+1}，已对应 {currentMove.witness.correspondence.length} 个窗外交叉。</p>
      <details><summary>查看组合对应与圆盘见证</summary><p>半径 {currentMove.witness.radius.toPrecision(5)}；4 个控制点；窗外方向与上下穿逐一复核。</p>
        {currentMove.witness.correspondence.length>0?<ul>{currentMove.witness.correspondence.map(c=><li key={c.before}>原 C{c.beforeIndex+1} → 后 C{c.afterIndex+1}</li>)}</ul>:<p>原图没有交叉，圆盘外的闭合弧保留。</p>}
        <p>几何检查使用有容差的数值谓词；此记录尚不是 Lean 几何证书。</p></details>
      {currentMove.direction==='insert'&&<button onClick={onRemove}>消去本次 RI 卷曲</button>}
    </div> : <p className="muted">这里显示当前会话内已检查的 RI 替换。通用手绘卷曲识别与消去尚未开放。</p>}
    <h3>3. 检查 bracket 与 writhe 的补偿</h3>
    <MathText block>{'\\langle D_{\\varepsilon}\\rangle=-A^{3\\varepsilon}\\langle D\\rangle,\\qquad w(D_{\\varepsilon})=w(D)+\\varepsilon'}</MathText>
    <MathText block>{'(-A^3)^{-w(D)-\\varepsilon}\\,(-A^{3\\varepsilon})\\langle D\\rangle=(-A^3)^{-w(D)}\\langle D\\rangle'}</MathText>
    <p>先判断局部几何合法性，再独立运行两侧精确计算；多项式相等不是合法性的判据。</p>
    <div className="ri-buttons"><button className="primary" disabled={!currentMove||check.busy} onClick={check.start}>核对 RI 前后不变量</button>{check.busy&&<button onClick={check.cancel}>取消 RI 核算</button>}</div>
    {check.busy&&<p role="status">正在 Worker 中重新验证见证并精确计算两幅图…</p>}
    {check.error&&<p className="error-text" role="alert">{check.error}</p>}
    {result&&<div data-testid="ri-comparison"><p className="ri-window-valid">精确核对通过：卷曲因子、writhe 补偿与 Jones 均一致。</p>
      <dl className="drawing-facts"><div><dt>原 writhe</dt><dd>{result.beforeWrithe}</dd></div><div><dt>后 writhe</dt><dd>{result.afterWrithe}</dd></div></dl>
      <div className="drawing-equation"><MathText>{'\\langle D\\rangle='}</MathText><Polynomial terms={result.beforeBracket}/></div>
      <div className="drawing-equation"><MathText>{'\\langle D_{\\varepsilon}\\rangle='}</MathText><Polynomial terms={result.afterBracket}/></div>
      <div className="drawing-equation"><MathText>{'V_D(t)=V_{D_{\\varepsilon}}(t)='}</MathText><Polynomial terms={result.afterJones} jones/></div>
      {result.alexanderAgrees&&result.afterAlexander?<div className="drawing-equation" data-testid="ri-alexander"><MathText>{'\\Delta_D(t)=\\Delta_{D_{\\varepsilon}}(t)='}</MathText><Polynomial terms={result.afterAlexander} variable="t"/></div>:<p>多分支图不应用单结 Fox–Alexander 公式；本次只核对 Jones。</p>}
    </div>}
    <a href="#course/local-moves">阅读 RI 的几何、组合与代数依据</a>
    <p className="drawing-scope">消去功能只接受本次完整绑定的卷曲见证，重新检查圆盘、前后曲线和交叉对应；其他编辑后须先撤销。普通绘图文件保存几何，刷新或导入后不恢复 RI 操作见证。撤销与重做会恢复完整原对象。</p>
  </article>;
}
