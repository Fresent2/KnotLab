import { type KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import { CircleAlert, GitCommitVertical } from 'lucide-react';
import { smoothing, traceSmoothingCircles } from '../../../../packages/diagram-engine/diagram';
import type { Vec2 } from '../../../../packages/geometry-engine/embedding';
import type { Projection, SegmentHit } from '../../../../packages/geometry-engine/projection';
import { projectionCrossingRadii } from '../../../../packages/geometry-engine/crossing-neighborhood';
import { seifertBandRails } from '../../../../packages/geometry-engine/seifert-band';
import { crossingSign, PORTS, type Crossing, type Port } from '../../../../packages/knot-model/diagram';
import { RiiGrip, type RiiGripProps } from './RiiPlayback';

const COLORS = ['var(--diagram-ink)', '#07877c', '#ae5b19', '#3267b4', '#c14773', '#647b25'];
const VIEW_RADIUS = 3.18;
const VIEW_BOX = '-3.18 -3.18 6.36 6.36';

const mod = (value: number, period: number) => ((value % period) + period) % period;
// Keep the actual floating geometry. Four-decimal display rounding can merge
// distinct ends of a small, otherwise valid smoothing disk.
const svgPoint = ([x, y]: Vec2) => `${x},${-y}`;

/** Measure the square plot so mathematical coordinates stay fixed while labels remain readable. */
function usePlotScale(visible: boolean) {
  const ref = useRef<SVGSVGElement>(null);
  const [pixelsPerUnit, setPixelsPerUnit] = useState(65);
  useEffect(() => {
    const element = ref.current;
    if (!visible || !element) return;
    const update = () => {
      const { width, height } = element.getBoundingClientRect();
      const size = Math.min(width, height);
      if (size > 0) setPixelsPerUnit(size / (2 * VIEW_RADIUS));
    };
    const resize = new ResizeObserver(update);
    resize.observe(element);
    update();
    return () => resize.disconnect();
  }, [visible]);
  return { ref, pixelsPerUnit };
}

class ClosedPath {
  readonly distances = [0];
  readonly length: number;

  constructor(readonly points: Vec2[]) {
    points.forEach(([x, y], index) => {
      const next = points[(index + 1) % points.length];
      this.distances.push(this.distances[index] + Math.hypot(next[0] - x, next[1] - y));
    });
    this.length = this.distances[points.length];
  }

  position(hit: SegmentHit): number {
    const { edge, t } = hit;
    return this.distances[edge] + t * (this.distances[edge + 1] - this.distances[edge]);
  }

  at(distance: number): { point: Vec2; direction: Vec2 } {
    const normalized = mod(distance, this.length);
    const edge = this.distances.findIndex(value => value > normalized) - 1;
    const [x, y] = this.points[edge];
    const [rightX, rightY] = this.points[(edge + 1) % this.points.length];
    const length = this.distances[edge + 1] - this.distances[edge];
    const direction: Vec2 = [(rightX - x) / length, (rightY - y) / length];
    const along = normalized - this.distances[edge];
    return { point: [x + along * direction[0], y + along * direction[1]], direction };
  }

  interval(from: number, to: number): Vec2[] {
    const include = (start: number, end: number) =>
      this.points.filter((_, index) => this.distances[index] > start && this.distances[index] < end);
    const middle = to > this.length
      ? [...include(from, this.length), ...this.points.slice(0, 1), ...include(0, to - this.length)]
      : include(from, to);
    return [this.at(from).point, ...middle, this.at(to).point];
  }

  draw(from: number, to: number): string {
    return 'M' + this.interval(from, to).map(svgPoint).join('L');
  }

  circleBoundary([cx, cy]: Vec2, radius: number): number[] {
    const distances = this.points.flatMap(([x, y], edge) => {
      const [nextX, nextY] = this.points[(edge + 1) % this.points.length];
      const dx = nextX - x;
      const dy = nextY - y;
      const edgeLength = this.distances[edge + 1] - this.distances[edge];
      const ux = dx / edgeLength;
      const uy = dy / edgeLength;
      const along = (cx - x) * ux + (cy - y) * uy;
      const perpendicular = (cx - x) * uy - (cy - y) * ux;
      const residual = radius * radius - perpendicular * perpendicular;
      if (residual < 0) return [];
      const delta = Math.sqrt(residual);
      return [along - delta, along + delta].filter(t => t >= 0 && t < edgeLength)
        .map(t => this.distances[edge] + t);
    });
    return distances.filter((distance, index) => index === 0 || distance - distances[index - 1] > 1e-9);
  }
}

function projectedPortHit(projection: Projection, portId: number): SegmentHit {
  const index = Math.floor(portId / 4);
  const crossing = projection.crossings[index];
  return portId % 2 === projection.diagram.crossings[index].over ? crossing.over : crossing.under;
}

function gappedPath(path: ClosedPath, positions: { position: number; gap: number }[]): string {
  if (positions.length === 0) return path.draw(0, path.length) + 'Z';
  const hidden = positions.flatMap(({ position, gap }) => {
    const from = position - gap;
    const to = position + gap;
    if (from < 0) return [[0, to], [path.length + from, path.length]];
    if (to > path.length) return [[from, path.length], [0, to - path.length]];
    return [[from, to]];
  }).sort(([left], [right]) => left - right);
  let start = 0;
  const parts: string[] = [];
  for (const [from, to] of hidden) {
    if (from > start) parts.push(path.draw(start, from));
    start = Math.max(start, to);
  }
  if (start < path.length) parts.push(path.draw(start, path.length));
  return parts.join(' ');
}

function directionArrow(path: ClosedPath, distance: number, size = 0.16): string {
  const { point: [x, y], direction: [dx, dy] } = path.at(distance);
  const tip = [x + dx * size, -y - dy * size];
  const left = [x - dx * size - dy * size * 0.74, -y + dy * size - dx * size * 0.74];
  const right = [x - dx * size + dy * size * 0.74, -y + dy * size + dx * size * 0.74];
  return [tip, left, right].map(point => point.join(',')).join(' ');
}

export interface DiagramArcGroup {
  id: string;
  color: string;
  arcIndices: readonly number[];
  /** Crossing-free components, used by the verified unknot teaching preset. */
  isolatedComponents?: readonly number[];
}

export function DiagramView({ projection, error, selected, directions, arcLabels, showSigns = false, localDirections, highlightComponent, window, onSelect, rii,
  arcGroups, selectedArc, onArcSelect }: {
  projection?: Projection; error?: string; selected: number | null; directions: boolean;
  arcLabels: boolean; showSigns?: boolean; window?: Vec2[]; onSelect: (index: number) => void;
  highlightComponent?: number; localDirections?: boolean;
  rii?: { grip: RiiGripProps; rawPaths?: Vec2[][] };
  arcGroups?: readonly DiagramArcGroup[]; selectedArc?: string | null; onArcSelect?: (id: string) => void;
}) {
  const paths = useMemo(() => (projection?.paths ?? rii?.rawPaths)?.map(points => new ClosedPath(points)) ?? [], [projection, rii?.rawPaths]);
  const crossingRadii = useMemo(() => projection ? projectionCrossingRadii(projection) : [], [projection]);
  const localWidth = Math.min(.125, ...crossingRadii.map(radius => radius * .6));
  const { ref, pixelsPerUnit } = usePlotScale(Boolean(projection || rii));
  if (!projection && !rii) return <div className="diagram-view empty-view" role="status"><CircleAlert size={23} /><p>{error}</p></div>;
  const keySelect = (event: KeyboardEvent<SVGGElement>, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(index); }
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
    if (keys.includes(event.key) && projection?.crossings.length) {
      event.preventDefault();
      const length = projection.crossings.length;
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? length - 1
        : (index + (event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1) + length) % length;
      const handles = event.currentTarget.parentElement?.querySelectorAll<SVGGElement>('.crossing-handle');
      handles?.[next]?.focus();
      onSelect(next);
    }
  };
  return <div className="diagram-view">
    <svg ref={ref} viewBox={VIEW_BOX} role="group" aria-label="平面纽结图">
      {window && <polygon className="r2-window" aria-label="选定的 RII 环带窗口" points={window.map(([x, y]) => `${x},${-y}`).join(' ')} />}
      {paths.map((path, component) => <g key={component} stroke={COLORS[component % COLORS.length]} fill="none" strokeLinecap="round" strokeLinejoin="round"
        opacity={highlightComponent === undefined || highlightComponent === component ? undefined : 0.2}>
        <path strokeWidth=".095" style={{ strokeWidth: Math.min(.095, localWidth) }} data-testid={rii ? 'rii-curve' : undefined}
          d={gappedPath(path, projection?.crossings.flatMap((crossing, index) => crossing.under.component === component
            ? [{ position: path.position(crossing.under), gap: Math.min(.14, crossingRadii[index] * .75) }] : []) ?? [])} />
        {directions && projection && <polygon points={directionArrow(path, path.length * 0.155)} fill={COLORS[component % COLORS.length]} strokeWidth=".013" />}
      </g>)}
      {projection && arcGroups?.map((group, groupIndex) => {
        const pieces = group.arcIndices.map(index => {
          const arc = projection.diagram.arcs[index];
          if (!arc) return undefined;
          const start = projectedPortHit(projection, arc.from), finish = projectedPortHit(projection, arc.to);
          const path = paths[start.component];
          const from = path.position(start), rawTo = path.position(finish);
          const to = rawTo <= from ? rawTo + path.length : rawTo;
          const under = (port: number) => port % 2 !== projection.diagram.crossings[Math.floor(port / 4)].over;
          const trimFrom = Math.min(.14, crossingRadii[Math.floor(arc.from / 4)] * .75, (to - from) / 4);
          const trimTo = Math.min(.14, crossingRadii[Math.floor(arc.to / 4)] * .75, (to - from) / 4);
          const trimmedFrom = from + (under(arc.from) ? trimFrom : 0), trimmedTo = to - (under(arc.to) ? trimTo : 0);
          const wrappedFrom = mod(trimmedFrom, path.length);
          return { d: path.draw(wrappedFrom, wrappedFrom + trimmedTo - trimmedFrom),
            label: path.at((from + to) / 2) };
        }).filter((piece): piece is NonNullable<typeof piece> => Boolean(piece));
        const closed = (group.isolatedComponents ?? []).map(component => paths[component])
          .filter(Boolean).map(path => ({ d: path.draw(0, path.length) + 'Z', label: path.at(path.length * .15) }));
        const all = [...pieces, ...closed];
        if (!all.length) return null;
        const active = group.id === selectedArc;
        const label = all[0].label;
        const select = () => onArcSelect?.(group.id);
        const onKey = (event: KeyboardEvent<SVGGElement>) => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); }
          const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 0;
          if (direction || event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? arcGroups.length - 1 : (groupIndex + direction + arcGroups.length) % arcGroups.length;
            const handles = event.currentTarget.parentElement?.querySelectorAll<SVGGElement>('.wirtinger-arc-handle');
            handles?.[next]?.focus();
            onArcSelect?.(arcGroups[next].id);
          }
        };
        return <g key={group.id} className={`wirtinger-arc-handle ${active ? 'is-selected' : ''}`}
          role={onArcSelect ? 'button' : undefined} tabIndex={onArcSelect ? 0 : undefined}
          aria-label={`纽结弧 ${group.id}，对应经线生成元 ${group.id}`} aria-pressed={active}
          onClick={select} onKeyDown={onKey} style={{ cursor: onArcSelect ? 'pointer' : undefined }}>
          <path d={all.map(piece => piece.d).join(' ')} fill="none" stroke="transparent" strokeWidth={Math.max(.28, 24 / pixelsPerUnit)} />
          <path d={all.map(piece => piece.d).join(' ')} fill="none" stroke={group.color} strokeWidth={active ? '.125' : '.095'}
            style={{ strokeWidth: Math.min(active ? .125 : .095, localWidth) }}
            opacity={selectedArc && !active ? .48 : 1} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />
          <text x={label.point[0] - label.direction[1] * .25} y={-label.point[1] - label.direction[0] * .25}
            fill={group.color} stroke="var(--surface, white)" strokeWidth=".035" paintOrder="stroke"
            textAnchor="middle" dominantBaseline="central" fontStyle="italic" fontWeight="700"
            style={{ fontSize: Math.max(.22, 15 / pixelsPerUnit) }} pointerEvents="none">{group.id}</text>
        </g>;
      })}
      {arcLabels && projection && projection.diagram.arcs.map(({ from, to }, index) => {
        const start = projectedPortHit(projection, from);
        const finish = projectedPortHit(projection, to);
        const path = paths[start.component];
        const first = path.position(start);
        const last = path.position(finish);
        const { point: [x, y], direction: [dx, dy] } = path.at((first + last + (last <= first ? path.length : 0)) / 2);
        return <text key={index} className="arc-label" x={x - dy * 0.2} y={-y - dx * 0.2} textAnchor="middle">a{index + 1}</text>;
      })}
      {projection?.crossings.map(({ point: [x, y], over, under }, index) => {
        const length = Math.hypot(...over.direction);
        const halfLength = Math.min(.2, crossingRadii[index] * .55);
        const dx = over.direction[0] * halfLength / length;
        const dy = over.direction[1] * halfLength / length;
        const active = index === selected;
        const sign = crossingSign(projection.diagram.crossings[index]);
        const signLabel = sign === 1 ? '+' : '−';
        const label = showSigns ? `C${index + 1} ${signLabel}` : `C${index + 1}`;
        const fontSize = Math.max(.148, 11 / pixelsPerUnit);
        const chipWidth = Math.max(.41, (label.length * .63 + .78) * fontSize);
        const chipHeight = Math.max(.28, fontSize * 1.45);
        const radial = Math.hypot(x, y) || 1;
        const offset = Math.max(.46, 11 / pixelsPerUnit + chipHeight / 2);
        const xLimit = VIEW_RADIUS - chipWidth / 2;
        const yLimit = VIEW_RADIUS - chipHeight / 2;
        const bx = Math.max(-xLimit, Math.min(xLimit, x + x / radial * offset));
        const by = Math.max(-yLimit, Math.min(yLimit, -y - y / radial * offset));
        return <g key={index} className={`crossing-handle ${active ? 'is-selected' : ''}`} role={rii ? undefined : 'button'} tabIndex={rii ? undefined : 0}
          aria-pressed={rii ? undefined : active} aria-label={`交叉点 C${index + 1}，${sign === 1 ? '正' : '负'}交叉`}
          onClick={rii ? undefined : () => onSelect(index)} onKeyDown={rii ? undefined : event => keySelect(event, index)}>
          <circle cx={x} cy={-y} r={Math.min(Math.max(.23, 20 / pixelsPerUnit), crossingRadii[index] * .95)} className="crossing-hit" />
          {active && <path d={`M${x - dx},${-y + dy} L${x + dx},${-y - dy}`} className="selected-strand"
            style={{ strokeWidth: Math.min(.14, crossingRadii[index] * .8) }} />}
          {active && localDirections && [over, under].map((hit, strand) => {
            const path = paths[hit.component];
            const start = path.position(hit);
            const ahead = projection.crossings.flatMap(crossing => [crossing.over, crossing.under])
              .filter(other => other !== hit && other.component === hit.component)
              .map(other => mod(path.position(other) - start, path.length));
            const distance = Math.min(.38, ...ahead.map(gap => gap * .43));
            return <polygon key={strand} points={directionArrow(path, start + distance, Math.min(.13, distance / 2))}
              fill="var(--diagram-ink)" pointerEvents="none"><title>{strand === 0 ? '上穿股方向' : '下穿股方向'}</title></polygon>;
          })}
          <line x1={x} y1={-y} x2={bx} y2={by} className="crossing-leader" />
          <rect x={bx - chipWidth / 2} y={by - chipHeight / 2} width={chipWidth} height={chipHeight} rx=".075" className="crossing-chip" />
          <text x={bx} y={by} style={{ fontSize }} dominantBaseline="central" textAnchor="middle">{label}</text>
        </g>;
      })}
      {rii && <RiiGrip {...rii.grip} pixelsPerUnit={pixelsPerUnit} />}
    </svg>
    <div className="diagram-caption"><GitCommitVertical size={15} /> {projection ? '下穿弧在交叉处断开' : '临界位置 · 显示投影曲线'}</div>
    {crossingRadii.some(radius => radius * pixelsPerUnit < 4) && <p role="status" className="diagram-resolution-warning">
      局部间距小于当前画面的可辨尺度；请结合交叉表核对上下穿，或放大、调整图形后查看。</p>}
  </div>;
}

