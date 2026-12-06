import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { projectSpatialPoint, spatialPointVector, type SpatialAnalysis, type SpatialKnot } from '../../../../packages/geometry-engine/spatial';
import { crossingNeighborhoodRadii } from '../../../../packages/geometry-engine/crossing-neighborhood';
import { crossingSign } from '../../../../packages/knot-model/diagram';
import type { SpatialSelection } from './SpatialCanvas';

export function SpatialProjection({ model, analysis, selectedCrossing, selection, onCrossing, svgRef }: {
  model: SpatialKnot; analysis: SpatialAnalysis; selectedCrossing?: number; selection?: SpatialSelection;
  onCrossing: (index: number) => void; svgRef: RefObject<SVGSVGElement | null>;
}) {
  const host = useRef<HTMLDivElement>(null), [size, setSize] = useState({ width: 400, height: 450 });
  useEffect(() => { if (!host.current) return; const element = host.current;
    const update = () => { const rect = element.getBoundingClientRect(); if (rect.width && rect.height) setSize({ width: rect.width, height: rect.height }); };
    const observer = new ResizeObserver(update); observer.observe(element); update(); return () => observer.disconnect(); }, []);
  const projection = analysis.projection, paths = projection?.paths ?? analysis.previewPaths;
  const bounds = useMemo(() => {
    const points = paths.flat(); if (!points.length) return { x: -3.3, y: -3.3, width: 6.6, height: 6.6 };
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const width = Math.max(maxX - minX, .8), height = Math.max(maxY - minY, .8), margin = Math.max(width, height) * .17;
    return { x: (minX + maxX - width) / 2 - margin, y: -(maxY + minY + height) / 2 - margin, width: width + margin * 2, height: height + margin * 2 };
  }, [paths]);
  const scale = Math.min(size.width / bounds.width, size.height / bounds.height) || 40;
  const radii = useMemo(() => crossingNeighborhoodRadii(paths.map((points, index) => ({ points, closed: model.components[index]?.closed ?? false })),
    (projection?.crossings ?? []).map(c => ({ point: c.point, branches: [c.over, c.under] }))), [paths, projection, model.components]);
  const width = Math.min(2.8 / scale, ...radii.filter(r => r > 0).map(r => r * .34));
  const selectedPoint = selection && model.components[selection.component]?.points[selection.point];
  const mark = selectedPoint && projectSpatialPoint(spatialPointVector(selectedPoint), analysis.basis);
  return <div className="spatial-projection-surface" ref={host}>
    <svg xmlns="http://www.w3.org/2000/svg" ref={svgRef} role="group" aria-label="空间曲线的正交二维投影" data-testid="spatial-projection"
      data-valid={Boolean(projection)} viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}>
      <title>{`${model.name} — ${projection ? '已检查的正则投影' : '草稿投影，尚未生成组合图'}`}</title>
      <rect x={bounds.x} y={bounds.y} width={bounds.width} height={bounds.height} fill="#fcfdff" />
      <defs>{model.components.map((component, index) => <marker key={component.id} id={`spatial-arrow-${index}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill={component.color} /></marker>)}</defs>
      {paths.map((points, index) => {
        const component = model.components[index]; if (!component || !points.length) return null;
        const i = Math.min(Math.floor(points.length * .12), points.length - 2), a = points[i], b = points[i + 1];
        return <g key={component.id} opacity={component.visible ? 1 : .22}>
          <path data-testid="spatial-projection-curve" d={points.map(([x, y], j) => `${j ? 'L' : 'M'}${x},${-y}`).join(' ') + (component.closed ? 'Z' : '')}
            fill="none" stroke={component.color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
          {a && b && <path d={`M${a[0] * .7 + b[0] * .3},${-a[1] * .7 - b[1] * .3}L${a[0] * .2 + b[0] * .8},${-a[1] * .2 - b[1] * .8}`}
            stroke={component.color} strokeWidth={width * .8} markerEnd={`url(#spatial-arrow-${index})`} />}
        </g>;
      })}
      {projection?.crossings.map((crossing, index) => {
        const [x, y] = crossing.point, [dx, dy] = crossing.over.direction, norm = Math.hypot(dx, dy);
        const radius = radii[index], length = Math.min(8 / scale, radius * .58), ux = dx / norm * length, uy = dy / norm * length;
        const sign = crossingSign(projection.diagram.crossings[index]);
        return <g key={index} tabIndex={0} role="button" data-testid="spatial-crossing" aria-label={`空间投影交叉 C${index + 1}，${sign > 0 ? '正' : '负'}`} aria-pressed={selectedCrossing === index}
          onClick={() => onCrossing(index)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onCrossing(index); } }}>
          <path d={`M${x - ux},${-y + uy}L${x + ux},${-y - uy}`} stroke="#fcfdff" strokeWidth={Math.min(8 / scale, radius * 1.25)} />
          <path d={`M${x - ux},${-y + uy}L${x + ux},${-y - uy}`} stroke={model.components[crossing.over.component].color} strokeWidth={width} />
          <circle cx={x} cy={-y} r={Math.min(13 / scale, radius * .92)} fill={selectedCrossing === index ? '#eab30830' : 'transparent'}
            stroke={selectedCrossing === index ? '#ca8a04' : 'transparent'} strokeWidth={1.3 / scale} />
          <text x={x + Math.min(12 / scale, radius)} y={-y - Math.min(10 / scale, radius)} fontFamily="system-ui, sans-serif" fontSize={Math.min(11 / scale, radius * 1.35)}
            fill="#334155" stroke="#fcfdff" strokeWidth={2.5 / scale} paintOrder="stroke">C{index + 1}{sign > 0 ? '+' : '−'}</text>
        </g>;
      })}
      {mark && <g data-testid="spatial-projected-selection" pointerEvents="none"><circle cx={mark[0]} cy={-mark[1]} r={6 / scale} fill="#fbbf24" stroke="#1e293b" strokeWidth={1.3 / scale} />
        <text x={mark[0] + 9 / scale} y={-mark[1] - 9 / scale} fill="#1e293b" fontFamily="system-ui, sans-serif" fontSize={11 / scale}>P{selection!.point + 1}</text></g>}
      {!paths.some(p => p.length) && <text x="0" y="0" textAnchor="middle" fill="#718096" fontSize={14 / scale} fontFamily="system-ui, sans-serif">空间曲线的影子将出现在这里</text>}
    </svg>
  </div>;
}
