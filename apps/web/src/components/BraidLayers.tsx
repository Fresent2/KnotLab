import type { Braid } from '../../../../packages/knot-model/braid';
import './alexander-lab.css';

export function BraidLayers({ braid, active = 0, onSelect, label = '闭辫的展开辫图' }: {
  braid: Braid; active?: number; onSelect?: (layer: number) => void; label?: string;
}) {
  const length = braid.word.length;
  const strands = braid.strands;
  const layerWidth = 38;
  const left = 34;
  const width = left + Math.max(1, length) * layerWidth + 15;
  const height = strands * 23 + 10;
  const yAt = (strand: number) => 16 + strand * 23;
  return <div className="alexander-braid">
    <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`}
      style={{ minWidth: Math.max(135, width * 0.73), maxWidth: width * 1.28 }}>
      <desc>{active === 0 ? '切开闭辫，从左端单位矩阵开始。' :
        `第 ${active} 层是生成元 ${braid.word[active - 1]}，高亮两根参与交叉的股。`}</desc>
      {active > 0 && <rect x={left + (active - 1) * layerWidth} width={layerWidth} y="1" height={height - 2} rx="4" className="alexander-active-layer" />}
      {Array.from({ length: strands }, (_, strand) => <text key={strand} x="22" y={yAt(strand)}
        textAnchor="end" dominantBaseline="central">{strand + 1}</text>)}
      {length === 0 && Array.from({ length: strands }, (_, strand) => <line key={strand}
        x1={left} y1={yAt(strand)} x2={left + layerWidth} y2={yAt(strand)} />)}
      {braid.word.map((generator, index) => {
        const column = Math.abs(generator) - 1;
        const x = left + index * layerWidth;
        const right = x + layerWidth;
        const middle = x + layerWidth / 2;
        const top = yAt(column);
        const bottom = yAt(column + 1);
        const overFrom = generator > 0 ? top : bottom;
        const underFrom = generator > 0 ? bottom : top;
        const underSlope = (overFrom - underFrom) / layerWidth;
        return <g key={index} className={active === index + 1 ? 'alexander-active-strands' : undefined}>
          {Array.from({ length: strands }, (_, strand) => strand === column || strand === column + 1 ? null
            : <line key={strand} className="alexander-spectator" x1={x} y1={yAt(strand)} x2={right} y2={yAt(strand)} />)}
          <line x1={x} y1={overFrom} x2={right} y2={underFrom} />
          <line x1={x} y1={underFrom} x2={middle - 4} y2={underFrom + underSlope * (layerWidth / 2 - 4)} />
          <line x1={middle + 4} y1={underFrom + underSlope * (layerWidth / 2 + 4)} x2={right} y2={overFrom} />
        </g>;
      })}
      {onSelect && braid.word.map((_, index) => <rect key={index} className="braid-layer-hit" aria-hidden="true"
        x={left + index * layerWidth} y="0" width={layerWidth} height={height} onClick={() => onSelect(index + 1)} />)}
    </svg>
  </div>;
}