interface CutPort {
  component: number;
  distance: number;
}

/** Cut each projected branch at the boundary of a disk containing only that crossing's four arms. */
function crossingCuts(projection: Projection, paths: ClosedPath[], index: number) {
  const { point: [x, y], over, under } = projection.crossings[index];
  const crossing = projection.diagram.crossings[index];
  const nearby = projection.crossings.reduce((radius, { point: [otherX, otherY] }, otherIndex) =>
    otherIndex !== index ? Math.min(radius, Math.hypot(x - otherX, y - otherY) / 3) : radius, 0.30);
  for (let radius = nearby; radius > 1e-7; radius /= 2) {
    const boundaries = paths.map(path => path.circleBoundary([x, y], radius));
    if (boundaries.reduce((count, distances) => count + distances.length, 0) !== 4) continue;
    if (paths.some(({ points: [[firstX, firstY]] }, component) =>
      component !== over.component && component !== under.component && Math.hypot(x - firstX, y - firstY) <= radius)) continue;
    const ports: CutPort[] = [];
    for (const port of PORTS) {
      const hit = projectedPortHit(projection, 4 * index + port);
      const path = paths[hit.component];
      const position = path.position(hit);
      const travel = (distance: number) => mod((crossing.incoming[port] ? -1 : 1) * (distance - position), path.length);
      const boundary = boundaries[hit.component];
      if (!boundary.length) break;
      const distance = boundary.reduce((closest, next) => travel(next) < travel(closest) ? next : closest);
      ports.push({ component: hit.component, distance });
    }
    if (ports.length !== 4 || new Set(ports.map(port => `${port.component}:${port.distance}`)).size !== 4) continue;
    const rim = ports.map(({ component, distance }) => paths[component].at(distance).point);
    // Adjacent endpoints use a convex sector of angle < π. Quadratics with
    // the center as control point stay in their separate sectors.
    if (!rim.every(([ax, ay], port) => {
      const [bx, by] = rim[(port + 1) % rim.length];
      return (ax - x) * (by - y) - (ay - y) * (bx - x) > 0;
    })) continue;
    return { radius, ports };
  }
  throw new Error('当前投影的局部平滑区域太小，无法可靠绘出闭环。');
}

