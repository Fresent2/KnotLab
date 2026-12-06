import { Calculator, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { LaurentJSON } from '../../../../packages/math-core/laurent';
import type { MatrixTarget } from '../../../../packages/knowledge-engine/curriculum';
import type { AlexanderResult } from '../../../../packages/polynomial-engine/alexander';
import { MathText, Polynomial } from './MathText';
import { BraidLayers } from './BraidLayers';
import './alexander-lab.css';

type Cell = { row: number; column: number };
export type AlexanderProgress = { layer: number; cell: Cell };
export function startLayer(layer: number, generator?: number): AlexanderProgress {
  return { layer, cell: { row: 0, column: generator ? Math.abs(generator) - 1 : 0 } };
}
type ChangedColumns = readonly [number, number];

function Matrix({ matrix, label, columns, cell, onSelect, markDeletion = false, term }: {
  matrix: LaurentJSON[][]; label: string; columns?: ChangedColumns; cell?: Cell;
  onSelect?: (cell: Cell) => void; markDeletion?: boolean;
  term?: (row: number, column: number) => boolean;
}) {
  return <div className="matrix-frame">
    <h4>{label}</h4>
    {matrix.length === 0 ? <p>空矩阵，行列式为 1。</p> : <table className="matrix" aria-label={label}><tbody>
      {matrix.map((row, rowIndex) => <tr key={rowIndex}>{row.map((entry, columnIndex) => {
        const affected = columns?.includes(columnIndex);
        const active = rowIndex === cell?.row && columnIndex === cell.column;
        const deleted = markDeletion && (rowIndex === 0 || columnIndex === 0);
        const value = <Polynomial terms={entry} variable="t" />;
        const selected = affected && onSelect;
        return <td key={columnIndex} data-factor={term?.(rowIndex, columnIndex) || undefined} className={deleted ? 'alexander-deleted' : affected ? 'alexander-column' : undefined}>
          {selected ? <button type="button" aria-label={`检查第 ${rowIndex + 1} 行第 ${columnIndex + 1} 列`}
            aria-pressed={active} onClick={() => selected({ row: rowIndex, column: columnIndex })}>{value}</button> : value}
        </td>;
      })}</tr>)}
    </tbody></table>}
  </div>;
}

export function BurauTrace({ result, progress, onChange, focus }: {
  result: AlexanderResult; progress: AlexanderProgress; onChange: (progress: AlexanderProgress) => void;
  focus?: Exclude<MatrixTarget, 'minor' | 'unit'>;
}) {
  const { layer: active, cell } = progress;
  const step = result.steps[active - 1];

  function selectLayer(position: number) {
    onChange(startLayer(position, result.steps[position - 1]?.generator));
  }

  const column = step ? Math.abs(step.generator) - 1 : 0;
  const blockColumn = cell.column === column ? 0 : 1;
  const previous = result.steps[active - 2]?.matrix ?? result.initial;
  const products = step?.addends[cell.row][blockColumn];
  const columns = [column, column + 1] as const;
  const block = step && <Matrix matrix={step.block} label={step.generator > 0 ? '正生成元块' : '逆生成元块'} term={(_, col) => col === blockColumn} />;
  const product = step && <Matrix matrix={step.matrix} label="乘后矩阵" columns={columns} cell={cell} onSelect={cell => onChange({ ...progress, cell })} />;
  const entry = step && products && <div className="alexander-cell" data-testid="alexander-entry-calculation" aria-live="polite">
    <strong>第 {cell.row + 1} 行第 {cell.column + 1} 列</strong>
    <div className="alexander-formula">
      <span>(<Polynomial terms={previous[cell.row][column]} variable="t" />) × (<Polynomial terms={step.block[0][blockColumn]} variable="t" />)</span>
      <span>+ (<Polynomial terms={previous[cell.row][column + 1]} variable="t" />) × (<Polynomial terms={step.block[1][blockColumn]} variable="t" />)</span>
      <span>= (<Polynomial terms={products[0]} variable="t" />) + (<Polynomial terms={products[1]} variable="t" />)</span>
      <span>= <Polynomial terms={step.matrix[cell.row][cell.column]} variable="t" /></span>
    </div>
  </div>;
  return <section className="alexander-trace" aria-label="Alexander 逐层推导">
    <h4>沿辫词逐层右乘</h4>
    <p><MathText>{'B_0=I,\\quad B_r=B_{r-1}G_r'}</MathText>。沿展开图从左往右，每层用一个生成元矩阵。</p>
    {step && focus === 'layer' && <div className="matrix-pair">{block}</div>}
    {step && (focus === 'cell' || focus === 'product') && <div className="matrix-pair">{product}</div>}
    {focus === 'cell' && entry}
    <BraidLayers braid={{ strands: result.initial.length, word: result.steps.map(item => item.generator) }}
      active={active} onSelect={selectLayer} />
    {result.steps.length > 0 && <>
      <div className="alexander-layers" role="group" aria-label="选择辫层">
        <button type="button" aria-pressed={active === 0} onClick={() => selectLayer(0)}>起点 I</button>
        {result.steps.map(({ generator }, index) => <button type="button" key={index}
          aria-label={`第 ${index + 1} 层`} aria-pressed={active === index + 1} onClick={() => selectLayer(index + 1)}>
          <span>{index + 1}</span><MathText>{`\\sigma_{${Math.abs(generator)}}${generator < 0 ? '^{-1}' : ''}`}</MathText>
        </button>)}
      </div>
      <div className="alexander-layer-nav">
        <button type="button" disabled={active === 0} onClick={() => selectLayer(active - 1)}><ChevronLeft size={14} /> 上一层</button>
        <span role="status">{active === 0 ? '单位矩阵' : `第 ${active} 层，共 ${result.steps.length} 层`}</span>
        <button type="button" disabled={active === result.steps.length} onClick={() => selectLayer(active + 1)}>下一层 <ChevronRight size={14} /></button>
      </div>
    </>}
    {step && products ? <>
      <p>高亮交叉涉及第 {column + 1}、{column + 2} 股。右乘时只更新矩阵的这两列。</p>
      <div className="matrix-pair">
        <Matrix matrix={previous} label="乘前矩阵" columns={columns} term={(row, col) => row === cell.row && columns.includes(col)} />
        {focus !== 'layer' && block}
        {focus !== 'product' && focus !== 'cell' && product}
      </div>
      {focus !== 'cell' && entry}
    </> : <>
      {result.steps.length === 0 && <p>空辫词的 Burau 矩阵是单位矩阵。</p>}
      <Matrix matrix={result.initial} label="单位矩阵 I" />
    </>}
  </section>;
}

export function AlexanderCofactor({ result, part = 'all', interactive = false }: {
  result: AlexanderResult; part?: 'all' | 'minor' | 'unit'; interactive?: boolean;
}) {
  const unit = result.shift === null || result.sign === null ? null : [[result.shift, result.sign.toString()]] as const;
  const [deleted, setDeleted] = useState(false);
  const showMinor = !interactive || deleted;
  return <section aria-label="Alexander 余子式与归一化" className="alexander-cofactor">
      <h4>{part === 'unit' ? '单位与归一化' : '构造余子式'}</h4>
      {part !== 'unit' && <>
      <p>用单位矩阵减去最终乘积。划去第 1 行和第 1 列，留下的矩阵用于求行列式。</p>
      <div className="matrix-pair">
        <Matrix matrix={result.burau} label="Burau 矩阵 B(β)" />
        <Matrix matrix={result.difference} label="I − B(β)" markDeletion={showMinor} />
        {showMinor && <Matrix matrix={result.minor} label="第一主子矩阵" />}
      </div>
      {interactive && <button type="button" aria-pressed={deleted} onClick={() => setDeleted(value => !value)}>划去首行首列</button>}
      {showMinor && result.determinantTerms.length > 0 && <div className="table-scroll">
        <table className="data-table" aria-label="行列式按第一行展开">
          <thead><tr><th scope="col">第一行的列</th><th scope="col">符号</th><th scope="col">矩阵项</th><th scope="col">子矩阵行列式</th><th scope="col">贡献</th></tr></thead>
          <tbody>{result.determinantTerms.map(({ entry, minorDeterminant, contribution }, index) => <tr key={index}>
            <th scope="row">{index + 1}</th><td>{index % 2 === 0 ? '+' : '−'}</td>
            <td><Polynomial terms={entry} variable="t" /></td>
            <td><Polynomial terms={minorDeterminant} variable="t" /></td>
            <td><Polynomial terms={contribution} variable="t" /></td>
          </tr>)}</tbody>
        </table>
      </div>}
      </>}
      {showMinor && <p data-testid="alexander-determinant">余子式 <Polynomial terms={result.raw} variable="t" /></p>}
      {showMinor && part !== 'minor' && (unit && result.normalized ? <div className="alexander-normalization">
        <p>闭包只有一个分支。余子式在 <MathText>{'t=1'}</MathText> 处为 {result.atOne}。乘以单位 <Polynomial terms={unit} variable="t" />，将指数中心移到零并调整符号。</p>
        <p data-testid="alexander-normalized"><MathText>{'\\Delta(t)='}</MathText> <Polynomial terms={result.normalized} variable="t" />，
          指数对称且 <MathText>{'\\Delta(1)=1'}</MathText>。</p>
      </div> : <p data-testid="alexander-unit-class">闭包有 {result.componentCount} 个分支。保留上述单变量余子式代表的等价类，允许乘上单位 <MathText>{'\\pm t^k'}</MathText>。</p>)}
    </section>;
}

export function AlexanderLab({ result, progress, onChange, onLearn, onLesson }: {
  result: AlexanderResult;
  progress: AlexanderProgress; onChange: (progress: AlexanderProgress) => void;
  onLearn: () => void; onLesson: (id: string) => void;
}) {
  return <section className="lab-section alexander-lab" aria-label="Alexander 矩阵">
    <div className="section-title"><div><Calculator size={17} /><h3>Alexander 矩阵</h3></div></div>
    <BurauTrace result={result} progress={progress} onChange={onChange} />
    <button onClick={() => onLesson(progress.layer ? 'row-column' : 'cut-braid')}>读当前辫层的讲解</button>
    <AlexanderCofactor result={result} interactive />
    <p className="muted">当前矩阵由 Worker 用精确 Laurent 系数计算。课程可查三叶结余子式的 Lean 证明，一般闭辫余子式定理仍待形式化。</p>
    <button onClick={() => onLesson('alex-minor')}>读删行列的讲解</button>{' '}
    <button onClick={() => onLesson('alex-unit')}>读单位归一化的讲解</button>{' '}
    <button type="button" onClick={onLearn}>查看 Burau 构造</button>
  </section>;
}