interface DrawnCircle {
  path: string;
  label: Vec2;
}

function prepareSmoothingDrawing(projection: Projection) {
  const paths = projection.paths.map(points => new ClosedPath(points));
  const cuts = projection.crossings.map((_, index) => crossingCuts(projection, paths, index));
  const ports = cuts.flatMap(cut => cut.ports);
  const arcDrawings = projection.diagram.arcs.map(({ from, to }) => {
    const start = ports[from];
    const end = ports[to];
    if (start.component !== end.component) throw new Error('投影弧的两个端点属于不同分支。');
    const path = paths[start.component];
    const finish = end.distance <= start.distance ? end.distance + path.length : end.distance;
    return {
      points: path.interval(start.distance, finish),
      length: finish - start.distance,
      label: path.at((start.distance + finish) / 2).point,
    };
  });
  const cutComponents = new Set(ports.map(port => port.component));
  const isolated = paths.filter((_, component) => !cutComponents.has(component));
  return { cuts, arcDrawings, isolated };
}

function drawSmoothingCircles(projection: Projection, choices: readonly ('A' | 'B')[], geometry: ReturnType<typeof prepareSmoothingDrawing>) {
  const { arcDrawings, isolated } = geometry;
  const { circles, isolatedCircles } = traceSmoothingCircles(projection.diagram, choices);
  if (isolated.length !== isolatedCircles) throw new Error('图形与组合图的独立圆环数不一致。');
  const drawings: DrawnCircle[] = circles.map(steps => {
    const segments = steps.map(step => {
      const points = arcDrawings[step.arc].points;
      return step.from === projection.diagram.arcs[step.arc].from ? points : [...points].reverse();
    });
    const path = segments.map((points, index) => {
      const center = projection.crossings[Math.floor(steps[index].to / 4)].point;
      const next = segments[(index + 1) % segments.length][0];
      return (index === 0 ? 'M' + svgPoint(points[0]) : '') +
        points.slice(1).map(point => 'L' + svgPoint(point)).join('') +
        'Q' + svgPoint(center) + ' ' + svgPoint(next);
    }).join('');
    const longest = steps.reduce((best, step) => arcDrawings[best.arc].length >= arcDrawings[step.arc].length ? best : step);
    return { path: path + 'Z', label: arcDrawings[longest.arc].label };
  });
  drawings.push(...isolated.map(path => ({ path: path.draw(0, path.length) + 'Z', label: path.at(path.length / 4).point })));
  return drawings;
}

export function SmoothingStateView({ projection, choices, selected, expectedCircles, onSelect, oriented=false, bands }: {
  projection: Projection; choices: readonly ('A' | 'B')[]; selected: number | null; expectedCircles?: number;
  onSelect?: (index: number) => void;
  oriented?: boolean; bands?: readonly { crossing: number; sign: 1 | -1 }[];
}) {
  const directionId=useId();
  const [focus, setFocus] = useState<{ projection: Projection; choices: readonly ('A' | 'B')[]; index: number }>();
  const activeCircle = focus?.projection === projection && focus.choices === choices ? focus.index : undefined;
  function toggleCircle(index: number) {
    setFocus(activeCircle === index ? undefined : { projection, choices, index });
  }
  const geometry = useMemo(() => {
    try {
      return { prepared: prepareSmoothingDrawing(projection) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : '无法截取当前投影的平滑区域。' };
    }
  }, [projection]);
  const state = useMemo(() => {
    if (!geometry.prepared) return { error: geometry.error };
    try {
      const drawings = drawSmoothingCircles(projection, choices, geometry.prepared);
      if (expectedCircles !== undefined && drawings.length !== expectedCircles) {
        return { error: `图形追踪得到 ${drawings.length} 个闭环，态求和得到 ${expectedCircles} 个闭环。请重新选择平滑态。` };
      }
      return { drawings };
    } catch (error) {
      return { error: error instanceof Error ? error.message : '无法绘制当前平滑态。' };
    }
  }, [projection, choices, geometry, expectedCircles]);
  const { ref, pixelsPerUnit } = usePlotScale(Boolean(state.drawings));
  if (!state.drawings || !geometry.prepared) return <div className="diagram-view empty-view" role="status"><CircleAlert size={23} /><p>{state.error}</p></div>;
  const { drawings } = state;
  const { cuts } = geometry.prepared;
  const labelRadius = Math.max(.135, 8 / pixelsPerUnit);
  const labelFontSize = Math.max(.148, 11 / pixelsPerUnit);
  const smoothingWidth = Math.min(.075, ...cuts.map(cut => cut.radius * .25));
  return <div className="diagram-view smoothing-state-view">
    <svg ref={ref} viewBox={VIEW_BOX} role="group" aria-label="当前平滑态">
      {oriented&&<defs><marker id={directionId} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker></defs>}
      <desc>{choices.join('') || '空状态'}，{drawings.length} 个闭环</desc>
      {drawings.map(({ path }, index) => <path key={index} d={path} data-testid="smoothed-loop" fill="none"
        stroke={COLORS[index % COLORS.length]} strokeWidth={activeCircle === index ? Math.min(.12, smoothingWidth * 1.6) : smoothingWidth}
        opacity={activeCircle === undefined || index === activeCircle ? undefined : .23}
        strokeLinecap="round" strokeLinejoin="round" markerEnd={oriented?`url(#${directionId})`:undefined} />)}
      {bands?.map(band=>{
        const index=band.crossing,center=projection.crossings[index].point;
        const atPort=(port:number)=>{const id=4*index+port,arc=projection.diagram.arcs.findIndex(a=>a.from===id||a.to===id);
          const points=geometry.prepared!.arcDrawings[arc].points;return projection.diagram.arcs[arc].from===id?points[0]:points[points.length-1];};
        const ends=smoothing(projection.diagram.crossings[index],choices[index]).map(([p,q])=>{
          const a=atPort(p),b=atPort(q);return [(a[0]+b[0])/4+center[0]/2,(a[1]+b[1])/4+center[1]/2] as Vec2;});
        const [a,b]=ends,dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
        if(!length)return null;
        const width=Math.min(.04,cuts[index].radius*.13),rails=seifertBandRails(a,b,width,band.sign);
        const rail=([p,q]:readonly [Vec2,Vec2])=>`M${svgPoint(p)}L${svgPoint(q)}`;
        const back=rail(rails.under),front=rail(rails.over),color=index===selected?'var(--violet)':'var(--muted)';
        return <g key={index} data-testid="seifert-band" data-crossing-sign={band.sign} pointerEvents="none"><title>{`交叉 C${index+1} 的${band.sign===1?'正':'负'}半扭带（局部投影示意）`}</title>
          <path d={back} stroke={color} strokeWidth={width*.4}/><path d={front} stroke="var(--canvas)" strokeWidth={width*.9}/><path d={front} stroke={color} strokeWidth={width*.4}/>
        </g>;
      })}
      {projection.crossings.map(({ point: [x, y] }, index) => {
        if (index !== selected && !onSelect) return null;
        const marker = <circle cx={x} cy={-y} r={Math.max(cuts[index].radius, .075)} fill="transparent"
          stroke={index === selected ? 'var(--violet)' : 'transparent'} strokeWidth=".025" strokeDasharray=".07 .045" />;
        return onSelect ? <g key={index} className="crossing-handle" role="button" tabIndex={0}
          aria-pressed={index === selected} aria-label={`平滑处 C${index + 1}`}
          onClick={() => onSelect(index)} onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(index); }
          }}>{marker}</g> : <g key={index}>{marker}</g>;
      })}
      {drawings.map(({ label: [x, y] }, index) => <g key={index} className="smoothing-loop-control"
        role="button" tabIndex={0} aria-label={'第 ' + (index + 1) + ' 圈'} aria-pressed={activeCircle === index}
        onClick={() => toggleCircle(index)} onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggleCircle(index); }
        }}>
        <circle cx={x} cy={-y} r={labelRadius}
          fill={activeCircle === index ? 'var(--violet-wash)' : 'var(--panel)'} stroke={COLORS[index % COLORS.length]}
          strokeWidth={Math.max(.025, 1 / pixelsPerUnit)} />
        <text aria-hidden="true" pointerEvents="none" x={x} y={-y} textAnchor="middle" dominantBaseline="central" className="arc-label"
          style={{ fontSize: labelFontSize, fill: 'var(--ink)', stroke: 'none' }}>{index + 1}</text>
      </g>)}
    </svg>
    {cuts.some(cut => cut.radius * pixelsPerUnit < 4) && <p role="status" className="diagram-resolution-warning">
      局部平滑圆盘小于当前画面的可辨尺度；圈数来自组合追踪，这张缩略图不能可靠分辨每条细弧。</p>}
  </div>;
}

const junctions: Record<Port, Vec2> = { 0: [12, 44], 1: [44, 44], 2: [44, 12], 3: [12, 12] };

export function SmoothingSketch({ crossing, choice, numbered = false }: { crossing: Crossing; choice: 'A' | 'B'; numbered?: boolean }) {
  return <svg className="smoothing-sketch" viewBox="0 0 56 56" role="img" aria-label={`${choice} 平滑的端口配对`}>
    {smoothing(crossing, choice).map(([left, right]) => {
      const [x1, y1] = junctions[left];
      const [x2, y2] = junctions[right];
      const cx = x1 === x2 ? x1 + (x1 === 12 ? 15 : -15) : 28;
      const cy = y1 === y2 ? y1 + (y1 === 12 ? 15 : -15) : 28;
      return <path key={left} d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} />;
    })}
    {Object.values(junctions).map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="2.2" />)}
    {numbered && PORTS.map(port => {
      const [x, y] = junctions[port];
      return <text key={port} x={x < 28 ? 5 : 51} y={y < 28 ? 10 : 52} textAnchor="middle" fontSize="9" fill="currentColor">{port}</text>;
    })}
  </svg>;
}
